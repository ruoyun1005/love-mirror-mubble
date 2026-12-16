/**
 * 約定的資料型別：src/api 的函式一律回傳這些形狀
 *
 * id 的規則
 *   使用者：uuid 字串（auth.users 的 id）
 *   測驗、人格、配件：前端用文字代碼辨識（code，例如 'intimacy'、'tag-privacy'、'beret'），
 *                     同時附上資料庫的流水號（*_id）
 *   配對、聊天室、訊息：資料庫流水號
 *
 * 個人檔案
 *   my_profile       個人頁：自己的完整資料
 *   coin_entry       金幣收支紀錄
 *
 * 測驗
 *   quiz_summary     測驗導覽：每份測驗的摘要與作答狀態
 *   quiz_detail      作答頁：一份測驗的完整內容（含 question[]）
 *   question         作答頁：一道題目（含 option[]）
 *   option           作答頁：一個選項
 *   per_tag          測驗結果、人格圖鑑：人格標籤
 *
 * 推薦
 *   recommendation   首頁探索、測驗結果：推薦的使用者卡片
 *   tag_label        recommendation 裡的人格標籤
 *
 * 邀請
 *   invite           邀請匣：收到或送出的邀請
 *   invite_status    邀請狀態：'pending' | 'accepted' | 'rejected'
 *   friend           已配對的人
 *
 * 聊天
 *   chat_preview     聊天列表：每個聊天室的摘要
 *   chat_room        聊天室：基本資料
 *   message          聊天室：一則訊息
 *
 * 更衣室（第二階段）
 *   shop_item        商店：一件配件與是否已擁有
 *   owned_item       更衣室：擁有的配件
 *   outfit_slot      更衣室：某個人格某個部位穿的配件
 *   achievement      成就清單與是否達成
 */

// ===== 個人檔案 =====

export type my_profile = {
  user_id: string             // auth 的 uuid
  username: string
  gender: string
  birthdate: string           // 'YYYY-MM-DD'
  photo: string | null
  location: string
  bio: string | null
  coins: number               // 第二階段才有這個欄位，沒有時為 0
  primary_ptag_code: string | null   // 代表角色，沒設定時為 null
}

export type coin_entry = {
  ledger_id: number
  amount: number              // 正數是收入，負數是支出
  reason: string
  source_key: string | null
  created_time: string
}

// ===== 測驗 =====

export type quiz_summary = {
  quiz_id: number
  code: string
  name: string
  category: string
  description: string
  question_count: number
  is_completed: boolean
  my_tag_code: string | null  // 沒做過就是 null
}

export type option = {
  option_id: number
  seq: number
  text: string
  per_tag_code: string        // 前端算結果人格要用
}

export type question = {
  ques_id: number
  seq: number
  text: string
  options: option[]
}

export type quiz_detail = {
  quiz_id: number
  code: string
  name: string
  questions: question[]
}

export type per_tag = {
  per_tag_id: number
  code: string
  per_tagname: string
  description: string
  quiz_code: string
}

// ===== 推薦 =====

export type tag_label = {
  code: string
  per_tagname: string
}

export type recommendation_section = 'best' | 'interested'

export type recommendation = {
  user_id: string
  username: string
  photo: string | null
  bio: string | null
  location: string
  age: number | null          // 函數從 birthdate 算，不直接給生日
  score: number
  shared_quiz_count: number
  tags: tag_label[]           // 這個人的人格標籤
}

// ===== 邀請 =====

export type invite_status = 'pending' | 'accepted' | 'rejected'

export type invite = {
  match_id: number
  direction: 'received' | 'sent'   // 我收到的，還是我送出的
  partner_id: string
  partner_name: string
  partner_photo: string | null
  partner_tag_code: string | null  // 對方的代表角色
  score: number                    // 我和對方的契合分數
  status: invite_status
  icebreaker_message: string | null
  request_time: string
}

export type friend = {
  match_id: number
  user_id: string
  username: string
  photo: string | null
}

// ===== 聊天 =====

export type chat_preview = {
  room_id: number
  partner_id: string
  partner_name: string
  partner_photo: string | null
  partner_tag_code: string | null
  score: number
  last_message: string | null       // 剛開的聊天室可能還沒有訊息
  last_message_time: string | null
}

export type chat_room = {
  room_id: number
  match_id: number
  created_time: string
}

export type message = {
  message_id: number
  message_text: string
  send_time: string
  user_id: string             // 跟自己的 id 比，就知道是誰傳的
  room_id: number
}

// ===== 更衣室（第二階段） =====

export type slot =
  | 'hat' | 'flower' | 'eyes' | 'neck' | 'socks' | 'shoes' | 'hand' | 'feetItem'

export type shop_item = {
  item_id: number
  code: string
  name: string
  slot: slot
  price: number
  is_owned: boolean
}

export type owned_item = {
  item_id: number
  code: string
  name: string
  slot: slot
  owned_time: string
}

export type outfit_slot = {
  slot: slot
  item_code: string
}

export type achievement = {
  achievement_id: number
  code: string
  name: string
  description: string
  reward_coins: number
  earned_time: string | null  // 沒達成就是 null
}
