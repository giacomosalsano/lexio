import { SHEET_LANGUAGE_IDS, type SheetLanguage, type VerbSummary } from "@lexio/shared";
import {
  ChevronDown,
  Columns3,
  Eye,
  EyeOff,
  Loader2,
  Printer,
  RefreshCw,
  Rows3,
  ScanEye,
  Search,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import type { SheetArrangement } from "../arrangement";
import { LanguageMark } from "../flags/LanguageFlag";
import { LANGUAGE_NAME } from "../languages";

type Props = {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  searching: boolean;
  searchError: string;
  verbs: VerbSummary[];
  current?: string;
  onOpen: (infinitive: string) => void;
  learningLanguage: SheetLanguage;
  onLearningLanguage: (language: SheetLanguage) => void;
  highlightIrregular: boolean;
  onToggleIrregular: () => void;
  studyMode: boolean;
  onToggleStudy: () => void;
  arrangement: SheetArrangement;
  onArrangement: (arrangement: SheetArrangement) => void;
  preview: boolean;
  onTogglePreview: () => void;
  canPreview: boolean;
  canRegenerate: boolean;
  regenerating: boolean;
  onRegenerate: () => void;
};

export function VerbToolbar(props: Props) {
  function submit(event: FormEvent) {
    event.preventDefault();
    props.onSearch();
  }

  return (
    <div className="print:hidden mb-4 space-y-3">
      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Spanish verb</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={props.query}
            onChange={(event) => props.onQueryChange(event.target.value)}
            placeholder="Search for a Spanish infinitive, e.g. hacer"
            className="w-full rounded-full border border-rule bg-paper py-2.5 pl-10 pr-4 text-sm text-ink shadow-sm"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
        </label>
        <button
          type="submit"
          disabled={props.searching}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-moss px-5 py-2.5 text-sm font-semibold text-paper disabled:opacity-60"
        >
          {props.searching ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {props.searching ? "Building sheet…" : "Conjugate"}
        </button>
      </form>
      {props.searchError ? <p className="text-sm text-copper">{props.searchError}</p> : null}
      {props.searching ? (
        <p className="text-sm text-muted">New verbs are generated, checked, and then saved for the next lookup.</p>
      ) : null}

      <div className="verb-suggestions">
        {props.verbs.map((verb) => {
          const active = verb.infinitive === props.current;
          return (
            <button
              key={verb.infinitive}
              type="button"
              onClick={() => props.onOpen(verb.infinitive)}
              className={`rounded-full border px-3 py-1 text-[0.8125rem] ${
                active ? "border-moss bg-moss text-paper" : "border-rule bg-paper text-ink"
              }`}
            >
              {verb.infinitive}
              {props.learningLanguage === "es" ? null : (
                <span className={active ? "text-paper/80" : "text-muted"} lang={props.learningLanguage}>
                  {" "}
                  · {verb.translations[props.learningLanguage]}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="toolbar-row">
        <div className="toolbar-cluster">
          <span className="text-xs uppercase tracking-[0.14em] text-muted">Learning</span>
          <LearningMenu learningLanguage={props.learningLanguage} onLearningLanguage={props.onLearningLanguage} />
        </div>
        <div className="toolbar-cluster">
          <button
            type="button"
            aria-pressed={props.highlightIrregular}
            onClick={props.onToggleIrregular}
            className={`rounded-full px-3 py-1 text-sm ${
              props.highlightIrregular ? "bg-copper text-paper" : "bg-paper text-ink ring-1 ring-rule"
            }`}
          >
            Irregulars
          </button>
          <button
            type="button"
            aria-pressed={props.studyMode}
            onClick={props.onToggleStudy}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm ${
              props.studyMode ? "bg-moss text-paper" : "bg-paper text-ink ring-1 ring-rule"
            }`}
          >
            {props.studyMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            Study mode
          </button>
          <SheetMenu
            arrangement={props.arrangement}
            onArrangement={props.onArrangement}
            preview={props.preview}
            onTogglePreview={props.onTogglePreview}
            canPreview={props.canPreview}
            canRegenerate={props.canRegenerate}
            regenerating={props.regenerating}
            onRegenerate={props.onRegenerate}
          />
        </div>
      </div>
    </div>
  );
}

function useDismissable(open: boolean, ref: RefObject<HTMLDivElement | null>, close: () => void) {
  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (!ref.current?.contains(event.target as Node)) close();
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, ref, close]);
}

function LearningMenu(props: {
  learningLanguage: SheetLanguage;
  onLearningLanguage: (language: SheetLanguage) => void;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismissable(open, menuRef, close);

  function choose(language: SheetLanguage) {
    props.onLearningLanguage(language);
    setOpen(false);
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((current) => !current)}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${
          open ? "bg-moss text-paper" : "bg-paper text-ink ring-1 ring-rule"
        }`}
      >
        <LanguageMark language={props.learningLanguage} flagClassName="flag-control" />
        <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open ? (
        <div role="menu" aria-label="Learning language" className="sheet-menu">
          {SHEET_LANGUAGE_IDS.map((language) => {
            const selected = language === props.learningLanguage;
            return (
              <button
                key={language}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => choose(language)}
                className="sheet-menu-choice"
              >
                <LanguageMark language={language} flagClassName="flag-control" />
                <span className="min-w-0 flex-1 text-left">{LANGUAGE_NAME[language]}</span>
                <span className={`sheet-menu-mark ${selected ? "opacity-100" : "opacity-0"}`} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

type SheetMenuProps = {
  arrangement: SheetArrangement;
  onArrangement: (arrangement: SheetArrangement) => void;
  preview: boolean;
  onTogglePreview: () => void;
  canPreview: boolean;
  canRegenerate: boolean;
  regenerating: boolean;
  onRegenerate: () => void;
};

function SheetMenu(props: SheetMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismissable(open, menuRef, close);

  function choose(action: () => void) {
    action();
    setOpen(false);
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((current) => !current)}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm ${
          open ? "bg-moss text-paper" : "bg-paper text-ink ring-1 ring-rule"
        }`}
      >
        Sheet
        <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open ? (
        <div role="menu" aria-label="Sheet" className="sheet-menu">
          <SheetMenuChoice
            icon={<Columns3 className="h-3.5 w-3.5" aria-hidden="true" />}
            label="Horizontal"
            checked={props.arrangement === "horizontal"}
            onClick={() => choose(() => props.onArrangement("horizontal"))}
          />
          <SheetMenuChoice
            icon={<Rows3 className="h-3.5 w-3.5" aria-hidden="true" />}
            label="Vertical"
            checked={props.arrangement === "vertical"}
            onClick={() => choose(() => props.onArrangement("vertical"))}
          />
          <div className="sheet-menu-rule" />
          <SheetMenuChoice
            icon={<ScanEye className="h-3.5 w-3.5" aria-hidden="true" />}
            label="Preview"
            checked={props.preview}
            disabled={!props.canPreview}
            onClick={() => choose(props.onTogglePreview)}
          />
          <SheetMenuChoice
            icon={<Printer className="h-3.5 w-3.5" aria-hidden="true" />}
            label="Print / PDF"
            onClick={() => choose(() => window.print())}
          />
          <SheetMenuChoice
            icon={<RefreshCw className={`h-3.5 w-3.5 ${props.regenerating ? "animate-spin" : ""}`} aria-hidden="true" />}
            label="Regenerate"
            disabled={!props.canRegenerate || props.regenerating}
            onClick={() => choose(props.onRegenerate)}
          />
        </div>
      ) : null}
    </div>
  );
}

function SheetMenuChoice(props: {
  icon: ReactNode;
  label: string;
  checked?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role={props.checked === undefined ? "menuitem" : "menuitemradio"}
      aria-checked={props.checked}
      disabled={props.disabled}
      onClick={props.onClick}
      className="sheet-menu-choice"
    >
      {props.icon}
      <span className="min-w-0 flex-1 text-left">{props.label}</span>
      {props.checked === undefined ? (
        <span className="w-[0.45rem] flex-none" aria-hidden="true" />
      ) : (
        <span className={`sheet-menu-mark ${props.checked ? "opacity-100" : "opacity-0"}`} aria-hidden="true" />
      )}
    </button>
  );
}
