import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { viabilityTrend, engagementData, nextActions, popularProductTypes } from "@/lib/mock-data";
import { TrendingUp, ArrowRight, CheckCircle2, AlertTriangle, Sparkles } from "lucide-react";
import { useProjectsData } from "@/lib/use-projects-data";

export const Route = createFileRoute("/_authenticated/insights")({
  component: InsightsPage,
});

function InsightsPage() {
  const { projects, isDemo } = useProjectsData();

  const top = [...projects].sort((a, b) => b.viability_score - a.viability_score).slice(0, 5);

  const typeCounts: Record<string, number> = {};
  projects.forEach((p) => { typeCounts[p.product_type] = (typeCounts[p.product_type] || 0) + 1; });
  const liveTypeData = Object.entries(typeCounts).map(([name, value]) => ({ name, value }));
  const typeData = isDemo ? popularProductTypes : liveTypeData;

  const COLORS = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)", "var(--color-chart-4)", "var(--color-chart-5)"];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Insights</h1>
        <p className="text-muted-foreground mt-1">Mock intelligence dashboards across the platform.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold">Viability Trends</h2>
              <p className="text-xs text-muted-foreground">Average score across all projects</p>
            </div>
            <TrendingUp className="h-5 w-5 text-success" />
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={viabilityTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
              <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }} />
              <Line type="monotone" dataKey="score" stroke="var(--color-chart-1)" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold mb-4">Community Engagement</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={engagementData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={12} />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
              <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }} />
              <Bar dataKey="reviews" fill="var(--color-chart-1)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold mb-4">Popular Product Types</h2>
          {typeData.length === 0 ? (
            <p className="text-sm text-muted-foreground">No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={typeData} dataKey="value" nameKey="name" outerRadius={90} label={(e) => e.name}>
                  {typeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold mb-4">Top Performing Designs</h2>
          {top.length === 0 ? (
            <p className="text-sm text-muted-foreground">No projects yet.</p>
          ) : (
            <ol className="space-y-3">
              {top.map((p, i) => (
                <li key={p.id}>
                  <Link to="/projects/$id" params={{ id: p.id }} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/60 transition">
                    <span className="h-7 w-7 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{p.project_name}</div>
                      <div className="text-xs text-muted-foreground">{p.product_type}</div>
                    </div>
                    <div className="text-sm font-bold text-primary">{p.viability_score}</div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="font-semibold mb-4 flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" />Recommended Actions</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {nextActions.map((a) => {
            const Icon = a.tone === "success" ? CheckCircle2 : a.tone === "warning" ? AlertTriangle : Sparkles;
            const tone = a.tone === "success" ? "border-success bg-success/10 text-success"
              : a.tone === "warning" ? "border-warning bg-warning/10 text-warning-foreground"
              : "border-primary bg-primary/10 text-primary";
            return (
              <div key={a.title} className={`rounded-lg border-2 p-3 flex items-center gap-3 ${tone}`}>
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span className="text-sm font-medium">{a.title}</span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
