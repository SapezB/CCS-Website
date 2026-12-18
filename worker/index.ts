import { enquiryLimits, enquiryServices } from "../src/data/enquiries";

interface Env {
  DB: {
    prepare(sql: string): {
      bind(...values: string[]): PromiseLikeStatement;
    };
  };
  RESEND_API_KEY?: string;
  ENQUIRY_FROM?: string;
  ENQUIRY_TO?: string;
}

interface PromiseLikeStatement {
  run(): Promise<{ meta: { changes: number } }>;
}

interface WorkerContext {
  waitUntil(promise: Promise<void>): void;
}

const enquiryPath = "/api/enquiries";
const maxBodyBytes = 24 * 1024;

function reply(body: object, status: number, headers?: HeadersInit) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

async function readEnquiry(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;

  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBodyBytes) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }

  const body = JSON.parse(text + decoder.decode()) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return null;

  const id = typeof body.id === "string" ? body.id : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const service = typeof body.service === "string" ? body.service : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (
    !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id) ||
    !name || name.length > enquiryLimits.name ||
    !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email) || email.length > enquiryLimits.email ||
    !phone || phone.length > enquiryLimits.phone ||
    !enquiryServices.includes(service) ||
    !message || message.length > enquiryLimits.message ||
    body.acceptedPrivacy !== true
  ) return null;

  return { id, name, email, phone, service, message };
}

type Enquiry = NonNullable<Awaited<ReturnType<typeof readEnquiry>>>;

async function notify(env: Env, enquiry: Enquiry) {
  const { RESEND_API_KEY, ENQUIRY_FROM, ENQUIRY_TO } = env;
  if (!RESEND_API_KEY || !ENQUIRY_FROM || !ENQUIRY_TO) return;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `tosap-enquiry/${enquiry.id}`,
      },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        from: ENQUIRY_FROM,
        to: [ENQUIRY_TO],
        reply_to: enquiry.email,
        subject: "New ToSap quote enquiry",
        text: [
          `Name: ${enquiry.name}`,
          `Email: ${enquiry.email}`,
          `Phone: ${enquiry.phone}`,
          `Service: ${enquiry.service}`,
          "",
          enquiry.message,
        ].join("\n"),
      }),
    });

    if (!response.ok) console.error("Enquiry notification rejected", enquiry.id, response.status);
  } catch {
    console.error("Enquiry notification failed", enquiry.id);
  }
}

export default {
  async fetch(request: Request, env: Env, context: WorkerContext) {
    const url = new URL(request.url);
    if (url.pathname !== enquiryPath) return reply({ error: "Not found." }, 404);
    if (request.method !== "POST") return reply({ error: "Method not allowed." }, 405, { Allow: "POST" });
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return reply({ error: "Invalid origin." }, 403);
    if (request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return reply({ error: "Expected a JSON enquiry." }, 415);
    }

    const enquiry = await readEnquiry(request).catch(() => null);
    if (!enquiry) return reply({ error: "Check the enquiry details and try again." }, 400);

    try {
      const result = await env.DB.prepare(
        `INSERT INTO enquiries (id, name, email, phone, service, message, privacy_accepted)
         VALUES (?, ?, ?, ?, ?, ?, 1) ON CONFLICT (id) DO NOTHING`,
      ).bind(enquiry.id, enquiry.name, enquiry.email, enquiry.phone, enquiry.service, enquiry.message).run();

      if (result.meta.changes > 0) context.waitUntil(notify(env, enquiry));
      return reply({ ok: true }, result.meta.changes > 0 ? 201 : 200);
    } catch {
      console.error("Enquiry could not be saved", enquiry.id);
      return reply({ error: "We couldn’t save your enquiry. Please try again." }, 503);
    }
  },
};
