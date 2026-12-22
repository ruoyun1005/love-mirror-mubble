import { useEffect, useState } from 'react';

const KEYBOARD_MIN_HEIGHT = 120;

function readViewport() {
  const vv = window.visualViewport;
  if (!vv) return { top: 0, height: window.innerHeight, keyboardOpen: false };
  return {
    top: vv.offsetTop,
    height: vv.height,
    keyboardOpen: window.innerHeight - vv.height > KEYBOARD_MIN_HEIGHT,
  };
}

/**
 * 追蹤手機「實際看得到的畫面」大小（扣掉鍵盤），並在頁面開啟期間鎖住整頁捲動。
 */
export function useKeyboardViewport() {
  const [viewport, setViewport] = useState(readViewport);

  useEffect(() => {
    const vv = window.visualViewport;
    const update = () => {
      if (vv && vv.scale > 1.01) return; // 使用者自己放大畫面時不調整
      setViewport(readViewport());
    };

    const html = document.documentElement;
    const { body } = document;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    window.scrollTo(0, 0);
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    const target = vv ?? window;
    target.addEventListener('resize', update);
    target.addEventListener('scroll', update);
    update();

    return () => {
      target.removeEventListener('resize', update);
      target.removeEventListener('scroll', update);
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, []);

  return viewport;
}
