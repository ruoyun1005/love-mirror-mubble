import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Badge,
  BannerCard,
  Card,
  FloatingDock,
  Heading,
  Icon,
  PersonaAvatar,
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
    tone: 'peach',
    matchScore: 93,
    lastMessage: '我找到一間很安靜的咖啡店 ☕',
    time: '09:41',
    unread: 2,
    icebreaker: '我也嚮往穩定的關係，\n從日常的小事開始認識吧。',
  },
  {
    id: 'xiaolin',
    name: '小林',
    personaId: 'heart',
    personaName: '親密陪伴型',
    tone: 'rose',
    matchScore: 91,
    lastMessage: '週末的展覽感覺很適合一起去！',
    time: '昨天',
    unread: 0,
    icebreaker: '覺得有人可以一起分享生活小事很溫暖～',
  },
  {
    id: 'xiaoxu',
    name: '小許',
    personaId: 'bluebird',
    personaName: '個人自主型',
    tone: 'blue',
    matchScore: 90,
    lastMessage: '謝謝你分享的歌單，真的很喜歡。',
    time: '週一',
    unread: 0,
    icebreaker: '看到你也喜歡留白獨處的時間，很好奇你平常都聽什麼歌？',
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
 * 10 私密聊天室列表 (Figma node 65:1833)
 */
export function ChatListPage({ chats = DEFAULT_CHATS }) {
  const navigate = useNavigate();

  return (
    <SafeAreaLayout
      contentClassName="pt-3 sm:safe-area-top gap-4"
      footer={
        <FloatingDock
          activeTab="chat"
          onSelect={(tabId) => navigate(DOCK_ROUTES[tabId] || '/explore')}
        />
      }
    >
      {/* Header */}
      <div className="flex flex-col gap-1.5">
        <Heading level="h1">讓話題，慢慢發芽。</Heading>
        <Text variant="sub">只和雙方都願意靠近的人，交換日常。</Text>
      </div>

      {/* Privacy Banner */}
      <BannerCard
        tone="aurora"
        className="px-4 py-3"
        leading={<Icon name="lock" size={20} className="text-primary" />}
      >
        <p className="text-sub font-bold text-ink">雙方同意後，才解鎖聊天</p>
        <p className="text-caption text-muted mt-0.5">你的空間，始終由你決定。</p>
      </BannerCard>

      {/* Chat List */}
      <div className="flex flex-col gap-3">
        {chats.map((chat) => (
          <Card
            key={chat.id}
            padding="sm"
            interactive
            onClick={() => navigate(`/chat/${chat.id}`, { state: { chat } })}
            className="flex items-center gap-3"
          >
            <PersonaAvatar personaId={chat.personaId} tone={chat.tone} size="md" />

            <div className="min-w-0 flex-1 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-h3 font-bold text-ink truncate">{chat.name}</span>
                  <Badge variant="mint">{chat.matchScore}%</Badge>
                </div>
                <span className="text-caption text-hint shrink-0 tabular-nums">
                  {chat.time}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <p className="text-sub text-muted truncate">{chat.lastMessage}</p>
                {chat.unread > 0 && (
                  <span className="size-5 rounded-pill bg-primary text-white text-micro font-bold inline-flex items-center justify-center shrink-0 tabular-nums">
                    {chat.unread}
                  </span>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Ambient Footer */}
      <div className="mt-auto pt-4 pb-2 flex flex-col items-center gap-1.5">
        <PersonaCanvas personaId="green-apple" size={96} />
        <Text variant="caption" className="text-center">
          每一段對話，都值得被好好對待。
        </Text>
      </div>
    </SafeAreaLayout>
  );
}

export default ChatListPage;
