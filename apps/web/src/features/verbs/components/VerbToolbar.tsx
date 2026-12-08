import { SHEET_LANGUAGE_IDS, type SheetLanguage, type VerbSource, type VerbSummary } from "@lexio/shared";
import { Columns3, Eye, EyeOff, Loader2, Printer, RefreshCw, Rows3, ScanEye, Search, Volume2 } from "lucide-react";
import type { FormEvent } from "react";
import type { SheetArrangement } from "../arrangement";
import { LanguageMark } from "../flags/LanguageFlag";
import { comparisonLanguages } from "../languages";

const SOURCE_LABEL: Record<VerbSource, string> = {
  redis: "cache",
  postgres: "database",
  ai: "AI",
};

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
  columns: Record<SheetLanguage, boolean>;
  onToggleColumn: (language: SheetLanguage) => void;
  highlightIrregular: boolean;
  onToggleIrregular: () => void;
  studyMode: boolean;
  onToggleStudy: () => void;
  arrangement: SheetArrangement;
  onArrangement: (arrangement: SheetArrangement) => void;
  preview: boolean;
  onTogglePreview: () => void;
  canPreview: boolean;
  source?: VerbSource;
  canRegenerate: boolean;
  regenerating: boolean;
  onRegenerate: () => void;
  speechSupported: boolean;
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
        <p className="text-sm text-muted">New verbs go through the AI and stay saved for the next lookup.</p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {props.verbs.map((verb) => {
          const active = verb.infinitive === props.current;
          return (
            <button
              key={verb.infinitive}
              type="button"
              onClick={() => props.onOpen(verb.infinitive)}
              className={`rounded-full border px-3 py-1 text-sm ${
                active ? "border-moss bg-moss text-paper" : "border-rule bg-paper text-ink"
              }`}
            >
              {verb.infinitive}
              <span className={active ? "text-paper/80" : "text-muted"}> · {verb.translations.pt}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs uppercase tracking-[0.14em] text-muted">Learning</span>
        {SHEET_LANGUAGE_IDS.map((language) => {
          const selected = language === props.learningLanguage;
          return (
            <button
              key={language}
              type="button"
              aria-pressed={selected}
              onClick={() => props.onLearningLanguage(language)}
              className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${
                selected ? "bg-moss text-paper" : "bg-paper text-ink ring-1 ring-rule"
              }`}
            >
              <LanguageMark language={language} flagClassName="flag-control" />
            </button>
          );
        })}
        <span className="mx-1 hidden h-5 w-px bg-rule sm:inline" />
        <span className="text-xs uppercase tracking-[0.14em] text-muted">Columns</span>
        {comparisonLanguages(props.learningLanguage).map((language) => {
          const on = props.columns[language];
          return (
            <button
              key={language}
              type="button"
              aria-pressed={on}
              onClick={() => props.onToggleColumn(language)}
              className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${
                on ? "bg-ink text-paper" : "bg-paper text-muted ring-1 ring-rule"
              }`}
            >
              <LanguageMark language={language} flagClassName="flag-control" />
            </button>
          );
        })}
        <span className="mx-1 hidden h-5 w-px bg-rule sm:inline" />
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
        <span className="mx-1 hidden h-5 w-px bg-rule sm:inline" />
        <button
          type="button"
          aria-pressed={props.arrangement === "horizontal"}
          onClick={() => props.onArrangement("horizontal")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm ${
            props.arrangement === "horizontal" ? "bg-moss text-paper" : "bg-paper text-ink ring-1 ring-rule"
          }`}
        >
          <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
          Horizontal
        </button>
        <button
          type="button"
          aria-pressed={props.arrangement === "vertical"}
          onClick={() => props.onArrangement("vertical")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm ${
            props.arrangement === "vertical" ? "bg-moss text-paper" : "bg-paper text-ink ring-1 ring-rule"
          }`}
        >
          <Rows3 className="h-3.5 w-3.5" aria-hidden="true" />
          Vertical
        </button>
        <button
          type="button"
          aria-pressed={props.preview}
          onClick={props.onTogglePreview}
          disabled={!props.canPreview}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm disabled:opacity-40 ${
            props.preview ? "bg-moss text-paper" : "bg-paper text-ink ring-1 ring-rule"
          }`}
        >
          <ScanEye className="h-3.5 w-3.5" aria-hidden="true" />
          Preview
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1 text-sm text-ink ring-1 ring-rule"
        >
          <Printer className="h-3.5 w-3.5" />
          Print / PDF
        </button>
        <button
          type="button"
          onClick={props.onRegenerate}
          disabled={!props.canRegenerate || props.regenerating}
          className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1 text-sm text-ink ring-1 ring-rule disabled:opacity-40"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${props.regenerating ? "animate-spin" : ""}`} />
          Regenerate
        </button>
        {props.source ? (
          <span className="rounded-full bg-paper px-3 py-1 text-xs uppercase tracking-[0.14em] text-muted ring-1 ring-rule">
            source {SOURCE_LABEL[props.source]}
          </span>
        ) : null}
        {props.speechSupported ? (
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <Volume2 className="h-3.5 w-3.5" />
            click the main column to hear it
          </span>
        ) : null}
      </div>
    </div>
  );
}
