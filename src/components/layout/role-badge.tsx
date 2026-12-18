import { Badge } from "@/components/ui/badge";
import type { AppRole } from "@/types";

export function RoleBadge({ role }: { role: AppRole }) {
  const label = role === "admin" ? "Admin" : role === "operator" ? "Operator" : "User";
  const variant = role === "admin" ? "amber" : role === "operator" ? "blue" : "green";

  return <Badge variant={variant}>{label}</Badge>;
}
