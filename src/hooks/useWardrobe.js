import { useCallback, useEffect, useState } from 'react';
import {
  equip as equipApi,
  getOutfit,
  listOwned,
  unequip as unequipApi,
} from '../data/api/wardrobeApi';
import { onDataChange } from '../data/api/syncBus';

/**
 * 管理目前使用者的已擁有配件與指定人格穿搭（資料來源：Supabase）
 * 支援樂觀更新，寫入失敗時自動還原成點擊前的狀態並拋出資料庫錯誤
 */
export function useWardrobe(personaTagId) {
  const [status, setStatus] = useState('loading');
  const [ownedIds, setOwnedIds] = useState([]);
  const [outfit, setOutfit] = useState({});
  const [error, setError] = useState('');
  const [savingSlot, setSavingSlot] = useState(null);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setStatus('loading');
        setError('');
      }
      try {
        const [owned, currentOutfit] = await Promise.all([
          listOwned(),
          personaTagId ? getOutfit(personaTagId) : Promise.resolve({}),
        ]);
        setOwnedIds(owned);
        setOutfit(currentOutfit);
        setStatus('ready');
      } catch (err) {
        setError(err?.message || '載入更衣室資料失敗');
        setStatus('error');
      }
    },
    [personaTagId],
  );

  useEffect(() => {
    load();
    return onDataChange(() => {
      load({ silent: true });
    });
  }, [load]);

  const equip = useCallback(
    async (slot, itemId) => {
      if (!personaTagId) return {};
      const prevOutfit = outfit;
      setSavingSlot(slot);
      setOutfit((curr) => ({ ...curr, [slot]: itemId }));
      try {
        const nextOutfit = await equipApi(personaTagId, slot, itemId);
        setOutfit(nextOutfit);
        return nextOutfit;
      } catch (err) {
        setOutfit(prevOutfit);
        throw err;
      } finally {
        setSavingSlot(null);
      }
    },
    [personaTagId, outfit],
  );

  const unequip = useCallback(
    async (slot) => {
      if (!personaTagId) return {};
      const prevOutfit = outfit;
      setSavingSlot(slot);
      setOutfit((curr) => {
        const next = { ...curr };
        delete next[slot];
        return next;
      });
      try {
        const nextOutfit = await unequipApi(personaTagId, slot);
        setOutfit(nextOutfit);
        return nextOutfit;
      } catch (err) {
        setOutfit(prevOutfit);
        throw err;
      } finally {
        setSavingSlot(null);
      }
    },
    [personaTagId, outfit],
  );

  return {
    status,
    ownedIds,
    outfit,
    error,
    savingSlot,
    reload: load,
    equip,
    unequip,
  };
}
