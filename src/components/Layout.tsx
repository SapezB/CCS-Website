import React from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, Phone, MapPin } from "lucide-react";
import { getPageMetadata, getSiteUrl } from "../data/site";
import defaultHomeImg from "../images/home/home-image-1.jpg";
import logoImg from "../images/tosap-mark.png";
import fullLogoImg from "../images/tosap-logo.png";

export const Navbar = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const { pathname } = useLocation();
  const activePath = pathname.replace(/\/$/, "") || "/";

  const navItems = [
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about" },
    { name: "Services", path: "/services" },
    { name: "Projects", path: "/projects" },
    { name: "Contact", path: "/contact" },
    {
      name: "Customer Portal",
      path: "https://coconstruct.com/app/login",
      external: true,
    },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-nav">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center md:gap-6 lg:gap-10">
        <Link to="/" className="shrink-0">
          <img
            src={fullLogoImg}
            alt="ToSap Construction Services"
            className="h-[4.5rem] w-auto object-contain"
          />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex flex-1 items-center gap-5 whitespace-nowrap lg:gap-8">
          {navItems.map((item) =>
            item.external ? (
              <a
                key={item.name}
                href={item.path}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium transition-colors hover:text-stone-600 text-stone-500"
              >
                {item.name}
              </a>
            ) : (
              <Link
                key={item.path}
                to={item.path}
                className={`text-sm font-medium transition-colors hover:text-stone-600 ${activePath === item.path ? "text-stone-900 underline decoration-bronze decoration-2 underline-offset-8" : "text-stone-500"}`}
              >
                {item.name}
              </Link>
            ),
          )}
          <Link
            to="/contact"
            className="ml-auto bg-stone-900 text-white px-5 py-2.5 rounded text-sm font-semibold hover:bg-stone-800 transition-all"
          >
            Get a Quote
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button className="ml-auto md:hidden" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-limestone-surface border-b border-stone-200 overflow-hidden"
          >
            <div className="p-6 flex flex-col gap-4">
              {navItems.map((item) =>
                item.external ? (
                  <a
                    key={item.name}
                    href={item.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsOpen(false)}
                    className="text-lg font-medium text-stone-800"
                  >
                    {item.name}
                  </a>
                ) : (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsOpen(false)}
                    className="text-lg font-medium text-stone-800"
                  >
                    {item.name}
                  </Link>
                ),
              )}
              <Link
                to="/contact"
                onClick={() => setIsOpen(false)}
                className="bg-stone-900 text-white px-5 py-3 rounded font-semibold mt-2 text-center"
              >
                Get a Quote
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export const Footer = () => (
  <footer className="bg-stone-900 text-stone-50 pt-20 pb-10">
    <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
      <div className="lg:col-span-1">
        <div className="flex items-center gap-2 mb-6">
          <img
            src={logoImg}
            alt=""
            className="size-12 shrink-0 object-contain"
          />
          <span className="font-bold text-lg tracking-tight">ToSap Construction Services</span>
        </div>
        <p className="text-stone-300 text-sm leading-relaxed mb-6">
          Premium construction services in London. Crafting exceptional living
          spaces for over a decade with a focus on quality and client
          satisfaction.
        </p>
      </div>

      <div>
        <h4 className="font-bold uppercase text-xs tracking-widest mb-6 text-stone-50">
          Company
        </h4>
        <ul className="flex flex-col gap-4 text-sm text-stone-300">
          <li>
            <Link
              to="/about"
              className="hover:text-white transition-colors"
            >
              About Us
            </Link>
          </li>
          <li>
            <Link
              to="/services"
              className="hover:text-white transition-colors"
            >
              Services
            </Link>
          </li>
          <li>
            <Link
              to="/projects"
              className="hover:text-white transition-colors"
            >
              Projects
            </Link>
          </li>
          <li>
            <Link
              to="/contact"
              className="hover:text-white transition-colors"
            >
              Contact
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <h4 className="font-bold uppercase text-xs tracking-widest mb-6 text-stone-50">
          Legal
        </h4>
        <ul className="flex flex-col gap-4 text-sm text-stone-300">
          <li>
            <Link
              to="/privacy-policy"
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </Link>
          </li>
        </ul>
      </div>

      <div>
        <h4 className="font-bold uppercase text-xs tracking-widest mb-6 text-stone-50">
          Contact
        </h4>
        <ul className="flex flex-col gap-4 text-sm text-stone-300">
          <li className="flex items-start gap-3">
            <MapPin size={18} className="shrink-0 text-bronze-light" />
            <span>Office details coming soon</span>
          </li>
          <li className="flex items-center gap-3">
            <Phone size={18} className="shrink-0 text-bronze-light" />
            <span>Phone number coming soon</span>
          </li>
          <li className="mt-4">
            <a
              href="https://coconstruct.com/app/login"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-stone-200 text-stone-800 py-3 rounded font-semibold hover:bg-stone-300 transition-all text-center block"
            >
              Customer Portal
            </a>
          </li>
        </ul>
      </div>
    </div>

    <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-white/15 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-stone-300">
      <p>
        © {new Date().getFullYear()} ToSap Construction Services. All rights
        reserved.
      </p>
      <div className="flex gap-6">
        <span>FMB Member</span>
        <span>CITB Registered</span>
      </div>
    </div>
  </footer>
);

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { pathname } = useLocation();

  React.useEffect(() => {
    window.scrollTo(0, 0);
    const { title, description } = getPageMetadata(pathname);
    const siteUrl = import.meta.env.VITE_SITE_URL;
    document.title = title;

    const metadata = {
      'name="description"': description,
      'property="og:title"': title,
      'property="og:description"': description,
      'property="og:image"': new URL(defaultHomeImg, siteUrl || window.location.origin).href,
      'property="og:url"': siteUrl ? getSiteUrl(siteUrl, import.meta.env.BASE_URL, pathname) : "",
    };

    for (const [attribute, content] of Object.entries(metadata)) {
      document.head.querySelector(`meta[${attribute}]`)?.setAttribute("content", content);
    }

    if (siteUrl) {
      document.head.querySelector('link[rel="canonical"]')?.setAttribute("href", metadata['property="og:url"']);
    }
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
};
