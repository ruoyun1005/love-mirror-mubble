/**
 * 輕量前端資料同步事件匯流排（取代假後端 subscribe，讓購買／換裝／設代表角色後相關頁面自動重讀 Supabase）
 */
const listeners = new Set();

export function emitDataChange(topic = 'all') {
  for (const fn of listeners) {
    try {
      fn(topic);
    } catch {
      // 單一 listener 錯誤不影響其他訂閱者
    }
  }
}

export function onDataChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
