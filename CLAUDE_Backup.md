# 戀愛魔鏡泡泡 (Love Mirror Bubble) Front End
心理測驗鎖定客觀標籤配對系統：用心理測驗產生的客觀特質標籤配對，不以外貌為主。

Users: 18–30 歲的年輕族群，主要是大學生和剛進入職場的人。
- 用交友軟體不只為了找伴侶，也想藉此探索自己是什麼樣的人。
- 不喜歡以外貌為主、快速滑過的交友方式。
- 社交防禦心較強，不想一開始就被陌生人直接私訊。

Stack: React + Vite + TypeScript + Supabase (supabase-js)

## Scope
1. 心理測驗：以客觀題型的心理測驗找出使用者特質，並給予特質標籤。
2. 基本標籤管理：使用者可管理非測驗來源的基本標籤。
3. 條件瀏覽：以標籤與價值觀為條件瀏覽其他使用者，並查看彼此的契合度。
4. 破冰與聊天：單向送出破冰邀請 → 受邀方審核 → 接受後解鎖兩人專屬的私密文字聊天室。

設計原則：介面與功能以標籤、價值觀為主，不以照片或外貌為主；
未經受邀方同意，不可建立聊天室或開放私訊。

## 分工與負責範圍
| 角色 | 負責 | 不可修改 |
|---|---|---|
| 頁面 (UI) | src/components/、CSS、互動、訊息顯示 | src/api/、db/ |
| 串接 (API) | src/api/（查詢、rpc 呼叫、型別） | src/components/ 的畫面 |
| 資料庫 (DB) | db/schema.sql（表、函式、權限、RLS、測試資料） | src/ |
- 串接和資料庫可以是同一人。
- 修改別人負責的範圍：先開 issue 或在 PR 中 @ 負責人。

## 目錄結構
src/
├── api/                 # 只有這裡可以 import supabase
│   ├── types.ts         # 雙方約定的資料型別
│   ├── database.types.ts# supabase gen types 自動產生，不要手改
│   └── <table>.ts       # 每張表／每個功能一個檔案
├── components/          # 只能 import src/api/，不可 import supabase
├── supabaseClient.ts    # 唯一的 Supabase client
db/
└── schema.sql           # 資料庫唯一的真實來源

## 開發順序
1. 從 user story 推出資料需求。
2. 一起定 schema → 寫進 db/schema.sql。
3. 一起定 src/api/types.ts 與 api 函式名稱、參數、回傳型別 → 先 commit 空殼。
4. 平行開發：
   - UI：使用 api 空殼回傳的假資料開發畫面。
   - DB：在 Supabase 執行 db/schema.sql。
   - API：把假資料換成真正的 Supabase 查詢。
5. 整合測試。

## 介面約定（src/api/）
- types.ts 與 api 函式簽章是 UI 與 API 之間唯一的約定；
  修改前必須雙方同意，並在 PR 標題加上 [contract]。
- 每個 api 函式：
  - 是 async，回傳 Promise<型別>。
  - 檢查每一次 Supabase 呼叫的 error；
    發生錯誤時 throw new Error(error.message)。
  - 不回傳 Supabase 原始的 { data, error } 結構。
- 巢狀查詢的結果在 api 層攤平成 types.ts 定義的形狀
  （例如 member.name → member_name）。
- 假資料要包含邊界情況（空陣列、數量為 0、很長的文字）。

## 頁面約定（src/components/）
- 不可 import supabaseClient 或 @supabase/supabase-js。
- 呼叫 api 函式時用 try/catch，把 error.message 顯示在畫面上。
- 每個資料區塊都要處理：載入中、錯誤、沒有資料。
- 寫入動作進行中要停用按鈕，避免重複送出。
- 寫入成功或失敗後，重新載入受影響的資料。

## 資料庫約定（db/schema.sql）
- 所有資料庫變更都要寫進 db/schema.sql（或 supabase/migrations/），
  不可只在 Dashboard 上手動修改。
- 每張表都要一起寫好：
  1. create table（PK、FK、CHECK）
  2. grant select/insert/... to anon, authenticated（依需要）
  3. alter table ... enable row level security + create policy
- 寫入多張表的操作一律寫成 Postgres function，前端用 rpc() 呼叫：
  - 參數名稱加上 p_ 前綴（p_member_id）。
  - 用 security definer + set search_path = public。
  - grant execute on function ... to anon, authenticated。
- 檔案最後加上：notify pgrst, 'reload schema';
- schema 變更後：
  npx supabase gen types typescript --project-id <ref> > src/api/database.types.ts
  並在 PR 中通知 API 負責人。

## 一般規則
- 欄位名稱完全照 schema，不可自行改名。
- 不可在前端設定 id 欄位，id 由資料庫產生。
- 只使用 src/supabaseClient.ts，不可另外建立 client。
- 前端只能使用 anon key，不可放 service_role 或任何 secret key。

## 環境變數
- .env 不可 commit；複製 .env.example 後自行填值。
- .env.example：
  VITE_SUPABASE_URL=https://<project-ref>.supabase.co   # 結尾不要加 /rest/v1
  VITE_SUPABASE_ANON_KEY=<anon public key>
- 修改 .env 後要重新啟動 npm run dev。

## Git 流程
- 不可直接 push 到 main；每個 user story 一個 branch：
  feat/us<編號>-<簡述>（例如 feat/us2-lend-book）。
- 透過 PR 合併，至少需要一位負責人 review：
  - src/api/、db/ → API/DB 負責人
  - src/components/ → UI 負責人
- 合併前 npm run build 與 npm run lint 必須通過。

## 常見錯誤對照
| 錯誤訊息 | 原因 | 處理 |
|---|---|---|
| Invalid path specified in request URL | .env 的 URL 格式錯誤 | 改成 https://<ref>.supabase.co |
| Could not find the table ... in the schema cache | 表沒有建立，或 API 快取未更新 | 執行 schema.sql；notify pgrst, 'reload schema' |
| permission denied for table ... | 沒有 grant | grant select ... to anon, authenticated |
| 查詢成功但回傳 [] | 有 RLS 但沒有 policy | create policy ... for select using (...) |
| Could not find the function ... | 函式不存在、參數名稱不符，或快取未更新 | 檢查參數名稱；grant execute；reload schema |

## Database schema (do not change without [contract] PR)
<貼上表結構>

## Functions (call with supabase.rpc)
<貼上函式簽章>

## User stories
