export type ArrangementIntentType = "create" | "complete" | "later";

export type ArrangementIntent = {
  type: ArrangementIntentType;
  title: string;
  rawPrefix: string;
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

        const cleanedContent = content
          .replace(/了$/, "")
          .replace(/的$/, "")
          .trim();

        return {
          type: rule.type,
          title: cleanedContent || prefix,
          rawPrefix: prefix,
        };
      }
    }
  }

  return null;
}
