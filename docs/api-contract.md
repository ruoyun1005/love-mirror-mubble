# 前端 API 規格與資料表對應文件（給資料庫／後端負責人）

本文件整理目前前端 `src/data/api/` 中所有 API 函式的介面規格、輸入參數、回傳格式（附範例 JSON），以及對應的資料庫資料表。

未來串接真實後端／Supabase 時，**只需替換 `src/data/api/*.js` 內的實作**，前端頁面與 Hooks 不必改動。

> **注意**：本文件僅提供欄位與對應說明，不含可執行 SQL。標記為 **「需要新增」** 的資料表或欄位代表目前 Supabase Schema 尚未包含，需由資料庫負責人評估補齊。

---

## 一、ID 格式約定（待資料庫負責人確認）

- 目前資料庫現有資料表皆使用 **`INT` 自動編號**為主鍵；前端目前使用的是**語意化文字 ID**（例如 `quiz`: `'intimacy'`、`per_tag`: `'tag-growth'`、`ITEM`: `'beret'`、`user`: `'ayang'`）。
- **建議作法**：在 `quiz`、`per_tag`、`ITEM`（以及 `ACHIEVEMENT`）各新增一個唯一的文字代碼欄位（`code`），API 對外溝通一律使用 `code`，前端即可無縫對應靜態素材與路由。
- **使用者 ID**：若登入改用 Supabase Auth，使用者主鍵將會是 **`uuid`**（對應 `auth.users.id`）。
- 以上 ID 格式與對應方式標註為 **「待資料庫負責人確認」**。

---

## 二、資料表總覽與「需要新增」項目

### 現有 Supabase 資料表
| 資料表 | 用途 | 對應前端 API 模組 |
|---|---|---|
| `profile` | 使用者基本資料（暱稱、性別、生日、城市、自介、大頭貼） | `userApi`、`recommendationsApi`、`invitesApi`、`friendsApi`、`chatApi` |
| `quiz` | 價值觀測驗清單（5 大維度） | `quizApi` |
| `question` | 測驗題目 | `quizApi` |
| `option` | 題目選項與對應的 `per_tag` | `quizApi` |
| `per_tag` | 人格特質標籤（共 20 種） | `quizApi`、`recommendationsApi`、`invitesApi` |
| `gets` | 使用者完成測驗取得的人格結果（每人每份測驗 1 筆，重做覆蓋） | `quizApi`、`recommendationsApi` |
| `quiz_fills` | 現有測驗填答紀錄表（**與 `gets` 用途重複，請組員確認是否保留**） | — |
| `calculate` | 兩個 `per_tag` 之間的契合度分數（0–100） | `recommendationsApi`、`quizApi`、`invitesApi`、`chatApi` |
| `matchrequest` | 標籤破冰邀請紀錄（`pending` / `accepted` / `declined`） | `invitesApi`、`friendsApi`、`recommendationsApi` |
| `chatroom` | 配對成功後自動建立的私密聊天室 | `invitesApi`、`friendsApi`、`chatApi` |
| `message` | 聊天室訊息 | `chatApi` |

