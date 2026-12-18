import {
  learnerFact,
  learnerTip,
  type SheetLanguage,
  type VerbSheet,
  type VerbSource,
} from "@lexio/shared";
import { Info, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { SheetArrangement } from "../arrangement";
import { LanguageFlag } from "../flags/LanguageFlag";
import { useSheetLayout } from "../hooks/useSheetLayout";
import { comparisonLanguages, LANGUAGE_LABEL, LANGUAGE_NAME } from "../languages";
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
  (
    | {
        presentation: "screen";
        arrangement: SheetArrangement;
        source: VerbSource;
        speechSupported: boolean;
        onToggleColumn: (language: SheetLanguage) => void;
      }
    | { presentation: "print" }
  );

const SOURCE_LABEL: Record<VerbSource, string> = {
  redis: "cache",
  postgres: "database",
  ai: "AI",
};

const SOURCE_DETAIL: Record<VerbSource, string> = {
  redis: "Loaded from the cache.",
  postgres: "Loaded from the database.",
  ai: "Generated and checked before it was shown.",
};

function headword(sheet: VerbSheet, language: SheetLanguage): string {
  if (language === "es") return sheet.infinitive;
  return sheet.translations[language];
}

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
  const screen = presentation === "screen";
  const arrangement = screen ? props.arrangement : "horizontal";
  const gridClass = screen
    ? arrangement === "vertical"
      ? "tense-grid-vertical"
      : "tense-grid-horizontal"
    : "tense-grid-print";
  const gridRef = useSheetLayout(
    screen && arrangement === "horizontal",
    `${sheet.infinitive}|${learningLanguage}|${arrangement}|${Object.values(columns).join("")}|${sheet.studyTip}`,
  );
  const persons = pronounEntries(learningLanguage);
  const title = headword(sheet, learningLanguage);
  const fact = learnerFact(sheet, learningLanguage);
  const tip = learnerTip(sheet, learningLanguage);

  return (
    <article
      className={screen ? "sheet-screen" : "sheet-print"}
      data-arrangement={screen ? arrangement : "print"}
      aria-label={`Sheet for ${sheet.infinitive}`}
    >
      <header className={screen ? "sheet-header sheet-header-screen" : "sheet-header sheet-header-print"}>
        <div className="min-w-0">
          <p className="sheet-kicker">
            <LanguageFlag language={learningLanguage} className="flag-kicker" />
            <span>{LANGUAGE_NAME[learningLanguage]} · conjugation sheet</span>
          </p>
          <div className="sheet-title-line">
            <button
              type="button"
              lang={learningLanguage}
              onClick={() => onSpeak(title)}
              className="sheet-infinitive"
              aria-label={`Hear ${title}`}
            >
              <span>{title}</span>
              <Volume2 className="speaker-icon" aria-hidden="true" />
            </button>
          </div>
          <p className="sheet-meta">
            <span className="sheet-meta-item">
              <strong className={`sheet-meta-value ${fact.isIrregular ? "is-irregular" : "is-regular"}`}>
                {fact.isIrregular ? "Irregular" : "Regular"}
              </strong>
            </span>
            {fact.group ? (
              <span className="sheet-meta-item">
                <span className="sheet-meta-label">Group</span>
                <strong className="sheet-meta-value">{fact.group}</strong>
              </span>
            ) : null}
            <span className="sheet-meta-item">
              <span className="sheet-meta-label">Gerund</span>
              <strong className="sheet-meta-value" lang={learningLanguage}>
                {fact.gerund}
              </strong>
            </span>
            <span className="sheet-meta-item">
              <span className="sheet-meta-label">Participle</span>
              <strong className="sheet-meta-value" lang={learningLanguage}>
                {fact.participle}
              </strong>
            </span>
          </p>
        </div>
        <div className="sheet-equivalents">
          <p className="sheet-equivalents-label">Equivalents</p>
          <div className="sheet-equivalents-line">
            {comparisonLanguages(learningLanguage).map((language) => (
              <EquivalentChip
                key={language}
                language={language}
                text={headword(sheet, language)}
                shown={columns[language]}
                interactive={screen}
                onToggle={screen ? () => props.onToggleColumn(language) : undefined}
              />
            ))}
          </div>
        </div>
      </header>

      <div className="sheet-context">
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
        {screen ? (
          <p className="sheet-source">
            {props.speechSupported ? (
              <InfoTip label="How to hear a form" text="Click the main column to hear it." align="end" />
            ) : null}
            <span>Source · {SOURCE_LABEL[props.source]}</span>
            <InfoTip label="Where this sheet came from" text={SOURCE_DETAIL[props.source]} align="end" />
          </p>
        ) : null}
      </div>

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
        <p className="study-tip" lang={learningLanguage}>
          <span className="font-semibold text-moss">Tip · </span>
          {tip}
        </p>
        <div className="sheet-legend">
          <p>
            tú matches tu (in Brazil, você follows él/ella). vós stays in the table. vosotros is used in
            Spain; in Latin America, ustedes matches ellos/ellas.
            {highlightIrregular ? " Irregular Spanish forms are copper and underlined." : ""}
          </p>
          <p className="sheet-brand">LEXIO</p>
        </div>
      </footer>
    </article>
  );
}

function EquivalentChip(props: {
  language: SheetLanguage;
  text: string;
  shown: boolean;
  interactive: boolean;
  onToggle?: () => void;
}) {
  if (!props.interactive && !props.shown) return null;

  const body = (
    <>
      <LanguageFlag language={props.language} className="flag-eq" />
      <span className="sheet-equivalent-code">{LANGUAGE_LABEL[props.language]}</span>
      <span className="sheet-equivalent-text" lang={props.language}>
        {props.text}
      </span>
    </>
  );
  const className = `sheet-equivalent${props.shown ? "" : " is-off"}`;

  if (!props.interactive) {
    return <span className={className}>{body}</span>;
  }

  return (
    <button
      type="button"
      className={className}
      aria-pressed={props.shown}
      aria-label={`${props.shown ? "Hide" : "Show"} ${LANGUAGE_NAME[props.language]}, ${props.text}`}
      onClick={props.onToggle}
    >
      {body}
    </button>
  );
}

function InfoTip(props: { label: string; text: string; align: "start" | "end" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span className={`info-tip${open ? " is-open" : ""}`} ref={ref}>
      <button
        type="button"
        className="info-tip-button"
        aria-label={props.label}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <Info className="info-tip-icon" aria-hidden="true" />
      </button>
      <span role="tooltip" className={`info-tip-bubble info-tip-${props.align}`}>
        {props.text}
      </span>
    </span>
  );
}
