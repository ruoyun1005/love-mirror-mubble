# 戀愛魔鏡泡泡 (Love Mirror Bubble) Front End
心理測驗鎖定客觀標籤配對系統：用心理測驗產生的客觀特質標籤配對，不以外貌為主。

Users: 18–30 歲的年輕族群，主要是大學生和剛進入職場的人。
- 用交友軟體不只為了找伴侶，也想藉此探索自己是什麼樣的人。
- 不喜歡以外貌為主、快速滑過的交友方式。
- 社交防禦心較強，不想一開始就被陌生人直接私訊。

Stack: React 19 + Vite 8 + TypeScript（`allowJs: true` 共存 `.jsx/.js`）+ React Router v7 + Tailwind CSS v4（`@tailwindcss/vite`）+ Oxlint + Supabase（`@supabase/supabase-js`）

## Scope
1. 帳號與個人檔案：歡迎登入與新手建立個人檔案（`/`, `/login`, `/create-profile`, `/onboarding`）。
2. 心理測驗與人格圖鑑：客觀題型心理測驗、測驗結果與分享、二十人格圖鑑（`/quiz`, `/quiz/:quizId`, `/quiz/:quizId/result`, `/personas`）。
3. 基本標籤與個人管理：管理非測驗來源的基本標籤、個人資料與成就（`/profile`）。
4. 條件瀏覽與探索：以標籤與價值觀為條件瀏覽其他使用者，查看彼此契合度（`/explore`）。
5. 破冰邀請與私密聊天：單向送出破冰邀請 → 受邀方審核（`/invites`, `/invites/sent`, `/invite/:candidateId`）→ 接受後解鎖兩人專屬私密文字聊天室（`/chat`, `/chat/:chatId`）。
6. 魔法更衣室與造型商店：以紙娃娃角色取代真人照片，提供穿搭與造型購買（`/wardrobe`, `/shop`）。

設計原則：介面與功能以標籤、價值觀與角色紙娃娃為主，不以照片或外貌為主；
未經受邀方同意，不可建立聊天室或開放私訊。
設計系統細節請見 `DESIGN_SYSTEM.md`，各頁 Figma 連結見 `up-to-do.md`。

## 分工與負責範圍
| 角色 | 負責 | 不可修改 |
|---|---|---|
| 頁面 (UI) | `src/pages/`、`src/design-system/`、`src/styles/`、`src/assets/`、`src/App.jsx`、互動與訊息顯示 | `src/api/`、`db/` |
| 串接 (API) | `src/api/`（查詢、rpc 呼叫、型別、`src/api/supabaseClient.ts`） | `src/pages/`、`src/design-system/` 的畫面 |
| 資料庫 (DB) | `db/`（`schema.sql`、`functions.sql`、`RLS_policy.sql`、`seed.sql`、`README.md`） | `src/` |
- 串接和資料庫可以是同一人。
- 修改別人負責的範圍：先開 issue 或在 PR 中 @ 負責人。

## 目錄結構
```text
src/
├── api/                 # 呼叫 Supabase（資料表查詢、RPC、即時訂閱）
│   ├── supabaseClient.ts# 唯一的 Supabase client
│   ├── types.ts         # 雙方約定的資料型別
│   ├── helpers.ts       # API 共用工具
│   └── <domain>.ts      # auth.ts、profile.ts、quiz.ts、match.ts、chat.ts、wardrobe.ts
├── data/                # 前端資料轉接層、靜態文案與開發用假資料
│   ├── api/             # 整理 src/api/ 資料給 hooks 使用
│   ├── content/         # 20 人格完整報告等靜態內容
│   └── mock/            # 開發用假後端（mockBackend.js）
├── hooks/               # 各頁面的資料讀取與狀態管理 hooks
├── components/          # 跨頁共用業務元件（推薦卡、破冰彈窗、結果報告元件等）
├── pages/               # 路由頁面（透過 hooks 讀取資料，不可直接 import supabase）
├── design-system/       # 共用 UI 元件、tokens、角色與配件定位設定（不可 import supabase）
├── styles/              # Tailwind v4 入口（index.css）、tokens.css、shared.css
├── assets/              # icons、illustrations、personas、accessories SVG 素材
├── App.jsx              # 路由定義（react-router-dom）
└── main.tsx             # TypeScript 入口（掛載 BrowserRouter）
db/
├── schema.sql           # 資料表與索引定義
├── seed.sql             # 測驗、題目、選項、人格、契合度、配件、成就等初始資料
├── functions.sql        # 資料庫函式（RPC）與觸發器
├── RLS_policy.sql       # RLS 規則與資料表／函式權限（GRANT）
└── README.md            # 資料庫建置與執行順序說明
DESIGN_SYSTEM.md         # Design System 使用規範（tokens、元件、紙娃娃疊圖）
up-to-do.md              # 各頁面對應的 Figma 設計稿連結
```