### 需由資料庫負責人新增的資料表與欄位（需要新增）
| 項目 | 類型 | 說明 |
|---|---|---|
| **`ACHIEVEMENT` 表** | **需要新增** | 成就任務定義（代碼、名稱、說明、獎勵金幣）。 |
| **`EARNS` 表** | **需要新增** | 使用者已達成的成就紀錄（`(user_id, achievement_id)` 唯一，防重複領取）。 |
| **`ITEM` 表** | **需要新增** | 配件商品清單（`code`、名稱、分類、部位、價格）。 |
| **`OWNS` 表** | **需要新增** | 使用者已擁有的配件紀錄（`(user_id, item_id)` 唯一）。 |
| **`EQUIPS` 表** | **需要新增** | 使用者替各人格穿戴的配件紀錄，需含 `persona_tag_id` 與 `slot`（`hat`、`flower`、`eyes`、`neck`、`shoes`、`socks`、`hand`、`feetItem`），同一人同一人格同部位僅能穿一件，重穿同部位時覆蓋舊紀錄。 |
| **`skips` 表** | **需要新增** | 記錄使用者在探索頁按「略過」的對象（`user_id`、`target_user_id`、`created_at`），用於排除已略過對象。 |
| **`coin_ledger` 表** | **需要新增** | 記錄所有泡泡幣收支明細（`id`、`user_id`、`amount`、`reason`、`source_key`、`created_at`）。**`(user_id, source_key)` 須設唯一約束**以防止重複發放（如 `quiz:intimacy`、`match:<partnerId>`、`achievement:ach-first-quiz`、`purchase:<itemId>`）。所有加幣與扣幣（送出測驗 +80、配對成功 +50、達成成就、商店兌換負數）**應完全由後端在對應 API 交易內寫入 `coin_ledger` 並同步更新 `user.coins`，不可由前端直接加幣**。 |
| **`user.coins` 欄位** | **需要新增** | 使用者目前持有的泡泡幣餘額（整數，始終等於 `coin_ledger` 該使用者之 `amount` 加總）。 |
| **`user.primary_persona_tag_id` 欄位** | **需要新增** | 使用者自行指定的代表角色（外鍵參照 `per_tag`，可為 `null`）。僅允許設為該使用者在 `gets` 表中已解鎖的人格；首次完成測驗自動寫入，重做測驗導致原代表人格被覆蓋時同步更新為該份測驗的新人格。 |
| **`per_tag.persona_id` 與 `opener` 欄位** | **需要新增** | `persona_id` 對應前端 Design System 的角色圖示 id（如 `green-apple`、`ladybug`）；`opener` 為該標籤預設的破冰開場白提示句。 |
| **`gets.quiz_id` 欄位與唯一約束** | **需要新增** | `gets` 表需補上 `quiz_id` 欄位並設定 **`(user_id, quiz_id)` 唯一**，才能做到重做測驗覆蓋舊結果；另請確認與現有 `quiz_fills` 表是否用途重複、要保留哪一張。 |
| **`quiz_fills.scores` 欄位** | **需要新增** | 完整測驗結果報告頁的「你的價值觀光譜」與「主要傾向 %」需要記錄該次作答對應 4 個人格的百分比分數（例如 `jsonb` 格式 `{ "tag-commitment": 60, "tag-loyalty": 20, "tag-rel-autonomy": 0, "tag-growth": 20 }`）。目前暫由前端本地暫存，之後需要資料庫在 `quiz_fills` 存入各人格分數，跨裝置與重新登入後才能一致顯示。 |
| **`matchrequest.tag_id` 欄位與欄位調整** | **需要新增／調整** | 破冰邀請開頭訊息**沿用現有 `icebreaker_message` 欄位**（不需另建 `message` 欄位）；只需**新增 `tag_id`** 記錄寄件人選擇的對象特質標籤（`per_tag`）。另需將 **`end_time` 改為可為 `null`**，且 **`status` 統一為小寫**（`pending` / `accepted` / `declined`）。 |

---

## 三、現有 Schema 需要先修正的地方（僅列說明，不含 SQL）

對照目前資料庫組員在 Supabase 的建表定義，建議先修正以下問題再開始串接：

1. **保留字問題**：`user` 為 PostgreSQL 保留字，容易在查詢與 ORM 造成語法衝突，建議改名（例如 `profiles`）。
2. **主鍵與外鍵名稱不一致**：`user` 表主鍵命名為 `userid`，但其他表的外鍵卻參照 `user(user_id)`，需統一欄位名稱。
3. **多餘的尾隨逗號**：多張資料表的最後一個欄位後方多了逗號（trailing comma），執行建表會報語法錯誤。
4. **建表順序相依性**：`message` 參照 `chatroom`、`option` 參照 `per_tag` 時，被參照的資料表尚未建立，需調整建表順序（先建被參照表）。
5. **刪表與建表名稱不一致**：drop 的表名是 `fills`，實際建立的表名卻是 `quiz_fills`。
6. **欄位名稱拼字錯誤**：`ptage_name`（應為 `ptag_name` 或 `tag_name`）、`tatgettag_id`（應為 `target_tag_id`）。
7. **密碼存放安全性**：密碼不應以明文存放於 `user` 表，建議改用 Supabase Auth 管理帳號與驗證。

---

## 四、需要組員決定的事

1. **登入方式**：Supabase Auth 預設以 Email 登入，前端目前欄位為「帳號（最多 20 字）」。請確認要改為前端直接用 Email 登入，或由後端將帳號對應成內部 Email（如 `<account>@bubblove.local`）？
2. **推薦查詢與 RLS 權限**：探索頁推薦演算法需要讀取其他使用者的 `gets` 紀錄。若 RLS 政策僅允許使用者讀取自己的 `gets`，推薦查詢需包裝成後端 **RPC（`security definer`）**。
3. **前後端交付方式**：請確認預計由前端透過 **Supabase Client 直接查表＋呼叫 RPC**，還是另外包一層 **REST API**（如 Edge Functions / Workers）？

---

