import { useCallback, useEffect, useState } from 'react';
import { buyItem as buyItemApi, listShopItems } from '../data/api/shopApi';
import { onDataChange } from '../data/api/syncBus';

/**
 * 讀取並訂閱造型商店商品與購買操作
 */
export function useShop() {
  const [status, setStatus] = useState('loading');
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [buyingId, setBuyingId] = useState(null);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setStatus('loading');
      setError('');
    }
    try {
      const data = await listShopItems();
      setItems(data);
      setStatus('ready');
    } catch (err) {
      setError(err?.message || '載入商店資料失敗');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
    return onDataChange(() => {
      load({ silent: true });
    });
  }, [load]);

  const buyItem = useCallback(async (itemId) => {
    setBuyingId(itemId);
    try {
      const result = await buyItemApi(itemId);
      setItems((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, owned: true } : item)),
      );
      return result;
    } finally {
      setBuyingId(null);
    }
  }, []);

  return {
    status,
    items,
    error,
    buyingId,
    reload: load,
    buyItem,
  };
}
