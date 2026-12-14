import React from 'react';
import { Button, Text } from '../design-system';

function ModalAccessoryThumb({ item }) {
  if (item.layers) {
    return (
      <div className="relative h-[48px] w-[68px]">
        {item.layers.map((layer, idx) => (
          <div
            key={idx}
            className="absolute flex items-center justify-center"
            style={{ inset: layer.inset }}
          >
            <img
              src={layer.src}
              alt=""
              className="block size-full max-w-none object-contain"
              style={layer.rotate ? { transform: `rotate(${layer.rotate}deg)` } : undefined}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <img
      src={item.src}
      alt={item.name}
      className="h-[46px] w-auto max-w-[76px] object-contain"
      style={item.artRotate ? { transform: `rotate(${item.artRotate}deg)` } : undefined}
    />
  );
}

/**
 * 配件購買確認彈窗（魔法更衣室與泡泡造型商店共用）
 */
export function PurchaseConfirmModal({
  item,
  coins = 0,
  loading = false,
  description = '兌換後可立即到魔法更衣室幫角色換上',
  onCancel,
  onConfirm,
  onGoQuiz,
}) {
  if (!item) return null;

  const canAfford = coins >= item.price;
  const deficit = Math.max(0, item.price - coins);
  const remaining = Math.max(0, coins - item.price);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="purchase-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-6 backdrop-blur-[2px]"
      onClick={() => {
        if (!loading) onCancel?.();
      }}
    >
      <div
        className="w-full max-w-[340px] rounded-[28px] bg-white p-6 shadow-xl flex flex-col items-center gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="size-[84px] rounded-[24px] bg-aurora flex items-center justify-center">
          <ModalAccessoryThumb item={item} />
        </div>

        <div className="text-center">
          <h2 id="purchase-confirm-title" className="text-[20px] font-bold text-ink">
            兌換「{item.name}」
          </h2>
          <Text variant="sub" className="text-muted mt-1">
            {canAfford ? description : `還差 ${deficit} 泡泡幣，完成測驗和成就可以獲得泡泡幣`}
          </Text>
        </div>

        <div className="w-full rounded-[18px] bg-canvas p-3.5 flex flex-col gap-2 text-sub">
          <div className="flex items-center justify-between">
            <span className="text-muted">配件價格</span>
            <span className="font-bold text-[#92400e] tabular-nums">◉ {item.price}</span>
          </div>
          {canAfford ? (
            <div className="flex items-center justify-between border-t border-line/70 pt-2">
              <span className="text-muted">兌換後剩餘泡泡幣</span>
              <span className="font-bold text-ink tabular-nums">◉ {remaining}</span>
            </div>
          ) : (
            <div className="flex items-center justify-between border-t border-line/70 pt-2">
              <span className="text-muted">目前泡泡幣</span>
              <span className="font-bold text-ink tabular-nums">◉ {coins}</span>
            </div>
          )}
        </div>

        {canAfford ? (
          <div className="w-full flex items-center gap-2.5 pt-1">
            <Button
              variant="muted"
              size="pill"
              disabled={loading}
              onClick={onCancel}
              className="flex-1"
            >
              取消
            </Button>
            <Button
              variant="primary"
              size="pill"
              loading={loading}
              onClick={onConfirm}
              className="flex-1"
            >
              兌換
            </Button>
          </div>
        ) : (
          <div className="w-full flex flex-col gap-2 pt-1">
            <div className="w-full flex items-center gap-2.5">
              <Button variant="muted" size="pill" onClick={onCancel} className="flex-1">
                關閉
              </Button>
              <Button variant="primary" size="pill" disabled className="flex-1">
                兌換
              </Button>
            </div>
            <Button variant="secondary" size="pill" fullWidth onClick={onGoQuiz}>
              去做測驗
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default PurchaseConfirmModal;
