import { useQuery, useQueryClient } from "@tanstack/react-query";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { DEMO_PROJECTS, type DemoProject } from "./mock-data";

export type UnifiedProject = {
  id: string;
  project_name: string;
  product_type: string;
  target_audience: string;
  description: string | null;
  image_url: string | null;
  viability_score: number;
  status: string;
  created_at: string;
  isDemo: boolean;
};

const HIDDEN_KEY = "vyra:hiddenDemoIds";
const EDITS_KEY = "vyra:demoEdits";

type DemoEdit = Partial<Pick<UnifiedProject, "project_name" | "product_type" | "target_audience" | "description" | "image_url">>;

function readHidden(): string[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(HIDDEN_KEY) ?? "[]"); } catch { return []; }
}
function readEdits(): Record<string, DemoEdit> {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(localStorage.getItem(EDITS_KEY) ?? "{}"); } catch { return {}; }
}

export function hideDemoProject(id: string) {
  const cur = readHidden();
  if (!cur.includes(id)) localStorage.setItem(HIDDEN_KEY, JSON.stringify([...cur, id]));
}
export function editDemoProject(id: string, patch: DemoEdit) {
  const cur = readEdits();
  cur[id] = { ...(cur[id] ?? {}), ...patch };
  localStorage.setItem(EDITS_KEY, JSON.stringify(cur));
}
export function useInvalidateProjects() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["projects"] });
}

function demoToUnified(p: DemoProject, edits: DemoEdit | undefined): UnifiedProject {
  return {
    id: p.id,
    project_name: edits?.project_name ?? p.project_name,
    product_type: edits?.product_type ?? p.product_type,
    target_audience: edits?.target_audience ?? p.target_audience,
    description: edits?.description ?? p.description,
    image_url: edits?.image_url ?? p.image_url,
    viability_score: p.viability_score,
    status: p.status,
    created_at: p.created_at,
    isDemo: true,
  };
}

export function useProjectsData() {
  const query = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const q = query(collection(db, "projects"), orderBy("created_at", "desc"));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as any);
    },
  });

  const userProjects: UnifiedProject[] = (query.data ?? []).map((p) => ({
    ...p,
    description: p.description,
    isDemo: false,
  }));

  const hidden = new Set(readHidden());
  const edits = readEdits();
  const isEmpty = userProjects.length === 0;
  const demoVisible = DEMO_PROJECTS.filter((d) => !hidden.has(d.id)).map((d) => demoToUnified(d, edits[d.id]));
  const projects: UnifiedProject[] = isEmpty ? demoVisible : userProjects;

  return { projects, userProjects, isDemo: isEmpty, isLoading: query.isLoading };
}
