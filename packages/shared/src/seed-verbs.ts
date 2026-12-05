import {
  SPANISH_PRONOUNS,
  TENSE_CATALOG,
  type PersonId,
  type TenseId,
  type VerbSheet,
} from "./verb";

type Cell = {
  es: string;
  irregular?: boolean;
  pt: string;
  it: string;
  fr: string;
  en: string;
};

const ORDER: PersonId[] = ["1s", "2s", "3s", "1p", "2p", "3p"];

function tense(id: TenseId, cells: Cell[]) {
  const meta = TENSE_CATALOG[id];
  return {
    id,
    titleEs: meta.titleEs,
    subtitleEquivalence: meta.subtitleEquivalence,
    rows: ORDER.map((person, index) => {
      const cell = cells[index];
      if (!cell) {
        throw new Error(`Linha ausente em ${id}`);
      }
      return {
        person,
        pronounEs: SPANISH_PRONOUNS[person],
        es: cell.es,
        isIrregular: cell.irregular ?? false,
        pt: cell.pt,
        it: cell.it,
        fr: cell.fr,
        en: cell.en,
      };
    }),
  };
}

const irregular = true;

export const SEED_VERBS: VerbSheet[] = [
  {
    infinitive: "hacer",
    isIrregularVerb: true,
    verbGroup: "er",
    gerund: "haciendo",
    participle: "hecho",
    translations: {
      pt: "fazer",
      it: "fare",
      fr: "faire",
      en: "to do / to make",
    },
    studyTip:
      "Hacer troca o radical (hag-, hic-, har-), diferente de fazer (faç-, fiz-, far-). No italiano e no francês, o passado do dia a dia é composto: ho fatto / j'ai fait.",
    tenses: [
      tense("present", [
        { es: "hago", irregular, pt: "faço", it: "faccio", fr: "fais", en: "do" },
        { es: "haces", pt: "fazes", it: "fai", fr: "fais", en: "do" },
        { es: "hace", pt: "faz", it: "fa", fr: "fait", en: "does" },
        { es: "hacemos", pt: "fazemos", it: "facciamo", fr: "faisons", en: "do" },
        { es: "hacéis", pt: "fazeis", it: "fate", fr: "faites", en: "do" },
        { es: "hacen", pt: "fazem", it: "fanno", fr: "font", en: "do" },
      ]),
      tense("preterite", [
        { es: "hice", irregular, pt: "fiz", it: "ho fatto", fr: "ai fait", en: "did" },
        { es: "hiciste", irregular, pt: "fizeste", it: "hai fatto", fr: "as fait", en: "did" },
        { es: "hizo", irregular, pt: "fez", it: "ha fatto", fr: "a fait", en: "did" },
        { es: "hicimos", irregular, pt: "fizemos", it: "abbiamo fatto", fr: "avons fait", en: "did" },
        { es: "hicisteis", irregular, pt: "fizestes", it: "avete fatto", fr: "avez fait", en: "did" },
        { es: "hicieron", irregular, pt: "fizeram", it: "hanno fatto", fr: "ont fait", en: "did" },
      ]),
      tense("imperfect", [
        { es: "hacía", pt: "fazia", it: "facevo", fr: "faisais", en: "used to do" },
        { es: "hacías", pt: "fazias", it: "facevi", fr: "faisais", en: "used to do" },
        { es: "hacía", pt: "fazia", it: "faceva", fr: "faisait", en: "used to do" },
        { es: "hacíamos", pt: "fazíamos", it: "facevamo", fr: "faisions", en: "used to do" },
        { es: "hacíais", pt: "fazíeis", it: "facevate", fr: "faisiez", en: "used to do" },
        { es: "hacían", pt: "faziam", it: "facevano", fr: "faisaient", en: "used to do" },
      ]),
      tense("future", [
        { es: "haré", irregular, pt: "farei", it: "farò", fr: "ferai", en: "will do" },
        { es: "harás", irregular, pt: "farás", it: "farai", fr: "feras", en: "will do" },
        { es: "hará", irregular, pt: "fará", it: "farà", fr: "fera", en: "will do" },
        { es: "haremos", irregular, pt: "faremos", it: "faremo", fr: "ferons", en: "will do" },
        { es: "haréis", irregular, pt: "fareis", it: "farete", fr: "ferez", en: "will do" },
        { es: "harán", irregular, pt: "farão", it: "faranno", fr: "feront", en: "will do" },
      ]),
      tense("conditional", [
        { es: "haría", irregular, pt: "faria", it: "farei", fr: "ferais", en: "would do" },
        { es: "harías", irregular, pt: "farias", it: "faresti", fr: "ferais", en: "would do" },
        { es: "haría", irregular, pt: "faria", it: "farebbe", fr: "ferait", en: "would do" },
        { es: "haríamos", irregular, pt: "faríamos", it: "faremmo", fr: "ferions", en: "would do" },
        { es: "haríais", irregular, pt: "faríeis", it: "fareste", fr: "feriez", en: "would do" },
        { es: "harían", irregular, pt: "fariam", it: "farebbero", fr: "feraient", en: "would do" },
      ]),
      tense("subjunctive_present", [
        { es: "haga", irregular, pt: "faça", it: "faccia", fr: "fasse", en: "do" },
        { es: "hagas", irregular, pt: "faças", it: "faccia", fr: "fasses", en: "do" },
        { es: "haga", irregular, pt: "faça", it: "faccia", fr: "fasse", en: "do" },
        { es: "hagamos", irregular, pt: "façamos", it: "facciamo", fr: "fassions", en: "do" },
        { es: "hagáis", irregular, pt: "façais", it: "facciate", fr: "fassiez", en: "do" },
        { es: "hagan", irregular, pt: "façam", it: "facciano", fr: "fassent", en: "do" },
      ]),
    ],
  },
  {
    infinitive: "tener",
    isIrregularVerb: true,
    verbGroup: "er",
    gerund: "teniendo",
    participle: "tenido",
    translations: {
      pt: "ter",
      it: "tenere",
      fr: "tenir",
      en: "to have / to hold",
    },
    studyTip:
      "Tener muda o radical (teng-, tuv-, tendr-). Para posse, italiano e francês preferem avere / avoir; tenere / tenir significa sobretudo segurar ou manter.",
    tenses: [
      tense("present", [
        { es: "tengo", irregular, pt: "tenho", it: "tengo", fr: "tiens", en: "have" },
        { es: "tienes", irregular, pt: "tens", it: "tieni", fr: "tiens", en: "have" },
        { es: "tiene", irregular, pt: "tem", it: "tiene", fr: "tient", en: "has" },
        { es: "tenemos", pt: "temos", it: "teniamo", fr: "tenons", en: "have" },
        { es: "tenéis", pt: "tendes", it: "tenete", fr: "tenez", en: "have" },
        { es: "tienen", irregular, pt: "têm", it: "tengono", fr: "tiennent", en: "have" },
      ]),
      tense("preterite", [
        { es: "tuve", irregular, pt: "tive", it: "ho tenuto", fr: "ai tenu", en: "had" },
        { es: "tuviste", irregular, pt: "tiveste", it: "hai tenuto", fr: "as tenu", en: "had" },
        { es: "tuvo", irregular, pt: "teve", it: "ha tenuto", fr: "a tenu", en: "had" },
        { es: "tuvimos", irregular, pt: "tivemos", it: "abbiamo tenuto", fr: "avons tenu", en: "had" },
        { es: "tuvisteis", irregular, pt: "tivestes", it: "avete tenuto", fr: "avez tenu", en: "had" },
        { es: "tuvieron", irregular, pt: "tiveram", it: "hanno tenuto", fr: "ont tenu", en: "had" },
      ]),
      tense("imperfect", [
        { es: "tenía", pt: "tinha", it: "tenevo", fr: "tenais", en: "used to have" },
        { es: "tenías", pt: "tinhas", it: "tenevi", fr: "tenais", en: "used to have" },
        { es: "tenía", pt: "tinha", it: "teneva", fr: "tenait", en: "used to have" },
        { es: "teníamos", pt: "tínhamos", it: "tenevamo", fr: "tenions", en: "used to have" },
        { es: "teníais", pt: "tínheis", it: "tenevate", fr: "teniez", en: "used to have" },
        { es: "tenían", pt: "tinham", it: "tenevano", fr: "tenaient", en: "used to have" },
      ]),
      tense("future", [
        { es: "tendré", irregular, pt: "terei", it: "terrò", fr: "tiendrai", en: "will have" },
        { es: "tendrás", irregular, pt: "terás", it: "terrai", fr: "tiendras", en: "will have" },
        { es: "tendrá", irregular, pt: "terá", it: "terrà", fr: "tiendra", en: "will have" },
        { es: "tendremos", irregular, pt: "teremos", it: "terremo", fr: "tiendrons", en: "will have" },
        { es: "tendréis", irregular, pt: "tereis", it: "terrete", fr: "tiendrez", en: "will have" },
        { es: "tendrán", irregular, pt: "terão", it: "terranno", fr: "tiendront", en: "will have" },
      ]),
      tense("conditional", [
        { es: "tendría", irregular, pt: "teria", it: "terrei", fr: "tiendrais", en: "would have" },
        { es: "tendrías", irregular, pt: "terias", it: "terresti", fr: "tiendrais", en: "would have" },
        { es: "tendría", irregular, pt: "teria", it: "terrebbe", fr: "tiendrait", en: "would have" },
        { es: "tendríamos", irregular, pt: "teríamos", it: "terremmo", fr: "tiendrions", en: "would have" },
        { es: "tendríais", irregular, pt: "teríeis", it: "terreste", fr: "tiendriez", en: "would have" },
        { es: "tendrían", irregular, pt: "teriam", it: "terrebbero", fr: "tiendraient", en: "would have" },
      ]),
      tense("subjunctive_present", [
        { es: "tenga", irregular, pt: "tenha", it: "tenga", fr: "tienne", en: "have" },
        { es: "tengas", irregular, pt: "tenhas", it: "tenga", fr: "tiennes", en: "have" },
        { es: "tenga", irregular, pt: "tenha", it: "tenga", fr: "tienne", en: "have" },
        { es: "tengamos", irregular, pt: "tenhamos", it: "teniamo", fr: "tenions", en: "have" },
        { es: "tengáis", irregular, pt: "tenhais", it: "teniate", fr: "teniez", en: "have" },
        { es: "tengan", irregular, pt: "tenham", it: "tengano", fr: "tiennent", en: "have" },
      ]),
    ],
  },
  {
    infinitive: "ir",
    isIrregularVerb: true,
    verbGroup: "ir",
    gerund: "yendo",
    participle: "ido",
    translations: {
      pt: "ir",
      it: "andare",
      fr: "aller",
      en: "to go",
    },
    studyTip:
      "Ir é irregular (voy, iba, fui, vaya) e divide o pretérito com ser. Andare e aller formam o passado com essere / être: sono andato, je suis allé.",
    tenses: [
      tense("present", [
        { es: "voy", irregular, pt: "vou", it: "vado", fr: "vais", en: "go" },
        { es: "vas", irregular, pt: "vais", it: "vai", fr: "vas", en: "go" },
        { es: "va", irregular, pt: "vai", it: "va", fr: "va", en: "goes" },
        { es: "vamos", irregular, pt: "vamos", it: "andiamo", fr: "allons", en: "go" },
        { es: "vais", irregular, pt: "ides", it: "andate", fr: "allez", en: "go" },
        { es: "van", irregular, pt: "vão", it: "vanno", fr: "vont", en: "go" },
      ]),
      tense("preterite", [
        { es: "fui", irregular, pt: "fui", it: "sono andato", fr: "suis allé", en: "went" },
        { es: "fuiste", irregular, pt: "foste", it: "sei andato", fr: "es allé", en: "went" },
        { es: "fue", irregular, pt: "foi", it: "è andato", fr: "est allé", en: "went" },
        { es: "fuimos", irregular, pt: "fomos", it: "siamo andati", fr: "sommes allés", en: "went" },
        { es: "fuisteis", irregular, pt: "fostes", it: "siete andati", fr: "êtes allés", en: "went" },
        { es: "fueron", irregular, pt: "foram", it: "sono andati", fr: "sont allés", en: "went" },
      ]),
      tense("imperfect", [
        { es: "iba", irregular, pt: "ia", it: "andavo", fr: "allais", en: "used to go" },
        { es: "ibas", irregular, pt: "ias", it: "andavi", fr: "allais", en: "used to go" },
        { es: "iba", irregular, pt: "ia", it: "andava", fr: "allait", en: "used to go" },
        { es: "íbamos", irregular, pt: "íamos", it: "andavamo", fr: "allions", en: "used to go" },
        { es: "ibais", irregular, pt: "íeis", it: "andavate", fr: "alliez", en: "used to go" },
        { es: "iban", irregular, pt: "iam", it: "andavano", fr: "allaient", en: "used to go" },
      ]),
      tense("future", [
        { es: "iré", pt: "irei", it: "andrò", fr: "irai", en: "will go" },
        { es: "irás", pt: "irás", it: "andrai", fr: "iras", en: "will go" },
        { es: "irá", pt: "irá", it: "andrà", fr: "ira", en: "will go" },
        { es: "iremos", pt: "iremos", it: "andremo", fr: "irons", en: "will go" },
        { es: "iréis", pt: "ireis", it: "andrete", fr: "irez", en: "will go" },
        { es: "irán", pt: "irão", it: "andranno", fr: "iront", en: "will go" },
      ]),
      tense("conditional", [
        { es: "iría", pt: "iria", it: "andrei", fr: "irais", en: "would go" },
        { es: "irías", pt: "irias", it: "andresti", fr: "irais", en: "would go" },
        { es: "iría", pt: "iria", it: "andrebbe", fr: "irait", en: "would go" },
        { es: "iríamos", pt: "iríamos", it: "andremmo", fr: "irions", en: "would go" },
        { es: "iríais", pt: "iríeis", it: "andreste", fr: "iriez", en: "would go" },
        { es: "irían", pt: "iriam", it: "andrebbero", fr: "iraient", en: "would go" },
      ]),
      tense("subjunctive_present", [
        { es: "vaya", irregular, pt: "vá", it: "vada", fr: "aille", en: "go" },
        { es: "vayas", irregular, pt: "vás", it: "vada", fr: "ailles", en: "go" },
        { es: "vaya", irregular, pt: "vá", it: "vada", fr: "aille", en: "go" },
        { es: "vayamos", irregular, pt: "vamos", it: "andiamo", fr: "allions", en: "go" },
        { es: "vayáis", irregular, pt: "vades", it: "andiate", fr: "alliez", en: "go" },
        { es: "vayan", irregular, pt: "vão", it: "vadano", fr: "aillent", en: "go" },
      ]),
    ],
  },
];
