"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  FileText,
  Image as ImageIcon,
  Loader2,
  Minus,
  Quote,
  Send,
  Trash2,
  Type,
  Heading1,
} from "lucide-react";

type CanvasBlockType = "HEADING" | "TEXT" | "IMAGE" | "QUOTE" | "DIVIDER";

type CanvasBlock = {
  id: string;
  pageIndex: 0 | 1;
  type: CanvasBlockType;
  role?: "kicker" | "heading" | "subtitle" | "body" | "body2" | "quote" | "image" | "divider";
  x: number;
  y: number;
  w: number;
  h: number;
  content: {
    text?: string;
    imageUrl?: string;
    caption?: string;
  };
  style: {
    fontFamily?: "serif" | "handwritten" | "sans";
    fontSize?: number;
    textAlign?: "left" | "center" | "right";
    italic?: boolean;
    color?: string;
  };
};

type LayoutPresetKey =
  | "pro-monograph"
  | "pro-visual-split"
  | "pro-longform"
  | "per-diary-polaroid"
  | "per-travel-notes"
  | "per-quiet-poem";

const EDITION_TEMPLATES: Record<
  "PROFESSIONAL" | "PERSONAL",
  { key: LayoutPresetKey; label: string }[]
> = {
  PROFESSIONAL: [
    { key: "pro-monograph", label: "01 · Editorial Monograph" },
    { key: "pro-visual-split", label: "02 · Photo Left & Commentary" },
    { key: "pro-longform", label: "03 · Two-Page Essay" },
  ],
  PERSONAL: [
    { key: "per-diary-polaroid", label: "01 · Diary & Polaroid" },
    { key: "per-travel-notes", label: "02 · Travel Postcard" },
    { key: "per-quiet-poem", label: "03 · Quiet Reflection" },
  ],
};

type PreservedContent = {
  kicker?: string;
  heading?: string;
  subtitle?: string;
  body?: string;
  body2?: string;
  quote?: string;
  imageUrl?: string;
};