## 開發順序（與目前進度）
> 目前進度：前端頁面、Supabase 資料庫（`db/`）與 API（`src/api/`）皆已完成並串接，已部署到 Cloudflare Workers。

1. 從 user story 與現有前端頁面推出資料需求。
2. 一起定 schema → 寫進 `db/schema.sql`。
3. 一起定 `src/api/types.ts` 與 api 函式名稱、參數、回傳型別 → 先 commit 空殼。
4. 平行開發：
   - UI：將 `src/pages/` 內的本地假資料逐步切換為呼叫 `src/api/`，補齊 loading／error／empty 狀態。
   - DB：依 `db/README.md` 順序在 Supabase 執行 `db/` 內的 SQL。
   - API：安裝 `@supabase/supabase-js`，建立 `src/api/supabaseClient.ts`，把假資料換成真正的 Supabase 查詢。
5. 整合測試。

## 介面約定（`src/api/`）
- `src/api/` 一律使用 TypeScript（`.ts`）；`types.ts` 與 api 函式簽章是 UI 與 API 之間唯一的約定；
  修改前必須雙方同意，並在 PR 標題加上 `[contract]`。
- 每個 api 函式：
  - 是 `async`，回傳 `Promise<型別>`。
  - 檢查每一次 Supabase 呼叫的 `error`；
    發生錯誤時 `throw new Error(error.message)`。
  - 不回傳 Supabase 原始的 `{ data, error }` 結構。
- 巢狀查詢的結果在 api 層攤平成 `types.ts` 定義的形狀
  （例如 `member.name` → `member_name`）。
- 假資料要包含邊界情況（空陣列、數量為 0、很長的文字）。

## 頁面約定（`src/pages/`、`src/design-system/`）
- 不可 import `supabaseClient` 或 `@supabase/supabase-js`。
- 遵循 `DESIGN_SYSTEM.md`：
  - 所有頁面統一從 `src/design-system` 匯入元件、tokens 與角色資料。
  - 優先使用 Tailwind v4 語意化 token class（如 `bg-canvas`、`text-primary`、`rounded-card`），禁止硬編碼色值與字級。
  - 禁止使用臨時外部圖片 URL，素材一律從 `src/assets/` 匯入；角色呈現一律使用 `<PersonaCanvas />`。
- 現有 UI 檔案為 `.jsx`/`.js`（`tsconfig.app.json` 已啟用 `allowJs: true`）；新檔案可用 `.tsx` 或 `.jsx`，但皆須通過 `npm run build` 與 `npm run lint`。
- 呼叫 api 函式時用 `try/catch`，把 `error.message` 顯示在畫面上。
- 每個資料區塊都要處理：載入中、錯誤、沒有資料。
- 寫入動作進行中要停用按鈕（可使用 `<Button loading>`），避免重複送出。
- 寫入成功或失敗後，重新載入受影響的資料。

## 資料庫約定（`db/`）
- 所有資料庫變更都要寫進 `db/` 對應檔案（`schema.sql` 放表與索引、`functions.sql` 放函式與觸發器、`RLS_policy.sql` 放 RLS 與權限、`seed.sql` 放初始資料），
  不可只在 Dashboard 上手動修改。
- 每張表都要一起寫好：
  1. `create table`（PK、FK、CHECK）
  2. `grant select/insert/... to anon, authenticated`（依需要）
  3. `alter table ... enable row level security` + `create policy`
