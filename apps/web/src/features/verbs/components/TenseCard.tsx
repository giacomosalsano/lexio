import { PRONOUNS, TENSE_TITLES, type SheetLanguage, type TenseBlock } from "@lexio/shared";
import { LanguageMark } from "../flags/LanguageFlag";
import { comparisonLanguages } from "../languages";
import { shortPronoun } from "../pronoun-labels";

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
    <article className="tense-card">
      <header>
        <h2 lang={learningLanguage}>{TENSE_TITLES[tense.id][learningLanguage]}</h2>
        <p>{tense.subtitleEquivalence}</p>
      </header>
      <div className="tense-body">
        <table className="conj-table">
          <thead>
            <tr>
              <th className="pronoun" />
              <th className="focus-col">
                <LanguageMark language={learningLanguage} />
              </th>
              {visible.map((language) => (
                <th key={language}>
                  <LanguageMark language={language} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tense.rows.map((row) => {
              const hidden = studyMode && !revealed.has(`${tense.id}:${row.person}`);
              const focusText = row[learningLanguage];
              const focusIrregular = highlightIrregular && learningLanguage === "es" && row.isIrregular;
              const fullPronoun = PRONOUNS[learningLanguage][row.person];
              const label = shortPronoun(learningLanguage, row.person);
              return (
                <tr key={row.person}>
                  <th
                    className="pronoun"
                    scope="row"
                    lang={learningLanguage}
                    title={label === fullPronoun ? undefined : fullPronoun}
                  >
                    {label}
                  </th>
                  <td className="focus-col">
                    <button
                      type="button"
                      lang={learningLanguage}
                      className="cell-hit"
                      onClick={() => onFocus(row.person, focusText)}
                      aria-label={hidden ? `Reveal and hear ${focusText}` : `Hear ${focusText}`}
                    >
                      <span
                        className={`conj-form ${hidden ? "study-blur" : ""} ${focusIrregular ? "irregular-form" : ""}`.trim()}
                      >
                        {focusText}
                      </span>
                    </button>
                  </td>
                  {visible.map((language) => {
                    const irregular = highlightIrregular && language === "es" && row.isIrregular;
                    return (
                      <td key={language} lang={language}>
                        <span className={irregular ? "conj-form irregular-form" : "conj-form"}>{row[language]}</span>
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
