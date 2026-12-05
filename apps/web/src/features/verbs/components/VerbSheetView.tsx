import type { SheetLanguage, VerbSheet } from "@lexio/shared";
import { Volume2 } from "lucide-react";
import { TenseCard } from "./TenseCard";

type Props = {
  sheet: VerbSheet;
  learningLanguage: SheetLanguage;
  columns: Record<SheetLanguage, boolean>;
  highlightIrregular: boolean;
  studyMode: boolean;
  revealed: ReadonlySet<string>;
  onSpeak: (text: string) => void;
  onFocus: (tenseId: string, person: VerbSheet["tenses"][number]["rows"][number]["person"], text: string) => void;
};

export function VerbSheetView({
  sheet,
  learningLanguage,
  columns,
  highlightIrregular,
  studyMode,
  revealed,
  onSpeak,
  onFocus,
}: Props) {
  const translationLine = [
    ["PT", sheet.translations.pt],
    ["IT", sheet.translations.it],
    ["FR", sheet.translations.fr],
    ["EN", sheet.translations.en],
  ] as const;

  return (
    <article className="sheet" aria-label={`Sheet for ${sheet.infinitive}`}>
      <header className="flex items-start justify-between gap-[4mm] border-b border-rule pb-[2mm]">
        <div className="min-w-0">
          <p className="text-[7.4pt] font-semibold uppercase tracking-[0.18em] text-moss">
            Español · ficha de conjugación
          </p>
          <button
            type="button"
            lang="es"
            onClick={() => onSpeak(sheet.infinitive)}
            className="mt-[0.8mm] inline-flex items-center gap-[1.5mm] text-left"
            aria-label={`Hear ${sheet.infinitive}`}
          >
            <span className="font-serif text-[24pt] leading-none tracking-tight">{sheet.infinitive}</span>
            <Volume2 className="print:hidden h-[4mm] w-[4mm] text-moss" aria-hidden="true" />
          </button>
          <p className="mt-[1.2mm] text-[8pt] text-muted">
            <span className={sheet.isIrregularVerb ? "font-semibold text-copper" : "font-semibold text-moss"}>
              {sheet.isIrregularVerb ? "Irregular" : "Regular"}
            </span>
            <span> · grupo -{sheet.verbGroup}</span>
            <span> · gerundio {sheet.gerund}</span>
            <span> · participio {sheet.participle}</span>
          </p>
        </div>
        <div className="max-w-[118mm] shrink-0 text-right">
          <p className="text-[6.5pt] font-semibold uppercase tracking-[0.16em] text-muted">Equivalentes</p>
          <p className="mt-[0.8mm] text-[9pt] leading-snug">
            {translationLine.map(([label, value], index) => (
              <span key={label}>
                {index > 0 ? <span className="text-muted"> · </span> : null}
                <span className="text-[7pt] font-semibold tracking-[0.08em] text-moss">{label}</span> {value}
              </span>
            ))}
          </p>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-3 grid-rows-2 gap-[2.4mm]">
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

      <footer className="border-t border-rule pt-[1.5mm]">
        <p className="study-tip text-[8pt] leading-snug">
          <span className="font-semibold text-moss">Dica · </span>
          {sheet.studyTip}
        </p>
        <div className="mt-[0.6mm] flex items-end justify-between gap-[4mm] text-[6.4pt] leading-tight text-muted">
          <p>
            tú ↔ tu (no Brasil, você segue él/ella). vosotros é da Espanha; na América Latina, ustedes = ellos/ellas.
            {highlightIrregular ? " Irregular Spanish forms are copper and underlined." : ""}
          </p>
          <p className="shrink-0 font-semibold tracking-[0.08em] text-moss">LEXIO</p>
        </div>
      </footer>
    </article>
  );
}
