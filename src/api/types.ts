/**
 * 約定的資料型別
 *
 * 個人檔案
 *   my_profile       個人頁：自己的完整資料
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
 *   tag_label        recommendation 裡的人格標籤（編號＋名稱）
 *
 * 邀請
 *   invite           邀請匣：收到或送出的邀請
 *   invite_status    邀請狀態：'pending' | 'accepted' | 'rejected'
 *
 * 聊天
 *   chat_preview     聊天列表：每個聊天室的摘要
 *   message          聊天室：一則訊息
 */

export type my_profile = {
  user_id: string // 因為是 auth 的 uuid
  username: string
  gender: string
  birthdate: string
  photo: string | null
  location: string
  bio: string | null
}



export type quiz_summary = {
  quiz_id: number
  name: string
  category: string
  description: string
  question_count: number      // 題數（函數算出來的）
  is_completed: boolean
  my_tag_id: number | null    // 沒做過就是 null
}

export type option = {
  option_id: number
  text: string
  per_tag_id: number          // 前端算結果人格要用
}

export type question = {
  ques_id: number
  text: string
  options: option[]
}

export type quiz_detail = {
  quiz_id: number
  name: string
  questions: question[]
}

export type per_tag = {
  per_tag_id: number
  per_tagname: string
  description: string
  quiz_id: number
}



export type tag_label = {
  per_tag_id: number
  per_tagname: string
}


export type recommendation = {
  user_id: number
  username: string
  photo: string | null
  bio: string | null
  location: string
  age: number | null          // 函數從 birthdate 算，不直接給生日
  score: number
  shared_quiz_count: number
  tags: tag_label[]           // 這個人的人格標籤
}


export type invite_status = 'pending' | 'accepted' | 'rejected'


export type invite = {
  match_id: number
  direction: 'received' | 'sent'   // 我收到的，還是我送出的
  partner_id: number
  partner_name: string
  partner_tag_id: number           // 顯示對方的人格角色用
  partner_tag_name: string
  score: number
  status: invite_status
  icebreaker_message: string
  request_time: string
}


export type chat_preview = {
  room_id: number
  partner_id: number
  partner_name: string
  partner_tag_id: number
  partner_tag_name: string
  score: number
  last_message: string | null       // 剛開的聊天室可能還沒有訊息
  last_message_time: string | null
}


export type message = {
  message_id: number
  messagetext: string
  send_time: string
  user_id: number             // 跟自己的 id 比，就知道是誰傳的
  room_id: number
}