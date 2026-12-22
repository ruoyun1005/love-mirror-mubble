import { useCallback, useEffect, useState } from 'react';
import {
  acceptInvite as acceptInviteApi,
  declineInvite as declineInviteApi,
  listReceived,
  listSent,
  sendInvite as sendInviteApi,
} from '../data/api/invitesApi';
import { subscribe } from '../data/mock/mockBackend';

/**
 * 管理配對邀請匣（收到／已送出）資料與操作
 */
export function useInvites() {
  const [status, setStatus] = useState('loading');
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setStatus('loading');
      setError('');
    }
    try {
      const [recList, sentList] = await Promise.all([listReceived(), listSent()]);
      setReceived(recList);
      setSent(sentList);
      setStatus('ready');
    } catch (err) {
      setError(err?.message || '載入邀請資料失敗');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
    return subscribe(() => {
      load({ silent: true });
    });
  }, [load]);

  const accept = useCallback(
    async (requestId) => {
      const res = await acceptInviteApi(requestId);
      setReceived((prev) => prev.filter((item) => item.id !== requestId));
      load({ silent: true });
      return res;
    },
    [load],
  );

  const decline = useCallback(
    async (requestId) => {
      await declineInviteApi(requestId);
      setReceived((prev) => prev.filter((item) => item.id !== requestId));
      load({ silent: true });
    },
    [load],
  );

  const sendInvite = useCallback(
    async (toUserId, payload) => {
      const res = await sendInviteApi(toUserId, payload);
      load({ silent: true });
      return res;
    },
    [load],
  );

  return {
    status,
    received,
    sent,
    error,
    reload: load,
    accept,
    decline,
    sendInvite,
  };
}