- 寫入多張表的操作一律寫成 Postgres function，前端用 `rpc()` 呼叫：
  - 參數名稱加上 `p_` 前綴（`p_member_id`）。
  - 用 `security definer` + `set search_path = public`。
  - `grant execute on function ... to anon, authenticated`。
- 檔案最後加上：`notify pgrst, 'reload schema';`
- schema 變更後：
  `npx supabase gen types typescript --project-id <ref> > src/api/database.types.ts`
  並在 PR 中通知 API 負責人。

## 一般規則
- 欄位名稱完全照 schema，不可自行改名。
- 不可在前端設定 `id` 欄位，`id` 由資料庫產生。
- 只使用 `src/api/supabaseClient.ts`，不可另外建立 client。
- 前端只能使用 anon key，不可放 `service_role` 或任何 secret key。

## 環境變數
- `.env` 不可 commit；複製 `.env.example` 後自行填值。
- `.env.example`：
  `VITE_SUPABASE_URL=https://<project-ref>.supabase.co`   # 結尾不要加 `/rest/v1`
  `VITE_SUPABASE_ANON_KEY=<anon public key>`
- 修改 `.env` 後要重新啟動 `npm run dev`。

## Git 流程
- 不可直接 push 到 `main`；每個 user story 一個 branch：
  `feat/us<編號>-<簡述>`（例如 `feat/us2-lend-book`）。
- 透過 PR 合併，至少需要一位負責人 review：
  - `src/api/`、`db/` → API/DB 負責人
  - `src/pages/`、`src/design-system/`、`src/styles/` → UI 負責人
- 合併前 `npm run build`（`tsc -b && vite build`）與 `npm run lint`（`oxlint`）必須通過。

## 常見錯誤對照
| 錯誤訊息 | 原因 | 處理 |
|---|---|---|
| Invalid path specified in request URL | `.env` 的 URL 格式錯誤 | 改成 `https://<ref>.supabase.co` |
| Could not find the table ... in the schema cache | 表沒有建立，或 API 快取未更新 | 執行 `schema.sql`；`notify pgrst, 'reload schema'` |
| permission denied for table ... | 沒有 grant | `grant select ... to anon, authenticated` |
| 查詢成功但回傳 `[]` | 有 RLS 但沒有 policy | `create policy ... for select using (...)` |
| Could not find the function ... | 函式不存在、參數名稱不符，或快取未更新 | 檢查參數名稱；`grant execute`；reload schema |

