import type { FontListItem } from "../types/fontsource";

export type PreviewSampleLength = "short" | "long";

type PreviewFontInput = Pick<FontListItem, "id" | "family" | "category" | "subsets" | "defSubset">;

const FONT_OVERRIDES: Record<string, { short: string; long: string }> = {
  "frb-cistercian": {
    short: "1234 5678 90",
    long: "1234 5678 90 2026",
  },
  sitara: {
    short: "अंतरिक्ष में तारे चमकते हैं",
    long: "अंतरिक्ष की गहराई में तारे चमकते हैं।",
  },
  clairvo: {
    short: "Fontsource 2026",
    long: "Fontsource 2026 Aa Bb Cc",
  },
  palandisplay: {
    short: "Fontsource 2026",
    long: "Fontsource 2026 Aa Bb Cc",
  },
};

const SCRIPT_SAMPLES: Record<string, { short: string; long: string }> = {
  "chinese-simplified": {
    short: "风起于青萍之末，字随心生。",
    long: "风起于青萍之末，字随心生。0123456789",
  },
  "chinese-traditional": {
    short: "風起於青萍之末，字隨心生。",
    long: "風起於青萍之末，字隨心生。0123456789",
  },
  "chinese-hongkong": {
    short: "風起於青萍之末，字隨心生。",
    long: "風起於青萍之末，字隨心生。0123456789",
  },
  japanese: {
    short: "いろはにほへと ちりぬるを",
    long: "風の音が静かに窓辺を渡っていく。",
  },
  korean: {
    short: "다람쥐 헌 쳇바퀴에 타고파",
    long: "키스의 고유조건은 입술끼리 만나야 하고.",
  },
  arabic: {
    short: "نصٌّ حكيمٌ لهُ سرٌّ قاطعٌ",
    long: "صفحةٌ هادئةٌ تجعل الحروف تتنفّس بوضوح.",
  },
  devanagari: {
    short: "अंतरिक्ष में तारे चमकते हैं",
    long: "अंतरिक्ष की गहराई में तारे चमकते हैं।",
  },
  thai: {
    short: "การเดินทางขากลับคงจะเหงา",
    long: "การเดินทางขากลับคงจะเหงาและเงียบสงบ",
  },
  hebrew: {
    short: "דג סקרן שט בים מאוכזב",
    long: "דג סקרן שט בים מאוכזב ולפתע מצא חברה.",
  },
  cyrillic: {
    short: "Съешь же ещё этих мягких",
    long: "Съешь же ещё этих мягких французских булок.",
  },
  greek: {
    short: "Τάχιστη αλώπηξ βαφής ψημένη",
    long: "Τάχιστη αλώπηξ βαφής ψημένη γη, δρασκελίζει.",
  },
  vietnamese: {
    short: "Bầu trời trong xanh thăm thẳm",
    long: "Bầu trời trong xanh thăm thẳm, không một gợn mây.",
  },
  bengali: {
    short: "আমার সোনার বাংলা আমি তোমায়",
    long: "আমার সোনার বাংলা, আমি তোমায় ভালোবাসি।",
  },
  tamil: {
    short: "அந்திமாலையில் அலைகள் வீசின",
    long: "அந்திமாலையில், அலைகள் வேகமாக வீசத் தொடங்கின.",
  },
  telugu: {
    short: "ఆ రాత్రి ఒక నక్షత్రం రాలింది",
    long: "ఆ రాత్రి మొదటిసారిగా ఒక నక్షత్రం నేలరాలింది.",
  },
  tibetan: {
    short: "ཁོ་ཚོའི་སྒྲིག་ཆས་དང་ལག་ཆ།",
    long: "ཁོ་ཚོའི་སྒྲིག་ཆས་དང་ལག་ཆ་ཡོད་ཚད་གསོན་པོ་རེད།",
  },
  georgian: {
    short: "ასპარეზზე მშვიდი დილაა",
    long: "ასპარეზზე მშვიდი დილაა და ჰაერი სუფთაა.",
  },
  armenian: {
    short: "Լուսաբացին լեռները խաղաղ են",
    long: "Լուսաբացին լեռները խաղաղ են ու պարզ։",
  },
  khmer: {
    short: "មេឃស្រឡះនិងខ្យល់ត្រជាក់",
    long: "មេឃស្រឡះនិងខ្យល់ត្រជាក់នាពេលព្រឹក។",
  },
  myanmar: {
    short: "မနက်ခင်းလေပြေအေးမြလှသည်",
    long: "မနက်ခင်းလေပြေအေးမြလှသည်။",
  },
  sinhala: {
    short: "සන්සුන් උදෑසනක් උදා විය",
    long: "සන්සුන් උදෑසනක් උදා විය.",
  },
  ethiopic: {
    short: "ሰላምና ብርሃን በየቀኑ",
    long: "ሰላምና ብርሃን በየቀኑ ይኑሩ።",
  },
};