function createPresetBlocks(
  preset: LayoutPresetKey,
  saved: PreservedContent = {},
): CanvasBlock[] {
  const headingVal = saved.heading || "Untitled Essay";
  const subVal = saved.subtitle || "Add a subtitle or reflection.";
  const bodyVal =
    saved.body ||
    "Write your thoughts here. Double-click any text block on the page to edit directly.";
  const body2Val =
    saved.body2 ||
    "Continue your narrative across the right page with clear, considered prose.";
  const quoteVal = saved.quote || "“Add a pull quote or closing thought.”";
  const imgVal =
    saved.imageUrl ||
    "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=80";

  switch (preset) {
    case "pro-monograph":
      return [
        {
          id: "b-kicker",
          role: "kicker",
          pageIndex: 0,
          type: "TEXT",
          x: 9,
          y: 7,
          w: 82,
          h: 5,
          content: { text: saved.kicker || "LEGAL THOUGHTS                    VOL. 01" },
          style: { fontFamily: "sans", fontSize: 10, textAlign: "left", color: "#7a7267" },
        },
        {
          id: "b-top-rule",
          role: "divider",
          pageIndex: 0,
          type: "DIVIDER",
          x: 9,
          y: 12,
          w: 82,
          h: 2,
          content: {},
          style: {},
        },
        {
          id: "b-heading",
          role: "heading",
          pageIndex: 0,
          type: "HEADING",
          x: 9,
          y: 24,
          w: 82,
          h: 18,
          content: { text: headingVal },
          style: { fontFamily: "serif", fontSize: 28, textAlign: "left", color: "#1c1b19" },
        },
        {
          id: "b-sub",
          role: "subtitle",
          pageIndex: 0,
          type: "TEXT",
          x: 9,
          y: 44,
          w: 80,
          h: 11,
          content: { text: subVal },
          style: { fontFamily: "serif", fontSize: 16, italic: true, textAlign: "left", color: "#4e483f" },
        },
        {
          id: "b-short-rule",
          role: "divider",
          pageIndex: 0,
          type: "DIVIDER",
          x: 9,
          y: 56,
          w: 14,
          h: 2,
          content: {},
          style: {},
        },
        {
          id: "b-body",
          role: "body",
          pageIndex: 0,
          type: "TEXT",
          x: 9,
          y: 60,
          w: 82,
          h: 30,
          content: { text: bodyVal },
          style: { fontFamily: "sans", fontSize: 13, textAlign: "left", color: "#2b2824" },
        },
        {
          id: "b-photo",
          role: "image",
          pageIndex: 1,
          type: "IMAGE",
          x: 9,
          y: 9,
          w: 82,
          h: 62,
          content: { imageUrl: imgVal },
          style: {},
        },
        {
          id: "b-quote",
          role: "quote",
          pageIndex: 1,
          type: "QUOTE",
          x: 12,
          y: 76,
          w: 76,
          h: 15,
          content: { text: quoteVal },
          style: { fontFamily: "serif", fontSize: 16, italic: true, textAlign: "center", color: "#2c2925" },
        },
      ];

    case "pro-visual-split":
      return [
        {
          id: "b-vs-img",
          role: "image",
          pageIndex: 0,
          type: "IMAGE",
          x: 9,
          y: 9,
          w: 82,
          h: 62,
          content: { imageUrl: imgVal },
          style: {},
        },
        {
          id: "b-vs-quote",
          role: "quote",
          pageIndex: 0,
          type: "QUOTE",
          x: 10,
          y: 76,
          w: 80,
          h: 15,
          content: { text: quoteVal },
          style: { fontFamily: "serif", fontSize: 15, italic: true, textAlign: "center", color: "#2c2925" },
        },
        {
          id: "b-vs-kicker",
          role: "kicker",
          pageIndex: 1,
          type: "TEXT",
          x: 9,
          y: 8,
          w: 82,
          h: 5,
          content: { text: saved.kicker || "COMMERCIAL COUNSEL  ·  NOTE" },
          style: { fontFamily: "sans", fontSize: 10, textAlign: "left", color: "#7a7267" },
        },
        {
          id: "b-vs-head",
          role: "heading",
          pageIndex: 1,
          type: "HEADING",
          x: 9,
          y: 17,
          w: 82,
          h: 18,
          content: { text: headingVal },
          style: { fontFamily: "serif", fontSize: 25, textAlign: "left", color: "#1c1b19" },
        },
        {
          id: "b-vs-body",
          role: "body",
          pageIndex: 1,
          type: "TEXT",
          x: 9,
          y: 38,
          w: 82,
          h: 52,
          content: { text: bodyVal },
          style: { fontFamily: "sans", fontSize: 13, textAlign: "left", color: "#2b2824" },
        },
      ];

    case "pro-longform":
      return [
        {
          id: "b-lf-kicker",
          role: "kicker",
          pageIndex: 0,
          type: "TEXT",
          x: 9,
          y: 8,
          w: 82,
          h: 5,
          content: { text: saved.kicker || "ESSAY  ·  PERSPECTIVE" },
          style: { fontFamily: "sans", fontSize: 10, textAlign: "left", color: "#7a7267" },
        },
        {
          id: "b-lf-head",
          role: "heading",
          pageIndex: 0,
          type: "HEADING",
          x: 9,
          y: 16,
          w: 82,
          h: 20,
          content: { text: headingVal },
          style: { fontFamily: "serif", fontSize: 26, textAlign: "left", color: "#1c1b19" },
        },
        {
          id: "b-lf-p1",
          role: "body",
          pageIndex: 0,
          type: "TEXT",
          x: 9,
          y: 40,
          w: 82,
          h: 50,
          content: { text: bodyVal },
          style: { fontFamily: "sans", fontSize: 13, textAlign: "left", color: "#2b2824" },
        },
        {
          id: "b-lf-p2",
          role: "body2",
          pageIndex: 1,
          type: "TEXT",
          x: 9,
          y: 12,
          w: 82,
          h: 54,
          content: { text: body2Val },
          style: { fontFamily: "sans", fontSize: 13, textAlign: "left", color: "#2b2824" },
        },
        {
          id: "b-lf-quote",
          role: "quote",
          pageIndex: 1,
          type: "QUOTE",
          x: 9,
          y: 72,
          w: 82,
          h: 16,
          content: { text: quoteVal },
          style: { fontFamily: "serif", fontSize: 16, italic: true, textAlign: "left", color: "#2c2925" },
        },
      ];

    case "per-diary-polaroid":
      return [
        {
          id: "b-salutation",
          role: "kicker",
          pageIndex: 0,
          type: "TEXT",
          x: 9,
          y: 8,
          w: 82,
          h: 8,
          content: { text: saved.kicker || "Dear Journal," },
          style: { fontFamily: "handwritten", fontSize: 20, textAlign: "left", color: "#2f2923" },
        },
        {
          id: "b-diary-body",
          role: "body",
          pageIndex: 0,
          type: "TEXT",
          x: 9,
          y: 21,
          w: 82,
          h: 54,
          content: { text: bodyVal },
          style: { fontFamily: "handwritten", fontSize: 19, textAlign: "left", color: "#3a332c" },
        },
        {
          id: "b-signoff",
          role: "subtitle",
          pageIndex: 0,
          type: "TEXT",
          x: 9,
          y: 79,
          w: 45,
          h: 13,
          content: { text: saved.subtitle || "Goodnight,\nK." },
          style: { fontFamily: "handwritten", fontSize: 20, textAlign: "left", color: "#2f2923" },
        },
        {
          id: "b-polaroid",
          role: "image",
          pageIndex: 1,
          type: "IMAGE",
          x: 12,
          y: 10,
          w: 76,
          h: 54,
          content: { imageUrl: imgVal },
          style: {},
        },
        {
          id: "b-diary-quote",
          role: "quote",
          pageIndex: 1,
          type: "QUOTE",
          x: 12,
          y: 70,
          w: 76,
          h: 18,
          content: { text: quoteVal },
          style: { fontFamily: "handwritten", fontSize: 21, textAlign: "left", color: "#36302a" },
        },
      ];

    case "per-travel-notes":
      return [
        {
          id: "b-tr-img",
          role: "image",
          pageIndex: 0,
          type: "IMAGE",
          x: 11,
          y: 11,
          w: 78,
          h: 60,
          content: { imageUrl: imgVal },
          style: {},
        },
        {
          id: "b-tr-cap",
          role: "quote",
          pageIndex: 0,
          type: "TEXT",
          x: 11,
          y: 75,
          w: 78,
          h: 14,
          content: { text: quoteVal },
          style: { fontFamily: "handwritten", fontSize: 18, textAlign: "center", color: "#4b4238" },
        },
        {
          id: "b-tr-head",
          role: "heading",
          pageIndex: 1,
          type: "HEADING",
          x: 9,
          y: 10,
          w: 82,
          h: 12,
          content: { text: headingVal },
          style: { fontFamily: "handwritten", fontSize: 25, textAlign: "left", color: "#2f2923" },
        },
        {
          id: "b-tr-body",
          role: "body",
          pageIndex: 1,
          type: "TEXT",
          x: 9,
          y: 26,
          w: 82,
          h: 62,
          content: { text: bodyVal },
          style: { fontFamily: "handwritten", fontSize: 19, textAlign: "left", color: "#3a332c" },
        },
      ];

    case "per-quiet-poem":
    default:
      return [
        {
          id: "b-qp-quote",
          role: "quote",
          pageIndex: 0,
          type: "QUOTE",
          x: 12,
          y: 24,
          w: 76,
          h: 46,
          content: { text: bodyVal },
          style: { fontFamily: "handwritten", fontSize: 23, textAlign: "center", color: "#2f2923" },
        },
        {
          id: "b-qp-date",
          role: "subtitle",
          pageIndex: 0,
          type: "TEXT",
          x: 12,
          y: 78,
          w: 76,
          h: 8,
          content: { text: saved.subtitle || "— Note, K." },
          style: { fontFamily: "handwritten", fontSize: 17, textAlign: "center", color: "#6e655a" },
        },
        {
          id: "b-qp-img",
          role: "image",
          pageIndex: 1,
          type: "IMAGE",
          x: 10,
          y: 16,
          w: 80,
          h: 66,
          content: { imageUrl: imgVal },
          style: {},
        },
      ];
  }
}

