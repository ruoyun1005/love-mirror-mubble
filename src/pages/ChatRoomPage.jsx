import React, { useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Icon, PersonaCanvas, SafeAreaLayout } from '../design-system';
import { DEFAULT_CHATS } from './ChatListPage';

const INITIAL_MESSAGES = [
  {
    id: 'm1',
    sender: 'partner',
    time: '今天 09:30',
    text: '我也嚮往穩定的關係，從日常的小事開始認識吧。',
  },
  {
    id: 'm2',
    sender: 'me',
    time: '09:32',
    text: '我也是！比起一見鍾情，更喜歡慢慢認識一個人。',
  },
  {
    id: 'm3',
    sender: 'me',
    time: '已讀 09:35',
    text: '那我們先從喜歡的週末開始？我通常會去咖啡店看書。',
  },
  {
    id: 'm4',
    sender: 'partner',
    time: '09:41',
    text: '我找到一間很安靜的咖啡店 ☕️ 也許下次可以各自帶一本書。',
  },
];

const MAX_MESSAGE_LENGTH = 200;

/**
 * 11 一對一聊天室 (Figma node 93:2544)
 */
export function ChatRoomPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { chatId = 'xiaoyan' } = useParams();
  const chat =
    location.state?.chat || DEFAULT_CHATS.find((c) => c.id === chatId) || DEFAULT_CHATS[0];

  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [draft, setDraft] = useState('');
  const listEndRef = useRef(null);

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        sender: 'me',
        time: `${hh}:${mm}`,
        text: trimmed,
      },
    ]);
    setDraft('');
    setTimeout(() => listEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 30);
  };

  return (
    <SafeAreaLayout padded={false} contentClassName="pt-0 flex flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-20 bg-white border-b border-line/70 px-4 pt-12 pb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/chat')}
            aria-label="返回聊天室列表"
            className="inline-flex items-center justify-center size-9 rounded-full text-ink hover:bg-aurora transition-colors cursor-pointer shrink-0"
          >
            <Icon name="back" size={20} />
          </button>

          <div
            className={[
              'size-[44px] rounded-[14px] flex items-center justify-center shrink-0',
              chat.avatarBg || 'bg-rose/70',
            ].join(' ')}
          >
            <PersonaCanvas personaId={chat.personaId} size={36} showDefaultOutfit={false} />
          </div>

          <div className="min-w-0">
            <h1 className="text-[17px] font-bold text-ink truncate leading-snug">{chat.name}</h1>
            <p className="text-caption text-hint truncate">
              {chat.personaName} ·{' '}
              <span className="font-bold text-teal">{chat.matchScore}% 同頻</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/personas')}
          className="h-[32px] px-3.5 rounded-pill bg-aurora text-primary text-caption font-bold hover:bg-lavender transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          角色分析
        </button>
      </header>

      {/* Message Stream */}
      <div className="flex-1 flex flex-col gap-4 px-5 py-4 overflow-y-auto">
        <div className="flex justify-center">
          <span className="inline-flex items-center h-[28px] px-4 rounded-pill bg-rose/80 text-[#9d174d] text-caption font-bold">
            我們的第一句話 · {chat.personaName}
          </span>
        </div>

        {messages.map((msg) => {
          const isMe = msg.sender === 'me';

          if (isMe) {
            return (
              <div key={msg.id} className="flex flex-col items-end">
                <div className="max-w-[78%] px-4 py-3 text-body leading-relaxed bg-primary text-white rounded-[22px] rounded-br-[6px]">
                  {msg.text}
                </div>
                <span className="text-caption text-hint mt-1 px-1 tabular-nums">{msg.time}</span>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex items-end gap-2">
              <div className="shrink-0 self-center">
                <PersonaCanvas personaId={chat.personaId} size={36} showDefaultOutfit={false} />
              </div>
              <div className="max-w-[70%] px-4 py-3 text-body leading-relaxed bg-white text-ink rounded-[22px] rounded-bl-[6px] shadow-card">
                {msg.text}
              </div>
              <span className="text-caption text-hint whitespace-nowrap shrink-0 pb-0.5 tabular-nums">
                {msg.time}
              </span>
            </div>
          );
        })}
        <div ref={listEndRef} />
      </div>

      {/* Bottom Input Composer */}
      <form
        onSubmit={handleSend}
        className="sticky bottom-0 z-20 bg-white border-t border-line/70 px-4 py-3 pb-7 flex items-center gap-2.5"
      >
        <div className="flex-1 flex items-center bg-[#f3f4f6] rounded-pill px-4 h-[46px] gap-2">
          <input
            type="text"
            value={draft}
            maxLength={MAX_MESSAGE_LENGTH}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="傳送訊息…"
            className="flex-1 min-w-0 bg-transparent text-body text-ink placeholder:text-hint focus:outline-none"
          />
          <span className="text-caption text-hint tabular-nums shrink-0">
            {draft.length} / {MAX_MESSAGE_LENGTH}
          </span>
        </div>

        <button
          type="submit"
          aria-label="傳送訊息"
          disabled={!draft.trim()}
          className="size-[46px] rounded-full bg-primary text-white inline-flex items-center justify-center shadow-primary hover:bg-primary-hover active:scale-95 transition-all cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Icon name="send" size={20} />
        </button>
      </form>
    </SafeAreaLayout>
  );
}

export default ChatRoomPage;
