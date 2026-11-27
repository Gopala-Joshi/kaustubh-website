import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import { getPublishedJournalEntries } from "@/lib/journal-server";

export const revalidate = 60;

export default async function JournalArchivePage() {
  const articles = await getPublishedJournalEntries();

  return (
    <>
      <Navbar />

      <main
        style={{
          minHeight: "100vh",
          background: "#f7f5f0",
          color: "#1c1b19",
          padding: "110px 48px 96px",
        }}
      >
        <div style={{ maxWidth: 1240, margin: "0 auto" }}>
          {/* Top Eyebrow */}
          <div
            style={{
              fontSize: 10,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#8c8377",
              marginBottom: 14,
            }}
          >
            THE JOURNAL &nbsp; ARCHIVE
          </div>

          {/* Heading + Back Link */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "baseline",
              justifyContent: "space-between",
              gap: 16,
              paddingBottom: 28,
              borderBottom: "1px solid rgba(28,27,25,0.12)",
              marginBottom: 42,
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
              <span style={{ fontSize: 11, color: "#8c8377" }}>01</span>
              <h1
                style={{
                  fontFamily: '"Playfair Display", Georgia, serif',
                  fontWeight: 400,
                  fontSize: "clamp(2.2rem, 3.6vw, 3.1rem)",
                  margin: 0,
                }}
              >
                All Articles
              </h1>
            </div>

            <Link
              href="/journal"
              style={{
                fontSize: 10,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                textDecoration: "none",
                color: "#1c1b19",
              }}
            >
              ↩ BACK TO JOURNAL
            </Link>
          </div>

          {/* Articles Grid */}
          {articles.length === 0 ? (
            <div
              style={{
                padding: "64px 24px",
                border: "1px solid rgba(28,27,25,0.12)",
                textAlign: "center",
                color: "#6e665c",
              }}
            >
              No published entries yet. Publish an article from Journal Studio
              to display it here.
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
                gap: "44px 36px",
              }}
            >
              {articles.map((article, idx) => {
                // Fallback to first IMAGE block if coverImageUrl is empty
                let cover = article.coverImageUrl;
                if (!cover && article.editorialPages) {
                  for (const page of article.editorialPages) {
                    const imgBlk = page.blocks.find(
                      (b) =>
                        b.type === "IMAGE" &&
                        typeof b.content?.imageUrl === "string" &&
                        b.content.imageUrl.trim(),
                    );
                    if (imgBlk) {
                      cover = imgBlk.content.imageUrl;
                      break;
                    }
                  }
                }

                const editionLabel =
                  article.category === "personal"
                    ? "PERSONAL NOTEBOOK"
                    : "PROFESSIONAL EDITION";

                const previewText = article.subtitle || article.excerpt;

                return (
                  <Link
                    key={article.id}
                    href={`/journal/${encodeURIComponent(article.slug || article.id)}?edition=${article.category}`}
                    style={{
                      textDecoration: "none",
                      color: "inherit",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    {/* Cover Frame (Full Color) */}
                    <div
                      style={{
                        width: "100%",
                        aspectRatio: "4 / 3",
                        background: "#eae4d8",
                        overflow: "hidden",
                        marginBottom: 16,
                        border: "1px solid rgba(28,27,25,0.08)",
                      }}
                    >
                      {cover ? (
                        <img
                          src={cover}
                          alt={article.title}
                          loading="lazy"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: '"Playfair Display", Georgia, serif',
                            fontSize: 18,
                            color: "#6e665c",
                            padding: 24,
                            textAlign: "center",
                          }}
                        >
                          {article.title}
                        </div>
                      )}
                    </div>

                    {/* Meta Row */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        fontSize: 9.5,
                        letterSpacing: "0.16em",
                        textTransform: "uppercase",
                        color: "#8c8377",
                        marginBottom: 10,
                      }}
                    >
                      <span>
                        {String(idx + 1).padStart(2, "0")} / {editionLabel}
                      </span>
                      <span>
                        {(article.dateLabel || "VOL. 01").toUpperCase()}
                      </span>
                    </div>

                    {/* Title + Arrow */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: 12,
                        marginBottom: 8,
                      }}
                    >
                      <h2
                        style={{
                          fontFamily: '"Playfair Display", Georgia, serif',
                          fontWeight: 400,
                          fontSize: 22,
                          margin: 0,
                          color: "#1c1b19",
                        }}
                      >
                        {article.title}
                      </h2>
                      <span style={{ fontSize: 14, color: "#6e665c" }}>↗</span>
                    </div>

                    {/* Clamped Preview */}
                    {previewText ? (
                      <p
                        style={{
                          fontSize: 13.5,
                          lineHeight: 1.6,
                          color: "#5c554c",
                          margin: 0,
                          display: "-webkit-box",
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {previewText}
                      </p>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </>
  );
}