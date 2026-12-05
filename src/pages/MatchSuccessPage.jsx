import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PersonaCanvas, SafeAreaLayout } from '../design-system';

const RING_PERSONAS = [
  { id: 'heart', size: 108, left: -16, top: -18, rotate: -10 },
  { id: 'peach', size: 136, left: 102, top: -32, rotate: 0 },
  { id: 'bluebird', size: 86, left: 280, top: -4, rotate: 0 },
  { id: 'sun', size: 118, left: -24, top: 148, rotate: -12 },
  { id: 'squirrel', size: 112, left: 320, top: 146, rotate: 6 },
  { id: 'crab', size: 120, left: -44, top: 322, rotate: 0 },
  { id: 'cube', size: 114, left: 344, top: 328, rotate: 10 },
  { id: 'cheese-wedge', size: 112, left: -28, top: 574, rotate: 0 },
  { id: 'avocado', size: 124, left: 110, top: 588, rotate: 0 },
  { id: 'ladybug', size: 128, left: 252, top: 576, rotate: 0 },
  { id: 'green-apple', size: 116, left: 6, top: 752, rotate: 0 },
  { id: 'fox', size: 134, left: 136, top: 734, rotate: -12 },
  { id: 'star', size: 128, left: 292, top: 738, rotate: 0 },
];

/**
 * 05-1 配對成功 (Figma node 113:2419)
 * Vibrant violet celebration screen with surrounding personas, center pair spotlight, and chat CTA.
 */
export function MatchSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const match = location.state?.match || {
    id: 'xiaoyan',
    name: '小言',
    myPersonaId: 'green-apple',
    myPersonaName: '共同成長型',
    partnerPersonaId: 'cookie',
    partnerPersonaName: '長期承諾型',
    matchScore: 93,
  };

  return (
    <SafeAreaLayout padded={false} className="bg-[#5343f0]" contentClassName="pt-0 bg-[#5343f0]">
      <div className="relative flex-1 flex flex-col items-center justify-center overflow-hidden min-h-[844px] bg-[#5343f0] px-6">
        {/* Surrounding Personas */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          {RING_PERSONAS.map((item) => (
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

        {/* Center Dark Glow Backdrop */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[280px] h-[440px] rounded-full bg-[#241b75]/70 blur-3xl pointer-events-none"
        />

        {/* Center Match Spotlight */}
        <div className="relative z-10 flex flex-col items-center text-center mt-10">
          <p className="text-sub font-bold tracking-[0.18em] text-[#e0e7ff]">
            IT&apos;S A MATCH
          </p>
          <h1 className="mt-2 font-display text-[40px] leading-tight text-white">
            你們同頻了！
          </h1>

          {/* Paired Personas with Heart */}
          <div className="mt-8 flex items-center justify-center gap-1">
            <div className="-rotate-6">
              <PersonaCanvas
                personaId={match.myPersonaId || 'green-apple'}
                size={112}
                showDefaultOutfit={false}
              />
            </div>
            <div className="-mx-2 -mt-6 z-10">
              <PersonaCanvas personaId="heart" size={32} showDefaultOutfit={false} />
            </div>
            <div className="rotate-6">
              <PersonaCanvas
                personaId={match.partnerPersonaId || 'cookie'}
                size={112}
                showDefaultOutfit={false}
              />
            </div>
          </div>

          <p className="mt-6 text-body font-medium text-white">
            {match.name}接受了你的破冰邀請
          </p>
          <p className="mt-1.5 text-sub text-[#e0e7ff]">
            {match.myPersonaName || '共同成長型'} × {match.partnerPersonaName || '長期承諾型'} ·{' '}
            {match.matchScore || 93}% 同頻
          </p>
        </div>

        {/* Bottom Actions */}
        <div className="relative z-20 w-full mt-24 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={() => navigate(`/chat/${match.id || 'xiaoyan'}`)}
            className="w-full h-[56px] rounded-pill bg-white text-primary font-bold text-[17px] shadow-[0_4px_0_0_rgba(30,26,99,0.28)] hover:bg-aurora active:translate-y-[2px] transition-all cursor-pointer"
          >
            開啟私密聊天室
          </button>
          <button
            type="button"
            onClick={() => navigate('/explore')}
            className="text-body font-bold text-white/95 hover:text-white cursor-pointer py-1"
          >
            稍後再說
          </button>
        </div>
      </div>
    </SafeAreaLayout>
  );
}

export default MatchSuccessPage;