## 五、各 API 模組詳細規格

所有 API 函式皆回傳 `Promise`（`getSession` 為同步輔助），錯誤時 `throw new Error(message)`。以下假設後端從登入憑證（Session / JWT）取得目前使用者 `me`。

> **回傳資料原則**：
> - 後端不需回傳純畫面欄位（如 `avatarBg`、`stageTone`、`variant`、`categoryLabel`、`categories`），皆由前端依 `quiz.category` 與角色對應表自行推導。
> - 時間欄位一律只回傳 **ISO 8601 字串**（如 `"2026-12-14T06:00:00.000Z"`），不回傳 `"10 分鐘前"`、`"09:41"` 等格式化文字；測驗預估時間（`duration`）亦由前端依題數計算。

---

### 0. `authApi`（`src/data/api/authApi.js`）

> **備註**：目前採用 Email + 密碼登入、UUID 作為 `userId`，行為完全對齊 Supabase Auth（**登入失敗時錯誤訊息不區分帳號不存在或密碼錯誤**）。目前僅由假後端暫存於 `localStorage` 供展示，**之後直接改用 `supabase.auth.signUp` / `signInWithPassword` / `signOut` / `getSession`**。

#### `register({ email, password })`
- **用途**：以 Email 註冊全新帳號（產生 UUID，建立空白個人資料、0 金幣與 2 件起始配件 `daisy`、`striped-scarf`），並立即設定登入狀態（不需收驗證信）。
- **參數**：`{ email: string (自動去空白並轉小寫), password: string (至少 6 個字元) }`
- **錯誤情況**：
  - Email 格式不正確 → `throw new Error('請輸入正確的 Email')`
  - 密碼少於 6 字元 → `throw new Error('密碼至少需要 6 個字元')`
  - Email 已被註冊 → `throw new Error('這個 Email 已經註冊過了，請直接登入')`
- **回傳範例 JSON**：
```json
{
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "email": "test1@test.com",
  "isNew": true
}
```

#### `login({ email, password })`
- **用途**：以 Email 與密碼登入既有帳號並載入該帳號資料（假後端內建示範帳號 `demo@test.com` / `demo1234`）。
- **參數**：`{ email: string (自動去空白並轉小寫), password: string (至少 6 個字元) }`
- **錯誤情況**：
  - **錯誤訊息不區分帳號不存在或密碼錯誤**，一律回傳 → `throw new Error('Email 或密碼不正確')`
  - 其他錯誤（網路異常等）→ `throw new Error('登入失敗，請稍後再試')`
- **回傳範例 JSON**：
```json
{
  "userId": "00000000-0000-4000-8000-000000000001",
  "email": "demo@test.com",
  "isNew": false,
  "profileComplete": true
}
```

#### `logout()`
- **用途**：登出目前帳號（清除登入狀態，保留各帳號資料）。
- **參數**：無
- **回傳**：`Promise<void>`

#### `getSession()`
- **用途**：讀取目前登入中的帳號狀態（供路由保護與 UI 顯示使用）。
- **參數**：無
- **回傳範例 JSON**：
```json
{
  "userId": "00000000-0000-4000-8000-000000000001",
  "email": "demo@test.com"
}
```
（未登入時回傳 `null`）

---

### 1. `userApi`（`src/data/api/userApi.js`）

對應資料表：`user`（**`coins`、`primary_persona_tag_id` 欄位需要新增**）、**`coin_ledger`（需要新增）**、**`EQUIPS`（需要新增）**

#### `getMe()`
- **用途**：取得目前登入者的個人資料、金幣餘額、代表角色與該角色的穿搭（更衣室、商店、個人頁、探索頁、解鎖頁、配對成功頁、聊天室統一呼叫）。
- **參數**：無
- **回傳範例 JSON**：
```json
{
  "id": "me",
  "name": "小沐",
  "gender": "unspecified",
  "birthDate": "2003-06-18",
  "city": "台北市",
  "bio": "喜歡散步、熱拿鐵，還有慢慢認識一個人。",
  "photoUrl": null,
  "coins": 280,
  "age": 23,
  "primaryPersonaTagId": "tag-growth",
  "primaryPersonaId": "green-apple",
  "primaryPersonaName": "共同成長型",
  "primaryOutfit": {
    "hat": "straw-hat",
    "eyes": "round-glasses",
    "shoes": "canvas-shoes",
    "hand": "camera-prop"
  }
}
```

