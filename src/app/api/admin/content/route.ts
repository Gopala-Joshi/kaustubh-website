import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export const DEFAULT_SITE_CONTENT: Record<string, Record<string, any>> = {
  home: {
    eyebrow: "ADVOCATE & COMMERCIAL COUNSEL",
    heading: "Law, Business, & Perspective.",
    subheading:
      "Advising founders, enterprises, and institutions on corporate structuring, commercial contracts, and dispute strategy.",
    primaryCtaLabel: "Read The Journal",
    secondaryCtaLabel: "Explore Practice",
  },
  about: {
    eyebrow: "ABOUT KAUSTUBH CHOUREY",
    heading: "Law, Business, & Perspective.",
    lead: "A commercial legal practice built on clarity, restraint, and long-term business judgment.",
    biography:
      "Kaustubh Chourey works closely with founders, operating teams, and corporate leadership to translate complex regulatory and contractual frameworks into decisive commercial action.\n\nBeyond transactional and advisory work, his writing explores the intersection of jurisprudence, institutional design, and personal reflection.",
    credentials:
      "Corporate & Commercial Law · Contract Architecture · Regulatory Advisory",
  },
  services: {
    eyebrow: "PRACTICE AREAS",
    heading: "Focused Counsel for Growing Enterprises.",
    intro:
      "Structured legal support designed to prevent friction before it becomes litigation.",
    items: [
      {
        title: "Corporate & Governance Advisory",
        description:
          "Entity structuring, founder agreements, board governance, and institutional compliance.",
      },
      {
        title: "Commercial Contracts & Transactions",
        description:
          "Drafting and negotiating high-stakes vendor, licensing, partnership, and investment documentation.",
      },
      {
        title: "Dispute Strategy & Risk Mitigation",
        description:
          "Pre-litigation resolution, regulatory representation, and protective commercial frameworks.",
      },
    ],
  },
  contact: {
    eyebrow: "GET IN TOUCH",
    heading: "Initiate a Conversation.",
    note: "For advisory inquiries, speaking invitations, or editorial correspondence.",
    email: "contact@kaustubhchourey.com",
    location: "India",
    linkedinUrl: "https://linkedin.com",
  },
};

const SECTION_LABELS: Record<string, string> = {
  home: "Home & Hero Section",
  about: "About Page Content",
  services: "Practice Areas & Services",
  contact: "Contact & Footer Details",
};

async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) return null;

  const admin = await prisma.adminUser.findUnique({
    where: { id: session.id },
    select: { id: true, isActive: true },
  });

  if (!admin || !admin.isActive) return null;
  return admin;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await prisma.siteContent.findMany({
      where: { group: "website_sections" },
    });

    const merged: Record<string, Record<string, any>> = structuredClone(
      DEFAULT_SITE_CONTENT,
    );

    for (const row of rows) {
      if (row.key && row.value && typeof row.value === "object") {
        merged[row.key] = {
          ...(merged[row.key] || {}),
          ...(row.value as Record<string, any>),
        };
      }
    }

    return NextResponse.json({ content: merged });
  } catch (err) {
    console.error("Load site content error:", err);
    return NextResponse.json(
      { error: "Failed to load site content." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { section, data } = body;

    if (
      !section ||
      typeof section !== "string" ||
      !data ||
      typeof data !== "object"
    ) {
      return NextResponse.json(
        { error: "Valid section and data payload are required." },
        { status: 400 },
      );
    }

    const saved = await prisma.siteContent.upsert({
      where: { key: section },
      update: {
        group: "website_sections",
        label: SECTION_LABELS[section] || section,
        value: data,
      },
      create: {
        key: section,
        group: "website_sections",
        label: SECTION_LABELS[section] || section,
        value: data,
      },
    });

    return NextResponse.json({ section: saved.key, data: saved.value });
  } catch (err) {
    console.error("Save site content error:", err);
    return NextResponse.json(
      { error: "Failed to save section content." },
      { status: 500 },
    );
  }
}