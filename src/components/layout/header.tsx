"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Globe, Menu, Monitor, Moon, Search, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { categoryHref, getCategory } from "@/calculators/catalog";
import { alternatePath, pageHref } from "@/config/routes";
import { localeNames, locales, type Locale } from "@/i18n/config";
import { setTheme, themeStore, useHydrated, type ThemePref } from "@/lib/store";
import { cn } from "@/lib/utils";
import { useI18n } from "../providers";
import { openSearch } from "../search/command-palette";
import { Logo } from "./logo";

export function Header() {
  const { lang, dict } = useI18n();
  const pathname = usePathname();
  const nav = [
    { href: `/${lang}`, label: dict.nav.home },
    { href: pageHref(lang, "all"), label: dict.nav.all },
    { href: categoryHref(lang, getCategory("taxes")), label: dict.nav.taxes },
    { href: categoryHref(lang, getCategory("finance")), label: dict.nav.finance },
    { href: categoryHref(lang, getCategory("vat")), label: dict.nav.business },
    { href: pageHref(lang, "about"), label: dict.nav.about },
  ];
  const isActive = (href: string) => pathname === href;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2 focus:shadow">
        {dict.nav.skip}
      </a>
      <div className="container-page flex h-16 items-center gap-4">
        <Link href={`/${lang}`} className="shrink-0" aria-label="Numkora">
          <Logo />
        </Link>
        <nav aria-label="Main" className="ml-4 hidden xl:block">
          <ul className="flex items-center gap-1">
            {nav.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={isActive(n.href) ? "page" : undefined}
                  className={cn(
                    "whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:bg-surface-2 hover:text-foreground",
                    isActive(n.href) && "text-foreground",
                  )}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={openSearch}
            className="hidden h-9 items-center gap-2 rounded-lg border bg-surface px-3 text-sm text-muted transition hover:border-border-strong hover:text-foreground sm:inline-flex"
          >
            <Search className="h-4 w-4" aria-hidden />
            <span>{dict.nav.search}</span>
            <kbd className="ml-3 whitespace-nowrap rounded border bg-card px-1.5 text-[10px]">Ctrl K</kbd>
          </button>
          <button type="button" onClick={openSearch} aria-label={dict.search.open} className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface-2 sm:hidden">
            <Search className="h-5 w-5" />
          </button>
          <LanguageMenu lang={lang} pathname={pathname} label={dict.nav.language} />
          <ThemeToggle />
          <MobileMenu nav={nav} isActive={isActive} />
        </div>
      </div>
    </header>
  );
}

function LanguageMenu({ lang, pathname, label }: { lang: Locale; pathname: string; label: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-muted hover:bg-surface-2 hover:text-foreground"
      >
        <Globe className="h-4 w-4" aria-hidden />
        {lang.toUpperCase()}
      </button>
      {open && (
        <ul role="menu" className="absolute right-0 top-11 z-50 w-40 overflow-hidden rounded-xl border bg-card p-1 shadow-[var(--shadow-lift)]">
          {locales.map((l) => (
            <li key={l} role="none">
              <Link
                role="menuitem"
                href={alternatePath(pathname, l)}
                hrefLang={l}
                lang={l}
                onClick={() => setOpen(false)}
                aria-current={l === lang ? "true" : undefined}
                className={cn("flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-surface-2", l === lang && "font-semibold text-primary")}
              >
                {localeNames[l]}
                <span className="text-xs text-subtle">{l.toUpperCase()}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ThemeToggle() {
  const { dict } = useI18n();
  const pref = themeStore.useValue();
  const hydrated = useHydrated();
  const order: ThemePref[] = ["light", "dark", "system"];
  const next = order[(order.indexOf(pref) + 1) % order.length];
  const labels: Record<ThemePref, string> = { light: dict.nav.themeLight, dark: dict.nav.themeDark, system: dict.nav.themeSystem };
  const IconC = !hydrated ? Monitor : pref === "light" ? Sun : pref === "dark" ? Moon : Monitor;
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`${dict.nav.theme}: ${labels[pref]}`}
      title={`${dict.nav.theme}: ${labels[pref]}`}
      className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-foreground"
    >
      <IconC className="h-4.5 w-4.5" />
    </button>
  );
}

function MobileMenu({ nav, isActive }: { nav: { href: string; label: string }[]; isActive: (h: string) => boolean }) {
  const { dict } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface-2 xl:hidden" aria-label={dict.nav.menu}>
        <Menu className="h-5 w-5" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0b1530]/40 backdrop-blur-sm" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-[86vw] max-w-sm flex-col border-l bg-card p-5 shadow-[var(--shadow-lift)] outline-none">
          <div className="mb-6 flex items-center justify-between">
            <Dialog.Title asChild>
              <span>
                <Logo />
              </span>
            </Dialog.Title>
            <Dialog.Description className="sr-only">{dict.nav.menu}</Dialog.Description>
            <Dialog.Close className="grid h-9 w-9 place-items-center rounded-lg hover:bg-surface-2" aria-label={dict.nav.close}>
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>
          <nav aria-label="Mobile">
            <ul className="space-y-1">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(n.href) ? "page" : undefined}
                    className={cn("block rounded-xl px-4 py-3 text-base font-medium hover:bg-surface-2", isActive(n.href) && "bg-primary-soft text-primary")}
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              openSearch();
            }}
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-medium"
          >
            <Search className="h-4 w-4" aria-hidden />
            {dict.nav.search}
          </button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
