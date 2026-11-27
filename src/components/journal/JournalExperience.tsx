"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GrabfoldBook } from "grabfold/react";
import {
  JOURNAL_DEMO_ENTRIES,
  type EditorialPageData,
  type JournalEdition,
  type JournalEntry,
} from "@/lib/journal-data";

export type JournalExperienceProps = {
  entries?: JournalEntry[];
  professionalIntroduction?: string;
  personalIntroduction?: string;
  embedded?: boolean;
};

type PageRef =
  | {
      kind: "cover";
      side: "front" | "back";
      face: "inside" | "outside";
    }
  | {
      kind: "front" | "back";
      sheet: number;
    };

type TocItem = {
  number: string;
  title: string;
  subtitle?: string;
  slug: string;
  targetPosition: number;
};

const BOOK_CANVAS_STYLE = { width: "100%", height: "100%" } as const;

const COVER_SURFACE_STYLE: CSSProperties = {
  backgroundColor: "#2d3035",
  backgroundImage: "none",
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function DriedFlowerSprig() {
  return (
    <svg
      className="jp-dried-sprig"
      viewBox="0 0 90 120"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M36 112C42 84 48 56 54 20"
        stroke="#7D6B55"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M52 110C46 82 38 58 28 32"
        stroke="#7D6B55"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
      <path
        d="M44 76C54 62 62 50 70 36"
        stroke="#7D6B55"
        strokeWidth="1"
        strokeLinecap="round"
      />
      {[
        [54, 18],
        [47, 25],
        [61, 24],
        [28, 30],
        [21, 38],
        [35, 37],
        [70, 34],
        [64, 27],
        [76, 41],
        [45, 44],
      ].map(([cx, cy], i) => (
        <g key={i} transform={`translate(${cx}, ${cy})`}>
          <circle cx="0" cy="0" r="4.4" fill="#E6D5B8" />
          <circle cx="0" cy="0" r="1.8" fill="#6F5B43" />
        </g>
      ))}
    </svg>
  );
}

function buildEditorialPages(
  edition: JournalEdition,
  entries: JournalEntry[],
  introduction: string,
): {
  pages: EditorialPageData[];
  tocItems: TocItem[];
  pageSlugMap: Record<number, { slug: string; title: string }>;
} {
  const isPersonal = edition === "personal";
  const rawPages: Omit<EditorialPageData, "pageNumber">[] = [];
  const tocItems: TocItem[] = [];
  const pageSlugMap: Record<number, { slug: string; title: string }> = {};

  rawPages.push({
    id: `${edition}-toc`,
    layoutKey: "editorial-toc",
    blocks: [
      {
        id: `${edition}-toc-meta`,
        type: "TEXT",
        order: 0,
        content: {
          kicker: isPersonal
            ? "PERSONAL NOTEBOOK · VOL. 01"
            : "LEGAL THOUGHTS · VOL. 01",
          date: "INDEX",
        },
      },
      {
        id: `${edition}-toc-heading`,
        type: "HEADING",
        order: 1,
        content: {
          text: isPersonal ? "Notes & Reflections." : "Table of Contents.",
          subtitle: introduction,
        },
      },
    ],
  });

  entries.forEach((entry, idx) => {
    const startPageIndex = rawPages.length;
    const targetPosition =
      startPageIndex === 0 ? -1 : Math.floor((startPageIndex - 1) / 2);

    const issueNo = String(idx + 1).padStart(2, "0");
    const resolvedSlug = entry.slug ?? entry.id;

    tocItems.push({
      number: issueNo,
      title: entry.title,
      subtitle: entry.subtitle || entry.dateLabel || undefined,
      slug: resolvedSlug,
      targetPosition,
    });

    if (entry.editorialPages && entry.editorialPages.length > 0) {
      entry.editorialPages.forEach((cmsPage) => {
        pageSlugMap[rawPages.length] = {
          slug: resolvedSlug,
          title: entry.title,
        };
        rawPages.push({ ...cmsPage });
      });
      return;
    }

    if (isPersonal) {
      pageSlugMap[rawPages.length] = { slug: resolvedSlug, title: entry.title };
      rawPages.push({
        id: `${entry.id}-personal-left`,
        layoutKey: "personal-diary-left",
        blocks: [
          {
            id: `${entry.id}-pdl-writing`,
            type: "TEXT",
            order: 0,
            content: {
              kicker: "Dear Journal,",
              date: entry.dateLabel || "14 April, 2025",
              paragraphs: entry.excerpt
                ? [entry.excerpt]
                : [
                    "Some days feel heavier than others. Today was one of them — a mix of ambition, exhaustion, and quiet gratitude.",
                    "I'm learning to slow down, to appreciate the little things, and to trust the process.",
                  ],
              signature: entry.signature || "Goodnight,\nK.",
            },
          },
        ],
      });

      pageSlugMap[rawPages.length] = { slug: resolvedSlug, title: entry.title };
      rawPages.push({
        id: `${entry.id}-personal-right`,
        layoutKey: "personal-diary-right",
        blocks: [
          {
            id: `${entry.id}-pdr-photo`,
            type: "IMAGE",
            order: 0,
            content: {
              imageUrl:
                entry.coverImageUrl ||
                "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
              altText: entry.title,
            },
          },
          {
            id: `${entry.id}-pdr-quote`,
            type: "QUOTE",
            order: 1,
            content: {
              text:
                entry.quote || "A peaceful mind\nbuilds a beautiful life.",
            },
          },
        ],
      });
    } else {
      pageSlugMap[rawPages.length] = { slug: resolvedSlug, title: entry.title };
      rawPages.push({
        id: `${entry.id}-lead`,
        layoutKey: "editorial-hero-left",
        blocks: [
          {
            id: `${entry.id}-lead-meta`,
            type: "TEXT",
            order: 0,
            content: {
              kicker: entry.publishedAt || "LEGAL THOUGHTS",
              date: entry.dateLabel || `VOL. 01 · NO. ${issueNo}`,
            },
          },
          {
            id: `${entry.id}-lead-heading`,
            type: "HEADING",
            order: 1,
            content: {
              text: entry.title,
              subtitle:
                entry.subtitle ||
                "On justice, restraint, and what truly lasts.",
            },
          },
          {
            id: `${entry.id}-lead-excerpt`,
            type: "TEXT",
            order: 2,
            content: {
              paragraphs: entry.excerpt ? [entry.excerpt] : [],
            },
          },
        ],
      });

      pageSlugMap[rawPages.length] = { slug: resolvedSlug, title: entry.title };
      rawPages.push({
        id: `${entry.id}-visual`,
        layoutKey: "editorial-photo-right",
        blocks: [
          {
            id: `${entry.id}-visual-img`,
            type: "IMAGE",
            order: 0,
            content: {
              imageUrl:
                entry.coverImageUrl ||
                "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=80",
              altText: entry.title,
            },
          },
          {
            id: `${entry.id}-visual-quote`,
            type: "QUOTE",
            order: 1,
            content: {
              text:
                entry.quote || "Justice is not a principle, but a practice.",
            },
          },
        ],
      });
    }
  });

  if (!isPersonal) {
    rawPages.push({
      id: "professional-closing",
      layoutKey: "closing",
      blocks: [
        {
          id: "pro-closing-block",
          type: "TEXT",
          order: 0,
          content: {
            kicker: "COLOPHON",
            text: "Ideas are the beginning of every conversation.",
          },
        },
      ],
    });
  }

  const pages = rawPages.map((page, index) => ({
    ...page,
    pageNumber: index + 1,
  }));

  return { pages, tocItems, pageSlugMap };
}

function CoverContent({
  edition,
  back = false,
}: {
  edition: JournalEdition;
  back?: boolean;
}) {
  const personal = edition === "personal";

  if (back) {
    return (
      <div
        className="journal-cover-content journal-back-cover-content"
        style={COVER_SURFACE_STYLE}
      >
        <strong>KC.</strong>
        <small>VOL. 01</small>
      </div>
    );
  }

  return (
    <div className="journal-cover-content" style={COVER_SURFACE_STYLE}>
      <span className="journal-cover-author">VOL. 01</span>

      <div className="journal-cover-title">
        <span>THE</span>
        <strong>{personal ? "PERSONAL" : "PROFESSIONAL"}</strong>
        <em>JOURNAL</em>
      </div>

      <div className="journal-cover-footer">
        <span>
          {personal
            ? "THOUGHTS · NOTES · LIFE"
            : "LAW · BUSINESS · PERSPECTIVES"}
        </span>
      </div>
    </div>
  );
}

function ReadFullArticlePill({
  slug,
  title,
  onOpenArticle,
}: {
  slug?: string;
  title?: string;
  onOpenArticle: (slug: string, title?: string) => void;
}) {
  const firedRef = useRef(false);

  if (!slug) return null;

  const triggerOpen = (e: React.SyntheticEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (firedRef.current) return;
    firedRef.current = true;
    onOpenArticle(slug, title);
    setTimeout(() => {
      firedRef.current = false;
    }, 800);
  };

  return (
    <button
      type="button"
      onPointerDown={triggerOpen}
      onClick={triggerOpen}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "5px 11px",
        backgroundColor: "#1c1b19",
        color: "#f7f5f0",
        border: "1px solid #1c1b19",
        fontFamily: '"DM Sans", sans-serif',
        fontSize: 9.5,
        fontWeight: 500,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        cursor: "pointer",
        lineHeight: 1,
        whiteSpace: "nowrap",
      }}
    >
      <span>Read Full Article</span>
      <span aria-hidden="true">→</span>
    </button>
  );
}

