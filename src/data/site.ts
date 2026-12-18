import { projectsData } from "./projects";

export const siteName = "ToSap Construction Services";

const pages = {
  "/": ["", "ToSap Construction Services provides construction and renovation services across London."],
  "/about": ["About Us", "Meet ToSap Construction Services and learn about our approach to building and renovation in London."],
  "/services": ["Our Services", "Explore ToSap’s construction services, including extensions, loft conversions, refurbishments and commercial building work."],
  "/projects": ["Our Portfolio", "Explore previous residential and commercial projects that ToSap’s owner worked on."],
  "/contact": ["Contact Us", "Contact ToSap Construction Services about your next construction or renovation project."],
  "/privacy-policy": ["Privacy Policy", "Privacy policy for ToSap Construction Services."],
};

export const siteRoutes = [
  ...Object.keys(pages),
  ...projectsData.map(({ id }) => `/projects/${id}`),
];

export function getPageMetadata(pathname: string) {
  const route = pathname.replace(/\/$/, "") || "/";
  const project = projectsData.find(({ id }) => route === `/projects/${id}`);
  const [label, description] = project
    ? [project.title, project.desc]
    : pages[route as keyof typeof pages] ?? pages["/"];

  return { title: label ? `${label} | ${siteName}` : siteName, description };
}

export function getSiteUrl(origin: string, base: string, pathname: string) {
  const route = pathname.replace(/^\/|\/$/g, "");
  return new URL(`${base}${route ? `${route}/` : ""}`, origin).href;
}
