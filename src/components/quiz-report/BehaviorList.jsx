import React from 'react';

function ConversationIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M3 4.5C3 3.67157 3.67157 3 4.5 3H13.5C14.3284 3 15 3.67157 15 4.5V11C15 11.8284 14.3284 12.5 13.5 12.5H7.2L4.2 14.8C3.7 15.18 3 14.82 3 14.2V4.5Z"
        stroke="#9d174d"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M6 7H12M6 9.5H9.5" stroke="#9d174d" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <rect
        x="2.75"
        y="4"
        width="12.5"
        height="11.25"
        rx="2.25"
        stroke="#4f46e5"
        strokeWidth="1.6"
      />
      <path
        d="M6 2.5V5M12 2.5V5M2.75 7.5H15.25"
        stroke="#4f46e5"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="6.5" cy="10.75" r="1" fill="#4f46e5" />
      <circle cx="9" cy="10.75" r="1" fill="#4f46e5" />
      <circle cx="11.5" cy="10.75" r="1" fill="#4f46e5" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M9 14.75C9 14.75 3 11.2 3 6.75C3 4.82 4.48 3.25 6.3 3.25C7.42 3.25 8.41 3.83 9 4.72C9.59 3.83 10.58 3.25 11.7 3.25C13.52 3.25 15 4.82 15 6.75C15 11.2 9 14.75 9 14.75Z"
        stroke="#047857"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const ROW_META = [
  { bg: 'bg-rose', IconComp: ConversationIcon },
  { bg: 'bg-aurora', IconComp: CalendarIcon },
  { bg: 'bg-mint', IconComp: HeartIcon },
];

/**
 * 測驗結果報告頁：關係中的你（3 句行為特徵，對應對話／日曆／愛心）
 */
export function BehaviorList({ behaviors = [] }) {
  if (!behaviors.length) return null;
  return (
    <section className="w-full bg-white border border-line rounded-[24px] p-4 shadow-[0_4px_6px_rgba(41,38,84,0.05)] flex flex-col gap-3">
      <div>
        <span className="inline-flex items-center bg-[#9d174d] text-white text-[13px] font-bold leading-[1.45] px-[10px] py-[4px] rounded-pill">
          關係中的你
        </span>
      </div>

      <div className="flex flex-col gap-3 w-full">
        {behaviors.slice(0, 3).map((text, idx) => {
          const { bg, IconComp } = ROW_META[idx] || ROW_META[0];
          return (
            <div key={idx} className="flex items-center gap-3 min-h-[42px] w-full">
              <div
                className={`size-[34px] rounded-[10px] shrink-0 flex items-center justify-center ${bg}`}
              >
                <IconComp />
              </div>
              <p className="flex-1 min-w-0 text-[15px] font-normal leading-[22px] text-muted">
                {text}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default BehaviorList;
