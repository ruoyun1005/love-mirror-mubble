import React, { useEffect, useState } from 'react';
import { BottomSheet, Button, Character, Chip, Text } from '../design-system';

const MAX_MESSAGE_LENGTH = 100;

/**
 * 04 標籤破冰邀請彈窗 (Figma node 93:1563)
 * @param {{
 *   candidate: import('../data/api/recommendationsApi').Candidate | null,
 *   open: boolean,
 *   onClose: () => void,
 *   onConfirm: (candidate: import('../data/api/recommendationsApi').Candidate, payload: { tagId: string, tagLabel: string, message: string }) => void,
 *   sending?: boolean,
 * }} props
 */
export function InviteSheet({ candidate, open, onClose, onConfirm, sending = false }) {
  const tags = candidate?.tags || [];
  const defaultTagId = tags[0]?.id || '';

  const [selectedTagId, setSelectedTagId] = useState(defaultTagId);
  const [message, setMessage] = useState('');

  // 換人或重新開啟時重設選的標籤與清空輸入
  useEffect(() => {
    if (open && candidate) {
      setSelectedTagId(candidate.tags?.[0]?.id || '');
      setMessage('');
    }
  }, [open, candidate]);

  if (!candidate) return null;

  const activeTag = tags.find((t) => t.id === selectedTagId) || tags[0] || {
    id: 'default',
    label: '價值觀標籤',
    opener: '你好！對你的特質很有共鳴，想認識你並聊聊天～',
  };

  const fallbackOpener =
    activeTag.opener || `看到你的「${activeTag.label}」很有共鳴，想從這裡開始認識你！`;

  const handleSubmit = () => {
    if (sending) return;
    const finalMessage = message.trim() || fallbackOpener;
    onConfirm?.(candidate, {
      tagId: activeTag.id,
      tagLabel: activeTag.label,
      message: finalMessage,
    });
  };

  return (
    <BottomSheet open={open} onClose={sending ? () => {} : onClose} ariaLabel="標籤破冰邀請">
      {/* Header with Persona Avatar */}
      <div className="flex items-center gap-3">
        <div className="size-[56px] rounded-[18px] bg-rose/60 flex items-center justify-center shrink-0">
          <Character id={candidate.personaId} outfit={candidate.outfit} size={46} />
        </div>
        <div className="min-w-0">
          <h2 className="font-display text-[22px] leading-snug text-ink">
            從一個標籤，聊起彼此。
          </h2>
          <Text variant="sub" className="text-hint mt-0.5">
            傳送給 {candidate.name} · 你們的價值觀契合度為 {candidate.matchScore}%
          </Text>
        </div>
      </div>

      {/* Tag Selector */}
      <div className="mt-5">
        <p className="text-sub font-bold text-muted">選擇一個你想開啟話題的標籤</p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {tags.map((tag) => {
            const isSelected = tag.id === activeTag.id;
            return (
              <Chip
                key={tag.id}
                variant={isSelected ? 'solid' : tag.variant}
                size="md"
                selected={isSelected}
                disabled={sending}
                onClick={() => setSelectedTagId(tag.id)}
              >
                {tag.label}
                {isSelected ? ' ✓' : ''}
              </Chip>
            );
          })}
        </div>
      </div>

      {/* Opener Textarea */}
      <div className="mt-5">
        <p className="text-sub font-bold text-muted">
          針對「{activeTag.label}」的真誠開場
        </p>
        <textarea
          rows={4}
          maxLength={MAX_MESSAGE_LENGTH}
          disabled={sending}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={fallbackOpener}
          className="mt-2 w-full rounded-[20px] bg-aurora/60 border border-[#a5b4fc] px-4 py-3.5 text-body text-ink placeholder:text-hint/90 resize-none focus:outline-2 focus:outline-primary disabled:opacity-60"
        />
        <div className="mt-1 flex items-center justify-between">
          <Text variant="caption" className="text-hint">
            對方同意後，才會開啟你們的私密聊天室。
          </Text>
          <Text variant="caption" className="text-hint tabular-nums">
            {message.length} / {MAX_MESSAGE_LENGTH}
          </Text>
        </div>
      </div>

      {/* Submit CTA */}
      <div className="mt-6">
        <Button variant="cta" fullWidth loading={sending} onClick={handleSubmit}>
          送出破冰邀請
        </Button>
      </div>
    </BottomSheet>
  );
}

export default InviteSheet;
