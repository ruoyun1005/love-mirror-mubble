import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  CalloutBox,
  Card,
  Character,
  FloatingDock,
  Heading,
  PersonaCanvas,
  SafeAreaLayout,
  SegmentedControl,
  Text,
} from '../design-system';
import { useInvites } from '../hooks/useInvites';
import { useMe } from '../hooks/useMe';

const SENT_STATUS_CLASSES = {
  pending: 'bg-[#fef3c7] text-[#b45309]',
  accepted: 'bg-[#ccfbf1] text-[#0f766e]',
  unmatched: 'bg-[#f3f4f6] text-hint',
};

const DOCK_ROUTES = {
  quiz: '/quiz',
  chat: '/chat',
  explore: '/explore',
  wardrobe: '/wardrobe',
  profile: '/profile',
};

/**
 * 05 配對邀請匣 (Figma node 93:1716) & 15 已送出邀請 (Figma node 93:3204)
 */
export function InvitesPage({ defaultTab }) {
  const navigate = useNavigate();
  const location = useLocation();
  const resolvedInitialTab =
    defaultTab || (location.pathname === '/invites/sent' ? 'sent' : 'received');

  const [activeTab, setActiveTab] = useState(resolvedInitialTab);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');

  const { status, received, sent, error, reload, accept, decline } = useInvites();
  const { primaryPersonaId, primaryOutfit } = useMe();

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    navigate(nextTab === 'sent' ? '/invites/sent' : '/invites', { replace: true });
  };

  const handleDecline = async (id) => {
    if (busyId) return;
    setBusyId(id);
    setActionError('');
    try {
      await decline(id);
    } catch (err) {
      setActionError(err?.message || '婉拒失敗，請稍後再試');
    } finally {
      setBusyId(null);
    }
  };

  const handleAccept = async (invite) => {
    if (busyId) return;
    setBusyId(invite.id);
    setActionError('');
    try {
      const res = await accept(invite.id);
      navigate(`/match-success/${res.request.id}`);
    } catch (err) {
      setActionError(err?.message || '接受邀請失敗，請稍後再試');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <SafeAreaLayout
      contentClassName="pt-4 sm:safe-area-top gap-4"
      footer={
        <FloatingDock
          activeTab="chat"
          onSelect={(tabId) => navigate(DOCK_ROUTES[tabId] || '/explore')}
        />
      }
    >
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[27px] leading-tight text-ink">配對邀請匣</h1>
        <Text variant="sub" className="text-muted">
          每一份好奇，都是靠近的開始。
        </Text>
      </div>

      {/* Segmented Tabs */}
      <SegmentedControl
        value={activeTab}
        onChange={handleTabChange}
        options={[
          { id: 'received', label: '收到的邀請', count: received.length },
          { id: 'sent', label: '已送出的邀請' },
        ]}
      />

      {actionError && (
        <div className="rounded-[16px] bg-rose/60 px-4 py-2.5 text-sub font-bold text-[#9d174d]">
          {actionError}
        </div>
      )}

      {/* Loading */}
      {status === 'loading' && (
        <div className="flex flex-col gap-4 animate-pulse">
          {[1, 2].map((n) => (
            <Card key={n} padding="md" className="rounded-[24px] flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="size-[56px] rounded-[18px] bg-line/70" />
                <div className="flex-1 flex flex-col gap-2">
                  <div className="h-[18px] w-20 rounded bg-line/80" />
                  <div className="h-[14px] w-36 rounded bg-line/60" />
                </div>
              </div>
              <div className="h-[64px] w-full rounded-[16px] bg-line/50" />
            </Card>
          ))}
        </div>
      )}

      {/* Error */}
      {status === 'error' && (
        <Card className="py-10 flex flex-col items-center text-center gap-3 rounded-[24px]">
          <PersonaCanvas personaId="star" size={84} showDefaultOutfit={false} />
          <Heading level="h3">暫時無法載入邀請</Heading>
          <Text variant="sub">{error || '請稍後再試'}</Text>
          <Button variant="primary" size="sm" onClick={() => reload()} className="mt-1">
            重新整理
          </Button>
        </Card>
      )}

      {/* Ready: Received Tab */}
      {status === 'ready' && activeTab === 'received' && (
        <div className="flex flex-col gap-4">
          {received.length === 0 ? (
            <Card className="py-10 flex flex-col items-center text-center gap-2 rounded-[24px]">
              <PersonaCanvas personaId="star" size={84} showDefaultOutfit={false} />
              <Heading level="h3">目前沒有待回覆的邀請</Heading>
              <Text variant="sub">去探索頁面看看更多同頻靈魂吧！</Text>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/explore')}
                className="mt-2"
              >
                前往探索
              </Button>
            </Card>
          ) : (
            received.map((invite) => {
              const isBusy = busyId === invite.id;
              return (
                <Card
                  key={invite.id}
                  padding="md"
                  className="flex flex-col gap-3.5 rounded-[24px] shadow-card"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={[
                        'size-[56px] rounded-[18px] flex items-center justify-center shrink-0',
                        invite.avatarBg || 'bg-aurora',
                      ].join(' ')}
                    >
                      <PersonaCanvas
                        personaId={invite.personaId}
                        size={46}
                        showDefaultOutfit={false}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Heading level="h3">{invite.name}</Heading>
                      <Text variant="sub" className="text-hint mt-0.5">
                        {invite.personaName} · 契合度 {invite.matchScore}%
                      </Text>
                    </div>
                    <Text variant="caption" className="text-hint shrink-0 self-start pt-1">
                      {invite.time}
                    </Text>
                  </div>

                  <div className="flex flex-col gap-1">
                    <CalloutBox label={invite.tagLabel}>{invite.message}</CalloutBox>
                    {invite.isTagOutdated && (
                      <Text variant="caption" className="text-hint pl-1">
                        （你目前的人格已更新）
                      </Text>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Button
                      variant="muted"
                      size="pill"
                      disabled={isBusy}
                      onClick={() => handleDecline(invite.id)}
                      className="w-[100px] shrink-0"
                    >
                      婉拒
                    </Button>
                    <Button
                      variant="primary"
                      size="pill"
                      fullWidth
                      loading={isBusy}
                      onClick={() => handleAccept(invite)}
                    >
                      接受，開啟聊天室
                    </Button>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* Ready: Sent Tab */}
      {status === 'ready' && activeTab === 'sent' && (
        <div className="flex flex-col gap-4">
          {sent.length === 0 ? (
            <Card className="py-10 flex flex-col items-center text-center gap-2 rounded-[24px]">
              <PersonaCanvas personaId="star" size={84} showDefaultOutfit={false} />
              <Heading level="h3">尚未送出破冰邀請</Heading>
              <Text variant="sub">到探索頁挑一個有共鳴的標籤打招呼吧！</Text>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/explore')}
                className="mt-2"
              >
                前往探索
              </Button>
            </Card>
          ) : (
            sent.map((invite) => (
              <Card
                key={invite.id}
                padding="md"
                interactive={invite.status === 'accepted' && Boolean(invite.roomId)}
                onClick={
                  invite.status === 'accepted' && invite.roomId
                    ? () => navigate(`/chat/${invite.roomId}`)
                    : undefined
                }
                className="flex flex-col gap-3 rounded-[24px] shadow-card"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={[
                        'size-[52px] rounded-[16px] flex items-center justify-center shrink-0',
                        invite.avatarBg || 'bg-aurora',
                      ].join(' ')}
                    >
                      <PersonaCanvas
                        personaId={invite.personaId}
                        size={42}
                        showDefaultOutfit={false}
                      />
                    </div>
                    <div className="min-w-0">
                      <Heading level="h3" className="truncate">
                        {invite.name}
                      </Heading>
                      <Text variant="caption" className="text-hint truncate">
                        {invite.meta}
                      </Text>
                    </div>
                  </div>

                  <span
                    className={[
                      'inline-flex items-center justify-center h-[28px] px-3.5 rounded-pill text-caption font-bold whitespace-nowrap',
                      SENT_STATUS_CLASSES[invite.status] || SENT_STATUS_CLASSES.unmatched,
                    ].join(' ')}
                  >
                    {invite.statusLabel}
                  </span>
                </div>

                <div className="border-l-2 border-line pl-3 flex items-start gap-2.5">
                  {primaryPersonaId && (
                    <div className="shrink-0 mt-0.5">
                      <Character id={primaryPersonaId} outfit={primaryOutfit} size={30} />
                    </div>
                  )}
                  <Text variant="sub" className="text-muted whitespace-pre-line leading-relaxed flex-1">
                    {invite.message}
                  </Text>
                </div>
              </Card>
            ))
          )}

          <Text variant="caption" className="text-hint text-center pt-2 pb-2">
            邀請只會通知一次，留一點空間給彼此。
          </Text>
        </div>
      )}
    </SafeAreaLayout>
  );
}

export default InvitesPage;
