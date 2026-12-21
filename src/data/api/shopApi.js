import * as supabaseWardrobe from '../../api/wardrobe';
import { CATALOG_ITEMS } from '../../design-system/data/wardrobe';
import {
  CURRENT_USER_ID,
  getState,
  mutateState,
} from '../mock/mockBackend';

/**
 * 取得造型商店商品清單（合併 design-system 配件外觀與 Supabase item / owns 擁有狀態）
 * @returns {Promise<Array<object & { owned: boolean }>>}
 */
export async function listShopItems() {
  const dbItems = await supabaseWardrobe.listShopItems();
  const dbByCode = new Map(dbItems.map((i) => [i.code, i]));

  return CATALOG_ITEMS.map((item) => {
    const db = dbByCode.get(item.id);
    return {
      ...item,
      name: db?.name || item.name,
      price: typeof db?.price === 'number' ? db.price : item.price,
      owned: Boolean(db?.is_owned),
    };
  });
}

/**
 * 購買配件（呼叫 Supabase buy_item RPC；金幣不足或已擁有時直接回傳資料庫錯誤）
 * @param {string} itemId
 * @returns {Promise<{ itemId: string, coins: number, ownedIds: string[] }>}
 */
export async function buyItem(itemId) {
  const remainingCoins = await supabaseWardrobe.buyItem(itemId);
  const now = new Date().toISOString();

  // 更衣室穿脫目前暫維持假後端，同步寫入本地 owned 與 coins 讓更衣室與 useMe 即時連動
  mutateState((s) => {
    const alreadyInMock = s.owned.some(
      (o) => o.userId === CURRENT_USER_ID && o.itemId === itemId,
    );
    return {
      ...s,
      users: s.users.map((u) =>
        u.id === CURRENT_USER_ID ? { ...u, coins: remainingCoins } : u,
      ),
      owned: alreadyInMock
        ? s.owned
        : [...s.owned, { userId: CURRENT_USER_ID, itemId, time: now }],
    };
  });

  const ownedIds = getState()
    .owned.filter((o) => o.userId === CURRENT_USER_ID)
    .map((o) => o.itemId);

  return {
    itemId,
    coins: remainingCoins,
    ownedIds,
  };
}
