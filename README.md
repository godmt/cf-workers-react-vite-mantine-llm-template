# cf-workers-react-vite-mantine-llm-template (v4)

Cloudflare Workers 上で動く SPA テンプレです。  
UI は React + Vite + Mantine、LLM 呼び出しは **Vercel AI SDK** を使い、Provider 追加は **「1ファイル追加」**に寄せています。

## できること

- ✅ **BYOK** / **Server secret** の両対応  
  - BYOK: ブラウザで鍵を入力して Worker 経由で呼ぶ（デモ用途）
  - Server secret: Worker 側の環境変数で呼ぶ（本番用途）
- ✅ Provider を **プラグイン化**  
  - `worker/llm/plugins/*.ts` に 1 ファイル追加で増える（UI も自動追随）
- ✅ AI SDK の “Structured Outputs” で **Zod schema に沿った JSON 生成**
- ✅ Text streaming（SSE ではなく「素のテキストストリーム」）
- ✅ Tools（関数呼び出し）+ Structured Outputs の同居デモ
- ✅ **最小の OpenAI 互換(Chat Completions) エンドポイント**も同梱（※最小）

## 同梱 Provider（プラグイン）

- `google`（Gemini）
- `openai`
- `anthropic`
- `lmstudio`（LM Studio / OpenAI-compatible）
- `ollama`（OpenAI-compatible）

> `lmstudio`/`ollama` は `baseURL` が必須です（`.../v1` まで）。

---

---

## For AI coding agents
Read **AGENT_GUIDE.md** for the authoritative stack explanation, file layout, and rules. Keep it updated as the template evolves.

## エンドポイント

### Provider metadata

- `GET /api/providers`  
  UI がここを叩いて Provider 一覧とデフォルトモデルを取得します。

### Structured JSON

- `POST /api/structured`  
  `shared/demoSchema.ts`（Zod）に沿った JSON を返します。

Request（例）:
```json
{
  "provider": "google",
  "model": "gemini-2.5-flash",
  "keyMode": "byok",
  "apiKey": "xxxx",
  "prompt": "Return a tiny JSON object that matches the schema."
}
```

### Streaming

- `POST /api/stream`  
  **テキストストリーム**で返します（SSE ではありません）。

### Tools + Structured

- `POST /api/agent`  
  `enableTools`（boolean）で tools をオン/オフできます。

### Minimal OpenAI-compatible Chat Completions

- `POST /api/openai/v1/chat/completions`

制約:
- `stream=true` は未対応（最小実装のため）
- `response_format`（JSON schema 等）、tool schema、logprobs 等も未対応  
  → **構造化が目的なら `/api/structured` / `/api/agent` を使ってください**

Provider ルーティング（独自の最小ルール）:
- `model` を `"provider:modelId"` にすると、provider を切替できます
  - 例: `"anthropic:claude-3-5-sonnet-latest"`
  - 例: `"ollama:llama3.2"`

OpenAI-compatible の baseURL（任意）:
- `x-openai-base-url: http://localhost:11434/v1`

BYOK:
- `Authorization: Bearer <API_KEY>` を受け取って使います

---

## セットアップ（ローカル）

### 1) 依存インストール
```bash
npm i
```

### 2) 開発起動
```bash
npm run dev
```

### 3) デプロイ
```bash
npm run deploy
```

---

## Server secret モード（Worker 側の環境変数）

Cloudflare ダッシュボード or `wrangler secret put` を使って設定してください。

### 主要な secret（例）
```bash
wrangler secret put GOOGLE_GENERATIVE_AI_API_KEY
wrangler secret put OPENAI_API_KEY
wrangler secret put ANTHROPIC_API_KEY
```

### OpenAI-compatible の secret（任意）
```bash
wrangler secret put OPENAI_COMPATIBLE_API_KEY
# baseURL は secret ではなく vars に入れてもOK
```

---

## Cloudflare AI Gateway（オプション）

このテンプレは **Cloudflare AI Gateway** 経由でプロバイダを呼ぶ “ラップ” を用意しています（UI のスイッチ）。  
AI Gateway は「ログ」「レート制御」「キャッシュ」「リトライ/フォールバック」などを Gateway 側で扱えるのが美味しいポイントです。

設定値（vars / secrets）:
- `AIGATEWAY_NAME`（vars でOK）
- `AIGATEWAY_ACCOUNT_ID`（vars でOK）
- `AIGATEWAY_API_TOKEN`（secret 推奨）

---

## Provider を 1 ファイルで追加する

1. `worker/llm/plugins/my_provider.ts` を追加
2. `plugin` を export（既存ファイルをコピペして編集）

UI は `GET /api/providers` の結果で自動更新されます。  
つまり **フロント側に手を入れなくても増やせる**設計です。

---

## 注意（BYOK）

BYOK は「デモとして分かりやすい」のがメリットですが、鍵をブラウザから送る設計です。  
本番は Server secret か、あなたの想定通り “安全な BYOK フロー”（鍵の暗号化/スコープ/キルスイッチ等）に寄せるのが推奨です。



### Notes
- **Server secret mode** uses the key stored in Worker secrets, so **your project pays** provider usage.
- **BYOK mode** forwards the user's key to the Worker per request, so **the user pays** their provider usage.
- **Ollama / LM Studio**: works best in **local dev**. A deployed Worker cannot call a user's localhost. If you want hosted UI + local model, you'll need CORS + browser constraints or an HTTPS tunnel.
