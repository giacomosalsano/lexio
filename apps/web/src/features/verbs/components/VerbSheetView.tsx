import type { SheetLanguage, VerbSheet } from "@lexio/shared";
import { Volume2 } from "lucide-react";
import type { SheetArrangement } from "../arrangement";
import { LanguageFlag } from "../flags/LanguageFlag";
import { useSheetLayout } from "../hooks/useSheetLayout";
import { pronounEntries } from "../pronoun-labels";
import { TenseCard } from "./TenseCard";

type SharedProps = {
  sheet: VerbSheet;
  learningLanguage: SheetLanguage;
  columns: Record<SheetLanguage, boolean>;
  highlightIrregular: boolean;
  studyMode: boolean;
  revealed: ReadonlySet<string>;
  onSpeak: (text: string) => void;
  onFocus: (tenseId: string, person: VerbSheet["tenses"][number]["rows"][number]["person"], text: string) => void;
};

type Props = SharedProps &
  ({ presentation: "screen"; arrangement: SheetArrangement } | { presentation: "print" });

const EQUIVALENTS = [
  ["pt", "PT"],
  ["it", "IT"],
  ["fr", "FR"],
  ["en", "EN"],
] as const;

export function VerbSheetView(props: Props) {
  const {
    sheet,
    presentation,
    learningLanguage,
    columns,
    highlightIrregular,
    studyMode,
    revealed,
    onSpeak,
    onFocus,
  } = props;
  const print = presentation === "print";
  const arrangement = props.presentation === "screen" ? props.arrangement : "horizontal";
  const gridClass = print
    ? "tense-grid-print"
    : arrangement === "vertical"
      ? "tense-grid-vertical"
      : "tense-grid-horizontal";
  const equalize = !print && arrangement === "horizontal";
  const gridRef = useSheetLayout(
    equalize,
    `${sheet.infinitive}|${learningLanguage}|${arrangement}|${Object.values(columns).join("")}|${sheet.studyTip}`,
  );
  const persons = pronounEntries(learningLanguage);

  return (
    <article
      className={print ? "sheet-print" : "sheet-screen"}
      data-arrangement={print ? "print" : arrangement}
      aria-label={`Sheet for ${sheet.infinitive}`}
    >
      <header className={print ? "sheet-header sheet-header-print" : "sheet-header sheet-header-screen"}>
        <div className="min-w-0">
          <p className="sheet-kicker">
            <LanguageFlag language="es" className="flag-kicker" />
            <span>Español · ficha de conjugación</span>
          </p>
          <button
            type="button"
            lang="es"
            onClick={() => onSpeak(sheet.infinitive)}
            className="sheet-infinitive"
            aria-label={`Hear ${sheet.infinitive}`}
          >
            <span>{sheet.infinitive}</span>
            <Volume2 className="speaker-icon" aria-hidden="true" />
          </button>
          <p className="sheet-meta">
            <span className={sheet.isIrregularVerb ? "font-semibold text-copper" : "font-semibold text-moss"}>
              {sheet.isIrregularVerb ? "Irregular" : "Regular"}
            </span>
            <span> · grupo -{sheet.verbGroup}</span>
            <span> · gerundio {sheet.gerund}</span>
            <span> · participio {sheet.participle}</span>
          </p>
        </div>
        <div className="sheet-equivalents">
          <p className="sheet-equivalents-label">Equivalentes</p>
          <p className="sheet-equivalents-line">
            {EQUIVALENTS.map(([language, label], index) => (
              <span key={language} className="sheet-equivalent">
                {index > 0 ? <span className="text-muted"> · </span> : null}
                <LanguageFlag language={language} className="flag-eq" />
                <span className="sheet-equivalent-code">{label}</span> {sheet.translations[language]}
              </span>
            ))}
          </p>
        </div>
      </header>

      <p className="person-legend" lang={learningLanguage}>
        <span className="person-legend-label">Persons</span>
        {persons.map((person) => (
          <span key={person.person} className="person-legend-item">
            {person.short === person.full ? (
              <span className="person-legend-full">{person.full}</span>
            ) : (
              <>
                <span className="person-legend-short">{person.short}</span>
                <span className="person-legend-sep">·</span>
                <span className="person-legend-full">{person.full}</span>
              </>
            )}
          </span>
        ))}
      </p>

      <div ref={gridRef} className={gridClass}>
        {sheet.tenses.map((tense) => (
          <TenseCard
            key={tense.id}
            tense={tense}
            learningLanguage={learningLanguage}
            columns={columns}
            highlightIrregular={highlightIrregular}
            studyMode={studyMode}
            revealed={revealed}
            onFocus={(person, text) => onFocus(tense.id, person, text)}
          />
        ))}
      </div>

      <footer className="sheet-footer">
        <p className="study-tip">
          <span className="font-semibold text-moss">Dica · </span>
          {sheet.studyTip}
        </p>
        <div className="sheet-legend">
          <p>
            tú ↔ tu (no Brasil, você segue él/ella). vosotros é da Espanha; na América Latina, ustedes = ellos/ellas.
            {highlightIrregular ? " Irregular Spanish forms are copper and underlined." : ""}
          </p>
          <p className="sheet-brand">LEXIO</p>
        </div>
      </footer>
    </article>
  );
}