#### `setPrimaryPersona(personaTagId)`
- **用途**：設定目前使用者的代表角色（後端需驗證該 `personaTagId` 存在於目前使用者的 `gets` 紀錄中，否則回傳錯誤）。
- **參數**：`personaTagId: string`
- **回傳範例 JSON**：同 `getMe()`。

#### `updateMe(patch)`
- **用途**：更新目前登入者的個人資料（建立／編輯個人檔案頁送出時呼叫）。
- **參數**：`patch` 物件，允許欄位：`name`、`gender`、`birthDate`、`city`、`bio`、`photoUrl`（不可從前端直接改 `coins`）。
- **回傳範例 JSON**：同 `getMe()`。

#### `listCoinLedger(limit = 20)`
- **用途**：讀取目前使用者最近的泡泡幣收支明細（對應 `coin_ledger` 表，依時間降冪排序，預設最近 20 筆）。
- **參數**：`limit?: number`（預設 20）
- **回傳範例 JSON**：
```json
[
  {
    "id": "coin-1765692000000",
    "userId": "me",
    "amount": 80,
    "reason": "完成「親密關係與承諾」測驗",
    "sourceKey": "quiz:intimacy",
    "time": "2026-12-14T06:00:00.000Z"
  },
  {
    "id": "coin-1765692001000",
    "userId": "me",
    "amount": 20,
    "reason": "達成成就：完成第一份價值觀測驗",
    "sourceKey": "achievement:ach-first-quiz",
    "time": "2026-12-14T06:00:01.000Z"
  }
]
```

---

### 2. `recommendationsApi`（`src/data/api/recommendationsApi.js`）

對應資料表：`user`、`gets`、`quiz`、`per_tag`、`calculate`、`matchrequest`、**`EQUIPS`（需要新增）**、**`skips`（需要新增）**

#### `fetchRecommendations({ limit })`
- **用途**：取得探索頁的同頻推薦候選人清單。
- **計算規則**：
  1. 若目前使用者在 `gets` 表無任何紀錄 → 回傳 `{ noQuiz: true, candidates: [] }`。
  2. 只推薦與自己至少有一份「共同完成測驗」的使用者。
  3. `matchScore` ＝ 共同測驗中雙方 `per_tag` 在 `calculate` 表對應分數的平均值（0–100 四捨五入）。
  4. 排除：自己、已在 `skips` 表的對象、在 `matchrequest` 表已有往來（任一狀態）的對象。
  5. 依 `matchScore` 由高到低排序，最多回傳 `limit` 筆。
- **畫面欄位備註**：`stageTone`、`variant`、`categoryLabel`、`categories` 等純畫面欄位不需由後端提供，**由前端依 `quiz.category` 與角色對應表自行推導**。
- **參數**：`{ limit?: number }`（預設 20）
- **回傳範例 JSON**：
```json
{
  "noQuiz": false,
  "candidates": [
    {
      "id": "ayang",
      "name": "阿楊",
      "age": 23,
      "city": "台北市",
      "bio": "喜歡一起散步，也珍惜各自發呆的時間。",
      "personaId": "ladybug",
      "outfit": [
        { "slot": "hat", "itemId": "beret" },
        { "slot": "neck", "itemId": "knit-scarf" },
        { "slot": "hand", "itemId": "coffee" }
      ],
      "matchScore": 94,
      "primaryQuizCategory": "intimacy",
      "tags": [
        {
          "id": "tag-loyalty",
          "quizId": "intimacy",
          "label": "忠誠共識型",
          "opener": "我也覺得有共識的關係最讓人安心～你最重視相處中的哪種默契？"
        }
      ]
    }
  ]
}
```

#### `skipCandidate(candidateId)`
- **用途**：將指定使用者記錄為略過，不再出現於推薦列表。
- **寫入位置**：**`skips` 表（需要新增）**
- **參數**：`candidateId: string`
- **回傳**：`Promise<void>`

#### `clearMySkips()`
- **用途**：清除目前使用者的略過紀錄，讓使用者可重新瀏覽推薦對象。
- **寫入位置**：刪除 **`skips` 表（需要新增）** 中 `user_id = me` 的紀錄。
- **參數**：無
- **回傳**：`Promise<void>`

---

### 3. `invitesApi`（`src/data/api/invitesApi.js`）

對應資料表：`matchrequest`（沿用 `icebreaker_message`，**`tag_id` 欄位需要新增**）、`chatroom`、`message`、`user`、`gets`、`per_tag`、`calculate`、**`ACHIEVEMENT`、`EARNS`、`coin_ledger`（需要新增）**

