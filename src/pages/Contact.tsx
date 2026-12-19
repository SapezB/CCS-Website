import { useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  Phone,
  Mail,
  MapPin,
  Send,
} from "lucide-react";
import { Link } from "react-router-dom";
import { enquiryLimits, enquiryServices } from "../data/enquiries";

export const Contact = () => {
  const enquiriesEnabled = import.meta.env.VITE_ENABLE_ENQUIRIES === "true";
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);

  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const submission = useRef<{ details: string; id: string } | null>(null);
  const canSubmit = enquiriesEnabled && status !== "sending";

  async function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || !acceptedPrivacy) return;

    const form = event.currentTarget;
    const details = Object.fromEntries(new FormData(form));
    const snapshot = JSON.stringify(details);
    if (submission.current?.details !== snapshot) {
      submission.current = { details: snapshot, id: crypto.randomUUID() };
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, id: submission.current.id, acceptedPrivacy }),
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) {
        setStatus("error");
        return;
      }

      form.reset();
      submission.current = null;
      setAcceptedPrivacy(false);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="pt-20">
      {/* Header */}
      <section className="section-padding bg-stone-50">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h1 className="heading-serif text-5xl md:text-7xl mb-8 text-stone-900">
              Get in Touch
            </h1>
            <p className="text-stone-500 text-xl mb-12 leading-relaxed">
              Whether you’re curious about our services, need advice on your
              next project, or simply want to chat, we’re here to help.
            </p>

            <div className="space-y-8">
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center text-bronze shrink-0">
                  <MapPin size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-1">Our Office</h4>
                  <p className="text-stone-500">Office details coming soon</p>
                </div>
              </div>

              <div className="flex items-start gap-6">
                <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center text-bronze shrink-0">
                  <Phone size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-1">Call Us</h4>
                  <p className="text-stone-500">Phone number coming soon</p>
                </div>
              </div>

              <div className="flex items-start gap-6">
                <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center text-bronze shrink-0">
                  <Mail size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-1">Email Us</h4>
                  <p className="text-stone-500">Email address coming soon</p>
                </div>
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-limestone-surface p-8 md:p-12 rounded-3xl shadow-2xl border border-stone-100"
          >
            <h3 className="text-2xl font-bold mb-8">Request a Free Quote</h3>
            {!enquiriesEnabled && <p className="mb-6 text-stone-600">Online enquiries will open soon.</p>}
            <form
              onSubmit={submitEnquiry}
              method="POST"
              className="space-y-6"
            >
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="enquiry-name" className="block text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">
                    Full Name
                  </label>
                  <input
                    id="enquiry-name"
                    name="name"
                    maxLength={enquiryLimits.name}
                    type="text"
                    required
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg px-4 py-3 focus:outline-none focus:border-stone-900 transition-colors"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label htmlFor="enquiry-email" className="block text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">
                    Email Address
                  </label>
                  <input
                    id="enquiry-email"
                    name="email"
                    maxLength={enquiryLimits.email}
                    type="email"
                    required
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg px-4 py-3 focus:outline-none focus:border-stone-900 transition-colors"
                    placeholder="john@example.com"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="enquiry-phone" className="block text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">
                  Phone Number
                </label>
                <input
                  id="enquiry-phone"
                  name="phone"
                  maxLength={enquiryLimits.phone}
                  type="tel"
                  required
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg px-4 py-3 focus:outline-none focus:border-stone-900 transition-colors"
                  placeholder="Your phone number"
                />
              </div>
              <div>
                <label htmlFor="enquiry-service" className="block text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">
                  Service Required
                </label>
                <select
                  id="enquiry-service"
                  name="service"
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg px-4 py-3 focus:outline-none focus:border-stone-900 transition-colors appearance-none"
                >
                  {enquiryServices.map((service) => <option key={service}>{service}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="enquiry-message" className="block text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">
                  Project Details
                </label>
                <textarea
                  id="enquiry-message"
                  name="message"
                  maxLength={enquiryLimits.message}
                  rows={4}
                  required
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg px-4 py-3 focus:outline-none focus:border-stone-900 transition-colors"
                  placeholder="Tell us about your project..."
                ></textarea>
              </div>
              <div className="flex gap-3 items-start text-sm text-stone-500">
                <input
                  type="checkbox"
                  id="privacy"
                  checked={acceptedPrivacy}
                  onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-stone-300 text-stone-900 focus:ring-stone-900 cursor-pointer"
                  required
                />
                <label
                  htmlFor="privacy"
                  className="cursor-pointer leading-relaxed"
                >
                  This form collects personal information such as your name and
                  email, together with the other data fields so we can later
                  communicate with you appropriately. By submitting this form,
                  you agree to our{" "}
                  <Link
                    to="/privacy-policy"
                    className="text-stone-900 underline hover:text-stone-600 transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </label>
              </div>

              <button
                type="submit"
                disabled={!canSubmit}
                className={`w-full py-4 rounded-lg font-bold flex items-center justify-center gap-2 transition-all ${
                  canSubmit
                    ? "bg-stone-900 text-white hover:bg-stone-800"
                    : "bg-stone-200 text-stone-400 cursor-not-allowed"
                }`}
              >
                {status === "sending" ? "Sending…" : "Send Message"} <Send size={18} />
              </button>
              <div aria-live="polite">
                {status === "success" && <p>Your enquiry has been received.</p>}
                {status === "error" && <p>We couldn’t send your enquiry. Check your details and try again.</p>}
              </div>
            </form>
          </motion.div>
        </div>
      </section>
    </div>
  );
};
