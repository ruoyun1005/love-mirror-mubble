# 戀愛魔鏡泡泡 · Design System 使用規範

本設計系統對應 Figma 設計稿 `00 設計系統 · Aurora & characters`（node `65:275`）與專案內 Aurora 頁面規格（iPhone 18 Pro · `402 × 874`），提供全專案共用的 Design Tokens、樣式表、SVG 素材與可重複使用的 React 元件。

---

## 1. 核心原則

1. **單一入口匯入**：所有頁面統一從 `src/design-system` 匯入元件、Tokens 與角色資料，避免在個別頁面重複撰寫色碼、圓角或按鈕樣式。
2. **禁止硬編碼色值與字級**：優先使用 Tailwind v4 語意化 class（如 `bg-canvas`、`text-primary`、`rounded-card`、`text-h2`）或 `tokens` 物件。
3. **禁止臨時外部圖片 URL**：所有角色 SVG、Icon 與插圖均已下載至 `src/assets/`，透過模組匯入使用。
4. **紙娃娃疊圖規範**：所有角色呈現一律使用 `<PersonaCanvas />`，維持 1:1 畫布比例與固定 7 層透明疊圖順序：
   `背景 < 身體 < 下身 < 上衣 < 臉部 < 帽子 < 手持物品`。

---

## 2. Design Tokens 一覽

定義於 `src/styles/tokens.css`（CSS Variables 與 Tailwind `@theme`）及 `src/design-system/tokens/index.js`（JS 物件）。

### 色彩（Color Tokens）

| Token | Hex | Tailwind Class | 用途 |
| --- | --- | --- | --- |
| `Canvas` | `#F8F9FC` | `bg-canvas` | 頁面底色 |
| `White` | `#FFFFFF` | `bg-white` | 卡片、輸入框、次要按鈕底色 |
| `Primary` | `#4F46E5` | `bg-primary` / `text-primary` | 主要 CTA、選取狀態、品牌強調 |
| `Teal` | `#0D9488` | `text-teal` | 高契合度徽章、正向指標 |
| `Purple` | `#7C3AED` | `text-purple` | 薰衣草標籤文字、品牌漸層終點 |
| `Ink` | `#111827` | `text-ink` | 主標題、主要內容文字 |
| `Muted` | `#4B5563` | `text-muted` | 內文、副標題、欄位標籤 |
| `Hint` | `#6B7280` | `text-hint` | Placeholder、提示與次要說明 |
| `Line` | `#E5E7EB` | `border-line` | 邊框、分隔線 |
| `Aurora` | `#EEF2FF` | `bg-aurora` | 選取 Chip、Banner 底色、極光基底 |
| `Blue` | `#E0F2FE` | `bg-blue` | 柔和藍標籤 / 舞台底色 |
| `Lavender` | `#EDE9FE` | `bg-lavender` | 薰衣草標籤 / 角色舞台底色 |
| `Mint` | `#DCFCE7` | `bg-mint` | 薄荷綠標籤 / 成長類型色調 |
| `Peach` | `#FFEDD5` | `bg-peach` | 蜜桃橘標籤 / 溫暖類型色調 |
| `Rose` | `#FCE7F3` | `bg-rose` | 玫瑰粉標籤 / 親密類型色調 |
| `Red` | `#E0526C` | `bg-red` / `text-red` | 未讀通知、錯誤狀態、危險操作 |

### 字體與字級（Typography）

- 字體：`Noto Sans TC`（行高統一 `1.45`）
- 字級對應：`text-display`（32px）、`text-h1`（29px）、`text-h2`（24px）、`text-h3`（18px）、`text-body`（15px）、`text-sub`（13px）、`text-label`（12px）、`text-caption`（11px）、`text-micro`（10px）

### 圓角、間距與安全區

- 底部彈窗圓角：`rounded-sheet`（`32px`）
- 卡片圓角：`rounded-card`（`24px`）
- 多行輸入框圓角：`rounded-textarea`（`20px`）
- 按鈕 / Banner 圓角：`rounded-button`（`18px`）
- 輸入框圓角：`rounded-input`（`16px`）
- 膠囊圓角：`rounded-pill`（`100px`）
- 遮罩底色：`--color-backdrop`（`rgba(17, 24, 39, 0.24)` / `bg-ink/24`）
- 行動版安全區：`.safe-area-top`（`59px`）、`.safe-area-bottom`（`34px`）
- 陰影：`shadow-card`、`shadow-card-hover`、`shadow-dock`、`shadow-primary`、`shadow-float`
- 共用漸層與表面：`.bg-aurora-field`、`.bg-brand-gradient`、`.surface-glass-dock`、`.surface-card`

---

## 3. 共用元件使用範例

```jsx
import {
  SafeAreaLayout,
  TopBar,
  FloatingDock,
  Card,
  CardStage,
  BannerCard,
  CalloutBox,
  SegmentedControl,
  Button,
  Chip,
  Badge,
  Input,
  Select,
  Textarea,
  BottomSheet,
  PersonaCanvas,
  PersonaAvatar,
  Icon,
  Heading,
  Text,
} from './design-system';
```

