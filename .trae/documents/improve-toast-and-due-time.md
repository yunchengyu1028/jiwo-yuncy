# 改进完成/推迟 Toast 体验 & 截至 时间识别

## 问题分析

用户反馈两个问题：

### 问题1：完成/推迟 Toast 体验差

当前完成/推迟意图的 Toast 只有一个"撤销"按钮，5秒后自动消失。用户如果不点击撤销就只能等待，体验被动。对比创建意图的 Toast 有"确认"和"忽略"两个按钮，完成/推迟的交互明显不够主动。

**改进方案**：给完成/推迟 Toast 也加上"好的"（确认已知晓）按钮，让用户可以主动关闭 Toast，而不是只能等5秒。同时保留"撤销"按钮以防误操作。

具体改动：
- 完成/推迟 Toast 底部改为两个按钮："撤销"（左侧，次要）+ "好的"（右侧，主要）
- 点击"好的"立即关闭 Toast
- 5秒自动消失逻辑保留（用户不操作也会自动消失）
- 新增国际化文案 `arrangement.ok`："好的"

### 问题2：截至时间问题

当前意图识别创建安排时，`dueTime` 始终为 null。用户在对话中说"我得明天开会"或"我得下午3点开会"时，无法自动提取时间信息。

**MVP 方案**：在意图识别模块中增加简单的时间关键词提取，从消息文本中识别"今天"、"明天"、"后天"、"大后天"以及"上午/下午/晚上+时间点"等常见时间表达，自动设置 dueTime。

具体改动：
- 在 `arrangementIntent.ts` 中新增 `extractDueTime(text: string): number | null` 函数
- 支持的时间表达：
  - 相对日期：今天、明天、后天、大后天
  - 时间点：上午9点、下午3点、晚上8点、9点半、3:00、15:00 等
  - 组合：明天下午3点、后天上午9点半
- 在 `ArrangementIntent` 类型中增加可选的 `dueTime` 字段
- 在 Home.tsx 的 `processArrangementIntent` 中，创建意图时将提取到的时间传入 `createArrangement`
- 从 title 中移除时间部分（避免标题变成"明天下午3点开会"重复显示时间）

## 实施步骤

### Step 1: 改进 ArrangementToast 组件

文件：`src/components/ArrangementToast.tsx`

- 完成/推迟 Toast 底部改为双按钮布局："撤销"（左）+ "好的"（右）
- 新增 `onOk` 回调
- 点击"好的"立即关闭 Toast（带退出动画）

### Step 2: 添加国际化文案

文件：`src/settings/preferences.ts`

- 新增 `arrangement.ok`：简体"好的"、繁体"好的"、英文"OK"及其他14种语言

### Step 3: 更新 Home.tsx 中的 Toast 事件处理

文件：`src/pages/Home.tsx`

- 新增 `handleArrangementToastOk` 回调（直接关闭 Toast）
- 传递 `onOk` 给 ArrangementToast 组件

### Step 4: 在 arrangementIntent.ts 中增加时间提取

文件：`src/lib/arrangementIntent.ts`

- 新增 `extractDueTime(text: string): number | null` 函数
- 支持相对日期（今天/明天/后天/大后天）
- 支持时间点（上午/下午/晚上 + 数字 + 点/:格式 + 半）
- 在 `ArrangementIntent` 类型中增加 `dueTime?: number | null`
- 在 `detectArrangementIntent` 中调用 `extractDueTime` 并填充 `dueTime`
- 从 title 中清理时间关键词

### Step 5: 在 Home.tsx 中传递 dueTime

文件：`src/pages/Home.tsx`

- `processArrangementIntent` 中创建意图时，将 `intent.dueTime` 传入 `createArrangement`

### Step 6: 运行验证

- `pnpm lint`
- `pnpm build`
- `pnpm verify:codex-log`

### Step 7: 记录迭代日志

- 更新候选人 Markdown 日志
- 更新 `src/data/aiConversationLog.ts`
