"use client";

import { AnimatePresence, motion } from "motion/react";
import dynamic from "next/dynamic";
import { Check, Copy, Info, Link2, Printer, RotateCcw, ShieldCheck, TriangleExclamationPoint } from "lucide-react";
import { useEffect, useMemo, useState, useId } from "react";
import { useForm, useWatch, type Control, type UseFormSetValue } from "react-hook-form";
import { getCalculator } from "@/calculators/catalog";
import { REGISTRY } from "@/calculators/registry";
import type { CalcResult, InputDef, OutputItem } from "@/calculators/types";
import { defaultRawValues, isVisible, validateInputs, type RawValues } from "@/calculators/validation";
import { tr, type L } from "@/i18n/config";
import { formatOutput } from "@/lib/format";
import { pushRecent, useHydrated } from "@/lib/store";
import { cn } from "@/lib/utils";
import { useI18n } from "../providers";
import { FavoriteButton } from "./favorite-button";

const ResultChart = dynamic(() => import("./result-chart"), {
  ssr: false,
  loading: () => <div className="skeleton h-48 w-full rounded-xl" />,
});

const toneClass: Record<NonNullable<OutputItem["tone"]>, string> = {
  default: "",
  strong: "font-semibold text-foreground",
  positive: "font-semibold text-success",
  negative: "text-danger",
  muted: "text-muted",
};

export function CalculatorRunner({ id }: { id: string }) {
  const def = REGISTRY[id];
  const meta = getCalculator(id)!;
  const { lang, dict } = useI18n();
  const hydrated = useHydrated();
  const decimalComma = lang !== "en";

  const { control, setValue, reset, getValues } = useForm<RawValues>({
    defaultValues: defaultRawValues(def, null, decimalComma),
  });
  const raw = useWatch({ control }) as RawValues;

  // After hydration: resolve date defaults with the visitor's clock and apply shared URL values.
  useEffect(() => {
    const base = defaultRawValues(def, new Date(), decimalComma);
    const params = new URLSearchParams(window.location.search);
    for (const input of def.inputs) {
      const p = params.get(input.key);
      if (p === null) continue;
      base[input.key] = input.type === "toggle" ? p === "1" || p === "true" : p.slice(0, 40);
    }
    reset(base);
    pushRecent(id);
  }, [def, id, reset, decimalComma]);

  const outcome = useMemo(() => validateInputs(def, raw), [def, raw]);
  const result: CalcResult | null = useMemo(() => {
    if (!outcome.values) return null;
    try {
      return def.compute(outcome.values);
    } catch {
      return null;
    }
  }, [def, outcome.values]);

  const visibleInputs = def.inputs.filter((i) => isVisible(i, raw));

  const summaryText = () => {
    if (!result) return "";
    const lines = [tr(meta.title, lang), ""];
    for (const i of visibleInputs) {
      const v = getValues(i.key);
      const shown =
        i.type === "select"
          ? tr(i.options.find((o) => o.value === v)?.label ?? String(v), lang)
          : i.type === "toggle"
            ? v
              ? "✓"
              : "—"
            : `${v}${i.type === "number" && i.unit ? ` ${tr(i.unit, lang)}` : ""}`;
      lines.push(`${tr(i.label, lang)}: ${shown}`);
    }
    lines.push("", `${tr(result.primary.label, lang)}: ${formatOutput(result.primary, lang)}`);
    for (const s of result.secondary ?? []) lines.push(`${tr(s.label, lang)}: ${formatOutput(s, lang)}`);
    if (result.breakdown?.length) {
      lines.push("");
      for (const b of result.breakdown) lines.push(`${b.sub ? "  " : ""}${tr(b.label, lang)}: ${formatOutput(b, lang)}`);
    }
    lines.push("", dict.disclaimer, window.location.href.split("?")[0]);
    return lines.join("\n");
  };

  const shareUrl = () => {
    const params = new URLSearchParams();
    for (const i of visibleInputs) {
      const v = getValues(i.key);
      params.set(i.key, typeof v === "boolean" ? (v ? "1" : "0") : String(v));
    }
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      <section aria-labelledby="calc-inputs" className="print-full rounded-2xl border bg-card p-5 shadow-[var(--shadow-soft)] sm:p-6 lg:col-span-5">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 id="calc-inputs" className="text-base font-semibold">
            {dict.calc.inputs}
          </h2>
          <div className="no-print flex items-center gap-1">
            <FavoriteButton id={id} />
            <button
              type="button"
              onClick={() => reset(defaultRawValues(def, new Date(), decimalComma))}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted transition hover:bg-surface-2 hover:text-foreground"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              {dict.calc.reset}
            </button>
          </div>
        </div>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()} noValidate>
          {visibleInputs.map((input) => (
            <Field
              key={input.key}
              input={input}
              control={control}
              setValue={setValue}
              error={hydrated ? outcome.errors[input.key] : undefined}
              disabled={!hydrated}
            />
          ))}
        </form>
        <p className="mt-5 flex items-center gap-2 text-xs text-subtle">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
          {dict.calc.privacyNote}
        </p>
      </section>

      <section aria-labelledby="calc-results" aria-live="polite" className="print-full lg:sticky lg:top-20 lg:col-span-7">
        <h2 id="calc-results" className="sr-only">
          {dict.calc.results}
        </h2>
        {!hydrated ? (
          <ResultsSkeleton />
        ) : result ? (
          <Results result={result} onCopy={summaryText} onShare={shareUrl} />
        ) : (
          <div className="rounded-2xl border border-dashed bg-surface p-8 text-center text-sm text-muted">
            <TriangleExclamationPoint className="mx-auto mb-3 h-6 w-6 text-warning" aria-hidden />
            {dict.calc.invalid}
          </div>
        )}
      </section>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div className="rounded-2xl border bg-card p-6" aria-hidden>
      <div className="skeleton mb-3 h-4 w-40 rounded" />
      <div className="skeleton mb-6 h-10 w-56 rounded-lg" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton h-16 rounded-xl" />
        ))}
      </div>
      <div className="mt-6 space-y-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton h-4 rounded" />
        ))}
      </div>
    </div>
  );
}

