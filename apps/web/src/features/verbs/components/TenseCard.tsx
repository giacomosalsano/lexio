import { PRONOUNS, TENSE_TITLES, type SheetLanguage, type TenseBlock } from "@lexio/shared";
import { LANGUAGE_LABEL, comparisonLanguages } from "../languages";

type Props = {
  tense: TenseBlock;
  learningLanguage: SheetLanguage;
  columns: Record<SheetLanguage, boolean>;
  highlightIrregular: boolean;
  studyMode: boolean;
  revealed: ReadonlySet<string>;
  onFocus: (person: TenseBlock["rows"][number]["person"], text: string) => void;
};

export function TenseCard({
  tense,
  learningLanguage,
  columns,
  highlightIrregular,
  studyMode,
  revealed,
  onFocus,
}: Props) {
  const visible = comparisonLanguages(learningLanguage).filter((language) => columns[language]);

  return (
    <article className="tense-card flex min-h-0 flex-col overflow-hidden rounded-[1.6mm] border border-rule bg-paper">
      <header className="border-b border-rule bg-[#f7f3ea] px-[2mm] py-[1.3mm]">
        <h2 lang={learningLanguage} className="font-serif text-[10.5pt] leading-none text-ink">
          {TENSE_TITLES[tense.id][learningLanguage]}
        </h2>
        <p className="mt-[0.6mm] truncate text-[6.5pt] leading-tight text-muted">{tense.subtitleEquivalence}</p>
      </header>
      <div className="min-h-0 flex-1">
        <table className="conj-table">
          <thead>
            <tr>
              <th className="pronoun" />
              <th className="focus-col">{LANGUAGE_LABEL[learningLanguage]}</th>
              {visible.map((language) => (
                <th key={language}>{LANGUAGE_LABEL[language]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tense.rows.map((row) => {
              const hidden = studyMode && !revealed.has(`${tense.id}:${row.person}`);
              const focusText = row[learningLanguage];
              const focusIrregular = highlightIrregular && learningLanguage === "es" && row.isIrregular;
              return (
                <tr key={row.person}>
                  <th className="pronoun" scope="row" lang={learningLanguage}>
                    {PRONOUNS[learningLanguage][row.person]}
                  </th>
                  <td className="focus-col">
                    <button
                      type="button"
                      lang={learningLanguage}
                      className="w-full cursor-pointer text-left"
                      onClick={() => onFocus(row.person, focusText)}
                      aria-label={hidden ? `Reveal and hear ${focusText}` : `Hear ${focusText}`}
                    >
                      <span className={`${hidden ? "study-blur" : ""} ${focusIrregular ? "irregular-form" : ""}`.trim()}>
                        {focusText}
                      </span>
                    </button>
                  </td>
                  {visible.map((language) => {
                    const irregular = highlightIrregular && language === "es" && row.isIrregular;
                    return (
                      <td key={language} lang={language}>
                        <span className={irregular ? "irregular-form" : undefined}>{row[language]}</span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </article>
  );
}