## Database schema (do not change)  ← 資料庫結構（不可更動）
```sql
profile ( user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, user_name VARCHAR(15) NOT NULL  UNIQUE, gender TEXT NOT NULL CHECK (gender IN ('unspecified', 'female', 'male', 'non-binary', 'other')), birthdate  DATE NOT NULL, photo TEXT, location VARCHAR(10) NOT NULL, bio TEXT, coins INT NOT NULL DEFAULT 0 CHECK (coins >= 0), primary_ptag_id INT REFERENCES per_tag(ptag_id) )
quiz ( quiz_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name VARCHAR(20) NOT NULL, code TEXT NOT NULL UNIQUE, category VARCHAR(10) NOT NULL, description VARCHAR(100) NOT NULL )
question ( ques_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, quiz_id INT NOT NULL REFERENCES quiz(quiz_id), seq INT NOT NULL,    -- 題目在測驗中的順序（1、2、3…） ques_text TEXT NOT NULL, UNIQUE (quiz_id, seq) )
option ( option_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, ques_id INT NOT NULL REFERENCES question(ques_id), seq INT NOT NULL,    -- 選項在題目中的順序（1、2、3、4） option_text TEXT NOT NULL, ptag_id INT NOT NULL REFERENCES per_tag(ptag_id), UNIQUE (ques_id, seq) )
per_tag ( ptag_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, ptag_name VARCHAR(10) NOT NULL, code TEXT NOT NULL UNIQUE, description VARCHAR(100) NOT NULL, quiz_id INT REFERENCES quiz(quiz_id), UNIQUE (quiz_id, ptag_name), UNIQUE (ptag_id, quiz_id) )
quiz_fills ( user_id uuid NOT null REFERENCES profile(user_id), quiz_id INT NOT null REFERENCES quiz(quiz_id), ptag_id INT NOT null REFERENCES per_tag(ptag_id), fill_time timestamptz DEFAULT now() NOT NULL, PRIMARY KEY (user_id, quiz_id), FOREIGN KEY (ptag_id, quiz_id) REFERENCES per_tag(ptag_id, quiz_id) ) 
gets ( user_id  uuid NOT NULL REFERENCES profile(user_id), ptag_id  INT  NOT NULL REFERENCES per_tag(ptag_id), get_time timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, ptag_id) ) 
calculate ( ptag_id INT NOT null REFERENCES per_tag(ptag_id), target_tag_id INT NOT null REFERENCES per_tag(ptag_id), score INT NOT NULL, PRIMARY KEY (ptag_id, target_tag_id) )
VIEW compatibility AS SELECT ptag_id, target_tag_id, score FROM calculate UNION ALL SELECT target_tag_id, ptag_id, score FROM calculate WHERE ptag_id <> target_tag_id
matchrequest ( match_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, request_time timestamptz DEFAULT now() NOT NULL, end_time timestamptz  DEFAULT now(), receiver_id uuid REFERENCES profile(user_id) NOT NULL, sender_id uuid REFERENCES profile(user_id) NOT NULL, status VARCHAR(20) NOT NULL DEFAULT 'pending', ptag_id INT REFERENCES per_tag(ptag_id), icebreaker_message VARCHAR(100) )
message ( message_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, message_text TEXT NOT NULL, send_time timestamp NOT NULL DEFAULT now(), user_id  uuid REFERENCES profile(user_id) NOT NULL, room_id INT REFERENCES chatroom(room_id) NOT NULL )
chatroom ( room_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, created_time timestamp NOT NULL DEFAULT now(), match_id INT UNIQUE REFERENCES matchrequest(match_id) NOT NULL )
item( item_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, code TEXT NOT NULL UNIQUE, name VARCHAR(100) NOT NULL, slot VARCHAR(20) NOT NULL CHECK (slot IN ('hat', 'flower', 'eyes', 'neck', 'socks', 'shoes', 'hand', 'feetItem')), price INT NOT NULL DEFAULT 0 CHECK (price >= 0), is_starter BOOLEAN NOT NULL DEFAULT FALSE  --預設沒有配件 )
owns ( user_id UUID NOT NULL, item_id INT NOT NULL, owned_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (user_id, item_id), FOREIGN KEY (user_id) REFERENCES profile(user_id) ON DELETE CASCADE, FOREIGN KEY (item_id) REFERENCES item(item_id) ) 
equips ( user_id UUID NOT NULL, ptag_id INT NOT NULL, slot VARCHAR(20) NOT NULL CHECK (slot IN ('hat', 'flower', 'eyes', 'neck', 'socks', 'shoes', 'hand', 'feetItem')), item_id INT NOT NULL, PRIMARY KEY (user_id, ptag_id, slot), FOREIGN KEY (user_id, item_id) REFERENCES owns(user_id, item_id), FOREIGN KEY (user_id, ptag_id) REFERENCES gets(user_id, ptag_id) )
achievement( achievement_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, code TEXT NOT NULL UNIQUE, name VARCHAR(100) NOT NULL, description TEXT, reward_coins INT NOT NULL DEFAULT 0 CHECK (reward_coins >= 0) )
earns ( user_id UUID NOT NULL, achievement_id INT NOT NULL, earned_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (user_id, achievement_id), FOREIGN KEY (user_id) REFERENCES profile(user_id) ON DELETE CASCADE, FOREIGN KEY (achievement_id) REFERENCES achievement(achievement_id) )
coin_ledger ( ledger_id INT GENERATED ALWAYS AS IDENTITY, user_id UUID NOT NULL, reason VARCHAR(100) NOT NULL, --例如'buy_item', 'achievement_reward' amount INT CHECK (amount <> 0), --正數代表收入、負數代表支出 source_key TEXT NOT NULL, created_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (ledger_id), FOREIGN KEY (user_id) REFERENCES profile(user_id) ON DELETE CASCADE, UNIQUE (user_id, source_key) )
```

