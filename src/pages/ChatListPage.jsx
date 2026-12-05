import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  FloatingDock,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
} from '../design-system';

export const DEFAULT_CHATS = [
  {
    id: 'xiaoyan',
    name: '小言',
    personaId: 'cookie',
    personaName: '長期承諾型',
    avatarBg: 'bg-rose/70',
    matchScore: 93,
    lastMessage: '我找到一間很安靜的咖啡店 ☕️',
    time: '09:41',
    unread: 2,
  },
  {
    id: 'xiaolin',
    name: '小林',
    personaId: 'bluebird',
    personaName: '個人自主型',
    avatarBg: 'bg-aurora',
    matchScore: 91,
    lastMessage: '週末的展覽感覺很適合一起去！',
    time: '昨天',
    unread: 0,
  },
  {
    id: 'xiaoxu',
    name: '小許',
    personaId: 'fox',
    personaName: '共同探索型',
    avatarBg: 'bg-lavender/70',
    matchScore: 90,
    lastMessage: '謝謝你分享的歌單，真的很喜歡。',
    time: '週一',
    unread: 0,
  },
];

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
export function ChatListPage({ chats = DEFAULT_CHATS }) {
  const navigate = useNavigate();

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

      {/* Chat List */}
      <div className="flex flex-col gap-3">
        {chats.map((chat) => (
          <Card
            key={chat.id}
            padding="sm"
            interactive
            onClick={() => navigate(`/chat/${chat.id}`, { state: { chat } })}
            className="flex items-center gap-3.5 rounded-[22px] shadow-card"
          >
            <div
              className={[
                'size-[56px] rounded-[18px] flex items-center justify-center shrink-0',
                chat.avatarBg || 'bg-aurora',
              ].join(' ')}
            >
              <PersonaCanvas personaId={chat.personaId} size={46} showDefaultOutfit={false} />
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