#### `sendInvite(toUserId, { tagId, message })`
- **用途**：對推薦對象送出標籤破冰邀請（**僅建立 `status = 'pending'`、`end_time = null` 的邀請，寫入 `icebreaker_message` 與 `tag_id`，不直接建立聊天室**）。
- **副作用（後端執行）**：若達成「送出第一則破冰邀請」，寫入 `EARNS`、寫入 `coin_ledger`（`+30`，`sourceKey: achievement:ach-first-invite`），並同步更新 `user.coins`（不重複發放）。
- **參數**：
  - `toUserId: string`
  - `{ tagId: string, message: string }`
- **回傳範例 JSON**：
```json
{
  "id": "req-ayang-1765692000000",
  "senderId": "me",
  "receiverId": "ayang",
  "tagId": "tag-loyalty",
  "message": "我也覺得有共識的關係最讓人安心～",
  "status": "pending",
  "requestTime": "2026-12-14T06:00:00.000Z",
  "endTime": null
}
```

#### `listReceived()`
- **用途**：列出目前使用者收到、尚未處理（`status = 'pending'`）的邀請。
- **參數**：無
- **回傳範例 JSON**（`avatarBg` 由前端依角色推導；時間僅回 ISO 字串）：
```json
[
  {
    "id": "req-recv-1",
    "senderId": "anan",
    "name": "安安",
    "personaId": "crescent-moon",
    "personaName": "隱私界線型",
    "tagId": "tag-privacy",
    "tagLabel": "隱私界線型",
    "isTagOutdated": false,
    "matchScore": 94,
    "message": "我也覺得各自充電完再分享日常很舒服！",
    "requestTime": "2026-12-14T05:50:00.000Z"
  }
]
```

#### `listSent()`
- **用途**：列出目前使用者已送出的邀請（含 `pending`、`accepted`、`declined` 與對應 `roomId`）。
- **參數**：無
- **回傳範例 JSON**：
```json
[
  {
    "id": "req-sent-1",
    "receiverId": "xiaoyu",
    "name": "小嶼",
    "personaId": "crescent-moon",
    "personaName": "隱私界線型",
    "tagId": "tag-privacy",
    "tagLabel": "隱私界線型",
    "matchScore": 90,
    "message": "你也是喜歡留一點獨處空間的人嗎？",
    "status": "pending",
    "roomId": null,
    "requestTime": "2026-12-14T04:00:00.000Z"
  }
]
```

#### `getRequestById(requestId)`
- **用途**：配對成功頁（`/match-success/:requestId`）依網址 ID 讀取對方資訊與新建立的 `roomId`。
- **參數**：`requestId: string`
- **回傳範例 JSON**：
```json
{
  "requestId": "req-recv-1",
  "roomId": "room-anan-1765692100000",
  "partnerId": "anan",
  "name": "安安",
  "myPersonaId": "green-apple",
  "myPersonaName": "共同成長型",
  "myOutfit": { "hat": "straw-hat" },
  "partnerPersonaId": "crescent-moon",
  "partnerPersonaName": "隱私界線型",
  "partnerOutfit": {},
  "matchScore": 94,
  "isSenderMe": false,
  "coinsEarned": [
    { "amount": 50, "reason": "和 安安 配對成功", "type": "match" }
  ]
}
```

#### `acceptInvite(requestId)`
- **用途**：接受收到的邀請。將 `matchrequest.status` 改為 `'accepted'`、寫入 `end_time`，自動建立一筆 `chatroom`，並將邀請的 `icebreaker_message` 寫入為該聊天室的第一則 `message`。
- **副作用（後端執行）**：
  - **寄件人與收件人雙方都發 `+50`**，各自寫入 `coin_ledger`（各自的 `sourceKey = match:<對方id>`，同一對象只給一次），並同步更新各自的 `user.coins`。
  - **雙方各自判斷是否首次達成 `ach-first-match`（解鎖第一個聊天室）**，達成者各自寫入 `EARNS`、寫入 `coin_ledger`（`+40`，`sourceKey: achievement:ach-first-match`），並同步更新 `user.coins`。
  - *（註：目前前端假後端僅模擬登入者「我」這一方的入帳，正式後端需同時處理雙方。）*
- **參數**：`requestId: string`
- **回傳範例 JSON**：
```json
{
  "requestId": "req-recv-1",
  "roomId": "room-anan-1765692100000",
  "coinsEarned": [
    { "amount": 50, "reason": "和 安安 配對成功", "type": "match" },
    { "amount": 40, "reason": "達成成就：解鎖第一個聊天室", "type": "achievement" }
  ]
}
```

