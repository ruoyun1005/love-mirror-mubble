import React from 'react';

/**
 * 測驗結果報告頁：可能的盲點 & 給你的小提醒
 */
export function BlindSpotReminder({ blindSpot, reminder }) {
  if (!blindSpot && !reminder) return null;
  return (
    <section className="grid grid-cols-2 gap-3 w-full">
      <div className="bg-[#fef3c7] rounded-[20px] p-[14px] min-h-[152px] flex flex-col gap-2">
        <h3 className="text-[15px] font-bold leading-[1.45] text-[#b45309]">可能的盲點</h3>
        <p className="text-[13px] font-normal leading-[19px] text-muted">{blindSpot}</p>
      </div>
      <div className="bg-mint rounded-[20px] p-[14px] min-h-[152px] flex flex-col gap-2">
        <h3 className="text-[15px] font-bold leading-[1.45] text-[#047857]">給你的小提醒</h3>
        <p className="text-[13px] font-normal leading-[19px] text-muted">{reminder}</p>
      </div>
    </section>
  );
}

export default BlindSpotReminder;
