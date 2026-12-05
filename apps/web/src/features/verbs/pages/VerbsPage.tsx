import {
  isPlausibleSpanishInfinitive,
  normalizeInfinitive,
  type CompareLanguage,
  type VerbSheetResponse,
  type VerbSummary,
} from "@lexio/shared";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ApiRequestError, deleteVerb, fetchVerb, fetchVerbList } from "../../../lib/api";
import { SheetFrame } from "../components/SheetFrame";
import { StatusSheet } from "../components/StatusSheet";
import { VerbSheetView } from "../components/VerbSheetView";
import { VerbToolbar } from "../components/VerbToolbar";
import { useSpanishSpeech } from "../hooks/useSpeech";
import { useStoredFlag, useStoredState } from "../hooks/useStoredState";

type ColumnState = Record<CompareLanguage, boolean>;

type SheetState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; result: VerbSheetResponse }
  | { status: "error"; message: string };

const DEFAULT_COLUMNS: ColumnState = { pt: true, it: true, fr: true, en: true };

const FALLBACK_VERBS: VerbSummary[] = [
  {
    infinitive: "hacer",
    isIrregularVerb: true,
    verbGroup: "er",
    translations: { pt: "fazer", it: "fare", fr: "faire", en: "to do / to make" },
    updatedAt: "",
  },
  {
    infinitive: "tener",
    isIrregularVerb: true,
    verbGroup: "er",
    translations: { pt: "ter", it: "tenere", fr: "tenir", en: "to have / to hold" },
    updatedAt: "",
  },
  {
    infinitive: "ir",
    isIrregularVerb: true,
    verbGroup: "ir",
    translations: { pt: "ir", it: "andare", fr: "aller", en: "to go" },
    updatedAt: "",
  },
];

function parseColumns(value: unknown): ColumnState | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (!["pt", "it", "fr", "en"].every((key) => typeof record[key] === "boolean")) return null;
  return { pt: record.pt as boolean, it: record.it as boolean, fr: record.fr as boolean, en: record.en as boolean };
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

