"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookOpen, Clock } from "lucide-react";
import type { JournalEntry } from "@/lib/journal-data";

type Props = {
  entry: JournalEntry;
  related: JournalEntry[];
  returnHref: string;
};

function EditorialOrnament({ personal }: { personal: boolean }) {
  if (personal) {
    return (
      <svg
        width="120"
        height="34"
        viewBox="0 0 120 34"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 17H48M72 17H108"
          stroke="#9E8C72"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <path
          d="M60 6C62.5 12 66 14.5 71 17C66 19.5 62.5 22 60 28C57.5 22 54 19.5 49 17C54 14.5 57.5 12 60 6Z"
          stroke="#8C7352"
          strokeWidth="1"
          fill="#EFE7D8"
        />
      </svg>
    );
  }

  return (
    <svg
      width="136"
      height="28"
      viewBox="0 0 136 28"
      fill="none"
      aria-hidden="true"
    >
      <line x1="8" y1="14" x2="54" y2="14" stroke="#8F8372" strokeWidth="0.85" />
      <rect
        x="63"
        y="9"
        width="10"
        height="10"
        transform="rotate(45 68 14)"
        stroke="#7A6850"
        strokeWidth="1"
      />
      <circle cx="68" cy="14" r="1.6" fill="#7A6850" />
      <line
        x1="82"
        y1="14"
        x2="128"
        y2="14"
        stroke="#8F8372"
        strokeWidth="0.85"
      />
    </svg>
  );
}

function extractArticleNarrative(entry: JournalEntry): {
  paragraphs: string[];
  quote: string;
  imageUrl?: string;
  subtitle?: string;
} {
  let rawText = "";

  if (Array.isArray(entry.content)) {
    rawText = entry.content.join("\n\n");
  } else if (typeof entry.content === "string" && entry.content.trim()) {
    rawText = entry.content.trim();
  } else if (entry.excerpt?.trim()) {
    rawText = entry.excerpt.trim();
  }

  let extractedQuote = entry.quote || "";
  let extractedImage = entry.coverImageUrl;
  let extractedSubtitle = entry.subtitle || "";

  if (entry.editorialPages && entry.editorialPages.length > 0) {
    const allBlocks = entry.editorialPages.flatMap((p) => p.blocks || []);
    if (!extractedQuote) {
      const qBlk = allBlocks.find((b) => b.type === "QUOTE");
      if (qBlk?.content?.text) extractedQuote = qBlk.content.text;
    }
    if (!extractedImage) {
      const iBlk = allBlocks.find((b) => b.type === "IMAGE");
      if (iBlk?.content?.imageUrl) extractedImage = iBlk.content.imageUrl;
    }
    if (!extractedSubtitle) {
      const sBlk = allBlocks.find(
        (b) => b.type === "TEXT" && Boolean(b.style?.italic),
      );
      if (sBlk?.content?.text) extractedSubtitle = sBlk.content.text;
    }
    if (!rawText) {
      rawText = allBlocks
        .filter(
          (b) => b.type === "TEXT" && Number(b.style?.fontSize ?? 13) >= 12,
        )
        .map((b) => b.content?.text || "")
        .filter(Boolean)
        .join("\n\n");
    }
  }

  const paragraphs = rawText
    .split(/\n{2,}|\r\n\r\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    paragraphs:
      paragraphs.length > 0
        ? paragraphs
        : ["This article is currently being prepared for full publication."],
    quote: extractedQuote.replace(/^[“"]|[”"]$/g, ""),
    imageUrl: extractedImage,
    subtitle: extractedSubtitle,
  };
}

