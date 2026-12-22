# 戀愛魔鏡泡泡 Love Mirror Bubble

用心理測驗認識自己、再用價值觀配對的交友網站。使用者完成 5 份價值觀測驗，解鎖 20 種人格角色，系統依契合度推薦對象；雙方同意配對後才能聊天。

資料庫課程期末專題，第十組：羅如妘、陳芸巧、王語彤、江牧融

網站：https://bubblove.bubblove.workers.dev （登入頁可以直接使用示範帳號）

## 主要功能
- 心理測驗：5 份測驗、20 種人格，完整結果報告與角色圖鑑
- 探索推薦：依契合度與測驗主題篩選
- 破冰邀請與配對：對方接受後才建立聊天室
- 即時聊天
- 更衣室與商店：用泡泡幣購買配件，替角色換裝
- 成就與泡泡幣獎勵

## 使用技術
- 前端：React 19、Vite、Tailwind CSS v4、React Router v7
- 後端：Supabase（PostgreSQL、Auth、Realtime、RLS）
- 部署：Cloudflare Workers

## 專案結構
- `src/pages/`：頁面
- `src/components/`、`src/design-system/`：共用元件、角色與配件
- `src/hooks/`、`src/data/api/`：頁面的資料流程，整理 API 資料給畫面使用
- `src/api/`：呼叫 Supabase（資料表查詢、RPC、即時訂閱）
- `db/`：資料表、索引、函式、觸發器、RLS 與初始資料，說明見 `db/README.md`

## 在本機執行
1. 安裝相依套件：
```bash
npm install
```
2. 複製 `.env.example` 為 `.env`，填入 Supabase 的網址與 anon key。
3. 啟動開發伺服器：
```bash
npm run dev
```

要建立自己的資料庫，請依 `db/README.md` 的順序執行 SQL。
