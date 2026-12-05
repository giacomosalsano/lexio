import type { CompareLanguage, TenseBlock } from "@lexio/shared";

const LANGUAGE_LABEL: Record<CompareLanguage, string> = {
  pt: "PT",
  it: "IT",
  fr: "FR",
  en: "EN",
};

type Props = {
  tense: TenseBlock;
  columns: Record<CompareLanguage, boolean>;
  highlightIrregular: boolean;
  studyMode: boolean;
  revealed: ReadonlySet<string>;
  onSpanish: (person: TenseBlock["rows"][number]["person"], text: string) => void;
};

export function TenseCard({ tense, columns, highlightIrregular, studyMode, revealed, onSpanish }: Props) {
  const visible = (Object.keys(LANGUAGE_LABEL) as CompareLanguage[]).filter((language) => columns[language]);

  return (
    <article className="tense-card flex min-h-0 flex-col overflow-hidden rounded-[1.6mm] border border-rule bg-paper">
      <header className="border-b border-rule bg-[#f7f3ea] px-[2mm] py-[1.3mm]">
        <h2 className="font-serif text-[10.5pt] leading-none text-ink">{tense.titleEs}</h2>
        <p className="mt-[0.6mm] truncate text-[6.5pt] leading-tight text-muted">{tense.subtitleEquivalence}</p>
      </header>
      <div className="min-h-0 flex-1">
        <table className="conj-table">
          <thead>
            <tr>
              <th className="pronoun" />
              <th className="es-col">ES</th>
              {visible.map((language) => (
                <th key={language}>{LANGUAGE_LABEL[language]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tense.rows.map((row) => {
              const hidden = studyMode && !revealed.has(`${tense.id}:${row.person}`);
              const irregular = highlightIrregular && row.isIrregular;
              return (
                <tr key={row.person}>
                  <th className="pronoun" scope="row">
                    {row.pronounEs}
                  </th>
                  <td className="es-col">
                    <button
                      type="button"
                      lang="es"
                      className="w-full cursor-pointer text-left"
                      onClick={() => onSpanish(row.person, row.es)}
                      aria-label={hidden ? `Revelar e ouvir ${row.es}` : `Ouvir ${row.es}`}
                    >
                      <span className={`${hidden ? "study-blur" : ""} ${irregular ? "irregular-form" : ""}`.trim()}>
                        {row.es}
                      </span>
                    </button>
                  </td>
                  {visible.map((language) => (
                    <td key={language} lang={language === "en" ? "en" : language === "pt" ? "pt" : language}>
                      {row[language]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </article>
  );
}
