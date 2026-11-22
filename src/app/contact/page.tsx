import Navbar from "@/components/layout/Navbar";
import ContactForm from "@/components/contact/ContactForm";
import { getSiteContent } from "@/lib/site-content";
import { Mail, Phone, ArrowUpRight } from "lucide-react";
import { SiInstagram, SiWhatsapp } from "@icons-pack/react-simple-icons";

export const dynamic = "force-dynamic";

function LinkedinIcon({ size = 17 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function XIcon({ size = 17 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.901 1.153h3.68l-8.04 9.186L24 22.847h-7.406l-5.8-7.584-6.617 7.584H.495l8.6-9.83L0 1.153h7.594l5.243 6.932zm-1.293 19.49h2.039L6.486 3.242H4.298z" />
    </svg>
  );
}

function resolveSocialHref(value: string, prefix: string) {
  const trimmed = (value || "").trim();
  if (!trimmed) return prefix;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${prefix}${trimmed.replace(/^\/+/, "")}`;
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams?: Promise<{ service?: string | string[] }>;
} = {}) {
  const [params, { contact }] = await Promise.all([
    searchParams ?? Promise.resolve({} as { service?: string | string[] }),
    getSiteContent(),
  ]);  const initialService = Array.isArray(params?.service)
    ? params.service[0]
    : params?.service || "";

  const headingLines = (contact.heading || "Let's Start a\nConversation.").split(
    "\n",
  );
  const firstLine = headingLines[0] || "Let's Start a";
  const secondLine = headingLines.slice(1).join(" ") || "Conversation.";

  const whatsappHref = resolveSocialHref(
    contact.whatsappUrl,
    "https://wa.me/",
  );
  const linkedinHref = resolveSocialHref(
    contact.linkedinUrl,
    "https://www.linkedin.com/in/",
  );
  const xHref = resolveSocialHref(contact.xUrl, "https://x.com/");
  const instagramHref = resolveSocialHref(
    contact.instagramUrl,
    "https://www.instagram.com/",
  );

  return (
    <>
      <Navbar />

      <main className="contact-page">
        <section className="contact-section">
          <div className="contact-topline">{contact.eyebrow}</div>

          <div className="contact-layout">
            {/* LEFT COLUMN */}
            <div className="contact-intro">
              <span className="contact-index">{contact.indexLabel}</span>

              <h1>
                {firstLine}
                <br />
                <em>{secondLine}</em>
              </h1>

              <p className="contact-description">{contact.description}</p>

              <div className="contact-information">
                <div className="contact-info-group">
                  <span className="contact-detail-label">CONTACT</span>

                  {/* Email */}
                  <a
                    className="contact-icon-link"
                    href={`mailto:${contact.email}`}
                  >
                    <Mail size={17} strokeWidth={1.5} />
                    <span>{contact.email}</span>
                    <ArrowUpRight size={14} />
                  </a>

                  {/* Phone */}
                  <a
                    className="contact-icon-link"
                    href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                  >
                    <Phone size={17} strokeWidth={1.5} />
                    <span>{contact.phone}</span>
                    <ArrowUpRight size={14} />
                  </a>

                  {/* WhatsApp */}
                  <a
                    className="contact-icon-link"
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <SiWhatsapp size={17} />
                    <span>WhatsApp</span>
                    <ArrowUpRight size={14} />
                  </a>
                </div>

                <div className="contact-info-group">
                  <span className="contact-detail-label">FOLLOW ME</span>

                  {/* LinkedIn */}
                  <a
                    className="contact-icon-link"
                    href={linkedinHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <LinkedinIcon size={17} />
                    <span>LinkedIn</span>
                    <ArrowUpRight size={14} />
                  </a>

                  {/* X */}
                  <a
                    className="contact-icon-link"
                    href={xHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <XIcon size={17} />
                    <span>X</span>
                    <ArrowUpRight size={14} />
                  </a>

                  {/* Instagram */}
                  <a
                    className="contact-icon-link"
                    href={instagramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <SiInstagram size={17} />
                    <span>Instagram</span>
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>

              <div className="contact-note">{contact.bottomTagline}</div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="contact-form-wrapper">
              <div className="contact-form-heading">{contact.formHeading}</div>

              <p className="contact-form-subtitle">{contact.formSubheading}</p>

              <ContactForm initialService={initialService} />
            </div>
          </div>

          <div className="contact-footer">
            <span>{contact.footerLeft}</span>
            <span>{contact.footerRight}</span>
          </div>
        </section>
      </main>
    </>
  );
}