### 按鈕（`Button`）

```jsx
<Button variant="primary" fullWidth>送出破冰邀請</Button>
<Button variant="secondary" fullWidth>稍後再說</Button>
<Button variant="primary" loading>處理中...</Button>
<Button variant="icon" aria-label="略過"><Icon name="close" size={22} /></Button>
```

### 標籤與篩選膠囊（`Chip` & `Badge`）

```jsx
<Chip selected onClick={() => setFilter('all')}>全部推薦</Chip>
<Chip variant="solid" size="sm" onClick={() => setTag('privacy')}>隱私界線型 ✓</Chip>
<Chip variant="lavender" size="sm">隱私界線型</Chip>
<Chip variant="peach" size="sm">共享互助型</Chip>
<Badge variant="match">契合度 94%</Badge>
<Badge variant="unread">2</Badge>
```

### 表單輸入框（`Input` / `Select` / `Textarea`）

```jsx
<Input
  label="帳號 · 最多 20 字"
  placeholder="輸入你的帳號"
  value={account}
  onChange={(e) => setAccount(e.target.value)}
  maxLength={20}
  showCount
  error={accountError}
/>

<Textarea
  value={message}
  onChange={(e) => setMessage(e.target.value)}
  maxLength={100}
  showCount
  active
  innerHint="針對「隱私界線型」的真誠開場"
/>
```

### 分段切換列（`SegmentedControl`）、圓底頭像（`PersonaAvatar`）與引用框（`CalloutBox`）

```jsx
<SegmentedControl
  value={tab}
  onChange={setTab}
  options={[
    { id: 'received', label: '收到的邀請', count: 2 },
    { id: 'sent', label: '已送出的邀請' },
  ]}
/>

<Card className="flex flex-col gap-3.5">
  <div className="flex items-center gap-2.5">
    <PersonaAvatar personaId="green-apple" size="md" />
    <div className="min-w-0 flex-1">
      <Heading level="h3">安安</Heading>
      <Text variant="caption">共同成長型 · 契合度 96%</Text>
    </div>
    <Text variant="caption">5 分鐘前</Text>
  </div>

  <CalloutBox label="關於你的「隱私界線型」">
    「各自充電，再一起分享」也是我的理想相處。
  </CalloutBox>

  <div className="flex gap-2.5">
    <Button variant="secondary" className="w-[76px]">婉拒</Button>
    <Button variant="primary" fullWidth>同意並解鎖聊天室</Button>
  </div>
</Card>
```

### 底部彈窗（`BottomSheet`）

```jsx
<BottomSheet
  open={isOpen}
  onClose={() => setIsOpen(false)}
  title="從一個標籤，聊起彼此。"
  subtitle="選擇一個你想開啟話題的標籤"
>
  <BannerCard tone="lavender" leading={<PersonaCanvas personaId="crescent-moon" size={60} />}>
    <p className="text-sub font-bold text-ink">傳送給 阿楊</p>
    <p className="text-caption text-purple">你們的價值觀契合度為 94%</p>
  </BannerCard>
  <Button variant="primary" fullWidth>送出破冰邀請 ✦</Button>
</BottomSheet>
```

### 角色紙娃娃畫布（`PersonaCanvas`）

支援全部 20 種人格（`cookie`、`ladybug`、`star`、`green-apple`、`octopus`、`cheese-wedge`、`bear`、`arrow`、`squirrel`、`peach`、`cube`、`sun`、`capybara`、`rocket`、`avocado`、`crab`、`bluebird`、`heart`、`crescent-moon`、`fox`）：

```jsx
<PersonaCanvas
  personaId="crescent-moon"
  size={192}
  layers={{
    background: null,
    bottom: null,
    top: topOverlayUrl,
    face: null,
    hat: hatOverlayUrl,
    handheld: null,
  }}
/>
```

### 卡片與舞台（`Card` / `CardStage` / `BannerCard`）

```jsx
<Card padding="none">
  <CardStage tone="lavender" badge={<Badge variant="match">契合度 94%</Badge>}>
    <PersonaCanvas personaId="crescent-moon" size={192} />
  </CardStage>
  <div className="p-5 flex flex-col gap-2">
    <Heading level="h2">阿楊</Heading>
    <Text variant="sub">喜歡一起散步，也珍惜各自發呆的時間。</Text>
  </div>
</Card>
```

---

## 4. 新增頁面檢查清單

開發新頁面時，請依序確認：
- [ ] 是否使用 `<SafeAreaLayout>` 包裹頁面並保留安全區？
- [ ] 所有按鈕、輸入框、卡片、標籤、徽章是否優先使用 `src/design-system`？
- [ ] 所有顏色與字級是否皆來自 Design Tokens（無額外自定義色碼）？
- [ ] 角色顯示是否使用 `<PersonaCanvas>` 並遵循 7 層疊圖順序？
