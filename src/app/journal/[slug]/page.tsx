import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

function resolveFontFamily(font?: string) {
  if (font === "handwritten") return '"Caveat", cursive';
  if (font === "sans") return '"DM Sans", sans-serif';
  return '"Playfair Display", Georgia, serif';
}

export default async function PublicJournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const article = await prisma.article.findUnique({
    where: { slug },
    include: {
      edition: true,
      pages: {
        orderBy: { pageNumber: "asc" },
        include: { blocks: { orderBy: { order: "asc" } } },
      },
    },
  });

  if (!article || article.status !== "PUBLISHED") {
    notFound();
  }

  const leftPage = article.pages[0];
  const rightPage = article.pages[1];

  function renderPage(page: typeof leftPage, label: string) {
    if (!page) return null;
    return (
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "2 / 3",
          backgroundColor: page.backgroundColor || "#f4efe6",
          boxShadow: "0 18px 42px rgba(24,20,16,0.14)",
          overflow: "hidden",
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 10,
            left: 12,
            fontSize: 9,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "rgba(28,27,25,0.35)",
          }}
        >
          {label}
        </span>

        {page.blocks.map((block) => {
          const content = (block.content || {}) as {
            text?: string;
            imageUrl?: string;
          };
          const style = (block.style || {}) as {
            fontFamily?: string;
            fontSize?: number;
            textAlign?: "left" | "center" | "right";
            italic?: boolean;
            color?: string;
          };

          return (
            <div
              key={block.id}
              style={{
                position: "absolute",
                left: `${block.positionX}%`,
                top: `${block.positionY}%`,
                width: `${block.width}%`,
                height: `${block.height}%`,
                padding: block.type === "IMAGE" ? 0 : 4,
                boxSizing: "border-box",
                display: "flex",
                alignItems:
                  block.type === "DIVIDER" ? "center" : "flex-start",
              }}
            >
              {block.type === "IMAGE" && content.imageUrl ? (
                <img
                  src={content.imageUrl}
                  alt={article!.title}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              ) : block.type === "DIVIDER" ? (
                <div
                  style={{
                    width: "100%",
                    height: 1,
                    background: "rgba(28,27,25,0.35)",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    overflow: "hidden",
                    fontFamily: resolveFontFamily(style.fontFamily),
                    fontSize: `${style.fontSize || 15}px`,
                    fontStyle: style.italic ? "italic" : "normal",
                    textAlign: style.textAlign || "left",
                    color: style.color || "#1c1b19",
                    lineHeight:
                      style.fontFamily === "handwritten" ? 1.28 : 1.4,
                    whiteSpace: "pre-line",
                  }}
                >
                  {content.text}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f7f5f0",
        color: "#1c1b19",
        padding: "32px 24px 72px",
      }}
    >
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;500&display=swap"
      />

      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 28,
            paddingBottom: 14,
            borderBottom: "1px solid rgba(28,27,25,0.12)",
          }}
        >
          <Link
            href="/"
            style={{
              fontSize: 11,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              textDecoration: "none",
              color: "#1c1b19",
            }}
          >
            ← Back to Journal
          </Link>

          <span
            style={{
              fontSize: 10,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#6e665c",
            }}
          >
            {article.edition.title}
          </span>
        </div>

        <h1
          style={{
            fontFamily: '"Playfair Display", Georgia, serif',
            fontWeight: 400,
            fontSize: "clamp(1.8rem, 3vw, 2.6rem)",
            marginBottom: 24,
          }}
        >
          {article.title}
        </h1>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 6,
          }}
        >
          {renderPage(leftPage, "01")}
          {renderPage(rightPage, "02")}
        </div>
      </div>
    </main>
  );
}