## Functions (call with supabase.rpc) ← 函式（用 supabase.rpc 呼叫）
```sql
submit_quiz(p_quiz_code TEXT, p_ptag_code TEXT) RETURNS jsonb
get_best_match_users(p_ptag_code TEXT, p_limit INT) RETURNS TABLE 
get_recommendations(p_section TEXT, p_limit INT DEFAULT 10) RETURNS TABLE 
get_compatibility(p_other_id UUID) RETURNS INT
send_match_request(p_receiver_id UUID, p_ptag_code TEXT DEFAULT NULL, p_message TEXT DEFAULT NULL) RETURNS INT
list_my_invites(p_direction TEXT) RETURNS TABLE
get_match_detail(p_match_id INT) RETURNS jsonb
respond_match_request(p_match_id INT, p_accept BOOLEAN) RETURNS jsonb
list_my_rooms() RETURNS TABLE
buy_item(p_item_code TEXT) RETURNS INT 
equip_item(p_ptag_code TEXT, p_slot TEXT, p_item_code TEXT) RETURNS VOID
set_primary_persona(p_ptag_code TEXT) RETURNS VOID
is_room_member(p_room_id INT) RETURNS BOOLEAN
compat_score(p_a UUID, p_b UUID) RETURNS int
sync_profile_coins() RETURNS TRIGGER
```

## User stories ← 使用者故事
<!-- 每個 user story：第一段是一行版（Task 2），底下是 Task 1 拆解：Story、功能需求 → 畫面、資料需求 → 表.欄位、schema 缺什麼 -->

### 1. 測驗與自我探索

#### US1-1 查看人格分析
查看人格分析：測驗列表（from('quiz')，顯示題數與是否做過）→ 作答頁（from('question') 含 option）→ 送出 rpc('submit_quiz') → 結果頁顯示該人格的名稱與分析報告（from('per_tag')）；「我的標籤」用 from('gets') 含 per_tag 列出所有已獲得的標籤；失敗顯示 error.message。
- Story：身為處於自我探索期的年輕族群，我想要在獲得標籤後，查看分析報告，以便深入了解自己的人際界線與性格。
- Functional requirements → screen
  - 看到所有測驗 → 測驗列表（題數、是否做過）
  - 作答 → 作答頁：一題一頁，選一個選項
  - 獲得標籤後看分析 → 結果頁：人格名稱與分析報告；「我的標籤」頁列出所有已獲得的標籤
- Data requirements → data
  - 測驗、題目、選項 → quiz(code, name, category, description)、question(seq, ques_text)、option(seq, option_text, ptag_id)
  - 測出的人格與報告 → quiz_fills(user_id, quiz_id, ptag_id, fill_time)、per_tag(code, ptag_name, description)
  - 使用者獲得的所有標籤 → gets(user_id, ptag_id, get_time)
- Missing from the schema：none

#### US1-2 匯出圖文卡片
匯出圖文卡片：結果頁按匯出 →依圖層順序畫上人格角色與穿搭（from('equips')）→ 輸出 PNG 供分享；只在前端，不呼叫資料庫寫入。
- Story：身為習慣使用社群的使用者，我想要能夠將這份特質結果以有視覺美感的圖文卡片匯出，以便我能分享到 IG 限動或 Threads 上與朋友討論，展現我的真實人設。
- Functional requirements → screen：結果頁的「匯出」按鈕 → 下載一張 PNG（含人格角色與穿搭）
- Data requirements → data
  - 人格名稱與分析 → per_tag(code, ptag_name, description)
  - 人格目前的穿搭 → equips(slot, item_id)、item(code)
- Missing from the schema：none

### 2. 標籤篩選與探索

