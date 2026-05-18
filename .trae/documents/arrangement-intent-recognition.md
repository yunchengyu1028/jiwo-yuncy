# 对话中自动识别安排 — 实现计划

## 需求理解

用户希望在对话（发给自己、私聊、群聊）中，通过关键词前缀自动触发安排的创建/状态变更，而不需要手动到安排页面新增。MVP 阶段不接入大模型，使用关键词规则匹配。

### 用户提出的前缀规则
- "我得做XXX" → 新增安排
- "我还没做XXX" → 新增安排
- "我把XXX弄完了" → 标记完成
- "我不想做XXX" → 推迟/以后再说

### 改进建议
1. **增加更多自然表达**：中文口语中表达意图的方式很多，需要覆盖更多变体
2. **触发反馈设计**：用户要求"轻微效果提醒"，我建议在消息气泡下方显示一个可交互的安排卡片预览，用户可以确认或撤销
3. **误触保护**：自动创建的安排初始为"待确认"状态，用户需在反馈卡片中确认后才正式进入安排列表
4. **来源关联**：自动创建的安排需记录来源对话ID和原始消息文本

## 实现步骤

### Step 1: 创建安排意图识别模块
**文件**: `src/lib/arrangementIntent.ts`（新建）

定义意图类型和关键词规则：

```ts
type ArrangementIntentType = "create" | "complete" | "later";

type ArrangementIntent = {
  type: ArrangementIntentType;
  title: string;       // 提取出的安排内容（去掉前缀关键词后的部分）
  rawPrefix: string;   // 匹配到的前缀原文
};
```

关键词规则表（按优先级排序，长前缀优先匹配）：

**创建类前缀**（→ 新增安排）：
- "我得做"、"我得去"、"我得买"、"我得带"
- "我要做"、"我要去"、"我要买"、"我要带"
- "我还没做"、"我还没去"、"我还没买"
- "我需要做"、"我需要去"、"我需要买"
- "别忘了"、"记得去"、"记得做"、"记得买"
- "得去做"、"得去弄"、"得去买"
- "该去做"、"该去弄"、"该去买"

**完成类前缀**（→ 标记已有安排为完成）：
- "我把"、"我已经做了"、"我已经去了"、"我已经买了"
- "我弄完了"、"我做完了"、"我搞定了"
- "搞定了"、"完成了"、"做完了"

**推迟类前缀**（→ 标记已有安排为以后再说）：
- "我不想做"、"我不想去了"、"我不想弄"
- "先不做了"、"先不去了"、"先不管了"
- "以后再说"、"回头再说"

匹配逻辑：
1. 遍历规则表，找到第一个匹配的前缀
2. 提取前缀后的内容作为 title
3. 如果 title 为空（如"搞定了"没有后续内容），则尝试匹配已有安排
4. 返回 ArrangementIntent 或 null

### Step 2: 创建安排反馈提示组件
**文件**: `src/components/ArrangementToast.tsx`（新建）

在对话页面中，当消息触发安排意图后，在消息气泡下方显示一个轻量级反馈卡片：

- **创建意图**：显示"📋 已识别安排：XXX"，带"确认"和"忽略"按钮
- **完成意图**：显示"✅ 已标记完成：XXX"，带"撤销"按钮
- **推迟意图**：显示"⏰ 已推迟：XXX"，带"撤销"按钮

视觉设计：
- 从消息气泡底部滑入，有轻微动画
- 背景使用 `bg-primary-soft`，圆角卡片
- 3秒后自动消失（创建类需用户确认，不自动消失）
- 确认后卡片收缩消失

### Step 3: 修改安排数据类型
**文件**: `src/types/arrangement.ts`（修改）

在 ArrangementItem 中增加字段：
- `confirmed: boolean` — 是否已确认（AI/规则自动创建的初始为 false）

### Step 4: 修改安排数据管理层
**文件**: `src/data/arrangements.ts`（修改）

- `createArrangement` 增加 `confirmed` 参数，默认 true（手动创建的直接确认）
- 新增 `confirmArrangement(items, uid)` 函数
- 新增 `findArrangementByTitle(items, title)` 函数（用于完成/推迟意图匹配已有安排）
- 修改 `getPendingArrangements` 只返回 confirmed 的安排
- 新增 `getUnconfirmedArrangements(items)` 函数

### Step 5: 修改 Arrangements 页面
**文件**: `src/pages/Arrangements.tsx`（修改）

- 在 Tab 中增加"待确认"分组（仅当有未确认安排时显示）
- 未确认安排项显示来源信息，带"确认"和"忽略"按钮

### Step 6: 修改 ArrangementItem 组件
**文件**: `src/components/ArrangementItem.tsx`（修改）

- 未确认状态的安排项使用不同的视觉样式（虚线边框、半透明）
- 显示来源标签（来自对话/发给自己）
- 增加"确认"快捷按钮

### Step 7: 在 Home.tsx 中集成意图识别
**文件**: `src/pages/Home.tsx`（修改）

核心改动点：
1. 在 `createSelfRecord` 回调中，发送消息后调用意图识别
2. 在 `createTestReply` 回调中，发送消息后调用意图识别
3. 识别到意图后：
   - 创建意图：调用 `createArrangement` 创建未确认安排，显示 Toast
   - 完成意图：查找标题匹配的安排，标记完成，显示 Toast
   - 推迟意图：查找标题匹配的安排，标记推迟，显示 Toast
4. 管理 Toast 状态（显示/隐藏/确认/忽略）

### Step 8: 添加国际化文案
**文件**: `src/settings/preferences.ts`（修改）

新增文案：
- `arrangement.toastCreate`: "已识别安排"
- `arrangement.toastComplete`: "已标记完成"
- `arrangement.toastLater`: "已推迟"
- `arrangement.confirm`: "确认"
- `arrangement.ignore`: "忽略"
- `arrangement.undo`: "撤销"
- `arrangement.tabUnconfirmed`: "待确认"
- `arrangement.sourceFromChat`: "来自对话"
- `arrangement.sourceFromSelf`: "来自发给自己"
- `arrangement.unconfirmedBadge`: "待确认"

### Step 9: 运行验证
- `pnpm lint`
- `pnpm build`
- `pnpm verify:codex-log`

### Step 10: 记录迭代日志
- 更新候选人 Markdown 日志
- 更新 `src/data/aiConversationLog.ts`

## 关键设计决策

### 1. 为什么用"待确认"而非直接创建？
用户明确说"避免有些是用户不想新增的内容"。直接创建会打扰用户，而"待确认"机制让用户有选择权。同时，待确认的安排不会出现在"待完成"列表中，不会增加焦虑感。

### 2. 完成和推迟意图如何匹配已有安排？
使用模糊标题匹配：提取意图中的 title，在已有 pending 安排中查找标题包含该关键词的项。如果找到多个匹配，选择最近创建的。如果没找到匹配，完成/推迟意图不做任何操作（静默忽略）。

### 3. Toast 反馈的交互细节
- **创建类 Toast**：不自动消失，必须用户操作（确认或忽略）
- **完成/推迟类 Toast**：5秒后自动消失，期间可撤销
- Toast 位置：在聊天输入框上方，不遮挡消息列表
- 动画：从底部滑入，消失时向下滑出

### 4. 关键词规则的扩展性
规则定义在独立的 `arrangementIntent.ts` 模块中，后续接入大模型时只需替换这个模块的实现，其他代码无需改动。