const PRIORITY_SCRIPTS = [
  "chinese-simplified",
  "chinese-traditional",
  "chinese-hongkong",
  "japanese",
  "korean",
  "arabic",
  "devanagari",
  "thai",
  "hebrew",
  "bengali",
  "tamil",
  "telugu",
  "tibetan",
  "georgian",
  "armenian",
  "khmer",
  "myanmar",
  "sinhala",
  "ethiopic",
  "cyrillic",
  "greek",
  "vietnamese",
] as const;

const LATIN_SCRIPTS = new Set(["latin", "latin-ext"]);

export function getDefaultPreviewSample(
  font: PreviewFontInput,
  length: PreviewSampleLength = "short",
): string {
  const override = FONT_OVERRIDES[font.id];
  if (override) return override[length];
  if (font.id.startsWith("stenodisplay-")) {
    return length === "short" ? "Fontsource 2026" : "Fontsource 2026 Aa Bb Cc";
  }

  if (font.category === "icons") return "home search settings star";
  if (font.category === "monospace") return "const font = 'Sphinx of black quartz';";

  const def = font.defSubset;
  if (def && !LATIN_SCRIPTS.has(def) && SCRIPT_SAMPLES[def]) {
    return SCRIPT_SAMPLES[def][length];
  }

  const familyLower = font.family.toLowerCase();
  const hasLatin = font.subsets.some((s) => LATIN_SCRIPTS.has(s));

  // For CJK / regional families whose defSubset may default to latin in the API,
  // pick the matching non-Latin script sample when the font is named or lacks Latin.
  const cjkHint =
    familyLower.includes(" sc") ||
    familyLower.includes("wenkai") ||
    familyLower.includes("smiley sans") ||
    familyLower.includes("zcool") ||
    familyLower.includes("zh-hans");
  if (cjkHint && font.subsets.includes("chinese-simplified")) {
    return SCRIPT_SAMPLES["chinese-simplified"][length];
  }
  const tcHint =
    familyLower.includes(" tc") || familyLower.includes(" hk") || familyLower.includes("zh-hant");
  if (tcHint) {
    if (font.subsets.includes("chinese-hongkong")) {
      return SCRIPT_SAMPLES["chinese-hongkong"][length];
    }
    if (font.subsets.includes("chinese-traditional")) {
      return SCRIPT_SAMPLES["chinese-traditional"][length];
    }
  }
  if (familyLower.includes(" jp") && font.subsets.includes("japanese")) {
    return SCRIPT_SAMPLES.japanese[length];
  }
  if (familyLower.includes(" kr") && font.subsets.includes("korean")) {
    return SCRIPT_SAMPLES.korean[length];
  }

  if (!hasLatin) {
    for (const script of PRIORITY_SCRIPTS) {
      if (font.subsets.includes(script) && SCRIPT_SAMPLES[script]) {
        return SCRIPT_SAMPLES[script][length];
      }
    }
  } else {
    for (const script of [
      "chinese-simplified",
      "chinese-traditional",
      "chinese-hongkong",
      "japanese",
      "korean",
      "arabic",
      "devanagari",
      "thai",
      "hebrew",
    ] as const) {
      if (font.subsets.includes(script) && SCRIPT_SAMPLES[script]) {
        return SCRIPT_SAMPLES[script][length];
      }
    }
  }

  return length === "short" ? "Sphinx of black quartz" : "Sphinx of black quartz, judge my vow.";
}
