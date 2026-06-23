import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { db } from "@/lib/firebase";
import { collection, query as firestoreQuery, where, getDocs, doc, getDoc } from "firebase/firestore";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Palette, CheckCircle2, AlertTriangle, Sparkles, Star, ThumbsUp, ThumbsDown } from "lucide-react";
import {
  mockSubScores,
  recommendations as defaultRecs,
  getDemoProject,
  type DemoReview,
} from "@/lib/mock-data";
import { StatusBadge } from "./dashboard";
import { CircularScore } from "@/components/circular-score";
import { LifecycleTimeline } from "@/components/lifecycle-timeline";

export const Route = createFileRoute("/_authenticated/projects/$id")({
  component: ProjectDetails,
});

type ProjectView = {
  id: string;
  project_name: string;
  product_type: string;
  target_audience: string;
  description: string | null;
  image_url: string | null;
  viability_score: number;
  status: string;
  created_at: string;
  subScores: { marketFit: number; trendAlignment: number; communityInterest: number; commercialPotential: number };
  likes: number;
  dislikes: number;
  avgRating: number;
  reviewCount: number;
  reviews: DemoReview[];
  recommendations: string[];
  isDemo: boolean;
};

function ProjectDetails() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const demo = getDemoProject(id);

  const { data: project, isLoading } = useQuery({
    enabled: !demo,
    queryKey: ["project", id],
    queryFn: async () => {
      const docRef = doc(db, "projects", id);
      const snapshot = await getDoc(docRef);
      if (!snapshot.exists()) return null;
      return { id: snapshot.id, ...snapshot.data() } as any;
    },
  });

  const { data: reviews = [] } = useQuery({
    enabled: !demo,
    queryKey: ["reviews", id],
    queryFn: async () => {
      const q = firestoreQuery(collection(db, "reviews"), where("project_id", "==", id));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as any);
    },
  });

  if (!demo && isLoading) return <p className="text-muted-foreground">Loading...</p>;
  if (!demo && !project) return (
    <div className="text-center py-12">
      <p>Project not found.</p>
      <Button asChild variant="link"><Link to="/projects">Back to projects</Link></Button>
    </div>
  );

  const view: ProjectView = demo
    ? { ...demo, isDemo: true }
    : (() => {
        const sub = mockSubScores(project!.id);
        const likes = reviews.filter((r) => r.vote === "like").length;
        const dislikes = reviews.filter((r) => r.vote === "dislike").length;
        const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
        return {
          id: project!.id,
          project_name: project!.project_name,
          product_type: project!.product_type,
          target_audience: project!.target_audience,
          description: project!.description,
          image_url: project!.image_url,
          viability_score: project!.viability_score,
          status: project!.status,
          created_at: project!.created_at,
          subScores: sub,
          likes,
          dislikes,
          avgRating: Number(avg.toFixed(1)),
          reviewCount: reviews.length,
          reviews: reviews.slice(0, 5).map((r, i) => ({
            id: r.id,
            rating: r.rating,
            vote: r.vote as "like" | "dislike",
            comment: r.comment ?? "",
            author: `Reviewer ${i + 1}`,
          })),
          recommendations: defaultRecs.slice(0, 4),
          isDemo: false,
        };
      })();

  const productionStatus =
    view.viability_score >= 85 && view.avgRating >= 4.3
      ? { label: "Production Recommended", tone: "primary" as const }
      : view.viability_score >= 70
        ? { label: "Needs More Validation", tone: "warning" as const }
        : { label: "Needs Improvement", tone: "destructive" as const };

  const createdLabel = new Date(view.created_at).toLocaleDateString(undefined, {
    year: "numeric", month: "short", day: "numeric",
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: "/projects" })}>
          <ArrowLeft className="h-4 w-4 mr-2" />Back to projects
        </Button>
        {view.isDemo && (
          <span className="text-xs px-2.5 py-1 rounded-md border border-primary/40 bg-primary/5 text-primary font-medium">
            Demo Project
          </span>
        )}
      </div>

      {/* SECTION A — Design overview */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card className="overflow-hidden">
            <div className="aspect-square bg-muted">
              {view.image_url ? (
                <img src={view.image_url} alt={view.project_name} className="w-full h-full object-cover" />
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground"><Palette className="h-12 w-12" /></div>
              )}
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-xl font-bold">{view.project_name}</h2>
              <StatusBadge status={view.status} />
            </div>
            <InfoRow label="Product Type" value={view.product_type} />
            <InfoRow label="Target Audience" value={view.target_audience} />
            <InfoRow label="Creation Date" value={createdLabel} />
            {view.description && (
              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Description</div>
                <p className="text-sm">{view.description}</p>
              </div>
            )}
          </Card>
        </div>

        {/* SECTION B — Viability intelligence */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6" style={{ background: "var(--gradient-hero)" }}>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />Viability Intelligence
            </div>
            <div className="mt-4 flex items-center gap-6 flex-wrap">
              <CircularScore value={view.viability_score} />
              <div className="flex-1 min-w-[200px] space-y-3">
                <ScoreRow label="Market Fit" value={view.subScores.marketFit} />
                <ScoreRow label="Trend Alignment" value={view.subScores.trendAlignment} />
                <ScoreRow label="Community Interest" value={view.subScores.communityInterest} />
                <ScoreRow label="Commercial Potential" value={view.subScores.commercialPotential} />
              </div>
            </div>
          </Card>

          {/* SECTION D — Lifecycle */}
          <Card className="p-5">
            <h3 className="font-semibold mb-4">Design Lifecycle</h3>
            <LifecycleTimeline status={view.status} />
          </Card>

          {/* SECTION C — Recommendations */}
          <Card className="p-5">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />AI Recommendations
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {view.recommendations.map((r) => (
                <div key={r} className="flex items-start gap-2 text-sm rounded-lg border bg-card p-3">
                  <CheckCircle2 className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                  <span>{r}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* SECTION E — Production recommendation */}
          <Card className="p-5">
            <h3 className="font-semibold mb-3">Production Recommendation</h3>
            <div
              className={`rounded-lg border-2 p-4 space-y-3 ${
                productionStatus.tone === "primary"
                  ? "border-primary bg-primary/5"
                  : productionStatus.tone === "warning"
                    ? "border-warning bg-warning/5"
                    : "border-destructive bg-destructive/5"
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-lg font-semibold">{productionStatus.label}</div>
                <StatusBadge status={productionStatus.label} />
              </div>
              <ul className="space-y-1.5 text-sm">
                <Check label="Strong viability score" active={view.viability_score >= 75} />
                <Check label="Positive market fit" active={view.subScores.marketFit >= 75} />
                <Check label="Strong community response" active={view.avgRating >= 4.0} />
              </ul>
              <p className="text-sm text-muted-foreground border-t pt-3">
                {productionStatus.tone === "primary"
                  ? "Recommendation: Proceed to production planning."
                  : productionStatus.tone === "warning"
                    ? "Recommendation: Gather more community feedback before proceeding."
                    : "Recommendation: Iterate on the design and resubmit for validation."}
              </p>
            </div>
          </Card>

          {/* Validation summary */}
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="font-semibold">Validation Summary</h3>
              <Button asChild variant="outline" size="sm">
                <Link to="/community">Open Community</Link>
              </Button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <Stat icon={<ThumbsUp className="h-4 w-4 text-success" />} label="Likes" value={view.likes} />
              <Stat icon={<ThumbsDown className="h-4 w-4 text-destructive" />} label="Dislikes" value={view.dislikes} />
              <Stat icon={<Star className="h-4 w-4 text-warning fill-warning" />} label="Avg Rating" value={view.avgRating || "—"} />
              <Stat icon={<Sparkles className="h-4 w-4 text-primary" />} label="Reviews" value={view.reviewCount} />
            </div>

            {view.reviews.length > 0 && (
              <>
                <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Recent Reviews</div>
                <ul className="space-y-3">
                  {view.reviews.map((r) => (
                    <li key={r.id} className="rounded-lg border bg-card p-3">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`h-4 w-4 ${n <= r.rating ? "fill-warning text-warning" : "text-muted-foreground/30"}`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-muted-foreground">{r.author}</span>
                      </div>
                      {r.comment && <p className="text-sm">{r.comment}</p>}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="text-sm font-medium">{value}</div>
    </div>
  );
}

function ScoreRow({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="font-medium">{label}</span>
        <span className="font-bold">{value}%</span>
      </div>
      <Progress value={value} />
    </div>
  );
}

function Stat({ label, value, icon }: { label: string; value: number | string; icon: React.ReactNode }) {
  return (
    <div className="rounded-lg border bg-card p-3 text-center">
      <div className="flex items-center justify-center mb-1">{icon}</div>
      <div className="text-xl font-bold">{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
    </div>
  );
}

function Check({ label, active }: { label: string; active: boolean }) {
  return (
    <li className="flex items-center gap-2">
      {active ? (
        <CheckCircle2 className="h-4 w-4 text-success" />
      ) : (
        <AlertTriangle className="h-4 w-4 text-muted-foreground" />
      )}
      <span className={active ? "" : "text-muted-foreground"}>{label}</span>
    </li>
  );
}
