import { supabase } from './supabaseClient';
import { fail, ptagIdByCode, requireUserId } from './helpers';
import type { achievement, outfit_slot, owned_item, shop_item, slot } from './types';

/**
 * 更衣室、商店、成就（第二階段）
 * 依語彤 12/16 的設計：item、owns、equips、achievement、earns、coin_ledger
 * 這幾張表建好之前，這裡的函式會回傳「找不到資料表」的錯誤
 */

/**
 * 商店：所有配件，以及自己是否已擁有
 */
export async function listShopItems(): Promise<shop_item[]> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('item')
    .select('item_id, code, name, slot, price, owns(user_id)')
    .eq('owns.user_id', userId)
    .order('item_id');
  if (error) fail(error);
  return (data ?? []).map((i: any) => ({
    item_id: i.item_id,
    code: i.code,
    name: i.name,
    slot: i.slot as slot,
    price: i.price,
    is_owned: (i.owns ?? []).length > 0,
  }));
}

/**
 * 購買配件：資料庫函數檢查金幣夠不夠、沒擁有過，再一次寫入 owns、coin_ledger 並扣 profile.coins
 * rpc：buy_item(p_item_code text) RETURNS int（購買後的金幣餘額）
 */
export async function buyItem(itemCode: string): Promise<number> {
  const { data, error } = await supabase.rpc('buy_item', { p_item_code: itemCode });
  if (error) fail(error);
  return data as number;
}

/**
 * 自己擁有的配件
 */
export async function listOwned(): Promise<owned_item[]> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('owns')
    .select('owned_time, item(item_id, code, name, slot)')
    .eq('user_id', userId)
    .order('owned_time');
  if (error) fail(error);
  return (data ?? []).map((o: any) => ({
    item_id: o.item.item_id,
    code: o.item.code,
    name: o.item.name,
    slot: o.item.slot as slot,
    owned_time: o.owned_time,
  }));
}

/**
 * 某個人格目前的穿搭：每個部位穿哪件配件
 */
export async function getOutfit(ptagCode: string): Promise<outfit_slot[]> {
  const userId = await requireUserId();
  const ptagId = await ptagIdByCode(ptagCode);
  const { data, error } = await supabase
    .from('equips')
    .select('slot, item_id')
    .eq('user_id', userId)
    .eq('ptag_id', ptagId);
  if (error) fail(error);
  const rows = data ?? [];
  if (rows.length === 0) return [];

  // equips 只存 item_id，換成前端用的配件代碼
  const { data: items, error: itemError } = await supabase
    .from('item')
    .select('item_id, code')
    .in('item_id', rows.map((r: any) => r.item_id));
  if (itemError) fail(itemError);
  const codeOf = new Map((items ?? []).map((i: any) => [i.item_id, i.code]));
  return rows.map((r: any) => ({ slot: r.slot as slot, item_code: codeOf.get(r.item_id) }));
}

/**
 * 幫某個人格穿上一件配件（同部位原本的會被換掉）；函數檢查人格已解鎖、配件已擁有、部位相符
 * rpc：equip_item(p_ptag_code text, p_slot text, p_item_code text) RETURNS void
 */
export async function equip(ptagCode: string, slotCode: slot, itemCode: string): Promise<void> {
  const { error } = await supabase.rpc('equip_item', {
    p_ptag_code: ptagCode,
    p_slot: slotCode,
    p_item_code: itemCode,
  });
  if (error) fail(error);
}

/**
 * 脫下某個人格某個部位的配件
 * SQL：DELETE FROM equips WHERE user_id = <自己> AND ptag_id = <id> AND slot = <部位>;
 */
export async function unequip(ptagCode: string, slotCode: slot): Promise<void> {
  const userId = await requireUserId();
  const ptagId = await ptagIdByCode(ptagCode);
  const { error } = await supabase
    .from('equips')
    .delete()
    .eq('user_id', userId)
    .eq('ptag_id', ptagId)
    .eq('slot', slotCode);
  if (error) fail(error);
}

/**
 * 成就清單，以及自己達成的時間（沒達成為 null）
 */
export async function listAchievements(): Promise<achievement[]> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('achievement')
    .select('achievement_id, code, name, description, reward_coins, earns(user_id, earned_time)')
    .eq('earns.user_id', userId)
    .order('achievement_id');
  if (error) fail(error);
  return (data ?? []).map((a: any) => ({
    achievement_id: a.achievement_id,
    code: a.code,
    name: a.name,
    description: a.description,
    reward_coins: a.reward_coins,
    earned_time: a.earns?.[0]?.earned_time ?? null,
  }));
}
