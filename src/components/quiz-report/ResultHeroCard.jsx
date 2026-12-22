import React from 'react';
import { PersonaCanvas } from '../../design-system';

/**
 * 測驗結果報告頁：頂部角色身分分享主視覺卡
 */
export function ResultHeroCard({
  report,
  quizTitle,
  completedDate,
  primaryPercent,
  roleLabel = '你是',
  showPercent = true,
}) {
  if (!report) return null;
  const { heroTheme, specs } = report;
  const accentStyle = { color: heroTheme.accent };
  const percentText = primaryPercent != null ? `${primaryPercent}%` : '—%';

  return (
    <section
      className="w-full rounded-[24px] p-4 flex flex-col gap-2 overflow-hidden relative"
      style={{
        backgroundImage: `linear-gradient(180deg, ${heroTheme.from} 0%, ${heroTheme.to} 100%)`,
      }}
    >
      {/* Role metadata */}
      <div className="flex items-start justify-between gap-2 w-full">
        <div className="flex flex-col items-start gap-1">
          <span className="inline-flex items-center justify-center bg-[#e0526c] text-white text-[13px] font-bold leading-[1.45] px-[9px] py-[4px] rounded-pill">
            {report.numberLabel}
          </span>
          <p className="text-[13px] font-bold leading-[1.45]" style={accentStyle}>
            {quizTitle || ''}
          </p>
        </div>
        <p
          className="text-[11px] font-medium leading-[15px] tracking-[0.45px] tabular-nums shrink-0"
          style={accentStyle}
        >
          {completedDate}
        </p>
      </div>

      {/* Character stage */}
      <div className="relative h-[208px] w-full flex items-center justify-center">
        {/* Orbital rings background */}
        <svg
          aria-hidden="true"
          viewBox="0 0 218 218"
          className="absolute size-[218px] pointer-events-none"
          fill="none"
        >
          <circle cx="109" cy="109" r="98" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" />
          <circle
            cx="109"
            cy="109"
            r="78"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <circle cx="109" cy="109" r="64" fill="rgba(255,255,255,0.38)" />
          <ellipse cx="109" cy="186" rx="52" ry="8" fill="rgba(41,38,84,0.08)" />
          {/* Little 4-point sparkles */}
          <path d="M24 146L26.5 141L29 146L34 148.5L29 151L26.5 156L24 151L19 148.5Z" fill="white" fillOpacity="0.85" />
          <path d="M188 152L189.8 148.5L191.6 152L195 153.8L191.6 155.6L189.8 159L188 155.6L184.5 153.8Z" fill="white" fillOpacity="0.85" />
        </svg>

        {/* Character */}
        <div className="relative z-10 flex items-center justify-center">
          <PersonaCanvas personaId={report.personaId} size={180} showDefaultOutfit={false} />
        </div>

        {/* Speech bubble (top-left) */}
        <div className="absolute left-0 top-[9px] z-20">
          <div className="bg-white rounded-pill px-[9px] py-[4px] shadow-[0_3px_4px_rgba(41,38,77,0.09)]">
            <p className="text-[13px] font-bold leading-[1.45] whitespace-nowrap" style={accentStyle}>
              {report.catchphrase}
            </p>
          </div>
          <svg
            aria-hidden="true"
            width="10"
            height="7"
            viewBox="0 0 10 7"
            fill="none"
            className="ml-[22px] -mt-[1px] drop-shadow-[0_2px_2px_rgba(41,38,77,0.06)]"
          >
            <path d="M0 0H10L3.5 7L0 0Z" fill="white" />
          </svg>
        </div>

        {/* Primary tendency lime starburst (top-right) */}
        {showPercent && (
          <div className="absolute right-[4px] top-[4px] size-[76px] z-20 flex flex-col items-center justify-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 76 76"
              className="absolute inset-0 size-full drop-shadow-[0_2px_4px_rgba(41,38,77,0.08)]"
              fill="none"
            >
              <path
                d="M38 2L43.6 9.8L53 6.2L54.8 15.6L64.6 16L62.2 25.4L71.2 29.8L65.4 37.6L72 44.8L63.8 49.6L67 58.8L57.6 59.8L56.4 69.2L47.2 66.4L42.2 74.4L34.8 68.4L27.2 73.6L23.4 64.8L14 66.2L14 56.6L5 54.2L9.2 45.6L2 39.8L9.6 33.4L5.6 24.4L15 22.2L15 12.6L24.4 14.6L28.6 5.8L36.2 11.4L38 2Z"
                fill="#d9f99d"
              />
            </svg>
            <span className="relative z-10 text-[18px] font-bold leading-[1.2] text-ink tabular-nums">
              {percentText}
            </span>
            <span className="relative z-10 text-[11px] font-bold leading-[1.3] text-ink">
              主要傾向
            </span>
          </div>
        )}
      </div>

      {/* Hashtags */}
      <div className="flex flex-wrap items-center justify-center gap-[6px] w-full">
        {report.hashtags.map((tag) => (
          <span
            key={tag}
            className="bg-white rounded-pill px-[9px] py-[4px] text-[13px] font-bold leading-[1.45] whitespace-nowrap"
            style={accentStyle}
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Role title */}
      <div className="flex flex-col items-center gap-[2px] pt-1 text-center w-full">
        <p className="text-[13px] font-bold leading-[1.45]" style={accentStyle}>
          {roleLabel}
        </p>
        <h2 className="text-[28px] font-bold leading-[38px] text-ink">{report.name}</h2>
        <p className="text-[15px] font-medium leading-[20px]" style={accentStyle}>
          {report.subtitle}
        </p>
        <p className="text-[13px] font-normal leading-[20px] text-muted mt-0.5">{report.quote}</p>
      </div>

      {/* Mini specs */}
      <div className="grid grid-cols-3 gap-2 w-full pt-0.5">
        <div className="bg-white rounded-[12px] py-[7px] px-1 flex flex-col items-center gap-[2px]">
          <span className="text-[11px] font-medium leading-[1.45]" style={accentStyle}>
            主軸
          </span>
          <span className="text-[13px] font-bold leading-[1.45] text-ink truncate max-w-full">
            {specs.axis}
          </span>
        </div>
        <div className="bg-white rounded-[12px] py-[7px] px-1 flex flex-col items-center gap-[2px]">
          <span className="text-[11px] font-medium leading-[1.45]" style={accentStyle}>
            代表物
          </span>
          <span className="text-[13px] font-bold leading-[1.45] text-ink truncate max-w-full">
            {specs.mascot}
          </span>
        </div>
        <div className="bg-white rounded-[12px] py-[7px] px-1 flex flex-col items-center gap-[2px]">
          <span className="text-[11px] font-medium leading-[1.45]" style={accentStyle}>
            最重視的
          </span>
          <span className="text-[13px] font-bold leading-[1.45] text-ink truncate max-w-full">
            {specs.topPriority}
          </span>
        </div>
      </div>

      {/* Share card signature */}
      <div className="flex flex-col gap-2 pt-0.5 w-full">
        <div
          className="w-full border-t border-dashed"
          style={{ borderColor: heroTheme.divider }}
        />
        <div
          className="flex items-center justify-between text-[11px] font-bold leading-[15px]"
          style={accentStyle}
        >
          <span className="tracking-[1.15px]">LOVE MIRROR BUBBLE</span>
          <span className="tracking-[0.6px]">戀愛魔鏡泡泡</span>
        </div>
      </div>
    </section>
  );
}

export default ResultHeroCard;
