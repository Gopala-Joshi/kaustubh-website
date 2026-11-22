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

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const article = await prisma.article.findUnique({
      where: { id },
      include: {
        edition: true,
        pages: {
          orderBy: { pageNumber: "asc" },
          include: { blocks: { orderBy: { order: "asc" } } },
        },
      },
    });

    if (!article) {
      return NextResponse.json({ error: "Article not found." }, { status: 404 });
    }

    return NextResponse.json({ article });
  } catch (err) {
    console.error("Get article error:", err);
    return NextResponse.json({ error: "Failed to load article." }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const updateData: Record<string, unknown> = {};
    if (typeof body.title === "string" && body.title.trim()) {
      updateData.title = body.title.trim();
    }
    if (typeof body.subtitle === "string") {
      updateData.subtitle = body.subtitle.trim() || null;
    }
    if (typeof body.excerpt === "string") {
      updateData.excerpt = body.excerpt.trim() || null;
    }
    if (typeof body.category === "string") {
      updateData.category = body.category.trim() || null;
    }
    if (typeof body.coverImageUrl === "string") {
      updateData.coverImageUrl = body.coverImageUrl.trim() || null;
    }

    if (body.edition === "PROFESSIONAL" || body.edition === "PERSONAL") {
      const edition = await prisma.journalEdition.upsert({
        where: { type: body.edition },
        update: {},
        create: {
          type: body.edition,
          title:
            body.edition === "PROFESSIONAL"
              ? "The Professional Journal"
              : "The Personal Journal",
        },
      });
      updateData.editionId = edition.id;
    }

    if (
      body.status === "DRAFT" ||
      body.status === "PUBLISHED" ||
      body.status === "ARCHIVED"
    ) {
      updateData.status = body.status;
      if (body.status === "PUBLISHED") {
        updateData.publishedAt = new Date();
      }
    }

    // If full canvas pages were sent from Studio, replace pages & blocks cleanly
    if (Array.isArray(body.pages)) {
      await prisma.editorialPage.deleteMany({ where: { articleId: id } });
      updateData.pages = {
        create: body.pages.map((page: any, pageIdx: number) => ({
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
      };
    }

    const article = await prisma.article.update({
      where: { id },
      data: updateData,
      include: {
        edition: true,
        pages: {
          orderBy: { pageNumber: "asc" },
          include: { blocks: { orderBy: { order: "asc" } } },
        },
      },
    });

    return NextResponse.json({ article });
  } catch (err) {
    console.error("Update article error:", err);
    return NextResponse.json(
      { error: "Failed to update article." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    await prisma.article.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("Delete article error:", err);
    return NextResponse.json(
      { error: "Failed to delete article." },
      { status: 500 },
    );
  }
}