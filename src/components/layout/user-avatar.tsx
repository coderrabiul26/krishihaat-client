import type { AppUser } from "@/types";
import { cn } from "@/lib/utils";

export function UserAvatar({
  user,
  className,
}: {
  user: Pick<AppUser, "image" | "name" | "email">;
  className?: string;
}) {
  const initial = (user.name || user.email || "U").trim().charAt(0).toUpperCase();

  if (user.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image}
        alt={user.name || "Profile"}
        className={cn("h-9 w-9 rounded-full border border-forest-200 object-cover", className)}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full border border-forest-200 bg-forest-700 text-sm font-semibold text-white",
        className,
      )}
    >
      {initial}
    </div>
  );
}
