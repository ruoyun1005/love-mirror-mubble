import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout as logoutAuth } from '../data/api/authApi';
import {
  CURRENT_USER_ID,
  devAddCoins,
  devSimulateIncomingInvite,
  devSimulateIncomingMessage,
  devSimulateResolveSentInvite,
  devToggleNoQuiz,
  getCurrentAccount,
  getState,
  resetMock,
  subscribe,
} from '../data/mock/mockBackend';

/**
 * 開發用模擬面板（僅於 import.meta.env.DEV 顯示）
 * 提供測試用的即時事件模擬與狀態切換。
 */
export function DevMockPanel() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [, setTick] = useState(0);
  const [selectedReqId, setSelectedReqId] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [customMsg, setCustomMsg] = useState('');
  const [feedback, setFeedback] = useState('');
  const [matchToast, setMatchToast] = useState('');

  useEffect(() => {
    return subscribe(() => setTick((t) => t + 1));
  }, []);

  if (!import.meta.env.DEV) return null;

  const currentAccount = getCurrentAccount();
  const state = getState();
  const me = state.users.find((u) => u.id === CURRENT_USER_ID);
  const myQuizCount = state.quizResults.filter((r) => r.userId === CURRENT_USER_ID).length;
  const isNoQuiz = myQuizCount === 0;

  const pendingSentRequests = state.requests.filter(
    (r) => r.senderId === CURRENT_USER_ID && r.status === 'pending',
  );
  const activeReqId =
    pendingSentRequests.find((r) => r.id === selectedReqId)?.id ||
    pendingSentRequests[0]?.id ||
    '';

  const roomsWithPartner = state.rooms.map((rm) => {
    const req = state.requests.find((r) => r.id === rm.requestId);
    const partnerId = req
      ? req.senderId === CURRENT_USER_ID
        ? req.receiverId
        : req.senderId
      : '';
    const partner = state.users.find((u) => u.id === partnerId);
    return { id: rm.id, partnerName: partner?.name || rm.id };
  });
  const activeRoomId =
    roomsWithPartner.find((r) => r.id === selectedRoomId)?.id ||
    roomsWithPartner[0]?.id ||
    '';

  const flash = (msg) => {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback((prev) => (prev === msg ? '' : prev));
    }, 2600);
  };

  const showMatchToast = (msg) => {
    setMatchToast(msg);
    setTimeout(() => {
      setMatchToast((prev) => (prev === msg ? '' : prev));
    }, 3500);
  };

  return (
    <>
      {matchToast && (
        <div
          role="status"
          className="fixed top-5 left-1/2 -translate-x-1/2 z-[10000] max-w-[360px] w-[calc(100%-32px)] rounded-pill bg-[#111827]/95 text-white px-5 py-3 shadow-2xl border border-amber-300/40 text-center text-sub font-bold backdrop-blur-md"
        >
          🎉 {matchToast}
        </div>
      )}
      <div className="fixed bottom-4 right-4 z-[9999] flex flex-col items-end gap-2">
      {open && (
        <div className="w-[296px] rounded-[20px] bg-[#111827]/95 text-white shadow-2xl border border-white/15 p-4 text-[12px] backdrop-blur-md">
          <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
            <div>
              <p className="font-bold text-[13px]">🛠️ Dev 假後端模擬面板</p>
              <p className="text-[11px] text-[#a5b4fc] font-bold">
                目前帳號：{currentAccount || '尚未登入'}
              </p>
              <p className="text-[11px] text-white/65 tabular-nums">
                金幣：{me?.coins ?? 0} · 測驗：{myQuizCount} 份
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] cursor-pointer"
            >
              收合
            </button>
          </div>

          <div className="mt-3 flex flex-col gap-2.5">
            {/* 1. 模擬收到邀請 */}
            <button
              type="button"
              onClick={() => {
                const res = devSimulateIncomingInvite();
                if (res) flash(`已收到來自「${res.sender.name}」的破冰邀請`);
              }}
              className="w-full py-2 px-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold text-left cursor-pointer"
            >
              📩 模擬收到一則邀請
            </button>

            {/* 2. 模擬對方接受 / 婉拒我送出的邀請 */}
            <div className="rounded-xl bg-white/8 p-2.5 flex flex-col gap-1.5">
              <p className="text-[11px] text-white/75 font-bold">處理我送出的待回覆邀請</p>
              {pendingSentRequests.length === 0 ? (
                <p className="text-[11px] text-white/45">目前沒有待回覆的已送出邀請</p>
              ) : (
                <>
                  <select
                    value={activeReqId}
                    onChange={(e) => setSelectedReqId(e.target.value)}
                    className="w-full rounded-lg bg-[#1f2937] border border-white/15 px-2 py-1.5 text-[12px] text-white"
                  >
                    {pendingSentRequests.map((req) => {
                      const receiver = state.users.find((u) => u.id === req.receiverId);
                      return (
                        <option key={req.id} value={req.id}>
                          寄給 {receiver?.name || req.receiverId}
                        </option>
                      );
                    })}
                  </select>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const res = devSimulateResolveSentInvite(activeReqId, 'accepted');
                        if (res) {
                          const matchReward = res.coinsEarned?.find((c) => c.type === 'match');
                          const achReward = res.coinsEarned?.find((c) => c.type === 'achievement');
                          const parts = [`和 ${res.partnerName} 配對成功！`];
                          if (matchReward) parts.push(`+${matchReward.amount} 泡泡幣`);
                          if (achReward) parts.push(`（+${achReward.amount} 成就獎勵）`);
                          const toastText = parts.join('');
                          flash(toastText);
                          showMatchToast(toastText);
                        }
                      }}
                      className="flex-1 py-1.5 rounded-lg bg-teal text-white font-bold cursor-pointer hover:opacity-90"
                    >
                      對方接受
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const res = devSimulateResolveSentInvite(activeReqId, 'declined');
                        if (res) flash('對方已婉拒此邀請');
                      }}
                      className="flex-1 py-1.5 rounded-lg bg-red/85 text-white font-bold cursor-pointer hover:opacity-90"
                    >
                      對方婉拒
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* 3. 模擬對方傳訊息 */}
            <div className="rounded-xl bg-white/8 p-2.5 flex flex-col gap-1.5">
              <p className="text-[11px] text-white/75 font-bold">模擬對方傳訊息</p>
              {roomsWithPartner.length === 0 ? (
                <p className="text-[11px] text-white/45">目前沒有聊天室</p>
              ) : (
                <>
                  <select
                    value={activeRoomId}
                    onChange={(e) => setSelectedRoomId(e.target.value)}
                    className="w-full rounded-lg bg-[#1f2937] border border-white/15 px-2 py-1.5 text-[12px] text-white"
                  >
                    {roomsWithPartner.map((rm) => (
                      <option key={rm.id} value={rm.id}>
                        與 {rm.partnerName} 的聊天室
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={customMsg}
                      onChange={(e) => setCustomMsg(e.target.value)}
                      placeholder="留空送預設訊息"
                      className="flex-1 min-w-0 rounded-lg bg-[#1f2937] border border-white/15 px-2 py-1 text-[12px] text-white placeholder:text-white/40"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const res = devSimulateIncomingMessage(activeRoomId, customMsg.trim());
                        if (res) {
                          setCustomMsg('');
                          flash('已模擬對方傳送新訊息');
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-primary text-white font-bold cursor-pointer shrink-0"
                    >
                      傳送
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* 4. 切換沒做過測驗 + 5. 加 500 金幣 */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const nowNoQuiz = devToggleNoQuiz();
                  flash(nowNoQuiz ? '已切換：未做過測驗 (03-0)' : '已還原：已完成測驗');
                }}
                className={[
                  'py-2 px-2 rounded-xl font-bold cursor-pointer text-center',
                  isNoQuiz
                    ? 'bg-amber-400 text-[#111827]'
                    : 'bg-white/12 hover:bg-white/20 text-white',
                ].join(' ')}
              >
                {isNoQuiz ? '✅ 沒做測驗: ON' : '🧪 切換沒做測驗'}
              </button>

              <button
                type="button"
                onClick={() => {
                  devAddCoins(500);
                  flash('已增加 +500 泡泡幣');
                }}
                className="py-2 px-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#111827] font-bold cursor-pointer text-center"
              >
                🪙 +500 金幣
              </button>
            </div>

            {/* 6. 重設假資料 & 7. 登出 */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                disabled={!currentAccount}
                onClick={() => {
                  resetMock();
                  flash(`已重設帳號「${currentAccount}」的資料`);
                }}
                className="py-2 px-2 rounded-xl bg-white/10 hover:bg-red/80 text-white font-bold text-center cursor-pointer transition-colors disabled:opacity-40"
              >
                🔄 重設此帳號
              </button>

              <button
                type="button"
                disabled={!currentAccount}
                onClick={async () => {
                  try {
                    await logoutAuth();
                    flash('已登出');
                    navigate('/login', { replace: true });
                  } catch (err) {
                    flash(err?.message || '登出失敗');
                  }
                }}
                className="py-2 px-2 rounded-xl bg-white/12 hover:bg-white/25 text-white font-bold text-center cursor-pointer transition-colors disabled:opacity-40"
              >
                🚪 登出
              </button>
            </div>

            {feedback && (
              <p className="text-[11px] text-[#bbf7d0] font-medium text-center pt-0.5">
                {feedback}
              </p>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="h-[36px] px-3.5 rounded-pill bg-[#111827]/90 hover:bg-[#111827] text-white text-[12px] font-bold shadow-lg border border-white/15 cursor-pointer"
      >
        {open ? '✕ 關閉模擬' : '🛠️ Mock'}
      </button>
    </div>
    </>
  );
}

export default DevMockPanel;