export default function ArticleReaderView({
  entry,
  related,
  returnHref,
}: Props) {
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [entered, setEntered] = useState(false);
  const [exiting, setExiting] = useState(false);

  const isPersonal = entry.category === "personal";
  const { paragraphs, quote, imageUrl, subtitle } = useMemo(
    () => extractArticleNarrative(entry),
    [entry],
  );

  const wordCount = useMemo(
    () => paragraphs.join(" ").split(/\s+/).filter(Boolean).length,
    [paragraphs],
  );
  const readMinutes = Math.max(1, Math.ceil(wordCount / 210));

  useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(100);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleReturn = (e: React.MouseEvent) => {
    e.preventDefault();
    setExiting(true);
    setTimeout(() => {
      router.push(returnHref);
    }, 300);
  };

  const splitIndex = Math.max(1, Math.floor(paragraphs.length / 2));
  const firstHalf = paragraphs.slice(0, splitIndex);
  const secondHalf = paragraphs.slice(splitIndex);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: isPersonal ? "#F7F2E8" : "#F5F1E8",
        color: "#1B1A17",
        opacity: entered && !exiting ? 1 : 0,
        transform: entered && !exiting ? "translateY(0)" : "translateY(10px)",
        transition:
          "opacity 400ms cubic-bezier(0.22, 1, 0.36, 1), transform 440ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap"
      />

      {/* Top Reading Progress Hairline */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          zIndex: 100,
          backgroundColor: "rgba(27, 26, 23, 0.06)",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${progress}%`,
            backgroundColor: isPersonal ? "#8C6D46" : "#1B1A17",
            transition: "width 120ms linear",
          }}
        />
      </div>

      {/* Editorial Top Bar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          backgroundColor: isPersonal
            ? "rgba(247, 242, 232, 0.88)"
            : "rgba(245, 241, 232, 0.88)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(27, 26, 23, 0.1)",
        }}
      >
        <div
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            padding: "16px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <a
            href={returnHref}
            onClick={handleReturn}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "#1B1A17",
              textDecoration: "none",
            }}
          >
            <ArrowLeft size={14} strokeWidth={1.6} />
            <span>Back to Journal</span>
          </a>

          <span
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: 18,
              fontWeight: 600,
              letterSpacing: "0.06em",
              color: "#1B1A17",
            }}
          >
            KC.
          </span>

          <Link
            href="/journal/archive"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#6A6256",
              textDecoration: "none",
            }}
          >
            <span>Archive</span>
            <ArrowUpRight size={13} />
          </Link>
        </div>
      </header>

      {/* Hero Header */}
      <article style={{ maxWidth: 1120, margin: "0 auto", padding: "56px 24px 96px" }}>
        <div
          style={{
            maxWidth: 820,
            margin: "0 auto",
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#7C7263",
              marginBottom: 22,
            }}
          >
            <span>
              {entry.publishedAt ||
                (isPersonal ? "PERSONAL JOURNAL" : "LEGAL & COMMERCIAL")}
            </span>
            <span aria-hidden="true">·</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <Clock size={12} /> {readMinutes} MIN READ
            </span>
          </div>

          <h1
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontWeight: 500,
              fontSize: "clamp(2.4rem, 5.2vw, 4.35rem)",
              lineHeight: 1.06,
              letterSpacing: "-0.02em",
              color: "#1B1A17",
              margin: "0 0 22px",
            }}
          >
            {entry.title}
          </h1>

          {subtitle ? (
            <p
              style={{
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                fontStyle: "italic",
                fontSize: "clamp(1.25rem, 2.1vw, 1.65rem)",
                lineHeight: 1.42,
                color: "#524B41",
                maxWidth: 680,
                margin: "0 auto 28px",
              }}
            >
              {subtitle}
            </p>
          ) : null}

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: 26,
            }}
          >
            <EditorialOrnament personal={isPersonal} />
          </div>

          <div
            style={{
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: 11.5,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#7C7263",
            }}
          >
            By Kaustubh Chourey
            {entry.dateLabel ? `  —  ${entry.dateLabel}` : ""}
          </div>
        </div>

        {/* Framed Feature Plate */}
        {imageUrl ? (
          <figure
            style={{
              maxWidth: 960,
              margin: "48px auto 64px",
              padding: 14,
              backgroundColor: "#EFE9DC",
              border: "1px solid rgba(27, 26, 23, 0.12)",
              boxShadow: "0 24px 60px rgba(27, 24, 18, 0.08)",
            }}
          >
            <div
              style={{
                position: "relative",
                width: "100%",
                aspectRatio: "16 / 9",
                overflow: "hidden",
              }}
            >
              <img
                src={imageUrl}
                alt={entry.title}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: isPersonal
                    ? "sepia(10%) contrast(1.02)"
                    : "grayscale(25%) contrast(1.04)",
                }}
              />
            </div>
          </figure>
        ) : (
          <div style={{ height: 48 }} />
        )}

        {/* Long-Form Reading Column */}
        <div
          style={{
            maxWidth: 680,
            margin: "0 auto",
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontSize: "clamp(1.22rem, 1.5vw, 1.38rem)",
            lineHeight: 1.82,
            color: "#24221E",
          }}
        >
          {firstHalf.map((para, index) => {
            const isDropCap = index === 0 && para.length > 40;
            if (isDropCap) {
              const firstLetter = para.charAt(0);
              const rest = para.slice(1);
              return (
                <p key={index} style={{ margin: "0 0 28px" }}>
                  <span
                    style={{
                      float: "left",
                      fontFamily: '"Cormorant Garamond", Georgia, serif',
                      fontSize: "4.4rem",
                      lineHeight: 0.82,
                      paddingTop: 6,
                      paddingRight: 14,
                      paddingBottom: 2,
                      color: isPersonal ? "#7A5C38" : "#1B1A17",
                      fontWeight: 500,
                    }}
                  >
                    {firstLetter}
                  </span>
                  {rest}
                </p>
              );
            }

            return (
              <p key={index} style={{ margin: "0 0 28px" }}>
                {para}
              </p>
            );
          })}

          {/* Editorial Pull Quote */}
          {quote ? (
            <blockquote
              style={{
                margin: "48px -24px",
                padding: "32px 28px",
                borderTop: "1px solid rgba(27, 26, 23, 0.18)",
                borderBottom: "1px solid rgba(27, 26, 23, 0.18)",
                textAlign: "center",
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                fontStyle: "italic",
                fontSize: "clamp(1.5rem, 2.4vw, 2.05rem)",
                lineHeight: 1.38,
                color: "#1B1A17",
              }}
            >
              “{quote}”
            </blockquote>
          ) : null}

          {secondHalf.map((para, index) => (
            <p key={`second-${index}`} style={{ margin: "0 0 28px" }}>
              {para}
            </p>
          ))}

          {/* Colophon Signature */}
          <div
            style={{
              marginTop: 56,
              paddingTop: 32,
              borderTop: "1px solid rgba(27, 26, 23, 0.14)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <BookOpen size={16} color="#7C7263" />
              <span
                style={{
                  fontFamily: '"Plus Jakarta Sans", sans-serif',
                  fontSize: 11,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "#6A6256",
                }}
              >
                End of Article ·{" "}
                {isPersonal ? "Personal Edition" : "Professional Edition"}
              </span>
            </div>

            <a
              href={returnHref}
              onClick={handleReturn}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "11px 18px",
                backgroundColor: "#1B1A17",
                color: "#F5F1E8",
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontSize: 11,
                fontWeight: 500,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                textDecoration: "none",
              }}
            >
              <ArrowLeft size={14} />
              <span>Return to Journal Spread</span>
            </a>
          </div>
        </div>

        {/* Next Readings in the Same Edition */}
        {related.length > 0 ? (
          <section
            style={{
              maxWidth: 960,
              margin: "84px auto 0",
              paddingTop: 44,
              borderTop: "1px solid rgba(27, 26, 23, 0.15)",
            }}
          >
            <div
              style={{
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontSize: 10.5,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "#7C7263",
                marginBottom: 24,
              }}
            >
              CONTINUE READING IN THIS EDITION
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: 24,
              }}
            >
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/journal/${encodeURIComponent(item.slug || item.id)}?edition=${item.category}`}
                  style={{
                    display: "block",
                    padding: 24,
                    backgroundColor: "#EFE9DC",
                    border: "1px solid rgba(27, 26, 23, 0.1)",
                    textDecoration: "none",
                    color: "#1B1A17",
                  }}
                >
                  <span
                    style={{
                      display: "block",
                      fontFamily: '"Plus Jakarta Sans", sans-serif',
                      fontSize: 10,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: "#7C7263",
                      marginBottom: 10,
                    }}
                  >
                    {item.publishedAt || "JOURNAL"}
                  </span>
                  <h3
                    style={{
                      fontFamily: '"Cormorant Garamond", Georgia, serif',
                      fontSize: 24,
                      fontWeight: 500,
                      lineHeight: 1.2,
                      margin: "0 0 10px",
                    }}
                  >
                    {item.title}
                  </h3>
                  <span
                    style={{
                      fontFamily: '"Plus Jakarta Sans", sans-serif',
                      fontSize: 11,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      color: "#4B443A",
                    }}
                  >
                    Read Full Article →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </div>
  );
}