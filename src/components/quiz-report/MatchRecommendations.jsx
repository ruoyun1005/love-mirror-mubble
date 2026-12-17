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

const RANK_BADGE_STYLES = [
  'bg-mint text-[#047857]',
  'bg-lavender text-primary',
  'bg-peach text-[#b45309]',
];

/**
 * 測驗結果報告頁：MATCH 推薦適合的人格（3 張契合度卡片）
 */
export function MatchRecommendations({ matches = [], onExplorePersona }) {
  if (!matches.length) return null;

  return (
    <section className="w-full flex flex-col gap-3 pt-1.5">
      <div className="flex flex-col gap-1">
        <span className="text-[11px] font-bold leading-[15px] text-primary tracking-[2.1px]">
          MATCH
        </span>
        <h3 className="text-[24px] font-bold leading-[1.45] text-ink">推薦適合的人格</h3>
        <p className="text-[13px] font-normal leading-[1.45] text-hint">
          依你的價值觀光譜計算，和誰相處最合拍
        </p>
      </div>

      <div className="flex flex-col gap-3 w-full">
        {matches.slice(0, 3).map((item, idx) => {
          const avatarBg = AVATAR_BG_BY_TONE[item.avatarTone] || 'bg-lavender';
          const badgeStyle = RANK_BADGE_STYLES[idx] || RANK_BADGE_STYLES[0];
          return (
            <article
              key={item.code}
              className="w-full bg-white border border-line rounded-[24px] px-4 py-[14px] shadow-[0_4px_6px_rgba(41,38,84,0.05)] flex flex-col gap-2"
            >
              {/* Partner header + compatibility score */}
              <div className="flex items-center gap-[10px] w-full">
                <div
                  className={`size-[48px] rounded-[14px] shrink-0 flex items-center justify-center overflow-hidden ${avatarBg}`}
                >
                  <PersonaCanvas personaId={item.personaId} size={48} showDefaultOutfit={false} />
                </div>

                <div className="flex-1 min-w-0 flex flex-col items-start gap-1">
                  <span
                    className={`inline-flex items-center px-[10px] py-[4px] rounded-pill text-[11px] font-bold leading-[1.45] ${badgeStyle}`}
                  >
                    {item.badge}
                  </span>
                  <div className="flex items-center gap-1 leading-[1.45] flex-wrap">
                    <span className="text-[15px] font-bold text-ink">{item.name}</span>
                    {item.mascot && (
                      <span className="text-[11px] font-normal text-hint">· {item.mascot}</span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end leading-[1.45] shrink-0">
                  <span className="text-[24px] font-bold text-teal tabular-nums">
                    {item.score}%
                  </span>
                  <span className="text-[11px] font-normal text-hint">契合度</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-[14px] font-normal leading-[21px] text-muted">
                {item.description}
              </p>

              {/* Practical tip */}
              <div className="bg-[#f3f4f6] rounded-[12px] px-[10px] py-2 flex items-start gap-2 w-full">
                <span className="text-[11px] font-bold leading-[1.45] text-ink shrink-0 pt-[1px]">
                  相處秘訣
                </span>
                <p className="flex-1 min-w-0 text-[13px] font-normal leading-[18px] text-muted">
                  {item.tip}
                </p>
              </div>

              {/* Action link */}
              <div className="flex justify-end w-full">
                <button
                  type="button"
                  onClick={() => onExplorePersona?.(item.code)}
                  className="text-[13px] font-medium leading-[1.45] text-primary hover:underline cursor-pointer"
                >
                  看看這類型的用戶 →
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default MatchRecommendations;
