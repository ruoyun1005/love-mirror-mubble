import { supabase } from '../../api/supabaseClient';

/**
 * 批次查詢多位對象「代表角色」的穿搭（只做 SELECT，不逐人查詢）。
 *
 * @param {Array<{ userId?: string | null, tagCode?: string | null }>} pairs
 * @returns {Promise<Map<string, Record<string, string>>>}
 *   以 userId 為 key，值為 { [slot]: itemCode }；查詢失敗或無資料時回傳空 Map，避免影響頁面顯示。
 */
export async function getPartnerOutfits(pairs) {
  const result = new Map();
  if (!Array.isArray(pairs) || pairs.length === 0) {
    return result;
  }

  try {
    // 整理有效的 (userId -> tagCode) 對應
    const tagCodeByUser = new Map();
    for (const pair of pairs) {
      if (pair?.userId && pair?.tagCode) {
        tagCodeByUser.set(pair.userId, pair.tagCode);
      }
    }

    if (tagCodeByUser.size === 0) {
      return result;
    }

    const uniqueUserIds = [...tagCodeByUser.keys()];
    const uniqueTagCodes = [...new Set(tagCodeByUser.values())];

    // 1. 一次查完所有 tagCode 對應的 ptag_id，以及所有使用者的 equips
    const [
      { data: tagRows, error: tagError },
      { data: equipRows, error: equipError },
    ] = await Promise.all([
      supabase.from('per_tag').select('ptag_id, code').in('code', uniqueTagCodes),
      supabase
        .from('equips')
        .select('user_id, ptag_id, slot, item_id')
        .in('user_id', uniqueUserIds),
    ]);

    if (tagError || equipError || !Array.isArray(tagRows) || !Array.isArray(equipRows)) {
      return result;
    }

    const ptagIdByCode = new Map(tagRows.map((t) => [t.code, t.ptag_id]));

    // 2. 只保留每位對象「代表角色」的穿搭列
    const matchedEquips = [];
    for (const row of equipRows) {
      const targetTagCode = tagCodeByUser.get(row.user_id);
      const targetPtagId = targetTagCode ? ptagIdByCode.get(targetTagCode) : undefined;
      if (targetPtagId != null && row.ptag_id === targetPtagId && row.slot && row.item_id != null) {
        matchedEquips.push(row);
      }
    }

    if (matchedEquips.length === 0) {
      return result;
    }

    // 3. 一次查完所有用到的 item_id 對應的 item.code
    const uniqueItemIds = [...new Set(matchedEquips.map((e) => e.item_id))];
    const { data: itemRows, error: itemError } = await supabase
      .from('item')
      .select('item_id, code')
      .in('item_id', uniqueItemIds);

    if (itemError || !Array.isArray(itemRows)) {
      return result;
    }

    const itemCodeById = new Map(itemRows.map((i) => [i.item_id, i.code]));

    // 4. 組裝成 Map<userId, { [slot]: itemCode }>
    for (const row of matchedEquips) {
      const itemCode = itemCodeById.get(row.item_id);
      if (!itemCode) continue;
      let outfit = result.get(row.user_id);
      if (!outfit) {
        outfit = {};
        result.set(row.user_id, outfit);
      }
      outfit[row.slot] = itemCode;
    }

    return result;
  } catch {
    return new Map();
  }
}
