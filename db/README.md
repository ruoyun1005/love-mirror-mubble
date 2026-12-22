# 戀愛魔鏡泡泡：資料庫說明

使用 Supabase（PostgreSQL）。這個資料夾的 SQL 依 2026-12-22 的線上資料庫整理，可以在全新的 Supabase 專案重建整個後端。

## 檔案與執行順序

在 Supabase 的 SQL Editor 依序執行：

| 順序 | 檔案 | 內容 |
|---|---|---|
| 1 | `schema.sql` | Tables（17 張）、View（1 個）、Indexes（5 個）、即時聊天設定 |
| 2 | `seed.sql` | 測驗、題目、選項、人格、契合度分數、配件、成就 |
| 3 | `functions.sql` | Functions（19 個）、Triggers（5 個） |
| 4 | `RLS_policy.sql` | RLS policies（28 條）、權限設定 |

請只在空的專案執行，不要在已經有資料的線上專案重跑。`seed.sql` 不包含使用者帳號，帳號要從網站註冊。

## Tables

| 分類 | 資料表 | 用途 |
|---|---|---|
| 使用者 | `profile` | 個人資料、泡泡幣餘額、代表角色；`user_id` 對應 Supabase Auth 的帳號 |
| 測驗 | `quiz`、`question`、`option` | 5 份測驗、25 題、100 個選項 |
| 測驗 | `per_tag` | 20 種人格，每份測驗 4 種 |
| 測驗 | `quiz_fills` | 使用者每份測驗的最新結果 |
| 測驗 | `gets` | 使用者解鎖過的人格 |
| 契合度 | `calculate` | 同一份測驗中，兩種人格的契合分數 |
| 配對 | `matchrequest` | 破冰邀請與狀態（pending／accepted／rejected） |
| 配對 | `chatroom`、`message` | 配對成功後的聊天室與訊息 |
| 更衣室 | `item`、`owns`、`equips` | 配件、擁有的配件、每個人格的穿搭 |
| 獎勵 | `achievement`、`earns` | 成就、使用者達成的成就 |
| 獎勵 | `coin_ledger` | 泡泡幣收支明細 |

**View `compatibility`**：契合分數沒有方向性，`calculate` 每一組人格只存一列。這個 view 把兩個方向都列出來，查詢時就不用判斷誰在前面。

## Indexes

主鍵和 `UNIQUE` 會自動建立索引，以下是依查詢另外加的：

| 索引 | 欄位 | 用途 |
|---|---|---|
| `idx_quiz_fills_ptag` | `quiz_fills (ptag_id)` | 用人格找使用者 |
| `idx_matchrequest_sender` | `matchrequest (sender_id)` | 查我送出的邀請 |
| `idx_matchrequest_recv` | `matchrequest (receiver_id, status)` | 查我收到、待回覆的邀請 |
| `idx_message_room_time` | `message (room_id, send_time)` | 依時間讀取聊天訊息 |
| `idx_matchrequest_unique_pending` | `matchrequest (sender_id, receiver_id)`，限 `status = 'pending'` | 同一人對同一對象，同時只能有一筆待回覆的邀請 |

## Functions

前端透過 Supabase RPC 呼叫。需要多個步驟一起成功的動作都寫成函式，中途失敗會全部取消。

| 分類 | 函式 | 用途 |
|---|---|---|
| 契合度 | `compat_score` | 計算兩人的契合度：只算雙方都做過的測驗，取平均後四捨五入 |
| 契合度 | `get_compatibility` | 我和某位使用者的契合度 |
| 契合度 | `get_recommendations` | 推薦名單：`best` 為 80 分以上，`interested` 為 50–79 分；排除已有邀請的人 |
| 契合度 | `get_best_match_users` | 某個人格最契合的使用者 |
| 測驗 | `submit_quiz` | 記錄結果、解鎖人格；每份測驗第一次完成發 80 泡泡幣 |
| 測驗 | `set_primary_persona` | 設定代表角色，必須已解鎖 |
| 配對 | `send_match_request` | 送出破冰邀請 |
| 配對 | `respond_match_request` | 接受或拒絕邀請；接受時建立聊天室，雙方各得 10 泡泡幣 |
| 配對 | `list_my_invites` | 我收到或送出的邀請 |
| 配對 | `get_match_detail` | 單筆配對的詳細資料 |
| 聊天 | `list_my_rooms` | 我的聊天室與最後一則訊息 |
| 聊天 | `is_room_member` | 是否為聊天室成員，給 RLS 使用 |
| 更衣室 | `buy_item` | 檢查餘額、扣款、加入擁有清單 |
| 更衣室 | `equip_item`、`unequip_item` | 穿上、脫下配件 |
| 觸發器用 | `sync_profile_coins`、`grant_starter_items`、`grant_achievement`、`check_achievements` | 見下一節 |

**避免重複領獎**：`coin_ledger` 的 `(user_id, source_key)` 不能重複。例如完成親密關係測驗的 `source_key` 是 `quiz:intimacy`，重測時不會再發一次。

**避免重複扣款**：`buy_item` 會先用 `FOR UPDATE` 鎖住使用者的資料列，連點兩次也只會成功一次。

## Triggers

| 觸發器 | 時機 | 動作 |
|---|---|---|
| `trg_sync_profile_coins` | `coin_ledger` 新增 | 更新 `profile.coins` |
| `trg_grant_starter_items` | `profile` 新增 | 發放起始配件：條紋圍巾、小雛菊 |
| `trg_achievement_quiz` | `quiz_fills` 新增 | 檢查「完成第一份價值觀測驗」（20 泡泡幣） |
| `trg_achievement_invite` | `matchrequest` 新增 | 檢查「送出第一則破冰邀請」（30 泡泡幣） |
| `trg_achievement_match` | `matchrequest` 狀態更新 | 檢查「解鎖第一個聊天室」（雙方各 40 泡泡幣） |

## RLS policies

17 張表都有開啟 RLS，只有登入的使用者能讀取資料表。

| 資料表 | 讀取 | 直接寫入 |
|---|---|---|
| `quiz`、`question`、`option`、`per_tag`、`calculate`、`item`、`achievement` | 所有登入者 | 不開放 |
| `gets` | 所有登入者 | 不開放，由函式寫入 |
| `equips` | 所有登入者（顯示對方的穿搭） | 只能新增、修改、刪除自己的 |
| `profile` | 自己 | 只能新增、修改自己的 |
| `quiz_fills`、`coin_ledger`、`owns`、`earns` | 自己 | 不開放，由函式或觸發器寫入 |
| `matchrequest` | 寄件人與收件人 | 只能以自己的身分送出，不能邀請自己 |
| `chatroom` | 聊天室成員 | 不開放，由函式建立 |
| `message` | 聊天室成員 | 成員只能以自己的身分傳訊息 |

其他人的公開資料（名字、年齡、地點、自我介紹等）不開放直接查詢，而是由 `get_recommendations`、`list_my_invites` 等函式回傳需要的欄位。

另外有 4 條 Storage 規則：頭像可以公開讀取，但只能上傳、修改、刪除自己資料夾裡的檔案。
