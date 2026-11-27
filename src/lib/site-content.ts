import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

export type ServicePracticeItem = {
  number: string;
  title: string;
  summary: string;
  href?: string;
};

export type SiteContentMap = {
  home: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    heroImageUrl: string;
    bottomLeftLabel: string;
    scrollLabel: string;
  };
  about: {
    eyebrow: string;
    indexLabel: string;
    heading: string;
    description: string;
    educationLabel: string;
    educationText: string;
    experienceLabel: string;
    experienceText: string;
    quote: string;
  };
  services: {
    eyebrow: string;
    indexLabel: string;
    heading: string;
    items: ServicePracticeItem[];
    bottomLeftLabel: string;
    bottomRightLabel: string;
  };
  journal: {
    heading: string;
    subtitle: string;
    ctaLabel: string;
  };
  contact: {
    eyebrow: string;
    indexLabel: string;
    heading: string;
    description: string;
    email: string;
    phone: string;
    whatsappUrl: string;
    linkedinUrl: string;
    xUrl: string;
    instagramUrl: string;
    formHeading: string;
    formSubheading: string;
    formButtonLabel: string;
    formDisclaimer: string;
    bottomTagline: string;
    footerLeft: string;
    footerRight: string;
  };
};

export const DEFAULT_SITE_CONTENT: SiteContentMap = {
  home: {
    eyebrow: "CORPORATE LAWYER · INDIA",
    heading: "Hey, I'm\nKaustubh Chourey.",
    subtitle: "Corporate Lawyer.",
    heroImageUrl: "",
    bottomLeftLabel: "INDEPENDENT LEGAL PRACTICE",
    scrollLabel: "SCROLL TO EXPLORE ↓",
  },
  about: {
    eyebrow: "ABOUT ME",
    indexLabel: "01 / ABOUT",
    heading: "LAW, BUSINESS &\nPERSPECTIVE.",
    description:
      "An approach to law shaped by clarity, commercial understanding, and a considered view of the bigger picture.",
    educationLabel: "EDUCATION",
    educationText: "Legal education and\nacademic qualifications.",
    experienceLabel: "EXPERIENCE",
    experienceText: "Corporate and commercial\nlegal practice.",
    quote: "Good counsel begins with seeing\nthe whole picture.",
  },
  services: {
    eyebrow: "SERVICES",
    indexLabel: "01",
    heading: "Practice Areas",
    items: [
      {
        number: "01",
        title: "Corporate & Commercial Advisory",
        summary:
          "Strategic counsel on day-to-day corporate governance and commercial operations.",
      },
      {
        number: "02",
        title: "Mergers & Acquisitions",
        summary:
          "End-to-end structuring, due diligence, and transaction execution.",
      },
      {
        number: "03",
        title: "Contracts & Agreements",
        summary:
          "Precision drafting and negotiation for high-value commercial relationships.",
      },
      {
        number: "04",
        title: "Business Structuring",
        summary:
          "Entity formation, founder frameworks, and scalable organizational architecture.",
      },
      {
        number: "05",
        title: "Regulatory & Compliance",
        summary:
          "Proactive regulatory navigation and institutional risk mitigation.",
      },
    ],
    bottomLeftLabel: "LEGAL COUNSEL · COMMERCIAL PERSPECTIVE",
    bottomRightLabel: "INDIA",
  },
  journal: {
    heading: "The Journal",
    subtitle:
      "A collection of professional and personal thoughts, ideas and perspectives.",
    ctaLabel: "EXPLORE ALL ARTICLES",
  },
  contact: {
    eyebrow: "CONTACT",
    indexLabel: "01 / GET IN TOUCH",
    heading: "Let's Start a\nConversation.",
    description:
      "Have a legal query or a business matter to discuss? Reach out directly or send an enquiry using the form.",
    email: "contact@kaustubhchourey.com",
    phone: "+91 00000 00000",
    whatsappUrl: "https://wa.me/",
    linkedinUrl: "https://linkedin.com",
    xUrl: "https://x.com",
    instagramUrl: "https://instagram.com",
    formHeading: "Send an Enquiry",
    formSubheading: "Tell me a little about what you need.",
    formButtonLabel: "Send Enquiry",
    formDisclaimer: "Your information will be treated with discretion.",
    bottomTagline: "LEGAL COUNSEL · COMMERCIAL PERSPECTIVE",
    footerLeft: "KAUSTUBH CHOUREY",
    footerRight: "INDEPENDENT LEGAL PRACTICE · INDIA",
  },
};

const fetchSiteContentCached = unstable_cache(
  async (): Promise<SiteContentMap> => {
    const merged = structuredClone(DEFAULT_SITE_CONTENT);
    const rows = await prisma.siteContent.findMany({
      where: { group: "website_sections" },
    });

    for (const row of rows) {
      const sectionKey = row.key as keyof SiteContentMap;
      if (merged[sectionKey] && row.value && typeof row.value === "object") {
        const incoming = row.value as Record<string, any>;

        if (sectionKey === "services" && Array.isArray(incoming.items)) {
          incoming.items = incoming.items.map((item: any, idx: number) => ({
            number:
              typeof item?.number === "string" && item.number.trim()
                ? item.number
                : String(idx + 1).padStart(2, "0"),
            title: typeof item?.title === "string" ? item.title : "",
            summary:
              typeof item?.summary === "string"
                ? item.summary
                : typeof item?.description === "string"
                  ? item.description
                  : "",
            href: typeof item?.href === "string" ? item.href : "",
          }));
        }

        merged[sectionKey] = {
          ...merged[sectionKey],
          ...incoming,
        } as any;
      }
    }

    return merged;
  },
  ["site-content-sections"],
  { revalidate: 60, tags: ["site-content"] },
);

export async function getSiteContent(): Promise<SiteContentMap> {
  try {
    return await fetchSiteContentCached();
  } catch {
    return structuredClone(DEFAULT_SITE_CONTENT);
  }
}