function Results({ result, onCopy, onShare }: { result: CalcResult; onCopy: () => string; onShare: () => string }) {
  const { lang, dict } = useI18n();
  const [flash, setFlash] = useState<"copy" | "share" | null>(null);
  const [showAll, setShowAll] = useState(false);

  const copy = async (kind: "copy" | "share") => {
    const text = kind === "copy" ? onCopy() : onShare();
    try {
      if (kind === "share" && navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ url: text, title: document.title });
        return;
      }
      await navigator.clipboard.writeText(text);
      setFlash(kind);
      window.setTimeout(() => setFlash(null), 1800);
    } catch {
      /* user cancelled share or clipboard blocked */
    }
  };

  const primaryText = formatOutput(result.primary, lang);
  const rows = result.table?.rows ?? [];
  const visibleRows = showAll ? rows : rows.slice(0, 12);

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border bg-card p-6 shadow-[var(--shadow-soft)]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(30rem 14rem at 0% 0%, rgb(36 83 255 / 0.16), transparent 70%), radial-gradient(24rem 14rem at 100% 0%, rgb(168 85 247 / 0.14), transparent 70%), radial-gradient(20rem 12rem at 100% 100%, rgb(236 72 153 / 0.08), transparent 70%)",
          }}
          aria-hidden
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#2453ff] via-[#8b5cf6] to-[#ec4899]" aria-hidden />
        <div className="relative">
          <p className="text-sm font-medium text-muted">{tr(result.primary.label, lang)}</p>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={primaryText}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className={cn(
                "mt-1 text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl",
                result.primary.tone === "negative" ? "text-danger" : result.primary.tone === "positive" ? "text-success" : "text-foreground",
              )}
            >
              {primaryText}
            </motion.p>
          </AnimatePresence>
          {result.primary.hint && <p className="mt-1 text-sm text-muted">{tr(result.primary.hint, lang)}</p>}

          {!!result.secondary?.length && (
            <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {result.secondary.map((s, i) => (
                <div key={i} className="rounded-xl border bg-surface/80 px-4 py-3">
                  <dt className="text-xs text-muted">{tr(s.label, lang)}</dt>
                  <dd className={cn("mt-0.5 text-lg font-semibold tabular-nums", s.tone && toneClass[s.tone])}>{formatOutput(s, lang)}</dd>
                  {s.hint && <dd className="text-xs text-subtle">{tr(s.hint, lang)}</dd>}
                </div>
              ))}
            </dl>
          )}

          <div className="no-print mt-5 flex flex-wrap gap-2">
            <ActionButton onClick={() => copy("copy")} icon={flash === "copy" ? Check : Copy} label={flash === "copy" ? dict.calc.copied : dict.calc.copy} />
            <ActionButton onClick={() => copy("share")} icon={flash === "share" ? Check : Link2} label={flash === "share" ? dict.calc.linkCopied : dict.calc.share} />
            <ActionButton onClick={() => window.print()} icon={Printer} label={dict.calc.print} />
          </div>
        </div>
      </div>

      {!!result.warnings?.length && (
        <div className="space-y-2">
          {result.warnings.map((w, i) => (
            <p key={i} className="flex gap-2.5 rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-foreground">
              <TriangleExclamationPoint className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />
              {tr(w, lang)}
            </p>
          ))}
        </div>
      )}

      {!!result.breakdown?.length && (
        <div className="rounded-2xl border bg-card p-5 sm:p-6">
          <h3 className="mb-3 text-sm font-semibold">{dict.calc.breakdown}</h3>
          <dl className="divide-y">
            {result.breakdown.map((b, i) => (
              <div key={i} className={cn("flex items-baseline justify-between gap-4 py-2.5 text-sm", b.sub && "py-1.5 pl-4 text-xs")}>
                <dt className={cn("text-muted", b.tone === "strong" && "text-foreground")}>
                  {tr(b.label, lang)}
                  {b.hint && <span className="block text-xs text-subtle">{tr(b.hint, lang)}</span>}
                </dt>
                {b.value !== "" && <dd className={cn("shrink-0 tabular-nums", b.tone && toneClass[b.tone])}>{formatOutput(b, lang)}</dd>}
              </div>
            ))}
          </dl>
        </div>
      )}

      {result.chart && (
        <div className="rounded-2xl border bg-card p-5 sm:p-6">
          <h3 className="mb-4 text-sm font-semibold">{dict.calc.chart}</h3>
          <ResultChart spec={result.chart} title={tr(result.primary.label, lang)} />
        </div>
      )}

      {result.table && rows.length > 0 && (
        <div className="rounded-2xl border bg-card p-5 sm:p-6">
          <h3 className="mb-3 text-sm font-semibold">{tr(result.table.title, lang)}</h3>
          <div className="-mx-2 overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted">
                  {result.table.columns.map((c) => (
                    <th key={c.key} scope="col" className="px-2 py-2 font-medium first:text-left [&:not(:first-child)]:text-right">
                      {tr(c.label, lang)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {visibleRows.map((r, i) => (
                  <tr key={i}>
                    {result.table!.columns.map((c) => (
                      <td key={c.key} className="px-2 py-1.5 tabular-nums first:text-left [&:not(:first-child)]:text-right">
                        {formatOutput({ label: c.label, value: r[c.key], format: c.format }, lang)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length > 12 && (
            <button type="button" onClick={() => setShowAll((s) => !s)} className="no-print mt-3 text-sm font-medium text-primary hover:underline">
              {showAll ? dict.calc.showLess : `${dict.calc.showAll} (${rows.length})`}
            </button>
          )}
        </div>
      )}

      {!!result.notes?.length && (
        <div className="rounded-2xl border bg-surface p-5 text-sm text-muted">
          {result.notes.map((n, i) => (
            <p key={i} className="flex gap-2.5 [&+&]:mt-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              {tr(n, lang)}
            </p>
          ))}
        </div>
      )}
      <p className="px-1 text-xs text-subtle">{dict.calc.estimateNote}</p>
    </div>
  );
}

function ActionButton({ onClick, icon: IconC, label }: { onClick: () => void; icon: typeof Copy; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-card px-3 text-sm font-medium text-foreground transition hover:border-border-strong hover:bg-surface-2"
    >
      <IconC className="h-4 w-4" aria-hidden />
      {label}
    </button>
  );
}

/* ——— Fields ——— */

function Field({
  input,
  control,
  setValue,
  error,
  disabled,
}: {
  input: InputDef;
  control: Control<RawValues>;
  setValue: UseFormSetValue<RawValues>;
  error?: L;
  disabled: boolean;
}) {
  const { lang } = useI18n();
  const uid = useId();
  const value = useWatch({ control, name: input.key });
  const fieldId = `${uid}-f`;
  const helpId = input.help ? `${uid}-h` : undefined;
  const errId = error ? `${uid}-e` : undefined;
  const describedBy = [helpId, errId].filter(Boolean).join(" ") || undefined;
  const wide = input.wide || (input.type === "select" && input.segmented && input.options.length > 2);
  const set = (v: string | boolean) => setValue(input.key, v, { shouldDirty: true });

  const label = (
    <label htmlFor={input.type === "select" && input.segmented ? undefined : fieldId} id={`${uid}-l`} className="mb-1.5 block text-sm font-medium text-foreground">
      {tr(input.label, lang)}
    </label>
  );

  let control_: React.ReactNode;
  switch (input.type) {
    case "number":
      control_ = (
        <div
          className={cn(
            "flex h-11 items-center rounded-xl border bg-background transition focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15",
            error && "border-danger focus-within:border-danger focus-within:ring-danger/15",
          )}
        >
          <input
            id={fieldId}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            disabled={disabled}
            value={String(value ?? "")}
            onChange={(e) => set(e.target.value)}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            className="h-full min-w-0 flex-1 bg-transparent px-3.5 text-base tabular-nums outline-none disabled:opacity-60 sm:text-sm"
          />
          {input.unit && <span className="pr-3.5 text-sm text-muted">{tr(input.unit, lang)}</span>}
        </div>
      );
      break;
    case "date":
      control_ = (
        <input
          id={fieldId}
          type="date"
          disabled={disabled}
          value={String(value ?? "")}
          onChange={(e) => set(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={cn(
            "h-11 w-full rounded-xl border bg-background px-3.5 text-base outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 sm:text-sm",
            error && "border-danger",
          )}
        />
      );
      break;
    case "toggle":
      return (
        <div className="flex items-start justify-between gap-4 rounded-xl border bg-surface/60 px-3.5 py-3 sm:col-span-2">
          <div>
            <span id={`${uid}-l`} className="text-sm font-medium">
              {tr(input.label, lang)}
            </span>
            {input.help && (
              <p id={helpId} className="mt-0.5 text-xs text-muted">
                {tr(input.help, lang)}
              </p>
            )}
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={!!value}
            aria-labelledby={`${uid}-l`}
            aria-describedby={helpId}
            disabled={disabled}
            onClick={() => set(!value)}
            className={cn(
              "relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
              value ? "bg-primary" : "bg-border-strong",
            )}
          >
            <span className={cn("inline-block h-5 w-5 rounded-full bg-white shadow transition-transform", value ? "translate-x-5.5" : "translate-x-0.5")} />
          </button>
        </div>
      );
    case "select":
      if (input.segmented) {
        control_ = (
          <div role="radiogroup" aria-labelledby={`${uid}-l`} aria-describedby={describedBy} className="flex flex-wrap gap-1 rounded-xl bg-surface-2 p-1">
            {input.options.map((o) => {
              const active = value === o.value;
              return (
                <button
                  key={o.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  disabled={disabled || o.disabled}
                  onClick={() => set(o.value)}
                  className={cn(
                    "min-h-9 flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition",
                    active ? "bg-card text-foreground shadow-sm ring-1 ring-border" : "text-muted hover:text-foreground",
                  )}
                >
                  {tr(o.label, lang)}
                </button>
              );
            })}
          </div>
        );
      } else {
        control_ = (
          <select
            id={fieldId}
            disabled={disabled}
            value={String(value ?? "")}
            onChange={(e) => set(e.target.value)}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            className="h-11 w-full appearance-none rounded-xl border bg-background bg-[length:16px] bg-[right_12px_center] bg-no-repeat px-3.5 pr-9 text-base outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 sm:text-sm"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238a94ab' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
            }}
          >
            {input.options.map((o) => (
              <option key={o.value} value={o.value} disabled={o.disabled}>
                {tr(o.label, lang)}
              </option>
            ))}
          </select>
        );
      }
      break;
  }

  return (
    <div className={cn(wide && "sm:col-span-2")}>
      {label}
      {control_}
      {input.help && (
        <p id={helpId} className="mt-1.5 text-xs text-muted">
          {tr(input.help, lang)}
        </p>
      )}
      {error && (
        <p id={errId} role="alert" className="mt-1.5 text-xs font-medium text-danger">
          {tr(error, lang)}
        </p>
      )}
    </div>
  );
}