#### US2-1 推薦、過濾、契合度
推薦、過濾、契合度：首頁用 rpc('get_recommendations')（p_section = 'best' 或 'interested'）顯示兩個區塊；每張卡片顯示契合度 score 與對方的標籤；人格過濾條件：用回傳的 tags 在前端篩選（函式目前沒有過濾參數）；單一對象的契合度用 rpc('get_compatibility')，沒有共同測驗時顯示「尚無」。
- Story：身為使用者，我想要系統根據人格分析報告推薦對象、設定人格過濾條件、查看「契合度分數」，以便作為發送配對邀請前的客觀參考依據。
- Functional requirements → screen
  - 看推薦名單 → 首頁：「最契合」「可能有興趣」兩個區塊的卡片
  - 設定人格過濾條件 → 標籤篩選膠囊（Chip）
  - 看契合度分數 → 卡片上的契合度百分比
- Data requirements → data
  - 對方的暱稱、頭像、簡介、所在地 → profile(user_name, photo, bio, location)
  - 對方的標籤 → quiz_fills(ptag_id) → per_tag(code, ptag_name)
  - 兩個人格的契合分數 → compatibility(ptag_id, target_tag_id, score)（view，兩個方向都查得到）
- Missing from the schema：none；但函式不支援「過濾條件」：get_recommendations 只有 p_section、p_limit。目前只能在前端用回傳的 tags 篩選（只篩得到已回傳的前 N 筆），要做完整過濾得替函式加參數

#### US2-2 針對標籤的破冰留言
針對標籤的破冰留言：按「發送邀請」開底部彈窗（BottomSheet）→ 列出對方的標籤，選一個→ 輸入破冰留言（最多 100 字）→ rpc('send_match_request', { p_receiver_id, p_ptag_code, p_message })；送出中停用按鈕。
- Story：身為在意交友品質的年輕族群，我想要在發送配對邀請時，能夠針對對方的某一個特質標籤留言開啟話題，以便打破僵局，進行更有深度的初步交流，而不是只憑一句簡單的打招呼。
- Functional requirements → screen
  - 選對方的一個標籤 → 底部彈窗（BottomSheet）列出對方標籤
  - 輸入留言 → 文字框（最多 100 字）
  - 送出並看到結果 → 成功或錯誤訊息
- Data requirements → data
  - 破冰留言 → matchrequest(icebreaker_message)
  - 針對對方的哪個標籤 → matchrequest(ptag_id)、per_tag(code)
- Missing from the schema：none

#### US2-3 代表角色
代表角色：從已解鎖人格（from('gets')）選一個 → rpc('set_primary_persona')；代表角色顯示在探索頁（recommendations 的 primary_tag_code）、邀請頁與聊天頁（partner_tag_code），一律用 <PersonaCanvas>。
- Story：使用者可以從已解鎖的人格中選一個當代表角色，顯示在探索、邀請、聊天頁。
- Functional requirements → screen
  - 選代表角色 → 個人頁／更衣室的「選代表角色」（只列已解鎖的人格）
  - 顯示代表角色 → 探索、邀請、聊天頁的使用者卡片
- Data requirements → data
  - 已解鎖的人格 → gets(user_id, ptag_id)
  - 目前的代表角色 → profile(primary_ptag_id)、per_tag(code)
- Missing from the schema：none

### 3. 配對邀請與隱私交流

#### US3-1 發送配對邀請
發送配對邀請：對方卡片上的發送按鈕 → rpc('send_match_request')；寄給自己或重複送出時顯示 error.message；成功後顯示成功訊息，並重新載入推薦名單（已有邀請的人不會再出現）。
- Story：身為對某人感興趣的使用者，我想要向對方發送配對邀請，以便表達進一步認識的意願。
- Functional requirements → screen：對方卡片上的發送按鈕 → 成功／錯誤訊息；成功後該對象從推薦名單消失
- Data requirements → data
  - 誰寄給誰 → matchrequest(sender_id, receiver_id)
  - 邀請的狀態與送出時間 → matchrequest(status, request_time)
- Missing from the schema：none

#### US3-2 回覆邀請
回覆邀請：邀請匣用 rpc('list_my_invites') 分「收到的」「已送出」兩個分頁；點進去用 rpc('get_match_detail') 看對方標籤、破冰留言、契合度；同意或婉拒 → rpc('respond_match_request')；完成後重新載入邀請列表。
- Story：身為收到邀請的使用者，我想要能夠查看對方的標籤資訊並決定是否同意配對，以便掌握交友的自主權與節奏。
- Functional requirements → screen
  - 看收到與送出的邀請 → 邀請匣：兩個分頁
  - 看邀請內容 → 邀請詳情：對方標籤、破冰留言、契合度
  - 同意或婉拒 → 兩個按鈕
