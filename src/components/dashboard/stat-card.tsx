import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  emphasis = false,
}: {
  label: string;
  value: string | number;
  hint?: string;
  emphasis?: boolean;
}) {
  return (
    <Card className="relative overflow-hidden border-line/80 transition-shadow hover:shadow-card-hover">
      <span className="absolute inset-x-0 top-0 h-0.5 bg-harvest-300/70" />
      <CardContent className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
        <p className={cn("mt-2 font-display text-2xl font-semibold", emphasis ? "text-forest-800" : "text-forest-950")}>
          {value}
        </p>
        {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      </CardContent>
    </Card>
  );
}
