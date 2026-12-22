import React from 'react';

/**
 * 測驗結果報告頁：你的主場優勢
 */
export function StrengthCard({ title, description }) {
  if (!title && !description) return null;
  return (
    <section className="w-full bg-white border border-line rounded-[24px] p-4 shadow-[0_4px_6px_rgba(41,38,84,0.05)] flex flex-col gap-2">
      <div>
        <span className="inline-flex items-center bg-[#9d174d] text-white text-[13px] font-bold leading-[1.45] px-[10px] py-[4px] rounded-pill">
          你的主場優勢
        </span>
      </div>
      <h3 className="text-[18px] font-bold leading-[1.45] text-primary">{title}</h3>
      <p className="text-[15px] font-normal leading-[22px] text-muted">{description}</p>
    </section>
  );
}

export default StrengthCard;
