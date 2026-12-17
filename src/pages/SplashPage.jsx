import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PersonaCanvas, SafeAreaLayout } from '../design-system';
import { useAuth } from '../hooks/useAuth';

const TOP_PERSONAS = [
  { id: 'star', size: 120, left: -12, top: -36, rotate: 0 },
  { id: 'rocket', size: 112, left: 108, top: -48, rotate: 8 },
  { id: 'fox', size: 84, left: 136, top: 34, rotate: -14 },
  { id: 'heart', size: 106, left: 210, top: -32, rotate: 4 },
  { id: 'bluebird', size: 54, left: 274, top: 56, rotate: 0 },
  { id: 'sun', size: 96, left: 334, top: -22, rotate: -10 },
];

const BOTTOM_PERSONAS = [
  { id: 'cookie', size: 124, left: -10, top: 0, rotate: -6 },
  { id: 'octopus', size: 116, left: 120, top: -6, rotate: -4 },
  { id: 'crescent-moon', size: 94, left: 222, top: 0, rotate: -10 },
  { id: 'capybara', size: 138, left: 272, top: 32, rotate: 0 },
  { id: 'peach', size: 136, left: -18, top: 96, rotate: 0 },
  { id: 'bear', size: 136, left: 112, top: 92, rotate: 4 },
  { id: 'cube', size: 126, left: 238, top: 94, rotate: 0 },
  { id: 'ladybug', size: 70, left: 344, top: 68, rotate: 0 },
  { id: 'crab', size: 108, left: 338, top: 146, rotate: 0 },
  { id: 'avocado', size: 130, left: 46, top: 214, rotate: 0 },
];

/**
 * 00 啟動頁 (Figma node 112:2240)
 * Deep indigo splash screen with geometric shape personas, lime-yellow Huninn title,
 * rotated mint tagline pill, and tactile lime CTA button.
 */
export function SplashPage() {
  const navigate = useNavigate();
  const { isAuthenticated, profileComplete, profileName, email, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const ctaLabel = !isAuthenticated
    ? '開始探索 →'
    : profileComplete
      ? `${profileName || email}，歡迎回來！ →`
      : '繼續建立個人檔案 →';

  const ctaTarget = !isAuthenticated
    ? '/login'
    : profileComplete
      ? '/explore'
      : '/create-profile';

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <SafeAreaLayout padded={false} className="bg-[#27319b]" contentClassName="pt-0 bg-[#27319b]">
      <div className="relative flex-1 flex flex-col justify-between overflow-hidden min-h-[844px] bg-[#27319b]">
        {/* Top Personas Collage */}
        <div aria-hidden="true" className="relative w-full h-[140px] shrink-0 pointer-events-none">
          {TOP_PERSONAS.map((item) => (
            <div
              key={item.id}
              className="absolute"
              style={{
                left: `${item.left}px`,
                top: `${item.top}px`,
                transform: item.rotate ? `rotate(${item.rotate}deg)` : undefined,
              }}
            >
              <PersonaCanvas personaId={item.id} size={item.size} showDefaultOutfit={false} />
            </div>
          ))}
        </div>

        {/* Center Brand Hero */}
        <div className="relative z-10 flex flex-col items-center px-6 py-4 text-center">
          {/* Decorative dots */}
          <span
            aria-hidden="true"
            className="absolute left-[44px] top-[14px] size-[24px] rounded-full bg-[#d9f959]"
          />
          <span
            aria-hidden="true"
            className="absolute left-[194px] -top-[18px] size-[14px] rounded-full bg-white"
          />

          {/* Starburst "嗨！" badge */}
          <div
            aria-hidden="true"
            className="absolute right-[10px] -top-[18px] size-[98px] flex items-center justify-center rotate-12"
          >
            <svg viewBox="0 0 100 100" className="absolute inset-0 size-full text-[#d9f959]">
              <polygon
                fill="currentColor"
                points="50,2 60,20 79,10 75,30 96,33 81,48 96,63 76,68 80,88 61,79 50,98 39,79 20,88 24,68 4,63 19,48 4,33 25,30 21,10 40,20"
              />
            </svg>
            <span className="relative z-10 font-display text-[22px] text-[#1e1a63]">嗨！</span>
          </div>

          <p className="mt-10 text-sub font-bold tracking-[0.22em] text-[#d9f959]">
            LOVE MIRROR BUBBLE
          </p>

          <h1 className="mt-3 font-display text-[56px] leading-[1.12] text-[#d9f959] tracking-wide">
            戀愛
            <br />
            魔鏡泡泡
          </h1>

          {/* Tilted Mint Tagline Pill */}
          <div className="relative mt-6 inline-flex items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute -left-[34px] top-[16px] size-[42px] rounded-full bg-[#a5b4fc]"
            />
            <span
              aria-hidden="true"
              className="absolute -right-[24px] -top-[4px] size-[32px] rounded-full bg-[#f9a8d4]"
            />
            <div className="relative z-10 -rotate-3 bg-[#bbf7d0] px-7 py-3 rounded-pill shadow-sm">
              <span className="font-bold text-[18px] text-[#1e1a63] whitespace-nowrap">
                照照魔鏡，遇見 20 種愛！
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Personas Collage + CTA */}
        <div className="relative w-full h-[300px] shrink-0">
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
            {BOTTOM_PERSONAS.map((item) => (
              <div
                key={item.id}
                className="absolute"
                style={{
                  left: `${item.left}px`,
                  top: `${item.top}px`,
                  transform: item.rotate ? `rotate(${item.rotate}deg)` : undefined,
                }}
              >
                <PersonaCanvas personaId={item.id} size={item.size} showDefaultOutfit={false} />
              </div>
            ))}
          </div>

          <div className="absolute inset-x-6 bottom-8 z-20 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(ctaTarget)}
              className="w-full h-[58px] rounded-button bg-[#d9f959] text-[#1e1a63] font-bold text-[18px] shadow-[0_4px_0_0_#1e1a63] hover:brightness-95 active:translate-y-[2px] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {ctaLabel}
            </button>

            {isAuthenticated && (
              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="px-3 py-1 rounded-pill bg-[#1e1a63]/75 text-white/95 text-sub font-bold hover:text-white hover:bg-[#1e1a63]/90 transition-colors cursor-pointer disabled:opacity-50 backdrop-blur-xs"
              >
                {loggingOut ? '登出中…' : '不是你？登出'}
              </button>
            )}
          </div>
        </div>
      </div>
    </SafeAreaLayout>
  );
}

export default SplashPage;
