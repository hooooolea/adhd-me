# APIMart 使用方法與 adhd-me 接入指南

> 對象：想用 APIMart 做 AI 復盤／內容生成，或想把 APIMart 接進 adhd-me 的人  
> 原則：**API key 永遠不要放前端、不要進 repo、不要貼在公開聊天**  
> 官方文檔：<https://docs.apimart.ai/cn>

---

## 1. APIMart 是什麼

APIMart 是 OpenAI 相容的 API 網關：

- Base URL：`https://api.apimart.ai/v1`
- API Key：`sk-` 開頭，從 APIMart 控制台取得
- 模型：GPT／Claude／Gemini 等，實際可用模型以 `/v1/models` 為準
- 呼叫格式：與 OpenAI Chat Completions 相容
- 參考：[APIMart 文檔](https://docs.apimart.ai/cn)、[Cursor 接入說明](https://docs.apimart.ai/cn/integrations/dev-tool/cursor)

---

## 2. 取得 Key 與安全存放

1. 登入 APIMart 控制台，建立 API Key
2. 本機測試時放環境變數：

```bash
export APIMART_API_KEY="sk-..."
export APIMART_BASE_URL="https://api.apimart.ai/v1"
```

不要：

- 寫進 `config.js`
- 寫進前端 JS
- commit 到 GitHub
- 貼在公開 issue／小紅書／聊天

如果 key 已經外流：到 APIMart 控制台撤銷，重新建立。

---

## 3. 最快測試：列出模型

```bash
curl -s "$APIMART_BASE_URL/models" \
  -H "Authorization: Bearer $APIMART_API_KEY" | head
```

把回傳的模型 ID 記下來，下面用 `YOUR_MODEL_ID` 代替。

---

## 4. 測試 Chat Completions

```bash
curl -s "$APIMART_BASE_URL/chat/completions" \
  -H "Authorization: Bearer $APIMART_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "YOUR_MODEL_ID",
    "messages": [
      {"role": "system", "content": "你是一個簡潔的中文助手。"},
      {"role": "user", "content": "用三句話解釋什麼是「只專注今天」。"}
    ],
    "temperature": 0.4,
    "max_tokens": 400
  }'
```

- 先用非 streaming，最簡單
- 正式產品要限制 `max_tokens`，避免費用失控
- 如果回 401／403：先檢查 key 與 Base URL 是否含 `/v1`

---

## 5. Python 範例

```bash
pip install openai
```

```python
import os
from openai import OpenAI

client = OpenAI(
    base_url="https://api.apimart.ai/v1",
    api_key=os.environ["APIMART_API_KEY"],
)

resp = client.chat.completions.create(
    model=os.environ.get("APIMART_MODEL", "YOUR_MODEL_ID"),
    messages=[
        {"role": "system", "content": "你是一個溫和、簡潔的中文計劃復盤助手。"},
        {"role": "user", "content": "幫我把這週的計劃整理成三個重點。"},
    ],
    temperature=0.4,
    max_tokens=600,
)

print(resp.choices[0].message.content)
```

---

## 6. Node.js 範例

```bash
npm install openai
```

```js
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://api.apimart.ai/v1",
  apiKey: process.env.APIMART_API_KEY,
});

const resp = await client.chat.completions.create({
  model: process.env.APIMART_MODEL || "YOUR_MODEL_ID",
  messages: [
    { role: "system", content: "你是一個溫和、簡潔的中文計劃復盤助手。" },
    { role: "user", content: "幫我把這週的計劃整理成三個重點。" },
  ],
  temperature: 0.4,
  max_tokens: 600,
});

console.log(resp.choices[0].message.content);
```

---

## 7. 接進 adhd-me 的正確方式

### 不要這樣做

```text
PWA / Mac App  ──直接帶 key──▶  APIMart
```

網站是公開靜態 PWA，`config.js` 也是公開的；key 會直接被人拿走。

### 應該這樣做

```text
PWA / Mac App
   │  帶 Supabase 登入 JWT
   ▼
Supabase Edge Function（ai-review）
   │  用 server secret 呼叫
   ▼
APIMart /v1/chat/completions
```

好處：

- APIMart key 只存在 Supabase secrets
- 前端只呼叫 `supabase.functions.invoke('ai-review')`
- Edge Function 用使用者 JWT 讀自己的 `planner` row（RLS）
- CSP 不用改，現有 `connect-src https://*.supabase.co` 已涵蓋
- 之後要加每日限額、快取、審計都集中在函數裡

### 需要設定的 secrets

在 Supabase 專案設定或 CLI：

```bash
supabase secrets set APIMART_API_KEY=sk-...
supabase secrets set APIMART_MODEL=YOUR_MODEL_ID
```

### Edge Function 的最小骨架

```ts
// supabase/functions/ai-review/index.ts（示意，尚未實作）
import { createClient } from "jsr:@supabase/supabase-js@2";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, content-type",
      },
    });
  }

  const auth = req.headers.get("Authorization");
  if (!auth) return new Response("unauthorized", { status: 401 });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: auth } } },
  );

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return new Response("unauthorized", { status: 401 });

  const { data: row, error } = await supabase
    .from("planner")
    .select("data, updated_at")
    .eq("user_id", userData.user.id)
    .single();

  if (error || !row) return new Response("not found", { status: 404 });

  const resp = await fetch("https://api.apimart.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${Deno.env.get("APIMART_API_KEY")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: Deno.env.get("APIMART_MODEL"),
      messages: [
        { role: "system", content: "只基於資料做溫和復盤，不做醫療診斷。" },
        { role: "user", content: JSON.stringify(row.data).slice(0, 12000) },
      ],
      temperature: 0.4,
      max_tokens: 800,
    }),
  });

  const json = await resp.json();
  return new Response(JSON.stringify(json), {
    headers: { "Content-Type": "application/json" },
  });
});
```

> 這是骨架，不是可以直接上線的版本；正式版要加 CORS 白名單、限額、錯誤處理、資料裁切、隱私提示。

---

## 8. AI 復盤的提示詞建議

```text
你是 adhd-me 的計劃復盤助手。
只根據我提供的這一週資料，不要編造。
不要做醫療或心理診斷。
用溫和、具體、可執行的中文，輸出：
1. 這週做得不錯的 2 件事
2. 最常卡住的一類事
3. 下週一個很小的調整
4. 一句提醒：不追求全部完成

資料：
{...}
```

---

## 9. 安全、成本、隱私

- **Key**：只放 server secret；不要前端、不要 repo
- **費用**：每次呼叫都計費；限制 `max_tokens`、每日次數、模型大小
- **隱私**：只送需要的日期範圍；不要送整份歷史；事先告知會傳給 APIMart
- **醫療**：不要寫「治療／診斷 ADHD」；AI 復盤只是一般整理
- **日誌**：不要記錄完整 prompt／使用者內容
- **錯誤**：APIMart 失敗時要 fallback，不要讓 App 卡住

---

## 10. 常見錯誤

| 錯誤 | 先檢查 |
|---|---|
| 401／403 | key 是否正確、是否 `sk-` 開頭 |
| 404 | Base URL 是否含 `/v1`、endpoint 是否 `/chat/completions` |
| model not found | 用 `/v1/models` 查實際 model ID |
| CORS | 不要從前端直呼；用 Edge Function |
| timeout | 降低 `max_tokens`、換較快模型、加重試 |
| 費用過高 | 換小模型、限制次數、縮短 prompt |

---

## 11. 目前狀態

- adhd-me 目前**還沒有** AI 功能
- 這份文件是接入指南，不是已上線功能
- 要先做的是 **AI 復盤 Beta**，不是聊天
- 下一步：建立 Supabase Edge Function、設 secrets、加前端「生成這週復盤」按鈕、限額與隱私提示