- Data requirements → data
  - 收到與送出的邀請 → matchrequest(sender_id, receiver_id, status)
  - 邀請內容（破冰留言、針對的標籤）→ matchrequest(icebreaker_message, ptag_id)、per_tag(code)
  - 對方的暱稱與頭像 → profile(user_name, photo)
- Missing from the schema：none

#### US3-3 自動建立聊天室
自動建立聊天室：同意時 rpc('respond_match_request') 在同一個交易建立 chatroom，回傳 room_id→ 顯示「進入聊天室」；聊天列表用 rpc('list_my_rooms')；聊天頁 from('message').select 依 send_time 由舊到新、from('message').insert 傳訊息、channel().on('postgres_changes') 即時接收；不是聊天室成員的人讀不到訊息（RLS）。
- Story：身為配對成功的雙方，我想要系統自動建立並解鎖專屬的聊天室，以便在保護隱私的安全環境下進行文字交流。
- Functional requirements → screen
  - 配對成功後進入聊天室 → 同意後出現「進入聊天室」按鈕
  - 看所有聊天室 → 聊天列表：每間顯示最後一則訊息
  - 傳送與接收訊息 → 聊天頁：訊息由舊到新、輸入框、即時出現新訊息
- Data requirements → data
  - 配對成功的聊天室 → chatroom(room_id, match_id)
  - 聊天訊息（誰在哪間聊天室、什麼時候說了什麼）→ message(message_id, message_text, send_time, user_id, room_id)
- Missing from the schema：none

### 4. 金幣系統

#### US4-1 首次完成測驗得泡泡幣
首次完成測驗得泡泡幣：rpc('submit_quiz') 回傳 coins_earned 有值時顯示「獲得 N 泡泡幣」；reward_already_claimed 為 true 時顯示「泡泡幣已經領過囉」，不再發放。
- Story：使用者第一次完成一份測驗，可以獲得泡泡幣；重做同一份測驗不會重複發放。
- Functional requirements → screen
  - 第一次完成測驗 → 送出後顯示「獲得 N 泡泡幣」
  - 重做同一份測驗 → 顯示「泡泡幣已經領過囉」，不再發放
- Data requirements → data
  - 獎勵紀錄 → coin_ledger(user_id, amount, reason, source_key)
  - 同一份測驗只發一次 → coin_ledger 的 UNIQUE(user_id, source_key)，source_key = 'quiz:測驗代碼'
  - 目前餘額 → profile(coins)
- Missing from the schema：none

#### US4-2 配對成功雙方得泡泡幣
配對成功雙方得泡泡幣：rpc('respond_match_request') 回傳的 coins_earned 顯示在接受方畫面；寄件人在 rpc('get_match_detail') 的 coins_earned 看到；雙方各 10 泡泡幣，與建立聊天室在同一個交易。
- Story：配對成功時，雙方各獲得泡泡幣。
- Functional requirements → screen
  - 接受方看到獎勵 → 接受邀請後顯示取得的泡泡幣
  - 寄件人看到獎勵 → 邀請詳情顯示取得的泡泡幣
- Data requirements → data
  - 雙方各一筆獎勵紀錄 → coin_ledger(user_id, amount, reason, source_key)，source_key = 'match:配對id'
  - 雙方的餘額 → profile(coins)
- Missing from the schema：none

#### US4-3 餘額與收支紀錄
餘額與收支紀錄：餘額顯示 profile.coins（個人頁、商店、更衣室）；收支紀錄用 from('coin_ledger') 依 created_time 新到舊，預設 20 筆；amount 為正顯示收入、為負顯示支出。
- Story：使用者可以查看自己的泡泡幣餘額與收支紀錄。
- Functional requirements → screen
  - 看目前餘額 → 個人頁、商店、更衣室
  - 看收支紀錄 → 收支紀錄列表（新到舊）
- Data requirements → data
  - 目前餘額 → profile(coins)
  - 每一筆收入與支出 → coin_ledger(amount, reason, source_key, created_time)
