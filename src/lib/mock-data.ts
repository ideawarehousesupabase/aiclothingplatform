// All numbers here are mock data for the MVP demo — no real ML/AI runs.

export type ProjectStatus =
  | "Draft"
  | "Under Review"
  | "Validated"
  | "Production Recommended"
  | "Needs Improvement";

export type DemoReview = {
  id: string;
  rating: number;
  vote: "like" | "dislike";
  comment: string;
  author: string;
};

export type DemoProject = {
  id: string;
  project_name: string;
  product_type: string;
  target_audience: string;
  description: string;
  image_url: string;
  viability_score: number;
  status: ProjectStatus;
  created_at: string;
  subScores: {
    marketFit: number;
    trendAlignment: number;
    communityInterest: number;
    commercialPotential: number;
  };
  likes: number;
  dislikes: number;
  avgRating: number;
  reviewCount: number;
  reviews: DemoReview[];
  recommendations: string[];
  isDemo: true;
};

export function mockViabilityScore(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return 60 + (Math.abs(h) % 36); // 60-95
}

export function mockSubScores(seed: string) {
  const base = mockViabilityScore(seed);
  const jitter = (n: number) =>
    Math.max(40, Math.min(98, base + ((seed.charCodeAt(n % seed.length) || 0) % 20) - 10));
  return {
    marketFit: jitter(1),
    trendAlignment: jitter(3),
    communityInterest: jitter(5),
    commercialPotential: jitter(7),
  };
}

export function statusFromScore(score: number): ProjectStatus {
  if (score >= 88) return "Production Recommended";
  if (score >= 75) return "Validated";
  if (score >= 65) return "Under Review";
  return "Needs Improvement";
}

export const recommendations = [
  "Strong commercial potential for the target audience",
  "Suitable for the community validation phase",
  "High engagement likelihood across reviewers",
  "Strong alignment with current market trends",
  "Consider launching as a limited edition collection",
];

export const viabilityTrend = [
  { month: "Jan", score: 64 },
  { month: "Feb", score: 68 },
  { month: "Mar", score: 72 },
  { month: "Apr", score: 70 },
  { month: "May", score: 78 },
  { month: "Jun", score: 82 },
  { month: "Jul", score: 85 },
];

export const engagementData = [
  { day: "Mon", reviews: 12 },
  { day: "Tue", reviews: 18 },
  { day: "Wed", reviews: 22 },
  { day: "Thu", reviews: 17 },
  { day: "Fri", reviews: 28 },
  { day: "Sat", reviews: 34 },
  { day: "Sun", reviews: 26 },
];

export const popularProductTypes = [
  { name: "Hoodies", value: 35 },
  { name: "T-Shirts", value: 30 },
  { name: "Caps", value: 20 },
  { name: "Jackets", value: 15 },
];

export const nextActions = [
  { title: "Increase validation activity on under-reviewed designs", tone: "warning" as const },
  { title: "Promote your top-performing design to the community", tone: "default" as const },
  { title: "Launch a validated collection for production", tone: "success" as const },
];

const REVIEW_AUTHORS = ["Maya R.", "Jordan K.", "Priya S.", "Alex T.", "Sam D.", "Chloe N."];

function review(i: number, rating: number, vote: "like" | "dislike", comment: string): DemoReview {
  return { id: `r-${i}`, rating, vote, comment, author: REVIEW_AUTHORS[i % REVIEW_AUTHORS.length] };
}

