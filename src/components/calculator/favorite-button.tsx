"use client";

import { Star } from "lucide-react";
import { favoritesStore, toggleFavorite } from "@/lib/store";
import { cn } from "@/lib/utils";
import { useI18n } from "../providers";

export function FavoriteButton({ id, className, compact = true }: { id: string; className?: string; compact?: boolean }) {
  const { dict } = useI18n();
  const favorites = favoritesStore.useValue();
  const active = favorites.includes(id);
  const label = active ? dict.calc.unfavorite : dict.calc.favorite;
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(id);
      }}
      className={cn(
        "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg text-muted transition hover:bg-surface-2 hover:text-foreground",
        compact ? "w-9" : "px-3 text-sm",
        active && "text-amber-500 hover:text-amber-500",
        className,
      )}
    >
      <Star className={cn("h-4 w-4", active && "fill-current")} aria-hidden />
      {!compact && label}
    </button>
  );
}
