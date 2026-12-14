import { useCallback, useEffect, useState } from 'react';
import {
  equip as equipApi,
  getActivePersonaTagId,
  getOutfit,
  listOwned,
  setActivePersonaTagId,
  unequip as unequipApi,
} from '../data/api/wardrobeApi';
import { subscribe } from '../data/mock/mockBackend';

/**
 * 管理目前使用者的已擁有配件、指定人格穿搭與最近選擇的更衣室人格
 */
export function useWardrobe(personaTagId) {
  const [status, setStatus] = useState('loading');
  const [ownedIds, setOwnedIds] = useState([]);
  const [outfit, setOutfit] = useState({});
  const [activePersonaTagId, setActiveTagIdState] = useState(null);
  const [error, setError] = useState('');
  const [savingSlot, setSavingSlot] = useState(null);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setStatus('loading');
        setError('');
      }
      try {
        const [owned, activeTag, currentOutfit] = await Promise.all([
          listOwned(),
          getActivePersonaTagId(),
          personaTagId ? getOutfit(personaTagId) : Promise.resolve({}),
        ]);
        setOwnedIds(owned);
        setActiveTagIdState(activeTag);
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
    return subscribe(() => {
      load({ silent: true });
    });
  }, [load]);

  const equip = useCallback(
    async (slot, itemId) => {
      if (!personaTagId) return {};
      setSavingSlot(slot);
      try {
        const nextOutfit = await equipApi(personaTagId, slot, itemId);
        setOutfit(nextOutfit);
        return nextOutfit;
      } finally {
        setSavingSlot(null);
      }
    },
    [personaTagId],
  );

  const unequip = useCallback(
    async (slot) => {
      if (!personaTagId) return {};
      setSavingSlot(slot);
      try {
        const nextOutfit = await unequipApi(personaTagId, slot);
        setOutfit(nextOutfit);
        return nextOutfit;
      } finally {
        setSavingSlot(null);
      }
    },
    [personaTagId],
  );

  const selectActivePersona = useCallback(async (tagId) => {
    const saved = await setActivePersonaTagId(tagId);
    setActiveTagIdState(saved);
    return saved;
  }, []);

  return {
    status,
    ownedIds,
    outfit,
    activePersonaTagId,
    error,
    savingSlot,
    reload: load,
    equip,
    unequip,
    selectActivePersona,
  };
}
