import type { SheetLanguage } from "@lexio/shared";
import flagEn from "./en.svg";
import flagEs from "./es.svg";
import flagFr from "./fr.svg";
import flagIt from "./it.svg";
import flagPt from "./pt.svg";
import { LANGUAGE_LABEL } from "../languages";

const FLAG_SRC: Record<SheetLanguage, string> = {
  es: flagEs,
  pt: flagPt,
  it: flagIt,
  fr: flagFr,
  en: flagEn,
};

type FlagProps = {
  language: SheetLanguage;
  className?: string;
};

export function LanguageFlag({ language, className }: FlagProps) {
  const classes = className ? `language-flag ${className}` : "language-flag";
  return <img src={FLAG_SRC[language]} alt="" aria-hidden="true" draggable={false} className={classes} />;
}

type MarkProps = {
  language: SheetLanguage;
  flagClassName?: string;
};

export function LanguageMark({ language, flagClassName }: MarkProps) {
  return (
    <span className="lang-mark">
      <LanguageFlag language={language} className={flagClassName} />
      <span>{LANGUAGE_LABEL[language]}</span>
    </span>
  );
}
