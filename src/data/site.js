// Contact details and links used across the site. The CMS settings (contact, socials)
// override these at runtime through applySettings; these values are the built-in fallback.
export let PHONE_DISPLAY = "+234 703 864 9237";
export let PHONE_TEL = "+2347038649237";
export let EMAIL = "info@gojudesign.com";
export let CALENDLY_URL = "https://calendly.com/gojudesign-info/30min";
let WHATSAPP = "2347038649237";

export const whatsappLink = (text = "Hi Goju Design, I'd like to start a project.") =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

export let socials = {
  instagram: "https://www.instagram.com/goju_design",
  linkedin: "https://www.linkedin.com/company/gojudesign/",
};

// Applies the CMS "contact" and "socials" settings. Empty values keep the fallback.
export function applySettings(settings = {}) {
  const c = settings.contact || {};
  if (c.email) EMAIL = c.email;
  if (c.phone) {
    PHONE_DISPLAY = c.phone;
    PHONE_TEL = "+" + c.phone.replace(/[^\d]/g, "");
    WHATSAPP = c.phone.replace(/[^\d]/g, "");
  }
  if (c.calendly) CALENDLY_URL = c.calendly;
  if (settings.socials) socials = Object.fromEntries(Object.entries(settings.socials).filter(([, v]) => v));
}

export const jonzeeSocials = {
  tiktok: "https://www.tiktok.com/@jonzee_world",
  instagram: "https://www.instagram.com/jonzee_world",
};

export const navLinks = [
  { label: "Work", to: "/work" },
  { label: "Services", to: "/services" },
  { label: "Products", to: "/products" },
  { label: "Jonzee World", to: "/jonzee-world" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

// EmailJS account used by the previous site. Every form on the site sends
// through the same service and template, so new briefs land in the same inbox.
export const EMAILJS = {
  serviceId: "service_6fgbn7t",
  templateId: "template_jaxxv3c",
  autoReplyTemplateId: "template_5upzknj",
  publicKey: "2FrSyujfbTxDyjEJM",
};
