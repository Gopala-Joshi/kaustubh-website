"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Loader2,
  ExternalLink,
  Pencil,
} from "lucide-react";

type AdminArticle = {
  id: string;
  slug: string;
  title: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  category: string | null;
  publishedAt: string | null;
  createdAt: string;
  edition: {
    type: "PROFESSIONAL" | "PERSONAL";
    title: string;
  };
};

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<AdminArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [editionFilter, setEditionFilter] = useState<
    "ALL" | "PROFESSIONAL" | "PERSONAL"
  >("ALL");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "PUBLISHED" | "DRAFT"
  >("ALL");

  async function loadArticles() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/articles", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setArticles(data.articles || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadArticles();
  }, []);

  async function toggleStatus(article: AdminArticle) {
    const nextStatus =
      article.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";

    const res = await fetch(`/api/admin/articles/${article.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });

    if (res.ok) {
      setArticles((prev) =>
        prev.map((item) =>
          item.id === article.id ? { ...item, status: nextStatus } : item,
        ),
      );
    }
  }

  async function deleteArticle(id: string) {
    if (!confirm("Delete this journal entry permanently?")) return;

    const res = await fetch(`/api/admin/articles/${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      setArticles((prev) => prev.filter((item) => item.id !== id));
    }
  }

  const publishedCount = articles.filter((a) => a.status === "PUBLISHED").length;
  const draftCount = articles.filter((a) => a.status === "DRAFT").length;

  const visible = articles.filter((a) => {
    const matchEdition =
      editionFilter === "ALL" ? true : a.edition?.type === editionFilter;
    const matchStatus =
      statusFilter === "ALL" ? true : a.status === statusFilter;
    return matchEdition && matchStatus;
  });

  return (
    <main className="admin-dashboard">
      <header className="admin-topbar">
        <Link href="/admin" className="admin-brand">
          KC.
        </Link>

        <div className="admin-user">
          <Link href="/admin" className="admin-logout">
            <ArrowLeft size={15} />
            <span>Workspace</span>
          </Link>
          <Link href="/admin/journal-studio" className="admin-logout">
            <Plus size={15} />
            <span>New Spread</span>
          </Link>
        </div>
      </header>

      <section className="admin-content" style={{ maxWidth: 1140 }}>
        <p className="admin-eyebrow">ARTICLE ARCHIVE</p>
        <h1>Published &amp; Draft Entries.</h1>
        <p className="admin-subtitle">
          Control publication visibility across your interactive Journal and
          public Archive.
        </p>

        {/* Status + Edition Filter Bar */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 16,
            marginBottom: 24,
            borderBottom: "1px solid rgba(28,27,25,0.12)",
            paddingBottom: 12,
          }}
        >
          <div style={{ display: "flex", gap: 18 }}>
            {(
              [
                ["ALL", `All (${articles.length})`],
                ["PUBLISHED", `Published (${publishedCount})`],
                ["DRAFT", `Drafts (${draftCount})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                style={{
                  background: "transparent",
                  border: "none",
                  borderBottom:
                    statusFilter === key
                      ? "1.5px solid #1c1b19"
                      : "1.5px solid transparent",
                  padding: "4px 2px",
                  fontSize: 11,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color:
                    statusFilter === key ? "#1c1b19" : "rgba(28,27,25,0.48)",
                  cursor: "pointer",
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: 16 }}>
            {(["ALL", "PROFESSIONAL", "PERSONAL"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setEditionFilter(tab)}
                style={{
                  background: "transparent",
                  border: "none",
                  borderBottom:
                    editionFilter === tab
                      ? "1.5px solid #1c1b19"
                      : "1.5px solid transparent",
                  padding: "4px 2px",
                  fontSize: 11,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color:
                    editionFilter === tab ? "#1c1b19" : "rgba(28,27,25,0.48)",
                  cursor: "pointer",
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <Loader2 className="admin-spinner" size={22} />
        ) : visible.length === 0 ? (
          <div
            style={{
              padding: "48px 24px",
              border: "1px solid rgba(28,27,25,0.12)",
              textAlign: "center",
            }}
          >
            <p style={{ marginBottom: 16, color: "#575148" }}>
              No entries match this filter.
            </p>
            <Link href="/admin/journal-studio" className="admin-logout">
              <Plus size={15} />
              <span>Open Journal Studio</span>
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {visible.map((article, idx) => (
              <div
                key={article.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "36px 1.6fr 0.65fr 0.55fr auto",
                  alignItems: "center",
                  gap: 16,
                  padding: "18px 0",
                  borderBottom: "1px solid rgba(28,27,25,0.12)",
                }}
              >
                <span style={{ fontSize: 11, color: "#7a7267" }}>
                  {String(idx + 1).padStart(2, "0")}
                </span>

                <div>
                  <strong
                    style={{
                      display: "block",
                      fontFamily: '"Playfair Display", Georgia, serif',
                      fontSize: 19,
                      fontWeight: 400,
                    }}
                  >
                    {article.title}
                  </strong>
                  <span style={{ fontSize: 11, color: "#7a7267" }}>
                    /{article.slug}
                  </span>
                </div>

                <span
                  style={{
                    fontSize: 10,
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    color: "#575148",
                  }}
                >
                  {article.edition?.type}
                </span>

                <span
                  style={{
                    fontSize: 10,
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    color:
                      article.status === "PUBLISHED" ? "#245c36" : "#8a6d3b",
                  }}
                >
                  {article.status}
                </span>

                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Link
                    href={`/admin/journal-studio?id=${article.id}`}
                    style={{
                      padding: "6px 12px",
                      fontSize: 10,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      border: "1px solid rgba(28,27,25,0.28)",
                      textDecoration: "none",
                      color: "#1c1b19",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                    }}
                  >
                    <Pencil size={12} />
                    Edit
                  </Link>

                  <button
                    type="button"
                    onClick={() => void toggleStatus(article)}
                    style={{
                      padding: "6px 12px",
                      fontSize: 10,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      border: "1px solid #1c1b19",
                      background:
                        article.status === "PUBLISHED"
                          ? "transparent"
                          : "#1c1b19",
                      color:
                        article.status === "PUBLISHED" ? "#1c1b19" : "#f7f5f0",
                      cursor: "pointer",
                    }}
                  >
                    {article.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                  </button>

                  {article.status === "PUBLISHED" ? (
                    <Link
                      href={`/journal/${article.slug}`}
                      target="_blank"
                      title="View live"
                      style={{ color: "#1c1b19" }}
                    >
                      <ExternalLink size={15} />
                    </Link>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => void deleteArticle(article.id)}
                    title="Delete"
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "#9e2a2b",
                      cursor: "pointer",
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}