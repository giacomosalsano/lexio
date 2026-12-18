import {
  isPlausibleSpanishInfinitive,
  normalizeInfinitive,
  type SheetLanguage,
  type VerbSheetResponse,
  type VerbSummary,
} from "@lexio/shared";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { deleteVerb, fetchVerb, fetchVerbList, messageFromUnknown, suggestionFromUnknown } from "../../../lib/api";
import { parseSheetArrangement, type SheetArrangement } from "../arrangement";
import { SheetStage } from "../components/SheetStage";
import { StatusSheet } from "../components/StatusSheet";
import { VerbSheetView } from "../components/VerbSheetView";
import { VerbToolbar } from "../components/VerbToolbar";
import { useSheetSpeech } from "../hooks/useSpeech";
import { useStoredFlag, useStoredState } from "../hooks/useStoredState";
import { isSheetLanguage } from "../languages";

type ColumnState = Record<SheetLanguage, boolean>;

type SheetState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; result: VerbSheetResponse }
  | { status: "error"; message: string; suggestion?: string };

const DEFAULT_COLUMNS: ColumnState = { es: true, pt: true, it: true, fr: true, en: true };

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
  return {
    es: typeof record.es === "boolean" ? record.es : true,
    pt: record.pt as boolean,
    it: record.it as boolean,
    fr: record.fr as boolean,
    en: record.en as boolean,
  };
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
  const [learningLanguage, setLearningLanguage] = useStoredState("lexio:learning", "es", (value) =>
    isSheetLanguage(value) ? value : null,
  );
  const [highlightIrregular, setHighlightIrregular] = useStoredFlag("lexio:irregular", true);
  const [studyMode, setStudyMode] = useStoredFlag("lexio:study", false);
  const [arrangement, setArrangement] = useStoredState<SheetArrangement>(
    "lexio:arrangement",
    "horizontal",
    parseSheetArrangement,
  );
  const [preview, setPreview] = useState(false);
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());
  const speech = useSheetSpeech();

  useEffect(() => {
    if (sheetState.status !== "ready") setPreview(false);
  }, [sheetState.status]);

  useEffect(() => {
    setQuery(infinitive ?? "");
    setRevealed(new Set());
    document.title = infinitive ? `${infinitive} · Lexio` : "Lexio · Conjugator";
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
      setSheetState({ status: "error", message: "Enter a Spanish infinitive, letters only." });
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
        setSheetState({
          status: "error",
          message: messageFromUnknown(error),
          suggestion: suggestionFromUnknown(error, infinitive),
        });
      });

    return () => controller.abort();
  }, [infinitive, reloadKey]);

  function openVerb(value: string) {
    const normalized = normalizeInfinitive(value);
    if (!isPlausibleSpanishInfinitive(normalized)) {
      setSearchError("Use letters only, as in hacer or tener.");
      return;
    }
    setSearchError("");
    if (normalized === infinitive) {
      setReloadKey((key) => key + 1);
      return;
    }
    navigate(`/verbs/${encodeURIComponent(normalized)}`);
  }

  function toggleColumn(language: SheetLanguage) {
    if (language === learningLanguage) return;
    setColumns((current) => ({ ...current, [language]: !current[language] }));
  }

  function chooseLearning(language: SheetLanguage) {
    if (language === learningLanguage) return;
    setLearningLanguage(language);
    setRevealed(new Set());
    speech.stop();
  }

  function toggleStudy() {
    setStudyMode((current) => {
      const next = !current;
      if (next) setRevealed(new Set());
      return next;
    });
  }

  function onFocus(tenseId: string, person: string, text: string) {
    if (studyMode) {
      setRevealed((current) => {
        const next = new Set(current);
        next.add(`${tenseId}:${person}`);
        return next;
      });
    }
    speech.speak(text, learningLanguage);
  }

  async function regenerate() {
    if (!infinitive) return;
    const confirmed = window.confirm(`Delete “${infinitive}” and build the sheet again?`);
    if (!confirmed) return;
    setRegenerating(true);
    setSearchError("");
    try {
      await deleteVerb(infinitive);
      setReloadKey((key) => key + 1);
    } catch (error: unknown) {
      setSearchError(messageFromUnknown(error, "Could not regenerate right now. Try again in a moment."));
    } finally {
      setRegenerating(false);
    }
  }

  const shortcuts = verbs.length > 0 ? verbs : FALLBACK_VERBS;

  return (
    <section className="min-w-0">
      <VerbToolbar
        query={query}
        onQueryChange={setQuery}
        onSearch={() => openVerb(query)}
        searching={sheetState.status === "loading" || regenerating}
        searchError={searchError}
        verbs={shortcuts}
        current={infinitive}
        onOpen={openVerb}
        learningLanguage={learningLanguage}
        onLearningLanguage={chooseLearning}
        highlightIrregular={highlightIrregular}
        onToggleIrregular={() => setHighlightIrregular((current) => !current)}
        studyMode={studyMode}
        onToggleStudy={toggleStudy}
        arrangement={arrangement}
        onArrangement={setArrangement}
        preview={preview}
        onTogglePreview={() => setPreview((current) => !current)}
        canPreview={sheetState.status === "ready"}
        canRegenerate={sheetState.status === "ready"}
        regenerating={regenerating}
        onRegenerate={() => {
          void regenerate();
        }}
      />

      {sheetState.status === "ready" ? (
        <SheetStage
          preview={preview}
          onClosePreview={() => setPreview(false)}
          screen={
            <VerbSheetView
              presentation="screen"
              arrangement={arrangement}
              sheet={sheetState.result.sheet}
              learningLanguage={learningLanguage}
              columns={columns}
              highlightIrregular={highlightIrregular}
              studyMode={studyMode}
              revealed={revealed}
              onSpeak={(text) => speech.speak(text, "es")}
              onFocus={onFocus}
              source={sheetState.result.source}
              speechSupported={speech.supported}
              onToggleColumn={toggleColumn}
            />
          }
          printSheet={
            <VerbSheetView
              presentation="print"
              sheet={sheetState.result.sheet}
              learningLanguage={learningLanguage}
              columns={columns}
              highlightIrregular={highlightIrregular}
              studyMode={studyMode}
              revealed={revealed}
              onSpeak={(text) => speech.speak(text, "es")}
              onFocus={onFocus}
            />
          }
        />
      ) : null}
      {sheetState.status === "loading" ? (
        <StatusSheet
          kicker="Lexio"
          title="Building the sheet"
          body="If the verb is not saved yet, it is generated and checked before it appears. That can take a few seconds."
        />
      ) : null}
      {sheetState.status === "error" ? (
        <StatusSheet kicker="Lexio" title="Could not conjugate" body={sheetState.message}>
          {sheetState.suggestion ? (
            <button
              type="button"
              onClick={() => {
                if (sheetState.status === "error" && sheetState.suggestion) {
                  openVerb(sheetState.suggestion);
                }
              }}
              className="rounded-full bg-moss px-4 py-2 text-sm font-semibold text-paper"
            >
              {`Search “${sheetState.suggestion}”`}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="rounded-full border border-rule bg-[#f7f3ea] px-4 py-2 text-sm font-semibold"
          >
            Try again
          </button>
        </StatusSheet>
      ) : null}
      {sheetState.status === "idle" ? (
        <StatusSheet
          kicker="Multilingual conjugator"
          title="One page, one verb"
          body="Look up a Spanish infinitive. The sheet compares the paradigm with Portuguese, Italian, French, and English. On screen it uses the page width; print and preview stay on one A4 landscape page."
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
    </section>
  );
}
