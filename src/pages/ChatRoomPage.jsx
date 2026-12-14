import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Card, Character, Heading, Icon, PersonaCanvas, SafeAreaLayout, Text } from '../design-system';
import { useChatRoom } from '../hooks/useChatRoom';
import { useMe } from '../hooks/useMe';

const MAX_MESSAGE_LENGTH = 200;

/**
 * 11 一對一聊天室 (Figma node 93:2544)
 * 依網址 roomId 從 chatApi 讀取聊天室與歷史訊息，重整不遺失。
 */
export function ChatRoomPage() {
  const navigate = useNavigate();
  const { chatId } = useParams();
  const { status, room, messages, error, sending, reload, sendMessage } = useChatRoom(chatId);
  const { primaryPersonaId, primaryOutfit } = useMe();

  const [draft, setDraft] = useState('');
  const [sendError, setSendError] = useState('');
  const listEndRef = useRef(null);

  useEffect(() => {
    if (messages.length > 0) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || sending) return;
    setSendError('');
    try {
      await sendMessage(trimmed);
      setDraft('');
    } catch (err) {
      setSendError(err?.message || '訊息傳送失敗，請稍後再試');
    }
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

          {room ? (
            <>
              <div
                className={[
                  'size-[44px] rounded-[14px] flex items-center justify-center shrink-0',
                  room.avatarBg || 'bg-rose/70',
                ].join(' ')}
              >
                <PersonaCanvas personaId={room.personaId} size={36} showDefaultOutfit={false} />
              </div>

              <div className="min-w-0">
                <h1 className="text-[17px] font-bold text-ink truncate leading-snug">
                  {room.name}
                </h1>
                <p className="text-caption text-hint truncate">
                  {room.personaName} ·{' '}
                  <span className="font-bold text-teal">{room.matchScore}% 同頻</span>
                </p>
              </div>
            </>
          ) : (
            <div className="h-[20px] w-28 rounded bg-line/70 animate-pulse" />
          )}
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
        {status === 'loading' && (
          <div className="flex flex-col gap-3 animate-pulse pt-4">
            <div className="h-[48px] w-[68%] rounded-[22px] bg-white/80" />
            <div className="h-[48px] w-[62%] rounded-[22px] bg-primary/20 self-end" />
            <div className="h-[48px] w-[72%] rounded-[22px] bg-white/80" />
          </div>
        )}

        {status === 'error' && (
          <Card className="my-8 py-10 flex flex-col items-center text-center gap-3 rounded-[24px]">
            <PersonaCanvas personaId="star" size={80} showDefaultOutfit={false} />
            <Heading level="h3">無法載入聊天室</Heading>
            <Text variant="sub">{error || '請稍後再試'}</Text>
            <Button variant="primary" size="sm" onClick={() => reload()}>
              重新載入
            </Button>
          </Card>
        )}

        {status === 'ready' && room && (
          <>
            <div className="flex justify-center">
              <span className="inline-flex items-center h-[28px] px-4 rounded-pill bg-rose/80 text-[#9d174d] text-caption font-bold">
                我們的第一句話 · {room.personaName}
              </span>
            </div>

            {messages.length === 0 ? (
              <div className="py-10 flex flex-col items-center text-center gap-2">
                <PersonaCanvas personaId={room.personaId} size={76} showDefaultOutfit={false} />
                <Text variant="sub" className="text-muted">
                  還沒有訊息，先傳一句招呼開始聊天吧！
                </Text>
              </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.sender === 'me';

                if (isMe) {
                  return (
                    <div key={msg.id} className="flex items-end justify-end gap-2">
                      <span className="text-caption text-hint whitespace-nowrap shrink-0 pb-0.5 tabular-nums">
                        {msg.time}
                      </span>
                      <div className="max-w-[70%] px-4 py-3 text-body leading-relaxed bg-primary text-white rounded-[22px] rounded-br-[6px]">
                        {msg.text}
                      </div>
                      {primaryPersonaId && (
                        <div className="shrink-0 self-center">
                          <Character id={primaryPersonaId} outfit={primaryOutfit} size={34} />
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className="flex items-end gap-2">
                    <div className="shrink-0 self-center">
                      <Character
                        id={room.personaId}
                        outfit={room.partnerOutfit}
                        size={36}
                      />
                    </div>
                    <div className="max-w-[70%] px-4 py-3 text-body leading-relaxed bg-white text-ink rounded-[22px] rounded-bl-[6px] shadow-card">
                      {msg.text}
                    </div>
                    <span className="text-caption text-hint whitespace-nowrap shrink-0 pb-0.5 tabular-nums">
                      {msg.time}
                    </span>
                  </div>
                );
              })
            )}
          </>
        )}

        {sendError && (
          <p className="text-caption font-bold text-[#9d174d] text-center">{sendError}</p>
        )}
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
            disabled={sending || status !== 'ready'}
            maxLength={MAX_MESSAGE_LENGTH}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="傳送訊息…"
            className="flex-1 min-w-0 bg-transparent text-body text-ink placeholder:text-hint focus:outline-none disabled:opacity-50"
          />
          <span className="text-caption text-hint tabular-nums shrink-0">
            {draft.length} / {MAX_MESSAGE_LENGTH}
          </span>
        </div>

        <button
          type="submit"
          aria-label="傳送訊息"
          disabled={!draft.trim() || sending || status !== 'ready'}
          className="size-[46px] rounded-full bg-primary text-white inline-flex items-center justify-center shadow-primary hover:bg-primary-hover active:scale-95 transition-all cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Icon name="send" size={20} />
        </button>
      </form>
    </SafeAreaLayout>
  );
}

export default ChatRoomPage;