export function VerbsPage() {
  const params = useParams();
  const navigate = useNavigate();
  const infinitive = params.infinitive ? normalizeInfinitive(params.infinitive) : undefined;
  const [query, setQuery] = useState(infinitive ?? "");
  const [searchError, setSearchError] = useState("");
  const [verbs, setVerbs] = useState<VerbSummary[]>(FALLBACK_VERBS);
  const [sheetState, setSheetState] = useState<SheetState>({ status: infinitive ? "loading" : "idle" });
  const [reloadKey, setReloadKey] = useState(0);
  const [regenerating, setRegenerating] = useState(false);
  const [columns, setColumns] = useStoredState("lexio:columns", DEFAULT_COLUMNS, parseColumns);
  const [highlightIrregular, setHighlightIrregular] = useStoredFlag("lexio:irregular", true);
  const [studyMode, setStudyMode] = useStoredFlag("lexio:study", false);
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());
  const speech = useSpanishSpeech();

  useEffect(() => {
    setQuery(infinitive ?? "");
    setRevealed(new Set());
    document.title = infinitive ? `${infinitive} · Lexio` : "Lexio · Conjugador";
    speech.stop();
  }, [infinitive, speech.stop]);

  useEffect(() => {
    const controller = new AbortController();
    fetchVerbList(controller.signal)
      .then((list) => {
        if (list.length > 0) setVerbs(list);
      })
      .catch((error: unknown) => {
        if (isAbortError(error)) return;
      });
    return () => controller.abort();
  }, [reloadKey]);

  useEffect(() => {
    if (!infinitive) {
      setSheetState({ status: "idle" });
      return;
    }
    if (!isPlausibleSpanishInfinitive(infinitive)) {
      setSheetState({ status: "error", message: "Informe um infinitivo em espanhol, só com letras." });
      return;
    }

    const controller = new AbortController();
    setSheetState({ status: "loading" });
    fetchVerb(infinitive, controller.signal)
      .then((result) => {
        setSheetState({ status: "ready", result });
        setSearchError("");
      })
      .catch((error: unknown) => {
        if (isAbortError(error)) return;
        const message = error instanceof ApiRequestError ? error.message : "Não foi possível carregar a ficha.";
        setSheetState({ status: "error", message });
      });

    return () => controller.abort();
  }, [infinitive, reloadKey]);

  function openVerb(value: string) {
    const normalized = normalizeInfinitive(value);
    if (!isPlausibleSpanishInfinitive(normalized)) {
      setSearchError("Use só letras, como hacer ou tener.");
      return;
    }
    setSearchError("");
    if (normalized === infinitive) {
      setReloadKey((key) => key + 1);
      return;
    }
    navigate(`/verbs/${encodeURIComponent(normalized)}`);
  }

  function toggleColumn(language: CompareLanguage) {
    setColumns((current) => ({ ...current, [language]: !current[language] }));
  }

  function toggleStudy() {
    setStudyMode((current) => {
      const next = !current;
      if (next) setRevealed(new Set());
      return next;
    });
  }

  function onSpanish(tenseId: string, person: string, text: string) {
    if (studyMode) {
      setRevealed((current) => {
        const next = new Set(current);
        next.add(`${tenseId}:${person}`);
        return next;
      });
    }
    speech.speak(text);
  }

  async function regenerate() {
    if (!infinitive) return;
    const confirmed = window.confirm(`Apagar “${infinitive}” e gerar a ficha de novo?`);
    if (!confirmed) return;
    setRegenerating(true);
    setSearchError("");
    try {
      await deleteVerb(infinitive);
      setReloadKey((key) => key + 1);
    } catch (error: unknown) {
      const message = error instanceof ApiRequestError ? error.message : "Não foi possível regenerar.";
      setSearchError(message);
    } finally {
      setRegenerating(false);
    }
  }

  const shortcuts = verbs.length > 0 ? verbs : FALLBACK_VERBS;

  return (
    <section>
      <VerbToolbar
        query={query}
        onQueryChange={setQuery}
        onSearch={() => openVerb(query)}
        searching={sheetState.status === "loading" || regenerating}
        searchError={searchError}
        verbs={shortcuts}
        current={infinitive}
        onOpen={openVerb}
        columns={columns}
        onToggleColumn={toggleColumn}
        highlightIrregular={highlightIrregular}
        onToggleIrregular={() => setHighlightIrregular((current) => !current)}
        studyMode={studyMode}
        onToggleStudy={toggleStudy}
        source={sheetState.status === "ready" ? sheetState.result.source : undefined}
        canRegenerate={sheetState.status === "ready"}
        regenerating={regenerating}
        onRegenerate={() => {
          void regenerate();
        }}
        speechSupported={speech.supported}
      />

      <SheetFrame>
        {sheetState.status === "ready" ? (
          <VerbSheetView
            sheet={sheetState.result.sheet}
            columns={columns}
            highlightIrregular={highlightIrregular}
            studyMode={studyMode}
            revealed={revealed}
            onSpeak={speech.speak}
            onSpanish={onSpanish}
          />
        ) : null}
        {sheetState.status === "loading" ? (
          <StatusSheet
            kicker="Lexio"
            title="Montando a ficha"
            body="Se o verbo ainda não estiver salvo, a geração pela IA pode levar alguns segundos. A folha continua em A4 paisagem."
          />
        ) : null}
        {sheetState.status === "error" ? (
          <StatusSheet kicker="Lexio" title="Não deu para conjugar" body={sheetState.message}>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="rounded-full bg-moss px-4 py-2 text-sm font-semibold text-paper"
            >
              Tentar de novo
            </button>
          </StatusSheet>
        ) : null}
        {sheetState.status === "idle" ? (
          <StatusSheet
            kicker="Conjugador multilíngue"
            title="Uma página, um verbo"
            body="Busque um infinitivo em espanhol. A ficha compara o paradigma com português, italiano, francês e inglês, pronta para impressão em A4 paisagem."
          >
            {shortcuts.map((verb) => (
              <button
                key={verb.infinitive}
                type="button"
                onClick={() => openVerb(verb.infinitive)}
                className="rounded-full border border-rule bg-[#f7f3ea] px-4 py-2 text-sm"
              >
                {verb.infinitive}
              </button>
            ))}
          </StatusSheet>
        ) : null}
      </SheetFrame>
    </section>
  );
}
