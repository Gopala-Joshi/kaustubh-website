import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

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

function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const articles = await prisma.article.findMany({
      orderBy: [{ createdAt: "desc" }],
      include: {
        edition: true,
        pages: {
          orderBy: { pageNumber: "asc" },
          include: {
            blocks: { orderBy: { order: "asc" } },
          },
        },
      },
    });

    return NextResponse.json({ articles });
  } catch (err) {
    console.error("List articles error:", err);
    return NextResponse.json(
      { error: "Failed to load articles." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      edition = "PROFESSIONAL",
      title,
      subtitle,
      excerpt,
      category,
      coverImageUrl,
      status = "DRAFT",
      pages = [],
    } = body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { error: "Article title is required." },
        { status: 400 },
      );
    }

    const journalEdition = await prisma.journalEdition.upsert({
      where: { type: edition === "PERSONAL" ? "PERSONAL" : "PROFESSIONAL" },
      update: {},
      create: {
        type: edition === "PERSONAL" ? "PERSONAL" : "PROFESSIONAL",
        title:
          edition === "PERSONAL"
            ? "The Personal Journal"
            : "The Professional Journal",
      },
    });

    const baseSlug = slugify(title) || `entry-${Date.now()}`;
    const existingSlug = await prisma.article.findUnique({
      where: { slug: baseSlug },
    });
    const finalSlug = existingSlug
      ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`
      : baseSlug;

    const article = await prisma.article.create({
      data: {
        editionId: journalEdition.id,
        slug: finalSlug,
        title: title.trim(),
        subtitle: subtitle?.trim() || null,
        excerpt: excerpt?.trim() || null,
        category: category?.trim() || null,
        coverImageUrl: coverImageUrl?.trim() || null,
        status: status === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
        publishedAt: status === "PUBLISHED" ? new Date() : null,
        pages: {
          create: pages.map((page: any, pageIdx: number) => ({
            pageNumber: pageIdx + 1,
            layoutKey: page.layoutKey || "canvas-freeform",
            backgroundColor: page.backgroundColor || "#f4efe6",
            blocks: {
              create: (page.blocks || []).map((blk: any, blkIdx: number) => ({
                type: blk.type || "TEXT",
                order: blkIdx,
                content: blk.content || {},
                style: blk.style || {},
                positionX: typeof blk.x === "number" ? blk.x : 8,
                positionY: typeof blk.y === "number" ? blk.y : 10,
                width: typeof blk.w === "number" ? blk.w : 84,
                height: typeof blk.h === "number" ? blk.h : 20,
              })),
            },
          })),
        },
      },
      include: {
        edition: true,
        pages: {
          orderBy: { pageNumber: "asc" },
          include: { blocks: { orderBy: { order: "asc" } } },
        },
      },
    });

    return NextResponse.json({ article }, { status: 201 });
  } catch (err) {
    console.error("Create article error:", err);
    return NextResponse.json(
      { error: "Failed to save article." },
      { status: 500 },
    );
  }
}