import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Badge,
  BottomSheet,
  Button,
  CalloutBox,
  Icon,
  PersonaAvatar,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
} from '../design-system';
import { DEFAULT_CHATS } from './ChatListPage';

const MAX_MESSAGE_LENGTH = 200;

const INITIAL_MESSAGES = [
  {
    id: 'm1',
    sender: 'partner',
    text: '我也是！比起一見鍾情，\n更喜歡慢慢認識一個人。',
    time: '09:32',
  },
  {
    id: 'm2',
    sender: 'me',
    text: '那我們先從喜歡的週末開始？\n我通常會去咖啡店看書。',
    time: '09:35',
    read: true,
  },
  {
    id: 'm3',
    sender: 'partner',
    text: '我找到一間很安靜的咖啡店 ☕\n也許下次可以各自帶一本書。',
    time: '09:41',
  },
];

/**
 * 11 一對一聊天室 (Figma node 65:1972)
 */
export function ChatRoomPage() {
  const navigate = useNavigate();
  const { chatId } = useParams();
  const location = useLocation();

  const chat =
    location.state?.chat ||
    DEFAULT_CHATS.find((c) => c.id === chatId) ||
    DEFAULT_CHATS[0];

  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [draft, setDraft] = useState('');
  const [showAnalysis, setShowAnalysis] = useState(false);

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;

    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;

    setMessages((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, sender: 'me', text: trimmed, time, read: false },
    ]);
    setDraft('');
  };

  return (
    <SafeAreaLayout padded={false} contentClassName="pt-3 sm:safe-area-top pb-0">
      {/* Chat Header */}
      <header className="px-4 pb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/chat')}
            aria-label="返回聊天室列表"
            className="inline-flex items-center justify-center size-8 rounded-pill text-ink hover:bg-aurora transition-colors cursor-pointer shrink-0"
          >
            <Icon name="back" size={22} />
          </button>

          <PersonaAvatar personaId={chat.personaId} tone={chat.tone} size="sm" />

          <div className="min-w-0">
            <p className="text-body font-bold text-ink truncate">{chat.name}</p>
            <p className="text-caption text-muted truncate">{chat.personaName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Badge variant="mint">{chat.matchScore}% 同頻</Badge>
          <button
            type="button"
            onClick={() => setShowAnalysis(true)}
            aria-label="更多選項"
            className="inline-flex items-center justify-center size-8 rounded-pill text-muted hover:bg-aurora transition-colors cursor-pointer"
          >
            <Icon name="more" size={20} />
          </button>
        </div>
      </header>

      {/* Scrollable Chat Thread */}
      <div className="flex-1 overflow-y-auto px-6 pb-4 flex flex-col gap-4">
        <button
          type="button"
          onClick={() => setShowAnalysis(true)}
          className="w-full h-[44px] bg-white rounded-pill shadow-card text-sub font-bold text-primary hover:bg-aurora transition-colors cursor-pointer"
        >
          查看{chat.name}的角色分析
        </button>

        <CalloutBox label={`我們的第一句話 · ${chat.personaName}`}>
          <span className="whitespace-pre-line">{chat.icebreaker}</span>
        </CalloutBox>

        <Text variant="caption" className="text-center">
          今天 09:30
        </Text>

        {/* Messages */}
        <div className="flex flex-col gap-3.5">
          {messages.map((msg) => {
            const isMe = msg.sender === 'me';
            if (isMe) {
              return (
                <div key={msg.id} className="flex flex-col items-end gap-1">
                  <div className="max-w-[80%] bg-primary text-white px-4 py-3 rounded-[20px] rounded-br-[6px] text-sub leading-[1.5] whitespace-pre-line">
                    {msg.text}
                  </div>
                  <span className="text-micro text-hint tabular-nums">
                    {msg.read ? `已讀 ${msg.time}` : msg.time}
                  </span>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex items-start gap-2">
                <PersonaCanvas personaId={chat.personaId} size={32} className="mt-1" />
                <div className="flex flex-col items-start gap-1 max-w-[78%]">
                  <div className="bg-white text-ink px-4 py-3 rounded-[20px] rounded-tl-[6px] shadow-card text-sub leading-[1.5] whitespace-pre-line">
                    {msg.text}
                  </div>
                  <span className="text-micro text-hint tabular-nums">{msg.time}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Message Composer */}
      <form
        onSubmit={handleSend}
        className="sticky bottom-0 bg-canvas/95 backdrop-blur-sm px-5 pt-2 pb-4 safe-area-bottom"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex-1 flex items-center gap-2 h-[48px] bg-white rounded-pill px-3.5 shadow-card border border-line/50 focus-within:border-primary">
            <button
              type="button"
              aria-label="更多附件"
              className="text-hint hover:text-primary transition-colors cursor-pointer"
            >
              <Icon name="plus" size={20} />
            </button>
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value.slice(0, MAX_MESSAGE_LENGTH))}
              placeholder="傳送訊息…"
              maxLength={MAX_MESSAGE_LENGTH}
              className="w-full bg-transparent text-sub text-ink placeholder:text-hint outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="傳送訊息"
            className="size-[48px] rounded-pill bg-primary text-white inline-flex items-center justify-center shrink-0 hover:bg-primary-hover disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Icon name="send" size={20} />
          </button>
        </div>

        <p className="mt-1 text-right text-micro text-hint tabular-nums pr-14">
          {draft.length} / {MAX_MESSAGE_LENGTH}
        </p>
      </form>

      {/* Partner Analysis BottomSheet */}
      <BottomSheet
        open={showAnalysis}
        onClose={() => setShowAnalysis(false)}
        title={`${chat.name} · ${chat.personaName}`}
        subtitle={`價值觀同頻契合度 ${chat.matchScore}%`}
      >
        <div className="flex flex-col items-center gap-3 pt-1">
          <PersonaAvatar personaId={chat.personaId} tone={chat.tone} size="lg" />
          <Text variant="sub" className="text-center">
            重視穩定與真誠的互動節奏，偏好從日常小事慢慢建立信任感。
          </Text>
          <Button variant="primary" fullWidth onClick={() => setShowAnalysis(false)}>
            繼續聊天
          </Button>
        </div>
      </BottomSheet>
    </SafeAreaLayout>
  );
}

export default ChatRoomPage;