function JournalPageContent({
  page,
  edition,
  pages,
  tocItems,
  pageSlugMap,
  onSelectToc,
  onOpenArticle,
}: {
  page: PageRef;
  edition: JournalEdition;
  pages: EditorialPageData[];
  tocItems: TocItem[];
  pageSlugMap: Record<number, { slug: string; title: string }>;
  onSelectToc: (targetPosition: number) => void;
  onOpenArticle: (slug: string, title?: string) => void;
}) {
  const isPersonal = edition === "personal";

  if (page.kind === "cover") {
    if (page.side === "front" && page.face === "outside") {
      return <CoverContent edition={edition} />;
    }

    if (page.side === "back" && page.face === "outside") {
      return <CoverContent edition={edition} back />;
    }

    return (
      <div
        className={`journal-endpaper ${
          page.side === "back" ? "journal-final-endpaper" : ""
        }`}
        style={COVER_SURFACE_STYLE}
      >
        <span>
          {page.side === "front"
            ? isPersonal
              ? "THOUGHTS · REFLECTIONS · DREAMS"
              : "AN OPEN COLLECTION"
            : "END OF VOLUME"}
        </span>
      </div>
    );
  }

  const pageIndex = page.sheet * 2 + (page.kind === "back" ? 1 : 0);
  const record = pages[pageIndex];
  const totalPages = pages.length;
  const isRightPage = page.kind === "back";
  const articleMeta = pageSlugMap[pageIndex];

  if (!record) {
    return (
      <div
        className={`jp-sheet ${
          isRightPage ? "jp-page-right" : "jp-page-left"
        }`}
        aria-hidden="true"
      />
    );
  }

  const orderedBlocks = [...record.blocks].sort((a, b) => a.order - b.order);

  // =========================================================================
  // OPENING TABLE OF CONTENTS PAGE
  // =========================================================================
  if (record.layoutKey === "editorial-toc") {
    const meta = orderedBlocks[0];
    const heading = orderedBlocks.find((b) => b.type === "HEADING");

    return (
      <article
        className={`jp-sheet jp-editorial-sheet ${
          isRightPage ? "jp-page-right" : "jp-page-left"
        }`}
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "28px 26px 22px",
        }}
      >
        <div>
          <div className="jp-micro-header">
            <span>{meta?.content.kicker}</span>
            <span>{meta?.content.date}</span>
          </div>

          <h2
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontWeight: 500,
              fontSize: "clamp(1.35rem, 2vw, 1.75rem)",
              lineHeight: 1.15,
              color: "#1c1b19",
              margin: "14px 0 8px",
            }}
          >
            {heading?.content.text}
          </h2>

          {heading?.content.subtitle ? (
            <p
              style={{
                fontSize: "12.5px",
                lineHeight: 1.5,
                color: "#5c554c",
                margin: "0 0 14px",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {heading.content.subtitle}
            </p>
          ) : null}

          <div
            style={{
              height: 1,
              background: "rgba(28, 27, 25, 0.16)",
              marginBottom: 12,
            }}
          />

          {tocItems.length === 0 ? (
            <p style={{ fontSize: 12.5, color: "#7a7267" }}>
              No published entries in this edition yet.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {tocItems.slice(0, 7).map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onSelectToc(item.targetPosition);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectToc(item.targetPosition);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: "7px 4px",
                    background: "transparent",
                    border: "none",
                    borderBottom: "1px solid rgba(28, 27, 25, 0.09)",
                    textAlign: "left",
                    cursor: "pointer",
                    color: "#1c1b19",
                  }}
                >
                  <span
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      gap: 10,
                      minWidth: 0,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 10,
                        letterSpacing: "0.14em",
                        color: "#8c8377",
                        flexShrink: 0,
                      }}
                    >
                      {item.number}
                    </span>
                    <span
                      style={{
                        fontFamily: '"Playfair Display", Georgia, serif',
                        fontSize: 14,
                        lineHeight: 1.25,
                        color: "#1c1b19",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.title}
                    </span>
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      color: "#8c8377",
                      flexShrink: 0,
                    }}
                  >
                    →
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <footer
          className="jp-page-footer"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: 10,
          }}
        >
          <span className="jp-page-num">
            {String(record.pageNumber).padStart(2, "0")} /{" "}
            {String(totalPages).padStart(2, "0")}
          </span>
          <Link
            href="/journal/archive"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            style={{
              fontSize: 9.5,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "#6e665c",
              textDecoration: "none",
            }}
          >
            FULL ARCHIVE ↗
          </Link>
        </footer>
      </article>
    );
  }

  // =========================================================================
  // CANVAS FREEFORM (Studio CMS spreads)
  // =========================================================================
  if (record.layoutKey === "canvas-freeform") {
    return (
      <article
        className={`jp-sheet ${isRightPage ? "jp-page-right" : "jp-page-left"}`}
        style={{
          position: "relative",
          backgroundColor: record.backgroundColor || "#f4efe6",
          padding: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {orderedBlocks.map((blk) => {
          const st = (blk.style || {}) as Record<string, any>;
          const ct = (blk.content || {}) as Record<string, any>;
          const fontFam =
            st.fontFamily === "handwritten"
              ? '"Caveat", cursive'
              : st.fontFamily === "sans"
                ? '"DM Sans", sans-serif'
                : '"Playfair Display", Georgia, serif';

          return (
            <div
              key={blk.id}
              style={{
                position: "absolute",
                left: `${blk.positionX ?? 8}%`,
                top: `${blk.positionY ?? 8}%`,
                width: `${blk.width ?? 84}%`,
                height: `${blk.height ?? 20}%`,
                overflow: "hidden",
              }}
            >
              {blk.type === "IMAGE" ? (
                <img
                  src={ct.imageUrl}
                  alt={ct.altText || ""}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    filter: isPersonal
                      ? "sepia(15%)"
                      : "grayscale(100%) contrast(1.05)",
                  }}
                />
              ) : blk.type === "DIVIDER" ? (
                <div
                  style={{
                    width: "100%",
                    height: 1,
                    background: "rgba(28,27,25,0.32)",
                  }}
                />
              ) : (
                <div
                  style={{
                    fontFamily: fontFam,
                    fontSize: `${st.fontSize || 14}px`,
                    fontStyle: st.italic ? "italic" : "normal",
                    textAlign: st.textAlign || "left",
                    color: st.color || "#1c1b19",
                    lineHeight: st.fontFamily === "handwritten" ? 1.28 : 1.42,
                    whiteSpace: "pre-line",
                  }}
                >
                  {ct.text}
                </div>
              )}
            </div>
          );
        })}

        {isRightPage && articleMeta?.slug ? (
          <div
            style={{
              marginTop: "auto",
              padding: "0 18px 16px",
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <ReadFullArticlePill
              slug={articleMeta.slug}
              title={articleMeta.title}
              onOpenArticle={onOpenArticle}
            />
          </div>
        ) : null}
      </article>
    );
  }

  // =========================================================================
  // PERSONAL DIARY — LEFT PAGE
  // =========================================================================
  if (record.layoutKey === "personal-diary-left") {
    const writing = orderedBlocks[0]?.content ?? {};

    return (
      <article
        className={`jp-sheet jp-diary-sheet ${
          isRightPage ? "jp-page-right" : "jp-page-left"
        }`}
      >
        <div className="jp-diary-top-row">
          <span className="jp-diary-salutation">
            {writing.kicker || "Dear Journal,"}
          </span>
          <span className="jp-diary-date">
            {writing.date || "14 April, 2025"}
          </span>
        </div>

        <div className="jp-diary-body">
          {writing.paragraphs?.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="jp-diary-bottom-row">
          <div className="jp-diary-signoff-block">
            <div className="jp-diary-signoff">
              {(writing.signature || "Goodnight,\nK.")
                .split("\n")
                .map((line, i) => (
                  <span key={i}>{line}</span>
                ))}
              <span className="jp-diary-sign-line" aria-hidden="true" />
            </div>
            <span className="jp-diary-page-num">
              {String(record.pageNumber).padStart(2, "0")} /{" "}
              {String(totalPages).padStart(2, "0")}
            </span>
          </div>

          <DriedFlowerSprig />
        </div>
      </article>
    );
  }

  // =========================================================================
  // PERSONAL DIARY — RIGHT PAGE
  // =========================================================================
  if (record.layoutKey === "personal-diary-right") {
    const photo = orderedBlocks[0]?.content ?? {};
    const quote = orderedBlocks[1]?.content ?? {};

    return (
      <article
        className={`jp-sheet jp-diary-sheet jp-diary-right-sheet ${
          isRightPage ? "jp-page-right" : "jp-page-left"
        }`}
      >
        <div className="jp-diary-polaroid-stage">
          {photo.imageUrl ? (
            <figure className="jp-diary-polaroid">
              <span className="jp-diary-tape" aria-hidden="true" />
              <div className="jp-diary-photo-box">
                <img
                  src={photo.imageUrl}
                  alt={photo.altText || "Personal memory"}
                  loading="lazy"
                />
              </div>
            </figure>
          ) : null}
        </div>

        <div className="jp-diary-quote-stage">
          <p className="jp-diary-quote">
            {quote.text || "A peaceful mind\nbuilds a beautiful life."}
          </p>
          <span className="jp-diary-quote-line" aria-hidden="true" />
        </div>

        <div
          style={{
            marginTop: "auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <ReadFullArticlePill
            slug={articleMeta?.slug}
            title={articleMeta?.title}
            onOpenArticle={onOpenArticle}
          />
          <span className="jp-diary-starburst" aria-hidden="true">
            ✳
          </span>
        </div>
      </article>
    );
  }

  // =========================================================================
  // PROFESSIONAL EDITION PAGES
  // =========================================================================
  if (record.layoutKey === "editorial-hero-left") {
    const metaBlock = orderedBlocks[0];
    const headingBlock = orderedBlocks.find((b) => b.type === "HEADING");
    const bodyBlock = orderedBlocks.find(
      (b, i) => b.type === "TEXT" && i > 0,
    );

    return (
      <article
        className={`jp-sheet jp-editorial-sheet ${
          isRightPage ? "jp-page-right" : "jp-page-left"
        }`}
      >
        <div className="jp-micro-header">
          <span>{metaBlock?.content.kicker}</span>
          <span>{metaBlock?.content.date}</span>
        </div>

        <div className="jp-ed-hero-main">
          {headingBlock ? (
            <>
              <h2 className="jp-ed-title">{headingBlock.content.text}</h2>
              {headingBlock.content.subtitle ? (
                <p className="jp-ed-subtitle">
                  {headingBlock.content.subtitle}
                </p>
              ) : null}
            </>
          ) : null}

          <div className="jp-ed-hairline" />

          {bodyBlock ? (
            <div className="jp-ed-lead-copy">
              {bodyBlock.content.paragraphs?.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          ) : null}
        </div>

        <footer className="jp-page-footer">
          <span className="jp-page-num">
            {String(record.pageNumber).padStart(2, "0")} /{" "}
            {String(totalPages).padStart(2, "0")}
          </span>
        </footer>
      </article>
    );
  }

  if (record.layoutKey === "editorial-photo-right") {
    const imgBlock = orderedBlocks.find((b) => b.type === "IMAGE");
    const quoteBlock = orderedBlocks.find((b) => b.type === "QUOTE");

    return (
      <article
        className={`jp-sheet jp-editorial-sheet ${
          isRightPage ? "jp-page-right" : "jp-page-left"
        }`}
      >
        {imgBlock ? (
          <figure className="jp-ed-photo-frame">
            <img
              src={imgBlock.content.imageUrl}
              alt={imgBlock.content.altText || "Editorial photograph"}
              loading="lazy"
            />
          </figure>
        ) : null}

        {quoteBlock ? (
          <blockquote className="jp-ed-pullquote">
            “{quoteBlock.content.text}”
          </blockquote>
        ) : null}

        <footer
          className="jp-page-footer"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span className="jp-page-num">
            {String(record.pageNumber).padStart(2, "0")} /{" "}
            {String(totalPages).padStart(2, "0")}
          </span>
          <ReadFullArticlePill
            slug={articleMeta?.slug}
            title={articleMeta?.title}
            onOpenArticle={onOpenArticle}
          />
        </footer>
      </article>
    );
  }

  const block = orderedBlocks[0];
  return (
    <article
      className={`jp-sheet jp-editorial-sheet jp-layout-closing ${
        isRightPage ? "jp-page-right" : "jp-page-left"
      }`}
    >
      <span className="jp-closing-kicker">{block?.content.kicker}</span>
      <p className="jp-ed-closing-text">{block?.content.text}</p>
      <strong className="jp-closing-monogram">KC.</strong>
      <footer className="jp-page-footer">
        <span className="jp-page-num">
          {String(record.pageNumber).padStart(2, "0")} /{" "}
          {String(totalPages).padStart(2, "0")}
        </span>
      </footer>
    </article>
  );
}

function getPageCounter(
  position: number,
  sheetCount: number,
  pageCount: number,
) {
  if (pageCount <= 0) return "00 / 00";

  if (position === -1) {
    return `01 / ${String(pageCount).padStart(2, "0")}`;
  }

  const rawStartIndex = position * 2 + 1;
  const startIndex = clamp(rawStartIndex, 0, pageCount - 1);
  const isLastSpread = position >= sheetCount - 1;
  const endIndex = isLastSpread
    ? startIndex
    : Math.min(startIndex + 1, pageCount - 1);

  const start = String(startIndex + 1).padStart(2, "0");
  const end = String(endIndex + 1).padStart(2, "0");
  const range = startIndex === endIndex ? start : `${start}–${end}`;

  return `${range} / ${String(pageCount).padStart(2, "0")}`;
}

export default function JournalExperience({
  entries = JOURNAL_DEMO_ENTRIES,
  professionalIntroduction =
    "Essays on corporate law, commercial architecture, and considered counsel.",
  personalIntroduction =
    "Unfiltered pages kept away from courtrooms—reflections on stillness, ambition, and life.",
  embedded = false,
}: JournalExperienceProps) {
  const router = useRouter();
  const bookRef = useRef<any>(null);
  const previousPages = useRef<EditorialPageData[] | null>(null);
  const hydratedSpreadRef = useRef(false);

  const [edition, setEdition] = useState<JournalEdition>("professional");
  const [position, setPosition] = useState(-2);
  const [isMobile, setIsMobile] = useState(false);
  const [openingArticleTitle, setOpeningArticleTitle] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < 768);
    checkViewport();
    window.addEventListener("resize", checkViewport);
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  useEffect(() => {
    if (hydratedSpreadRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const editionParam = params.get("edition");
    const spreadParam = params.get("spread");

    if (editionParam === "personal") {
      setEdition("personal");
    }

    if (spreadParam !== null) {
      const parsed = Number(spreadParam);
      if (!Number.isNaN(parsed)) {
        hydratedSpreadRef.current = true;
        setPosition(parsed);
        setTimeout(() => {
          bookRef.current?.jumpTo(parsed);
        }, 70);
      }
    }
  }, []);

  const editionEntries = useMemo(
    () => entries.filter((entry) => entry.category === edition),
    [entries, edition],
  );

  const introduction =
    edition === "professional"
      ? professionalIntroduction
      : personalIntroduction;

  const { pages, tocItems, pageSlugMap } = useMemo(
    () => buildEditorialPages(edition, editionEntries, introduction),
    [edition, editionEntries, introduction],
  );

  const sheetCount = Math.max(1, Math.ceil(pages.length / 2));
  const isClosedFront = position <= -2;
  const isClosedBack = position >= sheetCount;
  const isClosed = isClosedFront || isClosedBack;
  const pageCounter = getPageCounter(position, sheetCount, pages.length);

  useEffect(() => {
    if (previousPages.current === null) {
      previousPages.current = pages;
      return;
    }

    if (previousPages.current !== pages) {
      previousPages.current = pages;
      if (hydratedSpreadRef.current) {
        hydratedSpreadRef.current = false;
        return;
      }
      setPosition(-2);
      queueMicrotask(() => {
        bookRef.current?.jumpTo(-2);
      });
    }
  }, [pages]);

  const changeEdition = (nextEdition: JournalEdition) => {
    if (nextEdition === edition) return;
    setEdition(nextEdition);
    setPosition(-2);
  };

  const handleSelectToc = useCallback((targetPosition: number) => {
    setPosition(targetPosition);
    bookRef.current?.jumpTo(targetPosition);
  }, []);

  const handleOpenArticle = useCallback(
    (slug: string, title?: string) => {
      setOpeningArticleTitle(title || "Opening Article");
      const href = `/journal/${encodeURIComponent(slug)}?edition=${edition}&spread=${position}`;
      setTimeout(() => {
        router.push(href);
      }, 360);
    },
    [edition, position, router],
  );

  const renderPage = useCallback(
    (page: PageRef) => (
      <JournalPageContent
        page={page}
        edition={edition}
        pages={pages}
        tocItems={tocItems}
        pageSlugMap={pageSlugMap}
        onSelectToc={handleSelectToc}
        onOpenArticle={handleOpenArticle}
      />
    ),
    [edition, pages, tocItems, pageSlugMap, handleSelectToc, handleOpenArticle],
  );

  return (
    <main
      id="journal"
      className={
        embedded ? "journal-experience is-embedded" : "journal-experience"
      }
      style={{ overflowX: "hidden" }}
    >
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;500&display=swap"
      />

      {/* Archival Paper-Curtain Transition Overlay */}
      <div
        aria-hidden={!openingArticleTitle}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          pointerEvents: openingArticleTitle ? "auto" : "none",
          backgroundColor: edition === "personal" ? "#F7F2E8" : "#F5F1E8",
          opacity: openingArticleTitle ? 1 : 0,
          transition: "opacity 360ms cubic-bezier(0.22, 1, 0.36, 1)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          padding: 24,
          textAlign: "center",
        }}
      >
        <span
          style={{
            fontSize: 10,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: "#7C7263",
          }}
        >
          OPENING ARTICLE
        </span>
        <strong
          style={{
            fontFamily: '"Playfair Display", Georgia, serif',
            fontWeight: 500,
            fontSize: "clamp(1.35rem, 2.6vw, 2rem)",
            color: "#1B1A17",
            maxWidth: 560,
          }}
        >
          {openingArticleTitle}
        </strong>
      </div>

      {!embedded ? (
        <h1 className="journal-navbar-title">The Journal</h1>
      ) : null}

      <div className="journal-subbar">
        <div>
          {embedded ? (
            <h2
              style={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontSize: "clamp(2.1rem, 3.2vw, 2.85rem)",
                fontWeight: 500,
                lineHeight: 1.08,
                letterSpacing: "-0.02em",
                color: "#1c1b19",
                margin: "0 0 6px",
              }}
            >
              The Journal
            </h2>
          ) : null}
          <p className="journal-subtitle-line">
            A collection of professional and personal thoughts, ideas and
            perspectives.
          </p>
        </div>

        <div className="journal-editions" aria-label="Journal edition">
          <button
            type="button"
            className={edition === "professional" ? "selected" : ""}
            aria-pressed={edition === "professional"}
            onClick={() => changeEdition("professional")}
          >
            Professional
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            className={edition === "personal" ? "selected" : ""}
            aria-pressed={edition === "personal"}
            onClick={() => changeEdition("personal")}
          >
            Personal
          </button>
        </div>
      </div>

      {/* Centered, Taller & Larger Hero Book Stage */}
      <section
        className="journal-stage"
        aria-label={`${edition} journal`}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: "100%",
        }}
      >
        <div
          className="journal-book-frame"
          data-book-closed={isClosed ? "true" : "false"}
          data-book-side={
            isClosedFront ? "front" : isClosedBack ? "back" : "open"
          }
          style={{
            width: isMobile ? "96vw" : "min(92vw, 980px)",
            height: isMobile
              ? "clamp(320px, 52vh, 440px)"
              : "clamp(540px, 74vh, 720px)",
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <GrabfoldBook
            ref={bookRef}
            className={`journal-grabfold ${
              edition === "personal" ? "is-personal" : ""
            }`}
            style={BOOK_CANVAS_STYLE}
            sheets={sheetCount}
            covers="hard"
            layout="spread"
            pageRatio={0.72}
            fit="contain"
            position={position}
            onPositionChange={setPosition}
            thickness={18}
            duration={460}
            shadow={0.44}
            gutter={0.72}
            lift={16}
            center={true}
            gestures={true}
            flick={true}
            peek={false}
            grabBlock={false}
            keyboard={true}
            label={`${edition} journal`}
            renderPage={renderPage}
          />
        </div>

        <div className="journal-bottom-bar" style={{ width: "100%" }}>
          <div className="journal-bottom-spacer" aria-hidden="true" />

          <div className="journal-bottom-controls">
            {!isClosed ? (
              <>
                <button
                  type="button"
                  className="journal-nav-button"
                  onClick={() => void bookRef.current?.prev()}
                  disabled={position <= -2}
                  aria-label="Previous pages"
                >
                  ←
                </button>

                <span className="journal-position" aria-live="polite">
                  {pageCounter}
                </span>

                <button
                  type="button"
                  className="journal-nav-button"
                  onClick={() => void bookRef.current?.next()}
                  disabled={position >= sheetCount}
                  aria-label="Next pages"
                >
                  →
                </button>
              </>
            ) : null}
          </div>

          <div className="journal-bottom-right">
            <Link href="/journal/archive" className="journal-archive-link">
              Explore all articles <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}