#### `declineInvite(requestId)`
- **用途**：婉拒收到的邀請，將 `matchrequest.status` 改為 `'declined'` 並寫入 `end_time`。
- **參數**：`requestId: string`
- **回傳**：`Promise<{ requestId: string }>`

---

### 4. `friendsApi`（`src/data/api/friendsApi.js`）

對應資料表：`matchrequest`（`status = 'accepted'`）、`chatroom`、`user`、`gets`、`per_tag`

#### `listFriends()`
- **用途**：列出所有已配對成功的好友，附帶對應的 `roomId`。
- **參數**：無
- **回傳範例 JSON**：
```json
[
  {
    "userId": "xiaoyan",
    "name": "小言",
    "city": "台北市",
    "personaId": "cookie",
    "personaName": "長期承諾型",
    "requestId": "req-accepted-1",
    "roomId": "room-xiaoyan",
    "matchedAt": "2026-12-12T08:00:00.000Z"
  }
]
```

---

### 5. `chatApi`（`src/data/api/chatApi.js`）

對應資料表：`chatroom`、`message`、`matchrequest`、`user`、`gets`、`per_tag`、`calculate`

#### `listRooms()`
- **用途**：列出目前使用者的所有聊天室，附帶最後一則訊息、ISO 時間與對方代表角色資訊，依最新訊息時間降冪排序。
- **參數**：無
- **回傳範例 JSON**（`avatarBg` 由前端推導；時間僅回 ISO 字串）：
```json
[
  {
    "id": "room-xiaoyan",
    "requestId": "req-accepted-1",
    "partnerId": "xiaoyan",
    "name": "小言",
    "personaId": "cookie",
    "personaName": "長期承諾型",
    "partnerOutfit": {},
    "matchScore": 93,
    "lastMessage": "我找到一間很安靜的咖啡店 ☕ 也許下次可以各自帶一本書。",
    "lastTimeIso": "2026-12-14T01:41:00.000Z"
  }
]
```

#### `getRoom(roomId)`
- **用途**：聊天室頁（`/chat/:id`）讀取標頭資訊（對方名稱、代表角色與穿搭、契合度、當初破冰的標籤名稱）。
- **參數**：`roomId: string`
- **回傳範例 JSON**：
```json
{
  "id": "room-xiaoyan",
  "requestId": "req-accepted-1",
  "partnerId": "xiaoyan",
  "name": "小言",
  "personaId": "cookie",
  "personaName": "長期承諾型",
  "partnerOutfit": {},
  "matchScore": 93,
  "tagLabel": "長期承諾型"
}
```

#### `listMessages(roomId)`
- **用途**：讀取指定聊天室的歷史訊息，依 `sendTime` 升冪排序。
- **參數**：`roomId: string`
- **回傳範例 JSON**（時間僅回 ISO 字串）：
```json
[
  {
    "id": "msg-1",
    "roomId": "room-xiaoyan",
    "userId": "xiaoyan",
    "from": "them",
    "text": "我也嚮往穩定的關係，從日常的小事開始認識吧。",
    "sendTime": "2026-12-14T01:30:00.000Z"
  }
]
```

#### `sendMessage(roomId, text)`
- **用途**：在指定聊天室發送一則訊息（限 1–200 字，需驗證目前使用者為該聊天室成員）。
- **參數**：`roomId: string`, `text: string`
- **回傳範例 JSON**：同 `listMessages` 單筆結構（`from: "me"`）。

---

### 6. `quizApi`（`src/data/api/quizApi.js`）

對應資料表：`quiz`、`question`、`option`、`per_tag`、`gets`（**需補 `quiz_id` 與 `(user_id, quiz_id)` 唯一**）、`calculate`、**`ACHIEVEMENT`、`EARNS`、`coin_ledger`（需要新增）**

#### `listQuizzes()`
- **用途**：測驗總覽頁讀取全部測驗，並附上目前使用者是否已完成、實際題數與對應結果標籤。
- **備註**：預估時間（`duration`）由前端依 `questionsCount` 自行換算（每題 15 秒、無條件進位到分鐘），後端不需回傳。
- **參數**：無
- **回傳範例 JSON**：
```json
[
  {
    "id": "intimacy",
    "index": 1,
    "code": "QUIZ 01",
    "title": "親密關係與承諾價值",
    "shortTitle": "親密關係與承諾",
    "category": "intimacy",
    "subtitle": "你理想中的親密，會是什麼模樣？",
    "questionsCount": 5,
    "personaId": "cookie",
    "fourPersonas": ["cookie", "ladybug", "star", "green-apple"],
    "completed": true,
    "resultPersonaTagId": "tag-growth",
    "resultPersonaId": "green-apple",
    "resultPersonaName": "共同成長型",
    "completedAt": "2026-12-02T10:00:00.000Z"
  }
]
```

