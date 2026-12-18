import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Plugin } from "vite";
import { getPageMetadata, getSiteUrl, siteName, siteRoutes } from "../src/data/site";

function escapeMarkup(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export function siteOutput(base: string, siteUrl?: string): Plugin {
  return {
    name: "tosap-site-output",
    apply: "build",
    async writeBundle({ dir = "dist" }) {
      const index = await readFile(join(dir, "index.html"), "utf8");
      const preview = !siteUrl;
      const origin = siteUrl || "https://tosap.example";
      const urlFor = (route: string) => getSiteUrl(origin, base, route);
      const image = index.match(/property="og:image" content="([^"]+)"/)?.[1];
      const logo = index.match(/rel="icon"[^>]+href="([^"]+)"/)?.[1];

      await Promise.all(siteRoutes.map(async (route) => {
        const { title, description } = getPageMetadata(route);
        const url = escapeMarkup(urlFor(route));
        const schema = JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: siteName,
          url: urlFor("/"),
          logo: logo && new URL(logo, origin).href,
        }).replaceAll("<", "\\u003c");
        const metadata = preview
          ? '<meta name="robots" content="noindex" />'
          : `<link rel="canonical" href="${url}" />\n    <script type="application/ld+json">${schema}</script>`;
        let html = index
          .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeMarkup(title)}</title>`)
          .replace(/((?:name="description"|property="og:description") content=")[^"]*/g, (_, prefix) => prefix + escapeMarkup(description))
          .replace(/(property="og:title" content=")[^"]*/, (_, prefix) => prefix + escapeMarkup(title))
          .replace("<!-- site-metadata -->", () => metadata);
        if (siteUrl) {
          html = html
            .replace('property="og:url" content=""', () => `property="og:url" content="${url}"`)
            .replace(/(property="og:image" content=")[^"]*/, (_, prefix) => prefix + (image ? escapeMarkup(new URL(image, origin).href) : ""));
        }
        const directory = join(dir, route.slice(1));
        await mkdir(directory, { recursive: true });
        await writeFile(join(directory, "index.html"), html);
      }));

      const urls = siteRoutes.map((route) => `  <url><loc>${escapeMarkup(urlFor(route))}</loc></url>`);
      await writeFile(join(dir, "sitemap.xml"), [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls,
        "</urlset>",
        "",
      ].join("\n"));
      await writeFile(join(dir, "robots.txt"),
        `User-agent: *\nDisallow:\n${siteUrl ? `\nSitemap: ${urlFor("/")}sitemap.xml\n` : ""}`);
    },
  };
}
