"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, calcHref, type CategoryId } from "@/calculators/catalog";
import { tr } from "@/i18n/config";
import { searchCalculators } from "@/lib/search";
import { cn } from "@/lib/utils";
import { IconTile } from "../icon-tile";
import { useI18n } from "../providers";

export const OPEN_SEARCH_EVENT = "sk:open-search";
export const openSearch = () => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));

export function CommandPalette() {
  const { lang, dict } = useI18n();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpen);
    };
  }, []);

  const results = useMemo(() => searchCalculators(query, lang, category), [query, lang, category]);
  const activeIndex = Math.min(active, Math.max(0, results.length - 1));

  const go = (i: number) => {
    const r = results[i];
    if (!r) return;
    setOpen(false);
    router.push(calcHref(lang, r));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(results.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(activeIndex);
    }
  };

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${activeIndex}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) {
          setQuery("");
          setCategory(null);
          setActive(0);
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0b1530]/40 backdrop-blur-sm data-[state=open]:animate-in" />
        <Dialog.Content
          className="fixed inset-x-3 top-[8vh] z-50 mx-auto flex max-h-[80vh] max-w-2xl flex-col overflow-hidden rounded-2xl border bg-card shadow-[var(--shadow-lift)] outline-none"
          onKeyDown={onKeyDown}
        >
          <Dialog.Title className="sr-only">{dict.nav.search}</Dialog.Title>
          <Dialog.Description className="sr-only">{dict.search.hint}</Dialog.Description>
          <div className="flex items-center gap-3 border-b px-4">
            <Search className="h-5 w-5 text-subtle" aria-hidden />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              placeholder={dict.search.placeholder}
              role="combobox"
              aria-expanded="true"
              aria-controls="palette-results"
              aria-activedescendant={results[activeIndex] ? `palette-opt-${results[activeIndex].id}` : undefined}
              aria-autocomplete="list"
              className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-subtle"
            />
            <Dialog.Close className="rounded-md p-1.5 text-muted hover:bg-surface-2" aria-label={dict.nav.close}>
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b px-4 py-2.5" role="toolbar" aria-label={dict.calc.category}>
            <Chip active={!category} onClick={() => setCategory(null)}>
              {dict.search.all}
            </Chip>
            {CATEGORIES.map((c) => (
              <Chip key={c.id} active={category === c.id} onClick={() => { setCategory(c.id); setActive(0); }}>
                {tr(c.title, lang)}
              </Chip>
            ))}
          </div>
          <ul ref={listRef} id="palette-results" role="listbox" className="flex-1 overflow-y-auto p-2">
            {results.length === 0 && <li className="px-4 py-10 text-center text-sm text-muted">{dict.search.empty}</li>}
            {results.map((r, i) => (
              <li
                key={r.id}
                id={`palette-opt-${r.id}`}
                role="option"
                aria-selected={i === activeIndex}
                data-index={i}
                onMouseMove={() => setActive(i)}
                onClick={() => go(i)}
                className={cn("flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5", i === activeIndex && "bg-surface-2")}
              >
                <IconTile name={r.icon} category={r.category} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{tr(r.title, lang)}</span>
                  <span className="block truncate text-xs text-muted">{tr(r.short, lang)}</span>
                </span>
                {i === activeIndex && <ArrowRight className="h-4 w-4 text-subtle" aria-hidden />}
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t px-4 py-2 text-xs text-subtle">
            <span>{dict.search.hint}</span>
            <span>
              {results.length} {dict.search.results}
            </span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition",
        active ? "border-primary bg-primary text-primary-foreground" : "text-muted hover:border-border-strong hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
