import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { db } from "@/lib/firebase";
import { collection, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Palette, Trash2, Pencil, BarChart3 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { mockViabilityScore, statusFromScore } from "@/lib/mock-data";
import { StatusBadge } from "./dashboard";
import { useProjectsData, type UnifiedProject, hideDemoProject, editDemoProject } from "@/lib/use-projects-data";

export const Route = createFileRoute("/_authenticated/projects/")({
  component: ProjectsPage,
});

const PRODUCT_TYPES = ["T-Shirt", "Hoodie", "Cap", "Jacket", "Sweatshirt"];

function ProjectsPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<UnifiedProject | null>(null);
  const { projects } = useProjectsData();

  const deleteMut = useMutation({
    mutationFn: async (p: UnifiedProject) => {
      if (p.isDemo) {
        hideDemoProject(p.id);
        return;
      }
      await deleteDoc(doc(db, "projects", p.id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Project deleted");
    },
  });


  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Design Projects</h1>
          <p className="text-muted-foreground mt-1">Create and manage merchandise concepts.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" />New Project</Button>
          </DialogTrigger>
          <ProjectDialog onDone={() => setOpen(false)} />
        </Dialog>
      </div>


      <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <Card key={p.id} className="overflow-hidden group flex flex-col">
            <Link to="/projects/$id" params={{ id: p.id }} className="block">
              <div className="aspect-[4/3] bg-muted overflow-hidden">
                {p.image_url ? (
                  <img src={p.image_url} alt={p.project_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-muted-foreground"><Palette className="h-8 w-8" /></div>
                )}
              </div>
            </Link>
            <div className="p-4 space-y-3 flex-1 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-semibold truncate">{p.project_name}</h3>
                  <p className="text-xs text-muted-foreground">{p.product_type}</p>
                </div>
                <StatusBadge status={p.status} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xl font-bold text-primary">{p.viability_score}</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wide">viability</div>
                </div>
              </div>
              <div className="flex gap-2 mt-auto pt-2 border-t border-border">
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => navigate({ to: "/projects/$id", params: { id: p.id } })}
                >
                  <BarChart3 className="h-3.5 w-3.5 mr-1" />View Analysis
                </Button>
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => setEditing(p)}
                  aria-label="Edit"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => { if (confirm("Delete project?")) deleteMut.mutate(p); }}
                  aria-label="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                </Button>

              </div>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        {editing && <ProjectDialog onDone={() => setEditing(null)} project={editing} />}
      </Dialog>
    </div>
  );
}

function ProjectDialog({ onDone, project }: { onDone: () => void; project?: UnifiedProject }) {
  const qc = useQueryClient();
  const isEdit = !!project;
  const [name, setName] = useState(project?.project_name ?? "");
  const [productType, setProductType] = useState(project?.product_type ?? PRODUCT_TYPES[0]);
  const [audience, setAudience] = useState(project?.target_audience ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [imageUrl, setImageUrl] = useState(project?.image_url ?? "");

  const saveMut = useMutation({
    mutationFn: async () => {
      if (isEdit && project!.isDemo) {
        editDemoProject(project!.id, {
          project_name: name,
          product_type: productType,
          target_audience: audience,
          description,
          image_url: imageUrl || null,
        });
        return;
      }
      const uid = localStorage.getItem("vyra:uid");
      if (!uid) throw new Error("Not signed in");
      const score = isEdit ? project!.viability_score : mockViabilityScore(name + productType + audience);
      const status = isEdit ? project!.status : statusFromScore(score);
      if (isEdit) {
        await updateDoc(doc(db, "projects", project!.id), {
          project_name: name,
          product_type: productType,
          target_audience: audience,
          description,
          image_url: imageUrl || null,
        });
      } else {
        await addDoc(collection(db, "projects"), {
          user_id: uid,
          project_name: name,
          product_type: productType,
          target_audience: audience,
          description,
          image_url: imageUrl || null,
          viability_score: score,
          status,
          created_at: new Date().toISOString()
        });
      }
    },

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      toast.success(isEdit ? "Project updated" : "Project created — viability analysis ready");
      onDone();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <DialogContent className="max-w-lg">
      <DialogHeader><DialogTitle>{isEdit ? "Edit Project" : "Create Design Project"}</DialogTitle></DialogHeader>
      <form onSubmit={(e) => { e.preventDefault(); saveMut.mutate(); }} className="space-y-4">
        <div className="space-y-2">
          <Label>Project Name</Label>
          <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Summer Drop '26" />
        </div>
        <div className="space-y-2">
          <Label>Product Type</Label>
          <Select value={productType} onValueChange={setProductType}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {PRODUCT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Target Audience</Label>
          <Input required value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="Gen Z streetwear" />
        </div>
        <div className="space-y-2">
          <Label>Description</Label>
          <Textarea value={description ?? ""} onChange={(e) => setDescription(e.target.value)} rows={3} />
        </div>
        <div className="space-y-2">
          <Label>Design Image URL</Label>
          <Input value={imageUrl ?? ""} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." />
        </div>
        <DialogFooter>
          <Button type="submit" disabled={saveMut.isPending}>
            {saveMut.isPending ? "Saving..." : isEdit ? "Save Changes" : "Create Project"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
