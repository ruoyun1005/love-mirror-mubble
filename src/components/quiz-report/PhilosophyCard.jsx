import React from 'react';

/**
 * 測驗結果報告頁：你心中的好關係
 */
export function PhilosophyCard({ text }) {
  if (!text) return null;
  return (
    <section className="w-full bg-white border border-line rounded-[24px] p-4 shadow-[0_4px_6px_rgba(41,38,84,0.05)] flex flex-col gap-3">
      <div>
        <span className="inline-flex items-center bg-[#9d174d] text-white text-[13px] font-bold leading-[1.45] px-[10px] py-[4px] rounded-pill">
          你心中的好關係
        </span>
      </div>
      <p className="text-[14px] font-normal leading-[22.4px] text-muted">{text}</p>
    </section>
  );
}

export default PhilosophyCard;
