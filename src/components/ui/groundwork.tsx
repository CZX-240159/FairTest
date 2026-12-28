"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Moon, RotateCcw, Sun, X } from "lucide-react";
import { ACCENTS, CORNERS, usePrefs } from "@/lib/prefs";

export type Variant = "primary" | "accent" | "secondary" | "ghost";
export type Size = "md" | "sm";

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export function buttonClass(variant: Variant = "primary", size: Size = "md") {
  return cx(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap select-none",
    "transition-[transform,background-color,border-color,color] duration-150 ease-out active:scale-[0.97]",
    "disabled:pointer-events-none disabled:opacity-50",
    size === "md" ? "h-11 px-4 text-[14px]" : "h-9 px-3 text-xs",
    variant === "primary" &&
      "bg-ink text-bg hover:bg-accent hover:text-accent-ink",
    variant === "accent" &&
      "bg-accent text-accent-ink hover:bg-ink hover:text-bg",
    variant === "secondary" &&
      "border border-line-strong text-ink bg-surface hover:border-ink hover:bg-ink hover:text-bg",
    variant === "ghost" && "text-ink hover:bg-ink/8"
  );
}

/* ---------- Button ---------- */
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(buttonClass(variant, size), className)}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="spinner size-3.5 rounded-full border-2 border-current border-r-transparent"
        />
      )}
      {children}
    </button>
  );
}

/* ---------- Status ---------- */
export type Tone = "ok" | "warn" | "fail" | "neutral";
const toneText: Record<Tone, string> = {
  ok: "text-ok",
  warn: "text-warn",
  fail: "text-fail",
  neutral: "text-muted",
};
const toneDot: Record<Tone, string> = {
  ok: "bg-ok",
  warn: "bg-warn",
  fail: "bg-fail",
  neutral: "bg-muted",
};

export function Status({
  tone = "neutral",
  children,
  className,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cx("label inline-flex items-center gap-2", toneText[tone], className)}>
      <span aria-hidden="true" className={cx("size-1.5 shrink-0 rounded-full", toneDot[tone])} />
      {children}
    </span>
  );
}

