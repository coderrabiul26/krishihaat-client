import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "green" | "amber" | "red" | "blue" | "slate";

const styles: Record<BadgeVariant, string> = {
  default: "border-line bg-soft-green text-ink",
  green: "border-forest-200 bg-forest-50 text-forest-800",
  amber: "border-harvest-200 bg-harvest-50 text-harvest-800",
  red: "border-red-200 bg-red-50 text-red-800",
  blue: "border-sky-200 bg-sky-50 text-sky-900",
  slate: "border-stone-200 bg-stone-100 text-stone-700",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        styles[variant],
        className,
      )}
      {...props}
    />
  );
}