#### `getQuiz(quizId)`
- **用途**：測驗開場頁與答題頁讀取單份測驗詳情，含排序後的 `questions` 與每題的 `options`。
- **參數**：`quizId: string`
- **回傳範例 JSON**：
```json
{
  "id": "intimacy",
  "title": "親密關係與承諾價值",
  "questions": [
    {
      "id": "q-int-1",
      "quizId": "intimacy",
      "order": 1,
      "text": "如果要開始一段認真的戀愛關係，你最希望兩個人先做到什麼？",
      "options": [
        { "id": "opt-int-1a", "text": "確認彼此都願意，認真經營長久的關係。", "personaTagId": "tag-commitment" },
        { "id": "opt-int-1b", "text": "對關係的忠誠與界線，有明確的共識。", "personaTagId": "tag-loyalty" }
      ]
    }
  ]
}
```

#### `submitQuiz(quizId, answers)`
- **用途**：提交作答結果，統計得票最高的 `per_tag`，寫入或覆蓋 `gets` 表中 `(me, quizId)` 的紀錄；若目前沒有代表角色，或重做測驗覆蓋了原本的代表角色，同步更新 `user.primary_persona_tag_id`。
- **副作用（後端執行）**：
  - 每份測驗首次完成時，寫入 `coin_ledger`（`+80`，`sourceKey: quiz:<quizId>`，重做不重複給）並同步更新 `user.coins`。
  - 若達成「完成第一份價值觀測驗」，寫入 `EARNS`、寫入 `coin_ledger`（`+20`，`sourceKey: achievement:ach-first-quiz`）並同步更新 `user.coins`。
- **參數**：
  - `quizId: string`
  - `answers: Record<questionId, optionId>`
- **回傳範例 JSON**：
```json
{
  "quizId": "intimacy",
  "personaTagId": "tag-growth",
  "personaId": "green-apple",
  "personaName": "共同成長型",
  "coinsEarned": [
    { "amount": 80, "reason": "完成「親密關係與承諾」測驗", "type": "quiz" },
    { "amount": 20, "reason": "達成成就：完成第一份價值觀測驗", "type": "achievement" }
  ],
  "rewardAlreadyClaimed": false
}
```

#### `getResult(quizId)`
- **用途**：測驗解鎖頁與完整結果報告頁讀取目前使用者在該份測驗的結果人格、完成日期、4 個人格的光譜分數（待資料庫於 `quiz_fills` 補上 `scores` 欄位；未提供時前端顯示 `—%` 與待提供提示），以及從 `calculate` 表查詢同一份測驗中與自己人格契合度最高的前 3 個人格（查詢時兩個人格編號小的在前）。
- **參數**：`quizId: string`
- **回傳範例 JSON**：
```json
{
  "quiz": { "id": "intimacy", "title": "親密關係與承諾價值" },
  "resultTag": {
    "id": "tag-growth",
    "name": "共同成長型",
    "description": "相信好的關係不是找到完美的人，而是陪彼此慢慢成為更喜歡的自己。",
    "personaId": "green-apple"
  },
  "topMatches": [
    {
      "id": "ayang",
      "name": "阿楊",
      "personaId": "ladybug",
      "personaName": "忠誠共識型",
      "matchScore": 94
    }
  ],
  "completedAt": "2026-12-02T10:00:00.000Z"
}
```

#### `listUnlockedPersonas()`
- **用途**：人格圖鑑頁、更衣室與「我的」頁讀取目前使用者已解鎖的人格清單（來自 `gets` join `per_tag` 與各人格的 `EQUIPS` 穿搭），依完成時間降冪排序。
- **參數**：無
- **回傳範例 JSON**（`variant` 由前端依角色對應表推導）：
```json
{
  "unlockedPersonaIds": ["green-apple", "octopus", "peach"],
  "unlockedTags": [
    {
      "id": "tag-growth",
      "name": "共同成長型",
      "quizId": "intimacy",
      "personaId": "green-apple",
      "outfit": {
        "hat": "straw-hat",
        "eyes": "round-glasses"
      }
    }
  ]
}
```

---

### 7. `wardrobeApi`（`src/data/api/wardrobeApi.js`）

對應資料表：**`OWNS`、`EQUIPS`、`ITEM`（皆需要新增）**

