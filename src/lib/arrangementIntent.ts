export type ArrangementIntentType = "create" | "complete" | "later";

export type ArrangementIntent = {
  type: ArrangementIntentType;
  title: string;
  rawPrefix: string;
  dueTime?: number | null;
};

type IntentRule = {
  type: ArrangementIntentType;
  prefixes: string[];
  requiresContent: boolean;
  minContentLength?: number;
};

const rules: IntentRule[] = [
  {
    type: "complete",
    prefixes: [
      "我已经做了",
      "我已经去了",
      "我已经买了",
      "我已经到了",
      "我弄完了",
      "我做完了",
      "我搞定了",
      "我把",
      "我已",
    ],
    requiresContent: true,
    minContentLength: 2,
  },
  {
    type: "complete",
    prefixes: [
      "搞定了",
      "完成了",
      "做完了",
      "弄完了",
    ],
    requiresContent: false,
  },
  {
    type: "later",
    prefixes: [
      "我不想做",
      "我不想去了",
      "我不想弄",
      "先不做了",
      "先不去了",
      "先不管了",
      "先不弄了",
      "先不",
    ],
    requiresContent: true,
    minContentLength: 2,
  },
  {
    type: "later",
    prefixes: [
      "以后再说",
      "回头再说",
    ],
    requiresContent: false,
  },
  {
    type: "create",
    prefixes: [
      "我还没做",
      "我还没去",
      "我还没买",
      "我还没弄",
      "我还没带",
      "我需要做",
      "我需要去",
      "我需要买",
      "我需要带",
      "我需要弄",
      "我需要",
      "我得做",
      "我得去",
      "我得买",
      "我得带",
      "我得弄",
      "我得",
      "我要做",
      "我要去",
      "我要买",
      "我要带",
      "我要弄",
      "我要",
      "别忘了",
      "记得去",
      "记得做",
      "记得买",
      "记得带",
      "记得弄",
      "记得",
      "得去做",
      "得去弄",
      "得去买",
      "该去做",
      "该去弄",
      "该去买",
    ],
    requiresContent: true,
    minContentLength: 2,
  },
];

const sortedRules = [...rules].sort((a, b) => {
  const maxA = Math.max(...a.prefixes.map((p) => p.length));
  const maxB = Math.max(...b.prefixes.map((p) => p.length));
  return maxB - maxA;
});

export function detectArrangementIntent(text: string): ArrangementIntent | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  for (const rule of sortedRules) {
    for (const prefix of rule.prefixes) {
      if (trimmed.startsWith(prefix)) {
        const content = trimmed.slice(prefix.length).trim();

        if (rule.requiresContent && !content) continue;

        const minLen = rule.minContentLength ?? 1;
        if (content.length < minLen) continue;

        const { cleanedText, dueTime } = extractDueTimeFromContent(content);

        const cleanedContent = cleanedText
          .replace(/了$/, "")
          .replace(/的$/, "")
          .trim();

        return {
          type: rule.type,
          title: cleanedContent || prefix,
          rawPrefix: prefix,
          dueTime: rule.type === "create" ? dueTime : undefined,
        };
      }
    }
  }

  return null;
}

type ChineseDigitMap = Record<string, number>;

const chineseDigits: ChineseDigitMap = {
  "一": 1, "二": 2, "两": 2, "三": 3, "四": 4,
  "五": 5, "六": 6, "七": 7, "八": 8, "九": 9, "十": 10,
};

function parseChineseHour(s: string): number | null {
  if (chineseDigits[s] != null) return chineseDigits[s];
  if (s === "十") return 10;
  if (s.startsWith("十")) {
    const rest = s.slice(1);
    if (!rest) return 10;
    if (chineseDigits[rest]) return 10 + chineseDigits[rest];
  }
  if (s.endsWith("十")) {
    const tens = s.slice(0, -1);
    if (chineseDigits[tens]) return chineseDigits[tens] * 10;
  }
  const n = parseInt(s, 10);
  return Number.isFinite(n) && n >= 0 && n <= 23 ? n : null;
}

function extractDueTimeFromContent(content: string): { cleanedText: string; dueTime: number | null } {
  let dueTime: number | null = null;
  let cleanedText = content;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  let targetDate: Date | null = null;

  const datePatterns: [RegExp, () => Date][] = [
    [/(?:大后天|大大后天)/, () => new Date(today.getTime() + 3 * 86400000)],
    [/(?:后天)/, () => new Date(today.getTime() + 2 * 86400000)],
    [/(?:明天|明儿)/, () => new Date(today.getTime() + 1 * 86400000)],
    [/(?:今天|今儿|今晚|今早)/, () => new Date(today.getTime())],
  ];

  for (const [pattern, getDate] of datePatterns) {
    const m = content.match(pattern);
    if (m) {
      targetDate = getDate();
      cleanedText = cleanedText.replace(m[0], "");
      break;
    }
  }

  const timePatterns: [RegExp, (match: RegExpMatchArray, baseDate: Date) => { time: Date; matched: string } | null][] = [
    [
      /(\d{1,2}):(\d{2})/,
      (match, base) => {
        const h = parseInt(match[1], 10);
        const min = parseInt(match[2], 10);
        if (h < 0 || h > 23 || min < 0 || min > 59) return null;
        return { time: new Date(base.getFullYear(), base.getMonth(), base.getDate(), h, min), matched: match[0] };
      },
    ],
    [
      /(上午|早上|早晨|早)([零一二两三四五六七八九十\d]+)点?(半)?/,
      (match, base) => {
        const h = parseChineseHour(match[2]);
        if (h == null) return null;
        const min = match[3] ? 30 : 0;
        const hour = h >= 12 ? h : h;
        return { time: new Date(base.getFullYear(), base.getMonth(), base.getDate(), hour, min), matched: match[0] };
      },
    ],
    [
      /(下午|傍晚)([零一二两三四五六七八九十\d]+)点?(半)?/,
      (match, base) => {
        const h = parseChineseHour(match[2]);
        if (h == null) return null;
        const hour = h < 12 ? h + 12 : h;
        const min = match[3] ? 30 : 0;
        return { time: new Date(base.getFullYear(), base.getMonth(), base.getDate(), hour, min), matched: match[0] };
      },
    ],
    [
      /(晚上|夜里|夜晚|晚)([零一二两三四五六七八九十\d]+)点?(半)?/,
      (match, base) => {
        const h = parseChineseHour(match[2]);
        if (h == null) return null;
        const hour = h < 12 ? h + 12 : h;
        const min = match[3] ? 30 : 0;
        return { time: new Date(base.getFullYear(), base.getMonth(), base.getDate(), hour, min), matched: match[0] };
      },
    ],
    [
      /([零一二两三四五六七八九十\d]+)点?(半)?/,
      (match, base) => {
        const h = parseChineseHour(match[1]);
        if (h == null) return null;
        const min = match[2] ? 30 : 0;
        return { time: new Date(base.getFullYear(), base.getMonth(), base.getDate(), h, min), matched: match[0] };
      },
    ],
  ];

  const searchBase = targetDate ?? today;

  for (const [pattern, resolve] of timePatterns) {
    const m = cleanedText.match(pattern);
    if (m) {
      const result = resolve(m, searchBase);
      if (result) {
        dueTime = result.time.getTime();
        cleanedText = cleanedText.replace(result.matched, "");
        break;
      }
    }
  }

  if (dueTime === null && targetDate !== null) {
    dueTime = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), 9, 0).getTime();
  }

  cleanedText = cleanedText.replace(/\s+/g, " ").trim();

  return { cleanedText, dueTime };
}
