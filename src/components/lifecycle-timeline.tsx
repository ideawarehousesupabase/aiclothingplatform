import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { LIFECYCLE_STAGES, type ProjectStatus } from "@/lib/mock-data";

export function LifecycleTimeline({ status }: { status: string }) {
  const normalized: ProjectStatus =
    status === "Needs Improvement" ? "Under Review" : (status as ProjectStatus);
  const currentIdx = Math.max(0, LIFECYCLE_STAGES.indexOf(normalized));

  return (
    <div className="flex items-center gap-1 sm:gap-2">
      {LIFECYCLE_STAGES.map((stage, i) => {
        const done = i < currentIdx;
        const active = i === currentIdx;
        return (
          <div key={stage} className="flex items-center flex-1 min-w-0">
            <div className="flex flex-col items-center gap-1 flex-shrink-0">
              <div
                className={cn(
                  "h-8 w-8 rounded-full flex items-center justify-center border-2 text-xs font-semibold transition",
                  done && "bg-success border-success text-success-foreground",
                  active && "bg-primary border-primary text-primary-foreground ring-4 ring-primary/20",
                  !done && !active && "bg-muted border-border text-muted-foreground"
                )}
              >
                {done ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span
                className={cn(
                  "text-[10px] sm:text-xs text-center font-medium leading-tight max-w-[80px]",
                  active ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {stage}
              </span>
            </div>
            {i < LIFECYCLE_STAGES.length - 1 && (
              <div
                className={cn(
                  "flex-1 h-0.5 mx-1 sm:mx-2 -mt-5 rounded-full transition",
                  i < currentIdx ? "bg-success" : "bg-border"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