/* ---------- Switch ---------- */
export function Switch({
  checked,
  onChange,
  label,
  hint,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
  disabled?: boolean;
}) {
  const hintId = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <div className="text-[14px] font-medium text-ink">{label}</div>
        {hint && (
          <p id={hintId} className="mt-0.5 text-xs text-muted">
            {hint}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        aria-describedby={hint ? hintId : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className="group grid h-9 w-13 shrink-0 place-items-center rounded-full disabled:opacity-60"
      >
        <span
          className={cx(
            "relative block h-6 w-11 rounded-full border transition-colors duration-150",
            checked ? "border-ink bg-ink" : "border-line-strong bg-sunken"
          )}
        >
          <span
            className={cx(
              "absolute top-1/2 left-0.5 grid size-4.5 -translate-y-1/2 place-items-center rounded-full transition-[translate,background-color] duration-200 ease-out group-active:scale-90",
              checked ? "translate-x-[20px] bg-bg text-ink" : "translate-x-0.5 bg-ink text-bg"
            )}
          >
            {checked && <Check aria-hidden="true" className="size-2.5" strokeWidth={3} />}
          </span>
        </span>
      </button>
    </div>
  );
}

/* ---------- Segmented control ---------- */
export function Segmented<T extends string>({
  legend,
  options,
  value,
  onChange,
  showLegend = false,
  size = "md",
}: {
  legend: string;
  options: { id: T; name: string }[];
  value: T;
  onChange: (v: T) => void;
  showLegend?: boolean;
  size?: "md" | "sm";
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className={showLegend ? "label mb-1.5 text-muted" : "sr-only"}>{legend}</legend>
      <div className="inline-flex rounded-md border border-line-strong bg-surface p-0.5 shadow-xs">
        {options.map((o) => (
          <label key={o.id} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              className="peer sr-only"
              checked={value === o.id}
              onChange={() => onChange(o.id)}
            />
            <span
              className={cx(
                "flex items-center rounded-sm font-medium text-muted transition-colors duration-150",
                size === "md" ? "h-9 px-3 text-xs" : "h-7 px-2 text-[11px]",
                "peer-checked:bg-ink peer-checked:text-bg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink hover:text-ink peer-checked:hover:text-bg"
              )}
            >
              {o.name}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/* ---------- Tabs ---------- */
export function Tabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
  idBase,
}: {
  label: string;
  tabs: { id: T; name: string }[];
  value: T;
  onChange: (v: T) => void;
  idBase: string;
}) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = tabs.findIndex((t) => t.id === value);
    let n = i;
    if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = tabs.length - 1;
    else return;
    e.preventDefault();
    onChange(tabs[n].id);
    refs.current[tabs[n].id]?.focus();
  };
  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKey}
      className="flex gap-1 overflow-x-auto border-b border-line"
    >
      {tabs.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={`${idBase}-tab-${t.id}`}
            aria-selected={active}
            aria-controls={`${idBase}-panel`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={cx(
              "relative h-10 shrink-0 px-3.5 text-[14px] font-medium transition-colors duration-150 -outline-offset-2",
              active ? "text-ink" : "text-muted hover:text-ink"
            )}
          >
            {t.name}
            {active && (
              <motion.span
                layoutId={`${idBase}-rule`}
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                className="absolute inset-x-0 -bottom-px h-0.5 bg-accent-text"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Dialog ---------- */
export function Dialog({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="gw-dialog"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-lg font-semibold tracking-tight text-ink">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="-mt-2 -mr-2 grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-ink/8 hover:text-ink"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
        <div className="mt-3">{children}</div>
      </div>
    </dialog>
  );
}

/* ---------- Toasts ---------- */
type Toast = { id: number; text: string };
const ToastCtx = createContext<(text: string) => void>(() => {});

export function useToast() {
  return useContext(ToastCtx);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev.slice(-2), { id, text }]);
    window.setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 4200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 p-4 sm:items-end sm:p-6"
      >
        <AnimatePresence initial={false}>
          {items.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-md border border-line-strong bg-ink px-4 py-2.5 text-xs text-bg shadow-lg"
            >
              <Check aria-hidden="true" className="size-3.5 shrink-0 text-accent" />
              <span>{t.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- Section Head ---------- */
export function SectionHead({
  kicker,
  title,
  children,
  id,
}: {
  kicker?: string;
  title: string;
  children?: ReactNode;
  id?: string;
}) {
  return (
    <div className="grid gap-x-10 gap-y-3 md:grid-cols-12">
      <div className="md:col-span-7">
        {kicker && <p className="label mb-2 text-accent-text">{kicker}</p>}
        <h2 id={id} className="display text-[clamp(1.75rem,3.8vw,2.8rem)] text-ink">
          {title}
        </h2>
      </div>
      {children && (
        <div className="prose-measure self-end text-[15px] text-muted md:col-span-5">
          {children}
        </div>
      )}
    </div>
  );
}

/* ---------- Geometric Mark ---------- */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <rect x="1" y="1" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="12" y="12" width="11" height="11" fill="var(--accent)" />
      <path d="M12 1v22M1 12h22" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

/* ---------- Theme Toggle ---------- */
export function ThemeToggle() {
  const { theme, setTheme } = usePrefs();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} theme`}
      className="relative grid size-9 place-items-center overflow-hidden rounded-md text-ink transition-[background-color,transform] duration-150 ease-out hover:bg-ink/8 active:scale-[0.97]"
    >
      <Sun
        aria-hidden="true"
        className={cx(
          "absolute size-4 transition-[opacity,rotate,scale] duration-300 ease-out",
          theme === "dark" ? "scale-50 rotate-90 opacity-0" : "opacity-100"
        )}
      />
      <Moon
        aria-hidden="true"
        className={cx(
          "absolute size-4 transition-[opacity,rotate,scale] duration-300 ease-out",
          theme === "dark" ? "opacity-100" : "scale-50 -rotate-90 opacity-0"
        )}
      />
    </button>
  );
}

/* ---------- Tuner ---------- */
const SWATCH: Record<string, string> = {
  signal: "#ff4f17",
  cobalt: "#2f5bff",
  moss: "#b6e33a",
  teal: "#17c3a8",
};

export function Tuner({ compact = false }: { compact?: boolean }) {
  const { theme, accent, corners, setTheme, setAccent, setCorners, reset } = usePrefs();
  const name = useId();
  return (
    <div className={cx("grid gap-4", !compact && "sm:grid-cols-2")}>
      <fieldset>
        <legend className="label mb-1.5 text-muted">Accent</legend>
        <div className="flex gap-1.5">
          {ACCENTS.map((a) => (
            <label key={a.id} className="relative cursor-pointer" title={a.name}>
              <input
                type="radio"
                name={name}
                className="peer sr-only"
                checked={accent === a.id}
                onChange={() => setAccent(a.id)}
              />
              <span className="grid size-8 place-items-center rounded-md border border-line-strong transition-transform duration-150 ease-out peer-checked:border-2 peer-checked:border-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink active:scale-[0.94]">
                <span className="size-4.5 rounded-xs" style={{ background: SWATCH[a.id] }} />
              </span>
              <span className="sr-only">{a.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Segmented legend="Corners" showLegend options={CORNERS} value={corners} onChange={setCorners} />
      <Segmented
        legend="Theme"
        showLegend
        options={[
          { id: "light", name: "Light" },
          { id: "dark", name: "Dark" },
        ]}
        value={theme}
        onChange={setTheme}
      />
      <div className="flex items-end">
        <Button variant="ghost" size="sm" onClick={reset} className="-ml-2">
          <RotateCcw aria-hidden="true" className="size-3.5" /> Reset tokens
        </Button>
      </div>
    </div>
  );
}

/* Corner registration crosshairs */
export function RegMarks() {
  return (
    <>
      <span className="reg -top-[7px] -left-[7px]" />
      <span className="reg -top-[7px] -right-[7px]" />
      <span className="reg -bottom-[7px] -left-[7px]" />
      <span className="reg -bottom-[7px] -right-[7px]" />
    </>
  );
}
