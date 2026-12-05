import type { CompareLanguage, VerbSource, VerbSummary } from "@lexio/shared";
import { Eye, EyeOff, Loader2, Printer, RefreshCw, Search, Volume2 } from "lucide-react";
import type { FormEvent } from "react";

const LANGUAGES: { id: CompareLanguage; label: string }[] = [
  { id: "pt", label: "PT" },
  { id: "it", label: "IT" },
  { id: "fr", label: "FR" },
  { id: "en", label: "EN" },
];

const SOURCE_LABEL: Record<VerbSource, string> = {
  redis: "cache",
  postgres: "banco",
  ai: "IA",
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
  columns: Record<CompareLanguage, boolean>;
  onToggleColumn: (language: CompareLanguage) => void;
  highlightIrregular: boolean;
  onToggleIrregular: () => void;
  studyMode: boolean;
  onToggleStudy: () => void;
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
          <span className="sr-only">Verbo em espanhol</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={props.query}
            onChange={(event) => props.onQueryChange(event.target.value)}
            placeholder="Buscar infinitivo em espanhol, ex. hacer"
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
          {props.searching ? "Gerando ficha…" : "Conjugar"}
        </button>
      </form>
      {props.searchError ? <p className="text-sm text-copper">{props.searchError}</p> : null}
      {props.searching ? (
        <p className="text-sm text-muted">Verbos novos passam pela IA e ficam salvos para a próxima consulta.</p>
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
        <span className="text-xs uppercase tracking-[0.14em] text-muted">Colunas</span>
        {LANGUAGES.map((language) => {
          const on = props.columns[language.id];
          return (
            <button
              key={language.id}
              type="button"
              aria-pressed={on}
              onClick={() => props.onToggleColumn(language.id)}
              className={`rounded-full px-3 py-1 text-sm font-semibold ${
                on ? "bg-ink text-paper" : "bg-paper text-muted ring-1 ring-rule"
              }`}
            >
              {language.label}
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
          Irregulares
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
          Modo estudo
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1 text-sm text-ink ring-1 ring-rule"
        >
          <Printer className="h-3.5 w-3.5" />
          Imprimir / PDF
        </button>
        <button
          type="button"
          onClick={props.onRegenerate}
          disabled={!props.canRegenerate || props.regenerating}
          className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1 text-sm text-ink ring-1 ring-rule disabled:opacity-40"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${props.regenerating ? "animate-spin" : ""}`} />
          Regenerar
        </button>
        {props.source ? (
          <span className="rounded-full bg-paper px-3 py-1 text-xs uppercase tracking-[0.14em] text-muted ring-1 ring-rule">
            origem {SOURCE_LABEL[props.source]}
          </span>
        ) : null}
        {props.speechSupported ? (
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <Volume2 className="h-3.5 w-3.5" />
            clique no espanhol para ouvir
          </span>
        ) : null}
      </div>
    </div>
  );
}