export const DEMO_PROJECTS: DemoProject[] = [
  {
    id: "demo-urban-pulse-hoodie",
    project_name: "Urban Pulse Hoodie",
    product_type: "Hoodie",
    target_audience: "Gen Z Streetwear Enthusiasts",
    description:
      "Oversized hoodie featuring geometric graphics inspired by modern urban culture.",
    image_url:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
    viability_score: 89,
    status: "Production Recommended",
    created_at: "2026-04-12T10:00:00Z",
    subScores: { marketFit: 91, trendAlignment: 87, communityInterest: 90, commercialPotential: 88 },
    likes: 87,
    dislikes: 8,
    avgRating: 4.8,
    reviewCount: 3,
    reviews: [
      review(0, 5, "like", "Would definitely buy this."),
      review(1, 4, "like", "Love the color palette."),
      review(2, 5, "like", "Looks trendy and market-ready."),
    ],
    recommendations: [
      "Strong commercial potential for Gen Z audience",
      "High engagement likelihood across early reviewers",
      "Strong alignment with current streetwear trends",
      "Consider launching as a limited edition drop",
    ],
    isDemo: true,
  },
  {
    id: "demo-retro-wave-tee",
    project_name: "Retro Wave Tee",
    product_type: "T-Shirt",
    target_audience: "Young Adults",
    description: "Vintage-inspired t-shirt featuring retro synthwave graphics.",
    image_url:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
    viability_score: 76,
    status: "Validated",
    created_at: "2026-05-02T10:00:00Z",
    subScores: { marketFit: 80, trendAlignment: 72, communityInterest: 75, commercialPotential: 77 },
    likes: 61,
    dislikes: 12,
    avgRating: 4.2,
    reviewCount: 2,
    reviews: [
      review(3, 4, "like", "Cool design."),
      review(4, 4, "like", "Looks marketable."),
    ],
    recommendations: [
      "Solid market fit for young adult casualwear",
      "Suitable for the community validation phase",
      "Consider expanding the colorway range before launch",
    ],
    isDemo: true,
  },
  {
    id: "demo-eco-minimal-cap",
    project_name: "Eco Minimal Cap",
    product_type: "Cap",
    target_audience: "Sustainable Fashion Consumers",
    description: "Minimal embroidered cap promoting eco-conscious fashion.",
    image_url:
      "https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=900&q=80",
    viability_score: 68,
    status: "Needs Improvement",
    created_at: "2026-05-20T10:00:00Z",
    subScores: { marketFit: 70, trendAlignment: 65, communityInterest: 66, commercialPotential: 69 },
    likes: 34,
    dislikes: 18,
    avgRating: 3.5,
    reviewCount: 2,
    reviews: [
      review(5, 3, "dislike", "Needs stronger branding."),
      review(0, 3, "like", "Good idea but feels too plain."),
    ],
    recommendations: [
      "Improve branding presence on the front panel",
      "Boost community engagement before validation",
      "Consider a bolder colorway for trend alignment",
    ],
    isDemo: true,
  },
  {
    id: "demo-midnight-varsity-jacket",
    project_name: "Midnight Varsity Jacket",
    product_type: "Jacket",
    target_audience: "College Fashion Market",
    description: "Premium varsity jacket with modern embroidered detailing.",
    image_url:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80",
    viability_score: 92,
    status: "Production Recommended",
    created_at: "2026-06-01T10:00:00Z",
    subScores: { marketFit: 93, trendAlignment: 91, communityInterest: 90, commercialPotential: 94 },
    likes: 102,
    dislikes: 6,
    avgRating: 4.9,
    reviewCount: 3,
    reviews: [
      review(1, 5, "like", "Premium feel — would wear daily."),
      review(2, 5, "like", "Embroidery detailing is on point."),
      review(3, 5, "like", "Perfect for the college crowd."),
    ],
    recommendations: [
      "Exceptional commercial potential for the college market",
      "Strong alignment with premium varsity trend",
      "Proceed directly to production planning",
      "Consider a capsule collection extension",
    ],
    isDemo: true,
  },
  {
    id: "demo-sunset-bomber",
    project_name: "Sunset Bomber",
    product_type: "Jacket",
    target_audience: "Urban Creatives",
    description: "Lightweight bomber with gradient sunset panels and tonal embroidery.",
    image_url:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80",
    viability_score: 83,
    status: "Validated",
    created_at: "2026-06-05T10:00:00Z",
    subScores: { marketFit: 85, trendAlignment: 82, communityInterest: 80, commercialPotential: 84 },
    likes: 74,
    dislikes: 9,
    avgRating: 4.5,
    reviewCount: 3,
    reviews: [
      review(2, 5, "like", "Color blocking is fire."),
      review(4, 4, "like", "Great for transitional seasons."),
      review(5, 5, "like", "Would buy on launch."),
    ],
    recommendations: [
      "Strong appeal among urban creative audiences",
      "Trend-aligned with seasonal outerwear demand",
      "Consider a limited two-colorway drop",
    ],
    isDemo: true,
  },
  {
    id: "demo-court-classic-tee",
    project_name: "Court Classic Tee",
    product_type: "T-Shirt",
    target_audience: "Athleisure Buyers",
    description: "Retro-court inspired tee with bold typography and athletic stripes.",
    image_url:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80",
    viability_score: 71,
    status: "Under Review",
    created_at: "2026-06-08T10:00:00Z",
    subScores: { marketFit: 74, trendAlignment: 70, communityInterest: 72, commercialPotential: 69 },
    likes: 48,
    dislikes: 14,
    avgRating: 4.0,
    reviewCount: 2,
    reviews: [
      review(0, 4, "like", "Clean retro vibes."),
      review(3, 4, "like", "Typography could be bolder."),
    ],
    recommendations: [
      "Refine typography weight before validation",
      "Test secondary stripe colorways with the community",
    ],
    isDemo: true,
  },
  {
    id: "demo-arctic-puffer",
    project_name: "Arctic Puffer Vest",
    product_type: "Jacket",
    target_audience: "Outdoor Lifestyle",
    description: "Cropped puffer vest with recycled fill and reflective trim.",
    image_url:
      "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=900&q=80",
    viability_score: 87,
    status: "Production Recommended",
    created_at: "2026-06-12T10:00:00Z",
    subScores: { marketFit: 88, trendAlignment: 85, communityInterest: 86, commercialPotential: 89 },
    likes: 95,
    dislikes: 7,
    avgRating: 4.7,
    reviewCount: 3,
    reviews: [
      review(1, 5, "like", "Loved the recycled story."),
      review(2, 5, "like", "Fits the outdoor crowd perfectly."),
      review(4, 4, "like", "Great winter staple."),
    ],
    recommendations: [
      "Production-ready with strong sustainability angle",
      "Pair with a hoodie capsule for cross-sell",
      "Highlight recycled materials in launch story",
    ],
    isDemo: true,
  },
];

export const DEMO_DASHBOARD_METRICS = {
  totalProjects: 8,
  designsSubmitted: 8,
  avgViabilityScore: 81,
  communityReviews: 148,
  statusBreakdown: {
    "Production Recommended": 3,
    Validated: 3,
    "Needs Improvement": 1,
    "Under Review": 1,
  },
};

export const LIFECYCLE_STAGES: ProjectStatus[] = [
  "Draft",
  "Under Review",
  "Validated",
  "Production Recommended",
];

export function getDemoProject(id: string): DemoProject | undefined {
  return DEMO_PROJECTS.find((p) => p.id === id);
}

export function validationBadge(likes: number, dislikes: number, avg: number) {
  if (avg >= 4.5 && likes >= 60) return "Highly Validated";
  if (avg >= 4.0) return "Validated";
  return "Needs Improvement";
}
