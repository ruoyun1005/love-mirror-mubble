import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  Character,
  FloatingDock,
  Heading,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
} from '../design-system';
import { useChatRooms } from '../hooks/useChatRooms';

const DOCK_ROUTES = {
  quiz: '/quiz',
  chat: '/chat',
  explore: '/explore',
  wardrobe: '/wardrobe',
  profile: '/profile',
};

/**
 * 10 私密聊天室列表 (Figma node 93:2405)
 */
export function ChatListPage() {
  const navigate = useNavigate();
  const { status, rooms, error, reload } = useChatRooms();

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
        <h1 className="font-display text-[27px] leading-tight text-ink">讓話題，慢慢發芽。</h1>
        <Text variant="sub" className="text-muted">
          只和雙方都願意靠近的人，交換日常。
        </Text>
      </div>

      {/* Mint Privacy Notice Banner with Shield Persona */}
      <div className="rounded-[22px] bg-[#ccfbf1] px-5 py-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-body font-bold text-[#115e59]">雙方同意後，才解鎖聊天</p>
          <p className="text-sub text-[#0f766e] mt-0.5">你的空間，始終由你決定。</p>
        </div>
        <PersonaCanvas personaId="squirrel" size={56} showDefaultOutfit={false} />
      </div>

      {/* Loading */}
      {status === 'loading' && (
        <div className="flex flex-col gap-3 animate-pulse">
          {[1, 2, 3].map((n) => (
            <Card key={n} padding="sm" className="flex items-center gap-3.5 rounded-[22px]">
              <div className="size-[56px] rounded-[18px] bg-line/70 shrink-0" />
              <div className="flex-1 flex flex-col gap-2">
                <div className="h-[18px] w-24 rounded bg-line/80" />
                <div className="h-[14px] w-44 rounded bg-line/60" />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Error */}
      {status === 'error' && (
        <Card className="py-10 flex flex-col items-center text-center gap-3 rounded-[24px]">
          <PersonaCanvas personaId="star" size={84} showDefaultOutfit={false} />
          <Heading level="h3">暫時無法載入聊天室</Heading>
          <Text variant="sub">{error || '請稍後再試'}</Text>
          <Button variant="primary" size="sm" onClick={() => reload()} className="mt-1">
            重新整理
          </Button>
        </Card>
      )}

      {/* Ready: Empty */}
      {status === 'ready' && rooms.length === 0 && (
        <Card className="py-10 flex flex-col items-center text-center gap-2 rounded-[24px]">
          <PersonaCanvas personaId="star" size={88} showDefaultOutfit={false} />
          <Heading level="h3">還沒有開啟的私密聊天室</Heading>
          <Text variant="sub">到探索頁送出破冰邀請，或到邀請匣回應大家吧！</Text>
          <div className="mt-2 flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => navigate('/invites')}>
              查看邀請匣
            </Button>
            <Button variant="primary" size="sm" onClick={() => navigate('/explore')}>
              前往探索
            </Button>
          </div>
        </Card>
      )}

      {/* Ready: Chat List */}
      {status === 'ready' && rooms.length > 0 && (
        <div className="flex flex-col gap-3">
          {rooms.map((chat) => (
            <Card
              key={chat.id}
              padding="sm"
              interactive
              onClick={() => navigate(`/chat/${chat.id}`)}
              className="flex items-center gap-3.5 rounded-[22px] shadow-card"
            >
              <div
                className={[
                  'size-[56px] rounded-[18px] flex items-center justify-center shrink-0',
                  chat.avatarBg || 'bg-aurora',
                ].join(' ')}
              >
                <Character id={chat.personaId} outfit={chat.partnerOutfit} size={46} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[17px] font-bold text-ink truncate">{chat.name}</span>
                  <span className="inline-flex items-center h-[22px] px-2.5 rounded-pill bg-[#ccfbf1] text-teal text-caption font-bold tabular-nums shrink-0">
                    {chat.matchScore}%
                  </span>
                </div>
                <p className="text-sub text-muted truncate mt-1">{chat.lastMessage}</p>
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <span className="text-caption text-hint tabular-nums">{chat.time}</span>
                {chat.unread > 0 ? (
                  <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-primary text-white text-caption font-bold tabular-nums">
                    {chat.unread}
                  </span>
                ) : (
                  <span className="h-[22px]" aria-hidden="true" />
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Warm Footer Cloud Persona */}
      <div className="mt-4 flex flex-col items-center text-center gap-2 pb-4">
        <PersonaCanvas personaId="star" size={84} showDefaultOutfit={false} />
        <Text variant="caption" className="text-hint">
          每一段對話，都值得被好好對待。
        </Text>
      </div>
    </SafeAreaLayout>
  );
}

export default ChatListPage;
