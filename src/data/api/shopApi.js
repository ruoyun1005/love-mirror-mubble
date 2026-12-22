import * as supabaseWardrobe from '../../api/wardrobe';
import { CATALOG_ITEMS } from '../../design-system/data/wardrobe';
import { emitDataChange } from './syncBus';
import { listOwned } from './wardrobeApi';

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
 * 購買配件（呼叫 Supabase buy_item RPC，完成後重讀資料庫擁有清單並通知商店／更衣室／我的頁同步）
 * @param {string} itemId
 * @returns {Promise<{ itemId: string, coins: number, ownedIds: string[] }>}
 */
export async function buyItem(itemId) {
  const remainingCoins = await supabaseWardrobe.buyItem(itemId);
  const ownedIds = await listOwned();
  emitDataChange('shop');

  return {
    itemId,
    coins: remainingCoins,
    ownedIds,
  };
}
