export type JournalEdition = "professional" | "personal";

export type EditorialBlockType =
  | "TEXT"
  | "IMAGE"
  | "QUOTE"
  | "HEADING"
  | "DIVIDER"
  | "SPACER"
  | "CUSTOM";

export type EditorialLayoutKey =
  | "editorial-intro"
  | "editorial-hero-left"
  | "editorial-photo-right"
  | "editorial-body"
  | "personal-intro"
  | "personal-letter"
  | "personal-polaroid"
  | "closing";

export type EditorialBlockData = {
  id: string;
  type: EditorialBlockType;
  order: number;
  content: {
    text?: string;
    subtitle?: string;
    kicker?: string;
    date?: string;
    salutation?: string;
    signature?: string;
    paragraphs?: string[];
    imageUrl?: string;
    altText?: string;
    caption?: string;
    tape?: boolean;
    botanical?: boolean;
    variant?: "polaroid" | "editorial" | "full";
  };
  style?: Record<string, string | number>;
  positionX?: number | null;
  positionY?: number | null;
  width?: number | null;
  height?: number | null;
};

export type EditorialPageData = {
  id: string;
  pageNumber: number;
  layoutKey: EditorialLayoutKey | string;
  backgroundColor?: string | null;
  blocks: EditorialBlockData[];
};

export type JournalEntry = {
  id: string;
  slug?: string;
  category: JournalEdition;
  title: string;
  subtitle?: string;
  publishedAt?: string;
  dateLabel?: string;
  excerpt?: string;
  content?: string | string[];
  quote?: string;
  coverImageUrl?: string;
  imageCaption?: string;
  salutation?: string;
  signature?: string;
  editorialPages?: EditorialPageData[];
};

export const JOURNAL_DEMO_ENTRIES: JournalEntry[] = [
  {
    id: "professional-sample-01",
    slug: "the-quiet-power-of-good-law",
    category: "professional",
    title: "The Quiet Power of Good Law",
    subtitle: "On justice, restraint, and what truly lasts.",
    publishedAt: "LEGAL THOUGHTS",
    dateLabel: "VOL. 01 · NO. 01",
    excerpt:
      "Law is not just about rules—it is about people. And in a world that moves too fast, its quiet strength reminds us what really matters.",
    content: [
      "Good commercial counsel rarely announces itself with noise. It sits in the architecture of an agreement before a dispute ever arises—in clear definitions, balanced risk allocation, and clauses written to be understood rather than weaponised.",
      "When founders and enterprises treat legal structure as a foundation rather than an afterthought, governance becomes an enabler of speed rather than friction.",
    ],
    quote: "Justice is not a principle, but a practice.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "personal-sample-01",
    slug: "quiet-gratitude-and-slowing-down",
    category: "personal",
    title: "Quiet Gratitude",
    dateLabel: "14 April, 2025",
    salutation: "Dear Journal,",
    signature: "Goodnight,\nK.",
    excerpt:
      "Some days feel heavier than others. Today was one of them—a mix of ambition, exhaustion, and quiet gratitude.",
    content: [
      "I'm learning to slow down, to appreciate the little things, and to trust the process.",
      "Maybe that's enough for now.",
    ],
    quote: "A peaceful mind builds a beautiful life.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
  },
];