- Missing from the schema：none

### 5. 商店與更衣室功能

#### US5-1 商店看配件
商店看配件：from('item') 含 owns（只會取到自己的），每件顯示縮圖、價格與狀態（已擁有／金幣不足／可購買）。
- Story：使用者可以在泡泡商店中查看所有配件，並確認哪些配件已擁有。
- Functional requirements → screen
  - 看所有配件 → 商店列表，每件顯示縮圖與價格
  - 確認能不能買 → 每件顯示狀態（已擁有／金幣不足／可購買）
- Data requirements → data
  - 配件資訊 → item(code, name, slot, price)
  - 是否已擁有 → owns(user_id, item_id)
  - 金幣夠不夠 → profile(coins)
- Missing from the schema：none

#### US5-2 購買配件
購買配件：按購買 → 確認視窗 → rpc('buy_item')；餘額不足、已擁有時顯示 error.message；成功後更新餘額與擁有狀態；寫 owns 與扣幣在同一個交易，PRIMARY KEY (user_id, item_id) 擋重複購買。
- Story：使用者可以用泡泡幣購買配件，餘額不足時不能購買，同一件不能重複買。
- Functional requirements → screen
  - 購買 → 購買確認視窗
  - 買不了 → 餘額不足或已擁有時顯示錯誤訊息，不扣錢
- Data requirements → data
  - 價格與餘額 → item(price)、profile(coins)
  - 取得配件 → owns(user_id, item_id, owned_time)
  - 扣款紀錄 → coin_ledger(user_id, amount, reason, source_key)，amount 為負數
- Missing from the schema：none

#### US5-3 穿搭
穿搭：更衣室選人格（from('gets')）→ 依部位列出已擁有配件（from('owns') 含 item）→ 先預覽，確認後 rpc('equip_item')；每個人格的穿搭分開記錄，每個部位只能穿一件；穿搭用 from('equips') 讀取；脫下配件（目前資料庫沒有 delete 權限，要先補權限或改成 rpc）。
- Story：使用者可以替已解鎖的人格穿上已擁有的配件，每個部位只能穿一件，每一個部位的配件都可以進行穿脫。
- Functional requirements → screen
  - 選要打扮的人格 → 更衣室：只列已解鎖的人格
  - 挑配件 → 依部位分頁列出已擁有的配件，可先預覽
  - 穿上或脫下 → 確認後套用到這個人格
- Data requirements → data
  - 已解鎖的人格 → gets(user_id, ptag_id)
  - 已擁有的配件 → owns(user_id, item_id)、item(code, slot)
  - 每個人格的穿搭 → equips(user_id, ptag_id, slot, item_id)，PRIMARY KEY (user_id, ptag_id, slot) 保證每個部位只有一件
- Missing from the schema：脫下配件沒有權限：只有 SELECT 的 GRANT，也沒有 delete policy。要補 GRANT DELETE + policy，或寫一個 unequip_item 的 rpc

### 6. 成就系統

#### US6-1 成就
成就：成就頁與個人頁用 from('achievement') 含 earns，顯示名稱、獎勵泡泡幣、是否已達成；沒有任何成就時顯示引導文字（資料庫目前沒有任何函式會寫入 earns 與發獎勵）。
- Story：使用者完成特定行為（例如第一次完成測驗、第一次配對成功）時達成成就，獲得獎勵泡泡幣，並在個人頁看到每個成就是否已達成。
- Functional requirements → screen
  - 看所有成就 → 成就頁／個人頁：名稱、獎勵、是否達成
  - 還沒有成就 → 顯示引導文字
- Data requirements → data
  - 成就清單 → achievement(code, name, description, reward_coins)
  - 誰在什麼時候達成 → earns(user_id, achievement_id, earned_time)
  - 獎勵紀錄 → coin_ledger(user_id, amount, reason, source_key)，source_key = 'achievement:成就代碼'
- Missing from the schema：目前沒有任何函式或 trigger 會寫入 earns 與發獎勵幣（submit_quiz、respond_match_request 都沒有）；成就進度（"1 / 1"）也算不出來，要決定拿掉或另外設計