function resolveFontFamily(font?: CanvasBlock["style"]["fontFamily"]) {
  if (font === "handwritten") return '"Caveat", cursive';
  if (font === "sans") return '"DM Sans", sans-serif';
  return '"Playfair Display", Georgia, serif';
}

function JournalStudioInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editArticleId = searchParams.get("id");

  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [edition, setEdition] = useState<"PROFESSIONAL" | "PERSONAL">(
    "PROFESSIONAL",
  );
  const [loadingArticle, setLoadingArticle] = useState(Boolean(editArticleId));
  const [uploadingImg, setUploadingImg] = useState(false);
  const [galleryAssets, setGalleryAssets] = useState<
    { id: string; url: string; originalName: string }[]
  >([]);
  const [showGalleryPicker, setShowGalleryPicker] = useState(false);

  const [title, setTitle] = useState("");
  const [fullArticleBody, setFullArticleBody] = useState("");
  const [pageBg, setPageBg] = useState("#f4efe6");
  const [blocks, setBlocks] = useState<CanvasBlock[]>(() =>
    createPresetBlocks("pro-monograph", { heading: "" }),
  );
  const [selectedId, setSelectedId] = useState<string | null>("b-heading");
  const [activePage, setActivePage] = useState<0 | 1>(0);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const leftPageRef = useRef<HTMLDivElement | null>(null);
  const rightPageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!editArticleId) return;
    let active = true;

    (async () => {
      setLoadingArticle(true);
      try {
        const res = await fetch(`/api/admin/articles/${editArticleId}`, {
          cache: "no-store",
        });
        if (!res.ok || !active) return;
        const data = await res.json();
        const art = data.article;
        if (!art) return;

        setTitle(art.title || "");
        setFullArticleBody(art.excerpt || "");
        setEdition(
          art.edition?.type === "PERSONAL" ? "PERSONAL" : "PROFESSIONAL",
        );

        const loadedBlocks: CanvasBlock[] = [];
        (art.pages || []).forEach((p: any, pIdx: number) => {
          if (pIdx > 1) return;
          if (p.backgroundColor) setPageBg(p.backgroundColor);
          (p.blocks || []).forEach((b: any) => {
            loadedBlocks.push({
              id: b.id,
              pageIndex: pIdx === 1 ? 1 : 0,
              type: b.type || "TEXT",
              x: typeof b.positionX === "number" ? b.positionX : 8,
              y: typeof b.positionY === "number" ? b.positionY : 10,
              w: typeof b.width === "number" ? b.width : 84,
              h: typeof b.height === "number" ? b.height : 20,
              content: b.content || {},
              style: b.style || {},
            });
          });
        });

        if (loadedBlocks.length > 0) {
          setBlocks(loadedBlocks);
          setSelectedId(loadedBlocks[0].id);
        }
      } finally {
        if (active) setLoadingArticle(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [editArticleId]);

  const selectedBlock = blocks.find((b) => b.id === selectedId) || null;

  function handleHeadingInputChange(nextHeading: string) {
    setTitle(nextHeading);
    setBlocks((prev) =>
      prev.map((blk) =>
        blk.type === "HEADING" || blk.role === "heading"
          ? { ...blk, content: { ...blk.content, text: nextHeading } }
          : blk,
      ),
    );
  }

  async function handleImageFileUpload(file: File) {
    setUploadingImg(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.asset?.url) {
        updateSelectedBlock({
          content: {
            ...selectedBlock?.content,
            imageUrl: data.asset.url,
          },
        });
        setGalleryAssets((prev) => [data.asset, ...prev]);
      } else {
        setFeedback({
          type: "err",
          text: data.error || "Image upload failed.",
        });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error uploading image." });
    } finally {
      setUploadingImg(false);
    }
  }

  async function openGalleryPicker() {
    setShowGalleryPicker((prev) => !prev);
    if (galleryAssets.length === 0) {
      const res = await fetch("/api/admin/media", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setGalleryAssets(data.assets || []);
      }
    }
  }

  function clamp(val: number, min: number, max: number) {
    return Math.min(max, Math.max(min, val));
  }

  function startDrag(e: React.PointerEvent, block: CanvasBlock) {
    if (editingBlockId === block.id) return;
    e.stopPropagation();
    setEditingBlockId(null);
    setSelectedId(block.id);
    setActivePage(block.pageIndex);

    const container =
      block.pageIndex === 0 ? leftPageRef.current : rightPageRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startX = block.x;
    const startY = block.y;

    const onMove = (moveEvent: PointerEvent) => {
      const dxPct = ((moveEvent.clientX - startClientX) / rect.width) * 100;
      const dyPct = ((moveEvent.clientY - startClientY) / rect.height) * 100;

      setBlocks((prev) =>
        prev.map((item) =>
          item.id === block.id
            ? {
                ...item,
                x: Math.round(clamp(startX + dxPct, 2, 100 - item.w) * 10) / 10,
                y: Math.round(clamp(startY + dyPct, 2, 100 - item.h) * 10) / 10,
              }
            : item,
        ),
      );
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function startResize(e: React.PointerEvent, block: CanvasBlock) {
    e.stopPropagation();
    setSelectedId(block.id);

    const container =
      block.pageIndex === 0 ? leftPageRef.current : rightPageRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startW = block.w;
    const startH = block.h;

    const onMove = (moveEvent: PointerEvent) => {
      const dwPct = ((moveEvent.clientX - startClientX) / rect.width) * 100;
      const dhPct = ((moveEvent.clientY - startClientY) / rect.height) * 100;

      setBlocks((prev) =>
        prev.map((item) =>
          item.id === block.id
            ? {
                ...item,
                w: Math.round(clamp(startW + dwPct, 12, 96 - item.x) * 10) / 10,
                h: Math.round(clamp(startH + dhPct, 4, 96 - item.y) * 10) / 10,
              }
            : item,
        ),
      );
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function addBlock(type: CanvasBlockType) {
    const id = `blk-${Date.now()}`;
    const newBlock: CanvasBlock = {
      id,
      pageIndex: activePage,
      type,
      x: 12,
      y: 16,
      w: type === "DIVIDER" ? 30 : 76,
      h:
        type === "DIVIDER"
          ? 3
          : type === "IMAGE"
            ? 44
            : type === "HEADING"
              ? 16
              : 24,
      content:
        type === "IMAGE"
          ? {
              imageUrl:
                "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
            }
          : type === "HEADING"
            ? { text: "New Heading" }
            : type === "QUOTE"
              ? { text: "“Add a reflection here.”" }
              : type === "DIVIDER"
                ? {}
                : { text: "Double-click to type here." },
      style: {
        fontFamily:
          edition === "PERSONAL"
            ? "handwritten"
            : type === "HEADING" || type === "QUOTE"
              ? "serif"
              : "sans",
        fontSize: type === "HEADING" ? 24 : type === "QUOTE" ? 17 : 14,
        textAlign: type === "QUOTE" ? "center" : "left",
        italic: type === "QUOTE" && edition === "PROFESSIONAL",
        color: "#1c1b19",
      },
    };

    setBlocks((prev) => [...prev, newBlock]);
    setSelectedId(id);
    if (type !== "IMAGE" && type !== "DIVIDER") {
      setEditingBlockId(id);
    }
  }

  function updateSelectedBlock(patch: Partial<CanvasBlock>) {
    if (!selectedId) return;
    setBlocks((prev) =>
      prev.map((item) => {
        if (item.id !== selectedId) return item;
        const updated = { ...item, ...patch };
        if (
          (updated.type === "HEADING" || updated.role === "heading") &&
          typeof updated.content?.text === "string"
        ) {
          setTitle(updated.content.text);
        }
        return updated;
      }),
    );
  }

  function deleteSelectedBlock() {
    if (!selectedId) return;
    setBlocks((prev) => prev.filter((item) => item.id !== selectedId));
    setSelectedId(null);
    setEditingBlockId(null);
  }

  function extractPreservedContent(): PreservedContent {
    const headingBlk = blocks.find(
      (b) => b.role === "heading" || b.type === "HEADING",
    );
    const kickerBlk = blocks.find((b) => b.role === "kicker");
    const subBlk = blocks.find((b) => b.role === "subtitle");
    const bodyBlocks = blocks.filter(
      (b) =>
        b.role === "body" ||
        (b.type === "TEXT" && b.role !== "kicker" && b.role !== "subtitle"),
    );
    const body2Blk = blocks.find((b) => b.role === "body2");
    const quoteBlk = blocks.find(
      (b) => b.role === "quote" || b.type === "QUOTE",
    );
    const imageBlk = blocks.find((b) => b.type === "IMAGE");

    return {
      heading: title.trim() || headingBlk?.content.text || "",
      kicker: kickerBlk?.content.text,
      subtitle: subBlk?.content.text,
      body: bodyBlocks[0]?.content.text,
      body2: body2Blk?.content.text || bodyBlocks[1]?.content.text,
      quote: quoteBlk?.content.text,
      imageUrl: imageBlk?.content.imageUrl,
    };
  }

  function applyLayoutPreset(preset: LayoutPresetKey) {
    const preserved = extractPreservedContent();
    const nextBlocks = createPresetBlocks(preset, preserved);
    setBlocks(nextBlocks);
    setSelectedId(nextBlocks[0]?.id || null);
    setEditingBlockId(null);
    if (preset.startsWith("per-")) setEdition("PERSONAL");
    if (preset.startsWith("pro-")) setEdition("PROFESSIONAL");
  }

  async function handleSave(status: "DRAFT" | "PUBLISHED") {
    const headingBlockText =
      blocks.find((b) => b.type === "HEADING" || b.role === "heading")?.content
        .text || "";
    const resolvedTitle = title.trim() || headingBlockText.trim();

    if (!resolvedTitle) {
      setFeedback({
        type: "err",
        text: "Please enter an Article Heading before saving.",
      });
      return;
    }

    setSaving(true);
    setFeedback(null);

    const firstImage = blocks.find((b) => b.type === "IMAGE")?.content.imageUrl;
    const autoExcerpt =
      blocks
        .find((b) => b.type === "TEXT" && b.role !== "kicker")
        ?.content.text?.slice(0, 160) ||
      null;

    try {
      const endpoint = editArticleId
        ? `/api/admin/articles/${editArticleId}`
        : "/api/admin/articles";
      const method = editArticleId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          edition,
          title: resolvedTitle,
          excerpt: fullArticleBody.trim() || autoExcerpt,
          coverImageUrl: firstImage || null,
          status,
          pages: [
            {
              layoutKey: "canvas-freeform",
              backgroundColor: pageBg,
              blocks: blocks.filter((b) => b.pageIndex === 0),
            },
            {
              layoutKey: "canvas-freeform",
              backgroundColor: pageBg,
              blocks: blocks.filter((b) => b.pageIndex === 1),
            },
          ],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data.error || "Failed to save spread.",
        });
        return;
      }

      setFeedback({
        type: "ok",
        text:
          status === "PUBLISHED"
            ? "Spread published! Opening Article Archive..."
            : "Saved to Drafts.",
      });

      if (status === "PUBLISHED") {
        setTimeout(() => router.push("/admin/articles"), 700);
      } else if (!editArticleId && data.article?.id) {
        router.replace(`/admin/journal-studio?id=${data.article.id}`);
      }
    } catch {
      setFeedback({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  }

  function renderCanvasPage(pageIdx: 0 | 1) {
    const pageBlocks = blocks.filter((b) => b.pageIndex === pageIdx);
    const isTarget = activePage === pageIdx;

    return (
      <div
        ref={pageIdx === 0 ? leftPageRef : rightPageRef}
        onPointerDown={() => {
          setActivePage(pageIdx);
          setSelectedId(null);
          setEditingBlockId(null);
        }}
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "2 / 3",
          backgroundColor: pageBg,
          boxShadow: isTarget
            ? "0 0 0 2px #1c1b19, 0 18px 40px rgba(24,20,16,0.16)"
            : "0 18px 40px rgba(24,20,16,0.14)",
          overflow: "hidden",
          userSelect: editingBlockId ? "text" : "none",
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 8,
            left: 10,
            fontSize: 9,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "rgba(28,27,25,0.35)",
            pointerEvents: "none",
          }}
        >
          {pageIdx === 0 ? "LEFT PAGE" : "RIGHT PAGE"}
        </span>

        {pageBlocks.map((block) => {
          const isSelected = block.id === selectedId;
          const isEditing = block.id === editingBlockId;

          return (
            <div
              key={block.id}
              onPointerDown={(e) => startDrag(e, block)}
              onDoubleClick={(e) => {
                e.stopPropagation();
                if (block.type !== "IMAGE" && block.type !== "DIVIDER") {
                  setSelectedId(block.id);
                  setEditingBlockId(block.id);
                }
              }}
              style={{
                position: "absolute",
                left: `${block.x}%`,
                top: `${block.y}%`,
                width: `${block.w}%`,
                height: `${block.h}%`,
                cursor: isEditing ? "text" : "grab",
                outline: isEditing
                  ? "1.5px solid #245c36"
                  : isSelected
                    ? "1.5px solid #1c1b19"
                    : "1px dashed rgba(28,27,25,0.18)",
                background: isEditing
                  ? "rgba(255,255,255,0.55)"
                  : isSelected
                    ? "rgba(255,255,255,0.28)"
                    : "transparent",
                padding: block.type === "IMAGE" ? 0 : 4,
                boxSizing: "border-box",
                display: "flex",
                alignItems:
                  block.type === "DIVIDER" ? "center" : "flex-start",
              }}
            >
              {block.type === "IMAGE" ? (
                block.content.imageUrl?.trim() ? (
                  <img
                    src={block.content.imageUrl.trim()}
                    alt=""
                    draggable={false}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      pointerEvents: "none",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      background: "rgba(28,27,25,0.06)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      color: "#7a7267",
                      pointerEvents: "none",
                    }}
                  >
                    Select block to upload photo
                  </div>
                )
              ) : block.type === "DIVIDER" ? (
                <div
                  style={{
                    width: "100%",
                    height: 1,
                    background: "rgba(28,27,25,0.35)",
                  }}
                />
              ) : isEditing ? (
                <textarea
                  autoFocus
                  value={block.content.text || ""}
                  onPointerDown={(e) => e.stopPropagation()}
                  onBlur={() => setEditingBlockId(null)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      e.preventDefault();
                      setEditingBlockId(null);
                    }
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (block.type === "HEADING" || block.role === "heading") {
                      setTitle(val);
                    }
                    setBlocks((prev) =>
                      prev.map((item) =>
                        item.id === block.id
                          ? {
                              ...item,
                              content: { ...item.content, text: val },
                            }
                          : item,
                      ),
                    );
                  }}
                  style={{
                    width: "100%",
                    height: "100%",
                    border: "none",
                    outline: "none",
                    resize: "none",
                    background: "transparent",
                    padding: 0,
                    margin: 0,
                    fontFamily: resolveFontFamily(block.style.fontFamily),
                    fontSize: `${block.style.fontSize || 15}px`,
                    fontStyle: block.style.italic ? "italic" : "normal",
                    textAlign: block.style.textAlign || "left",
                    color: block.style.color || "#1c1b19",
                    lineHeight:
                      block.style.fontFamily === "handwritten" ? 1.28 : 1.4,
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    overflow: "hidden",
                    fontFamily: resolveFontFamily(block.style.fontFamily),
                    fontSize: `${block.style.fontSize || 15}px`,
                    fontStyle: block.style.italic ? "italic" : "normal",
                    textAlign: block.style.textAlign || "left",
                    color: block.style.color || "#1c1b19",
                    lineHeight:
                      block.style.fontFamily === "handwritten" ? 1.28 : 1.4,
                    whiteSpace: "pre-line",
                    pointerEvents: "none",
                  }}
                >
                  {block.content.text}
                </div>
              )}

              {isSelected && !isEditing ? (
                <div
                  onPointerDown={(e) => startResize(e, block)}
                  title="Drag to resize"
                  style={{
                    position: "absolute",
                    right: -5,
                    bottom: -5,
                    width: 11,
                    height: 11,
                    background: "#1c1b19",
                    border: "1.5px solid #f7f5f0",
                    cursor: "nwse-resize",
                    zIndex: 10,
                  }}
                />
              ) : null}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <main className="admin-dashboard">
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;500&display=swap"
      />

      <header className="admin-topbar">
        <Link href="/admin" className="admin-brand">
          KC.
        </Link>

        <div className="admin-user">
          <Link href="/admin" className="admin-logout">
            <ArrowLeft size={15} />
            <span>Workspace</span>
          </Link>
          <Link href="/admin/articles" className="admin-logout">
            <FileText size={15} />
            <span>Archive</span>
          </Link>
        </div>
      </header>

      <section className="admin-content" style={{ maxWidth: 1380 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 16,
            paddingBottom: 18,
            borderBottom: "1px solid rgba(28,27,25,0.12)",
            marginBottom: 18,
          }}
        >
          <div style={{ flex: "1 1 340px" }}>
            <p className="admin-eyebrow">
              {editArticleId
                ? "JOURNAL STUDIO · EDITING SPREAD"
                : "JOURNAL STUDIO · NEW SPREAD"}
            </p>
            <input
              type="text"
              value={title}
              onChange={(e) => handleHeadingInputChange(e.target.value)}
              placeholder="Enter Article Heading..."
              style={{
                width: "100%",
                fontFamily: '"Playfair Display", Georgia, serif',
                fontSize: "clamp(1.6rem, 2.4vw, 2.2rem)",
                border: "none",
                borderBottom: "1px solid rgba(28,27,25,0.2)",
                background: "transparent",
                padding: "4px 0",
                outline: "none",
                color: "#1c1b19",
              }}
            />
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button
              type="button"
              onClick={() => applyLayoutPreset("pro-monograph")}
              style={{
                padding: "9px 14px",
                fontSize: 11,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                border: "1px solid #1c1b19",
                background:
                  edition === "PROFESSIONAL" ? "#1c1b19" : "transparent",
                color: edition === "PROFESSIONAL" ? "#f7f5f0" : "#1c1b19",
                cursor: "pointer",
              }}
            >
              Professional
            </button>
            <button
              type="button"
              onClick={() => applyLayoutPreset("per-diary-polaroid")}
              style={{
                padding: "9px 14px",
                fontSize: 11,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                border: "1px solid #1c1b19",
                background: edition === "PERSONAL" ? "#1c1b19" : "transparent",
                color: edition === "PERSONAL" ? "#f7f5f0" : "#1c1b19",
                cursor: "pointer",
              }}
            >
              Personal
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave("DRAFT")}
              style={{
                padding: "9px 16px",
                fontSize: 11,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                border: "1px solid rgba(28,27,25,0.35)",
                background: "transparent",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Check size={14} />
              Save Draft
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave("PUBLISHED")}
              style={{
                padding: "9px 18px",
                fontSize: 11,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                border: "1px solid #1c1b19",
                background: "#1c1b19",
                color: "#f7f5f0",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              {saving ? (
                <Loader2 className="admin-spinner" size={14} />
              ) : (
                <>
                  <Send size={14} />
                  Publish
                </>
              )}
            </button>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <span
              style={{
                fontSize: 10,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "#6e665c",
                marginRight: 4,
              }}
            >
              TEMPLATE:
            </span>
            {EDITION_TEMPLATES[edition].map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => applyLayoutPreset(key)}
                style={{
                  padding: "6px 11px",
                  fontSize: 11,
                  border: "1px solid rgba(28,27,25,0.2)",
                  background: "rgba(255,255,255,0.5)",
                  cursor: "pointer",
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <span
              style={{
                fontSize: 10,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "#6e665c",
                marginRight: 4,
              }}
            >
              ADD TO {activePage === 0 ? "LEFT" : "RIGHT"} PAGE:
            </span>
            <button
              type="button"
              onClick={() => addBlock("HEADING")}
              style={{
                padding: "6px 10px",
                fontSize: 11,
                border: "1px solid rgba(28,27,25,0.25)",
                background: "#fff",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <Heading1 size={13} /> Heading
            </button>
            <button
              type="button"
              onClick={() => addBlock("TEXT")}
              style={{
                padding: "6px 10px",
                fontSize: 11,
                border: "1px solid rgba(28,27,25,0.25)",
                background: "#fff",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <Type size={13} /> Text
            </button>
            <button
              type="button"
              onClick={() => addBlock("IMAGE")}
              style={{
                padding: "6px 10px",
                fontSize: 11,
                border: "1px solid rgba(28,27,25,0.25)",
                background: "#fff",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <ImageIcon size={13} /> Photo
            </button>
            <button
              type="button"
              onClick={() => addBlock("QUOTE")}
              style={{
                padding: "6px 10px",
                fontSize: 11,
                border: "1px solid rgba(28,27,25,0.25)",
                background: "#fff",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <Quote size={13} /> Quote
            </button>
            <button
              type="button"
              onClick={() => addBlock("DIVIDER")}
              style={{
                padding: "6px 10px",
                fontSize: 11,
                border: "1px solid rgba(28,27,25,0.25)",
                background: "#fff",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <Minus size={13} /> Rule
            </button>
          </div>
        </div>

        {feedback ? (
          <p
            style={{
              color: feedback.type === "ok" ? "#245c36" : "#9e2a2b",
              fontSize: 13,
              marginBottom: 14,
            }}
          >
            {feedback.text}
          </p>
        ) : null}

        {loadingArticle ? (
          <Loader2 className="admin-spinner" size={24} />
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.55fr 0.75fr",
              gap: 28,
              alignItems: "start",
            }}
          >
            <div>
              <div
                style={{
                  background: "#e6dfd1",
                  padding: 24,
                  border: "1px solid rgba(28,27,25,0.12)",
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 4,
                    maxWidth: 820,
                    margin: "0 auto",
                  }}
                >
                  {renderCanvasPage(0)}
                  {renderCanvasPage(1)}
                </div>
                <p
                  style={{
                    textAlign: "center",
                    fontSize: 11,
                    color: "#6e665c",
                    marginTop: 14,
                    marginBottom: 0,
                  }}
                >
                  Double-click any text block to type directly · Drag to
                  reposition · Drag corner handle to resize
                </p>
              </div>

              <div
                style={{
                  marginTop: 24,
                  background: "rgba(255,255,255,0.7)",
                  border: "1px solid rgba(28,27,25,0.16)",
                  padding: 24,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    marginBottom: 10,
                  }}
                >
                  <label
                    htmlFor="full-article-content"
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: "#1c1b19",
                    }}
                  >
                    FULL ARTICLE CONTENT (OPENS ON “READ FULL ARTICLE →”)
                  </label>
                  <span style={{ fontSize: 11, color: "#7a7267" }}>
                    Unlimited length · Separate paragraphs with a blank line
                  </span>
                </div>

                <textarea
                  id="full-article-content"
                  rows={14}
                  value={fullArticleBody}
                  onChange={(e) => setFullArticleBody(e.target.value)}
                  placeholder="Write or paste the complete long-form article here. Readers will see this when they click 'Read Full Article →' inside the book..."
                  style={{
                    width: "100%",
                    padding: 16,
                    fontFamily: '"Playfair Display", Georgia, serif',
                    fontSize: 16,
                    lineHeight: 1.75,
                    color: "#1c1b19",
                    backgroundColor: "#faf7f0",
                    border: "1px solid rgba(28,27,25,0.2)",
                    outline: "none",
                    resize: "vertical",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            <aside
              style={{
                background: "rgba(255,255,255,0.55)",
                border: "1px solid rgba(28,27,25,0.14)",
                padding: 20,
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "#6e665c",
                  marginBottom: 14,
                }}
              >
                BLOCK INSPECTOR
              </div>

              {!selectedBlock ? (
                <div style={{ fontSize: 13, color: "#6e665c", lineHeight: 1.6 }}>
                  Click any element on the Left or Right page to edit its text,
                  image, font style, size, or exact coordinates.
                  <div style={{ marginTop: 18 }}>
                    <label
                      style={{
                        display: "block",
                        fontSize: 11,
                        marginBottom: 6,
                        color: "#1c1b19",
                      }}
                    >
                      Paper Tint
                    </label>
                    <div style={{ display: "flex", gap: 8 }}>
                      {["#f4efe6", "#faf7f0", "#ebe4d6"].map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setPageBg(hex)}
                          style={{
                            width: 26,
                            height: 26,
                            background: hex,
                            border:
                              pageBg === hex
                                ? "2px solid #1c1b19"
                                : "1px solid rgba(28,27,25,0.25)",
                            cursor: "pointer",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 14 }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <strong style={{ fontSize: 12, letterSpacing: "0.08em" }}>
                      {selectedBlock.type} BLOCK
                    </strong>
                    <button
                      type="button"
                      onClick={deleteSelectedBlock}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#9e2a2b",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        fontSize: 11,
                      }}
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>

                  {selectedBlock.type === "IMAGE" ? (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                      }}
                    >
                      <label
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 8,
                          padding: "11px 12px",
                          background: "#1c1b19",
                          color: "#f7f5f0",
                          fontSize: 11,
                          letterSpacing: "0.14em",
                          textTransform: "uppercase",
                          cursor: uploadingImg ? "wait" : "pointer",
                        }}
                      >
                        {uploadingImg ? (
                          <Loader2 className="admin-spinner" size={14} />
                        ) : (
                          <>
                            <ImageIcon size={14} />
                            <span>Upload from Gallery / Device</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingImg}
                          style={{ display: "none" }}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) void handleImageFileUpload(file);
                            e.target.value = "";
                          }}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => void openGalleryPicker()}
                        style={{
                          padding: "8px 10px",
                          fontSize: 11,
                          letterSpacing: "0.12em",
                          textTransform: "uppercase",
                          border: "1px solid rgba(28,27,25,0.28)",
                          background: "transparent",
                          cursor: "pointer",
                        }}
                      >
                        {showGalleryPicker
                          ? "Hide Media Library"
                          : "Choose from Uploaded Library"}
                      </button>

                      {showGalleryPicker ? (
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(3, 1fr)",
                            gap: 6,
                            maxHeight: 160,
                            overflowY: "auto",
                            padding: 6,
                            border: "1px solid rgba(28,27,25,0.15)",
                            background: "#f7f5f0",
                          }}
                        >
                          {galleryAssets.length === 0 ? (
                            <span
                              style={{
                                gridColumn: "1 / -1",
                                fontSize: 11,
                                color: "#7a7267",
                                padding: 8,
                              }}
                            >
                              No uploaded images yet.
                            </span>
                          ) : (
                            galleryAssets.map((asset) => (
                              <button
                                key={asset.id}
                                type="button"
                                onClick={() => {
                                  updateSelectedBlock({
                                    content: {
                                      ...selectedBlock.content,
                                      imageUrl: asset.url,
                                    },
                                  });
                                  setShowGalleryPicker(false);
                                }}
                                style={{
                                  padding: 0,
                                  border: "1px solid rgba(28,27,25,0.2)",
                                  aspectRatio: "1 / 1",
                                  overflow: "hidden",
                                  cursor: "pointer",
                                }}
                              >
                                <img
                                  src={asset.url}
                                  alt={asset.originalName}
                                  style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                  }}
                                />
                              </button>
                            ))
                          )}
                        </div>
                      ) : null}

                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: 11,
                            marginBottom: 4,
                            color: "#6e665c",
                          }}
                        >
                          Or Paste Image URL
                        </label>
                        <input
                          type="url"
                          value={selectedBlock.content.imageUrl || ""}
                          onChange={(e) =>
                            updateSelectedBlock({
                              content: {
                                ...selectedBlock.content,
                                imageUrl: e.target.value,
                              },
                            })
                          }
                          placeholder="https://..."
                          style={{
                            width: "100%",
                            padding: "8px 10px",
                            fontSize: 12,
                            border: "1px solid rgba(28,27,25,0.22)",
                          }}
                        />
                      </div>
                    </div>
                  ) : selectedBlock.type !== "DIVIDER" ? (
                    <>
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: 11,
                            marginBottom: 5,
                          }}
                        >
                          Content
                        </label>
                        <textarea
                          rows={5}
                          value={selectedBlock.content.text || ""}
                          onChange={(e) =>
                            updateSelectedBlock({
                              content: {
                                ...selectedBlock.content,
                                text: e.target.value,
                              },
                            })
                          }
                          style={{
                            width: "100%",
                            padding: "8px 10px",
                            fontSize: 13,
                            border: "1px solid rgba(28,27,25,0.22)",
                            fontFamily: "inherit",
                          }}
                        />
                      </div>

                      <div>
                        <label
                          style={{
                            display: "block",
                            fontSize: 11,
                            marginBottom: 5,
                          }}
                        >
                          Typography
                        </label>
                        <select
                          value={selectedBlock.style.fontFamily || "serif"}
                          onChange={(e) =>
                            updateSelectedBlock({
                              style: {
                                ...selectedBlock.style,
                                fontFamily: e.target.value as any,
                              },
                            })
                          }
                          style={{
                            width: "100%",
                            padding: "7px 9px",
                            fontSize: 12,
                            border: "1px solid rgba(28,27,25,0.22)",
                          }}
                        >
                          <option value="serif">Playfair Serif (Editorial)</option>
                          <option value="handwritten">
                            Caveat Script (Handwritten)
                          </option>
                          <option value="sans">DM Sans (Clean)</option>
                        </select>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: 10,
                        }}
                      >
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: 11,
                              marginBottom: 5,
                            }}
                          >
                            Font Size (px)
                          </label>
                          <input
                            type="number"
                            min={9}
                            max={48}
                            value={selectedBlock.style.fontSize || 15}
                            onChange={(e) =>
                              updateSelectedBlock({
                                style: {
                                  ...selectedBlock.style,
                                  fontSize: Number(e.target.value),
                                },
                              })
                            }
                            style={{
                              width: "100%",
                              padding: "7px 9px",
                              fontSize: 12,
                              border: "1px solid rgba(28,27,25,0.22)",
                            }}
                          />
                        </div>

                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: 11,
                              marginBottom: 5,
                            }}
                          >
                            Alignment
                          </label>
                          <select
                            value={selectedBlock.style.textAlign || "left"}
                            onChange={(e) =>
                              updateSelectedBlock({
                                style: {
                                  ...selectedBlock.style,
                                  textAlign: e.target.value as any,
                                },
                              })
                            }
                            style={{
                              width: "100%",
                              padding: "7px 9px",
                              fontSize: 12,
                              border: "1px solid rgba(28,27,25,0.22)",
                            }}
                          >
                            <option value="left">Left</option>
                            <option value="center">Center</option>
                            <option value="right">Right</option>
                          </select>
                        </div>
                      </div>
                    </>
                  ) : null}

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 8,
                      paddingTop: 10,
                      borderTop: "1px solid rgba(28,27,25,0.1)",
                      fontSize: 11,
                      color: "#6e665c",
                    }}
                  >
                    <div>X: {selectedBlock.x}%</div>
                    <div>Y: {selectedBlock.y}%</div>
                    <div>Width: {selectedBlock.w}%</div>
                    <div>Height: {selectedBlock.h}%</div>
                  </div>
                </div>
              )}
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}

export default function JournalStudioPage() {
  return (
    <Suspense
      fallback={
        <main className="admin-screen">
          <Loader2 className="admin-spinner" size={24} />
        </main>
      }
    >
      <JournalStudioInner />
    </Suspense>
  );
}