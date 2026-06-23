import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { db } from "@/lib/firebase";
import { collection, getDocs, addDoc } from "firebase/firestore";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ThumbsUp, ThumbsDown, Star, Palette } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "./dashboard";
import { useProjectsData, type UnifiedProject } from "@/lib/use-projects-data";
import { getDemoProject, validationBadge } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/community")({
  component: CommunityPage,
});

function CommunityPage() {
  const { projects } = useProjectsData();

  const { data: reviews = [] } = useQuery({
    queryKey: ["allReviews"],
    queryFn: async () => {
      const snapshot = await getDocs(collection(db, "reviews"));
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as any);
    },
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Community Validation</h1>
        <p className="text-muted-foreground mt-1">Like, rate and review designs from the community.</p>
      </div>

      <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 items-stretch">
        {projects.map((p) => (
          <DesignReviewCard
            key={p.id}
            project={p}
            allReviews={reviews.filter((r) => r.project_id === p.id)}
          />
        ))}
      </div>
    </div>
  );
}

type ReviewRow = { id: string; rating: number; vote: string; comment: string | null; user_id: string };
type LocalComment = { id: string; rating: number; comment: string; at: number };

function DesignReviewCard({ project, allReviews }: { project: UnifiedProject; allReviews: ReviewRow[] }) {
  const qc = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const demo = project.isDemo ? getDemoProject(project.id) : undefined;

  // Local interaction state — works for both demo and real projects
  const [userVote, setUserVote] = useState<"like" | "dislike" | null>(null);
  const [localComments, setLocalComments] = useState<LocalComment[]>([]);

  const baseLikes = demo ? demo.likes : allReviews.filter((r) => r.vote === "like").length;
  const baseDislikes = demo ? demo.dislikes : allReviews.filter((r) => r.vote === "dislike").length;
  const likes = baseLikes + (userVote === "like" ? 1 : 0);
  const dislikes = baseDislikes + (userVote === "dislike" ? 1 : 0);
  const baseAvg = demo
    ? demo.avgRating
    : allReviews.length
      ? Number((allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length).toFixed(1))
      : 0;
  const baseReviewCount = demo ? demo.reviewCount : allReviews.length;
  const reviewCount = baseReviewCount + localComments.length;
  const avg = localComments.length
    ? Number(
        (
          (baseAvg * baseReviewCount + localComments.reduce((s, c) => s + c.rating, 0)) /
          reviewCount
        ).toFixed(1),
      )
    : baseAvg;
  const badge = validationBadge(likes, dislikes, avg);

  const persistReview = useMutation({
    mutationFn: async ({ vote, commentText }: { vote: "like" | "dislike"; commentText?: string }) => {
      if (project.isDemo) return;
      const uid = localStorage.getItem("vyra:uid");
      if (!uid) throw new Error("Not signed in");
      await addDoc(collection(db, "reviews"), {
        project_id: project.id,
        user_id: uid,
        rating,
        vote,
        comment: commentText ?? null,
        created_at: new Date().toISOString()
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allReviews"] });
      qc.invalidateQueries({ queryKey: ["reviewCount"] });
    },
  });

  const handleVote = (vote: "like" | "dislike") => {
    setUserVote((prev) => (prev === vote ? null : vote));
    if (!project.isDemo) persistReview.mutate({ vote });
    toast.success(vote === "like" ? "Liked" : "Disliked");
  };

  const handleSubmitComment = () => {
    if (!comment.trim()) {
      toast.error("Write something first");
      return;
    }
    setLocalComments((prev) => [
      { id: crypto.randomUUID(), rating, comment: comment.trim(), at: Date.now() },
      ...prev,
    ]);
    if (!project.isDemo) persistReview.mutate({ vote: userVote ?? "like", commentText: comment.trim() });
    setComment("");
    toast.success("Comment posted");
  };

  const badgeTone =
    badge === "Highly Validated"
      ? "bg-primary/15 text-primary border-primary/30"
      : badge === "Validated"
        ? "bg-success/15 text-success border-success/30"
        : "bg-destructive/15 text-destructive border-destructive/30";

  return (
    <Card className="overflow-hidden flex flex-col h-full">
      <div
        className="aspect-[4/3] relative flex-shrink-0 flex items-center justify-center"
        style={{ backgroundColor: "#f5efe6" }}
      >
        {project.image_url ? (
          <img
            src={project.image_url}
            alt={project.project_name}
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="text-muted-foreground"><Palette className="h-8 w-8" /></div>
        )}
        <Badge variant="outline" className={`absolute top-2 left-2 ${badgeTone}`}>{badge}</Badge>
      </div>
      <div className="p-4 space-y-3 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-semibold truncate">{project.project_name}</h3>
            <p className="text-xs text-muted-foreground">{project.product_type}</p>
          </div>
          <StatusBadge status={project.status} />
        </div>

        <div className="grid grid-cols-4 gap-2 text-center text-xs bg-muted/50 rounded-lg p-2">
          <div><div className="font-bold text-sm">{likes}</div><div className="text-muted-foreground">Likes</div></div>
          <div><div className="font-bold text-sm">{dislikes}</div><div className="text-muted-foreground">Dislikes</div></div>
          <div><div className="font-bold text-sm">{avg || "—"}</div><div className="text-muted-foreground">Rating</div></div>
          <div><div className="font-bold text-sm">{reviewCount}</div><div className="text-muted-foreground">Reviews</div></div>
        </div>

        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} className="p-0.5">
              <Star className={`h-5 w-5 ${n <= rating ? "fill-warning text-warning" : "text-muted-foreground"}`} />
            </button>
          ))}
          <span className="text-xs text-muted-foreground ml-2">{rating}/5</span>
        </div>

        <Textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Leave a comment..."
          rows={2}
          className="resize-none"
        />
        <Button onClick={handleSubmitComment} size="sm" variant="secondary">
          Post Comment
        </Button>

        {localComments.length > 0 && (
          <div className="space-y-2 max-h-32 overflow-y-auto border-t border-border pt-2">
            {localComments.map((c) => (
              <div key={c.id} className="text-xs">
                <div className="flex items-center gap-1 text-warning">
                  {Array.from({ length: c.rating }).map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-warning" />
                  ))}
                </div>
                <p className="text-muted-foreground">{c.comment}</p>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2 mt-auto pt-2">
          <Button
            onClick={() => handleVote("like")}
            size="sm"
            variant={userVote === "like" ? "default" : "outline"}
            className="flex-1"
          >
            <ThumbsUp className="h-4 w-4 mr-1" />Like
          </Button>
          <Button
            onClick={() => handleVote("dislike")}
            size="sm"
            variant={userVote === "dislike" ? "default" : "outline"}
            className="flex-1"
          >
            <ThumbsDown className="h-4 w-4 mr-1" />Dislike
          </Button>
        </div>
      </div>
    </Card>
  );
}
