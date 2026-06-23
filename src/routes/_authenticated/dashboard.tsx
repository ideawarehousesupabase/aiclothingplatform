import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Palette, TrendingUp, Users, FileCheck2, Sparkles, ArrowRight } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { useProjectsData } from "@/lib/use-projects-data";
import { getDemoProject } from "@/lib/mock-data";
import { useQuery } from "@tanstack/react-query";
import { db } from "@/lib/firebase";
import { collection, getCountFromServer } from "firebase/firestore";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Dashboard,
});

function Dashboard() {
  const { projects, userProjects, isDemo } = useProjectsData();

  const { data: realReviewCount = 0 } = useQuery({
    queryKey: ["reviewCount"],
    queryFn: async () => {
      const coll = collection(db, "reviews");
      const snapshot = await getCountFromServer(coll);
      return snapshot.data().count;
    },
  });

  const totalProjects = projects.length;
  const designsSubmitted = projects.filter((p) => p.status !== "Draft").length;
  const avgScore = projects.length
    ? Math.round(projects.reduce((s, p) => s + (p.viability_score || 0), 0) / projects.length)
    : 0;
  const reviewCount = isDemo
    ? projects.reduce((sum, p) => {
        const d = getDemoProject(p.id);
        return sum + (d?.reviewCount || 0);
      }, 0)
    : realReviewCount;

  const statusCounts = {
    Draft: projects.filter((p) => p.status === "Draft").length,
    "Under Review": projects.filter((p) => p.status === "Under Review").length,
    Validated: projects.filter((p) => p.status === "Validated").length,
    "Production Recommended": projects.filter((p) => p.status === "Production Recommended").length,
    "Needs Improvement": projects.filter((p) => p.status === "Needs Improvement").length,
  };

  const chartData = Object.entries(statusCounts)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));
  const COLORS = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-4)"];

  const stats = [
    { label: "Total Projects", value: totalProjects, icon: Palette, tone: "bg-primary/10 text-primary" },
    { label: "Designs Submitted", value: designsSubmitted, icon: FileCheck2, tone: "bg-blue-500/10 text-blue-600" },
    { label: "Avg Viability Score", value: avgScore || "—", icon: TrendingUp, tone: "bg-success/15 text-success" },
    { label: "Community Reviews", value: reviewCount, icon: Users, tone: "bg-warning/15 text-warning-foreground" },
  ];

  const nextAction = getNextAction(projects.length, projects);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your design projects and community signals.</p>
      </div>

      {/* Next action */}
      <Card className="p-5 border-2 border-primary/30 bg-primary/5">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/15 text-primary flex items-center justify-center flex-shrink-0">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] uppercase tracking-widest text-primary font-semibold">
              Recommended Next Action
            </div>
            <div className="font-medium mt-0.5">{nextAction.title}</div>
          </div>
          <Link
            to={nextAction.to}
            className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1"
          >
            Go <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Card>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <div className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${s.tone}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div className="mt-3 text-2xl font-bold">{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Recent Projects</h2>
            <Link to="/projects" className="text-sm text-primary hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-border">
            <div className="hidden sm:grid grid-cols-[56px_minmax(0,1fr)_80px_140px] gap-4 px-3 pb-2 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
              <span></span>
              <span>Project</span>
              <span className="text-right">Score</span>
              <span className="text-right">Status</span>
            </div>
            {projects.slice(0, 5).map((p) => (
              <Link
                key={p.id}
                to="/projects/$id"
                params={{ id: p.id }}
                className="grid grid-cols-[56px_minmax(0,1fr)_80px_140px] items-center gap-4 px-3 py-3 rounded-lg hover:bg-muted/60 transition"
              >
                <div className="h-14 w-14 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                  {p.image_url ? (
                    <img src={p.image_url} alt={p.project_name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-muted-foreground"><Palette className="h-5 w-5" /></div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="font-medium truncate">{p.project_name}</div>
                  <div className="text-xs text-muted-foreground truncate">{p.product_type}</div>
                </div>
                <div className="text-right tabular-nums">
                  <div className="text-sm font-semibold">{p.viability_score}</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wide">score</div>
                </div>
                <div className="flex justify-end">
                  <StatusBadge status={p.status} />
                </div>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold mb-4">Status Breakdown</h2>
          {chartData.length === 0 ? (
            <p className="text-sm text-muted-foreground">No data yet.</p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={4}>
                    {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {chartData.map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} />
                      <span>{d.name}</span>
                    </div>
                    <span className="font-semibold">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

function getNextAction(userCount: number, projects: { status: string }[]) {
  if (userCount === 0) return { title: "Create your first design project", to: "/projects" as const };
  const needsReview = projects.some((p) => p.status === "Draft" || p.status === "Under Review");
  if (needsReview) return { title: "Submit a project for community validation", to: "/community" as const };
  const ready = projects.some((p) => p.status === "Production Recommended");
  if (ready) return { title: "Project ready for production consideration", to: "/insights" as const };
  return { title: "Boost engagement on your validated designs", to: "/community" as const };
}

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "Production Recommended" ? "bg-primary/15 text-primary border-primary/30"
    : status === "Validated" ? "bg-success/20 text-success border-success/30"
    : status === "Under Review" ? "bg-blue-500/15 text-blue-700 border-blue-500/30"
    : status === "Needs Improvement" ? "bg-destructive/15 text-destructive border-destructive/30"
    : "bg-muted text-muted-foreground border-border";
  return <Badge variant="outline" className={tone}>{status}</Badge>;
}
