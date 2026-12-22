import React, { useEffect, useRef, useState } from 'react';
import { BottomSheet, Button, Character } from '../../design-system';
import { useWardrobe } from '../../hooks/useWardrobe';
import { drawShareCard } from './drawShareCard';

/**
 * 匯出圖文卡片：打開時產生 PNG 預覽，再由使用者分享或下載。
 * 先產生圖片、再按分享，是因為 iPhone 只允許在點擊當下開啟分享選單。
 */
export function ExportCardSheet({ report, quizTitle, onClose }) {
  const characterRef = useRef(null);
  const { status, outfit } = useWardrobe(report.code);
  const [card, setCard] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (status === 'loading') return undefined;
    let cancelled = false;
    let url = '';

    drawShareCard({
      report,
      quizTitle,
      characterNode: characterRef.current.firstElementChild,
    })
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        const file = new File([blob], `戀愛魔鏡泡泡_${report.name}.png`, { type: 'image/png' });
        setError('');
        setCard({ url, file });
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || '圖片產生失敗，請再試一次');
      });

    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [status, outfit, report, quizTitle, attempt]);

  const canShare = Boolean(card && navigator.canShare?.({ files: [card.file] }));

  const handleShare = async () => {
    try {
      await navigator.share({ files: [card.file] });
    } catch (err) {
      if (err?.name !== 'AbortError') setError('無法開啟分享選單，請改用下載或長按圖片儲存');
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = card.url;
    link.download = card.file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <BottomSheet open onClose={onClose} title="匯出圖文卡片" subtitle="分享到 IG 限動或 Threads">
      {/* 畫圖用的角色，放在畫面外 */}
      <div ref={characterRef} aria-hidden="true" className="fixed top-0 left-[-2000px]">
        <Character id={report.personaId} outfit={outfit} size={800} />
      </div>

      <div className="flex flex-col items-center gap-4 pt-2">
        {card ? (
          <img
            src={card.url}
            alt={`${report.name} 圖文分享卡片`}
            className="w-full max-w-[240px] aspect-[9/16] rounded-[18px] shadow-card object-contain"
          />
        ) : error ? (
          <div className="w-full py-10 flex flex-col items-center text-center gap-3 rounded-[18px] bg-aurora/60 px-4">
            <p className="text-sub font-bold text-[#9d174d]">{error}</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setError('');
                setAttempt((n) => n + 1);
              }}
            >
              重新產生
            </Button>
          </div>
        ) : (
          <div className="w-full max-w-[240px] aspect-[9/16] rounded-[18px] bg-aurora/70 animate-pulse flex items-center justify-center">
            <span className="text-sub font-medium text-muted">正在產生圖文卡片…</span>
          </div>
        )}

        {error && card && (
          <p className="text-caption font-bold text-[#9d174d] text-center">{error}</p>
        )}

        {card && (
          <div className="w-full flex flex-col gap-2.5">
            {canShare ? (
              <>
                <Button variant="cta" fullWidth onClick={handleShare}>
                  分享圖文卡片
                </Button>
                <Button variant="secondary" fullWidth onClick={handleDownload}>
                  下載 PNG 圖片
                </Button>
              </>
            ) : (
              <Button variant="cta" fullWidth onClick={handleDownload}>
                下載 PNG 圖片
              </Button>
            )}
            <p className="text-caption text-hint text-center">
              手機也可以直接長按上方圖片儲存
            </p>
          </div>
        )}
      </div>
    </BottomSheet>
  );
}

export default ExportCardSheet;