#### `listOwned()`
- **用途**：列出目前使用者已擁有的配件 `itemId`（`code`）清單。
- **參數**：無
- **回傳範例 JSON**：
```json
["straw-hat", "round-glasses", "daisy", "striped-scarf", "canvas-shoes", "white-socks", "camera-prop"]
```

#### `getOutfit(personaTagId)`
- **用途**：取得指定人格角色目前的穿戴對應表（`slot -> itemId`）。
- **參數**：`personaTagId: string`（如 `'tag-growth'`）
- **回傳範例 JSON**：
```json
{
  "hat": "straw-hat",
  "eyes": "round-glasses",
  "shoes": "canvas-shoes",
  "hand": "camera-prop"
}
```

#### `equip(personaTagId, slot, itemId)`
- **用途**：替指定人格在指定部位穿戴配件。後端需驗證使用者在 `OWNS` 擁有該 `itemId`；若該 `(user, personaTagId, slot)` 已有舊配件則取代之。
- **參數**：`personaTagId: string`, `slot: string`, `itemId: string`
- **回傳範例 JSON**：更新後的 `Record<slot, itemId>`（同 `getOutfit`）。

#### `unequip(personaTagId, slot)`
- **用途**：卸下指定人格在該部位的配件。
- **參數**：`personaTagId: string`, `slot: string`
- **回傳範例 JSON**：更新後的 `Record<slot, itemId>`（同 `getOutfit`）。

---

### 8. `shopApi`（`src/data/api/shopApi.js`）

對應資料表：**`ITEM`、`OWNS`、`coin_ledger`（皆需要新增）**、`user`（**`coins` 欄位需要新增**）

#### `listShopItems()`
- **用途**：取得商店配件清單，每件附上目前使用者是否已擁有（`owned: boolean`）。配件的 SVG 圖檔與前端錨點配置仍保留於前端 `design-system/data/wardrobe.js`，後端只需回傳 `id`（`code`）、價格與 `owned` 狀態即可合併。
- **參數**：無
- **回傳範例 JSON**：
```json
[
  {
    "id": "beret",
    "name": "貝雷帽",
    "category": "帽子",
    "price": 110,
    "owned": false
  }
]
```

#### `buyItem(itemId)`
- **用途**：購買配件。後端需在單一交易（Transaction）內檢查：未重複擁有、`user.coins >= item.price` → 寫入 `coin_ledger` 負數紀錄（`-price`，`sourceKey: purchase:<itemId>`）並同步更新 `user.coins` → 寫入 `OWNS`。若餘額不足或已擁有則回傳錯誤。
- **參數**：`itemId: string`
- **回傳範例 JSON**：
```json
{
  "itemId": "beret",
  "coins": 170,
  "ownedIds": ["straw-hat", "round-glasses", "daisy", "striped-scarf", "canvas-shoes", "white-socks", "camera-prop", "beret"]
}
```

---

### 9. `achievementsApi`（`src/data/api/achievementsApi.js`）

對應資料表：**`ACHIEVEMENT`、`EARNS`、`coin_ledger`（皆需要新增）**、`user`（**`coins` 欄位需要新增**）

#### `listAchievements()`
- **用途**：列出所有成就與目前使用者的達成狀態。
- **達成觸發規則**（皆由後端在對應事件交易內寫入 `EARNS`、寫入 `coin_ledger`（`sourceKey: achievement:<id>`）並同步更新 `user.coins`，同一 `(user_id, achievement_id)` 不可重複領取）：
  1. `ach-first-quiz`（完成第一份價值觀測驗，+20 幣）：首次寫入 `gets` 時觸發（加上測驗本身的 +80，首測合計 +100）。
  2. `ach-first-invite`（送出第一則破冰邀請，+30 幣）：首次送出 `matchrequest` 時觸發。
  3. `ach-first-match`（解鎖第一個聊天室，+40 幣）：首次 `matchrequest` 成為 `accepted` 並建立 `chatroom` 時觸發（雙方各自判斷）。
- **參數**：無
- **回傳範例 JSON**：
```json
[
  {
    "id": "ach-first-quiz",
    "name": "完成第一份價值觀測驗",
    "description": "探索你的第一個戀愛價值觀維度",
    "rewardCoins": 20,
    "earned": true,
    "earnedTime": "2026-12-02T10:00:00.000Z",
    "progress": "1 / 1"
  },
  {
    "id": "ach-first-invite",
    "name": "送出第一則破冰邀請",
    "description": "對一位同頻對象發出你的第一句打招呼",
    "rewardCoins": 30,
    "earned": false,
    "earnedTime": null,
    "progress": "0 / 1"
  }
]
```
