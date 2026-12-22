import React from 'react';
import { PersonaCanvas } from '../../design-system';

const AVATAR_BG_BY_TONE = {
  lavender: 'bg-lavender',
  rose: 'bg-rose',
  blue: 'bg-blue',
  mint: 'bg-mint',
  peach: 'bg-peach',
  aurora: 'bg-aurora',
};

/**
 * 測驗結果報告頁：你的價值觀光譜（4 個人格百分比條）
 */
export function ValueSpectrum({ spectrum = [], primaryName = '', primaryPercent = null }) {
  const hasScores = spectrum.some((item) => typeof item.percent === 'number');

  return (
    <section className="w-full bg-white border border-line rounded-[24px] p-4 shadow-[0_4px_6px_rgba(41,38,84,0.05)] flex flex-col gap-2">
      <div>
        <span className="inline-flex items-center bg-[#9d174d] text-white text-[13px] font-bold leading-[1.45] px-[10px] py-[4px] rounded-pill">
          你的價值觀光譜
        </span>
      </div>

      <div className="flex flex-col gap-2 w-full">
        {spectrum.map((item) => {
          const bgClass = AVATAR_BG_BY_TONE[item.avatarTone] || 'bg-lavender';
          const pct = typeof item.percent === 'number' ? item.percent : null;
          return (
            <div key={item.code} className="flex items-center gap-2 w-full">
              <div
                className={`size-[34px] rounded-[9px] shrink-0 flex items-center justify-center overflow-hidden ${bgClass}`}
              >
                <PersonaCanvas personaId={item.personaId} size={34} showDefaultOutfit={false} />
              </div>

              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <div className="flex items-center justify-between text-[13px] leading-[1.45] w-full">
                  <span
                    className={
                      item.isPrimary ? 'font-bold text-[#9d174d]' : 'font-medium text-ink'
                    }
                  >
                    {item.name}
                  </span>
                  <span
                    className={`font-bold tabular-nums ${
                      item.isPrimary ? 'text-[#9d174d]' : 'text-hint'
                    }`}
                  >
                    {pct != null ? `${pct}%` : '—%'}
                  </span>
                </div>
                <div className="w-full h-[6px] rounded-[3px] bg-rose overflow-hidden">
                  {pct != null && pct > 0 && (
                    <div
                      className={`h-full rounded-[3px] transition-all duration-500 ${
                        item.isPrimary ? 'bg-[#9d174d]' : 'bg-[#f472b6]/70'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(4, pct))}%` }}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] font-normal leading-[17px] text-hint pt-0.5">
        {hasScores && primaryPercent != null
          ? `你的主要傾向是${primaryName}（${primaryPercent}%），由本次作答分佈計算。`
          : `你的主要傾向是${primaryName}；光譜分數與次要傾向待提供。`}
      </p>
    </section>
  );
}

export default ValueSpectrum;
