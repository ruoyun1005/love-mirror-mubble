import React from 'react';
import bellSvg from '../../assets/icons/bell.svg';
import chatSvg from '../../assets/icons/chat.svg';
import closeSvg from '../../assets/icons/close.svg';
import homeSvg from '../../assets/icons/home.svg';
import quizSvg from '../../assets/icons/quiz.svg';
import shirtSvg from '../../assets/icons/shirt.svg';
import userSvg from '../../assets/icons/user.svg';

export const ICON_ASSETS = {
  bell: bellSvg,
  chat: chatSvg,
  close: closeSvg,
  home: homeSvg,
  quiz: quizSvg,
  shirt: shirtSvg,
  user: userSvg,
};

/**
 * Shared Icon component using Figma-exported SVG assets.
 * Supports: 'bell' | 'chat' | 'close' | 'filter' | 'home' | 'quiz' | 'shirt' | 'user'
 *           'back' | 'camera' | 'lock' | 'chevronDown'
 */
export function Icon({ name, size = 22, label, className = '', ...props }) {
  const inlineIconProps = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    role: label ? 'img' : undefined,
    'aria-label': label,
    'aria-hidden': label ? undefined : true,
    className: ['inline-block shrink-0', className].filter(Boolean).join(' '),
    ...props,
  };

  if (name === 'filter') {
    return (
      <svg {...inlineIconProps}>
        <line x1="4" y1="6" x2="20" y2="6" />
        <line x1="4" y1="12" x2="20" y2="12" />
        <line x1="4" y1="18" x2="20" y2="18" />
        <circle cx="8" cy="6" r="2" fill="white" />
        <circle cx="16" cy="12" r="2" fill="white" />
        <circle cx="10" cy="18" r="2" fill="white" />
      </svg>
    );
  }

  if (name === 'back') {
    return (
      <svg {...inlineIconProps} strokeWidth="2">
        <polyline points="15 18 9 12 15 6" />
      </svg>
    );
  }

  if (name === 'chevronDown') {
    return (
      <svg {...inlineIconProps} strokeWidth="1.8">
        <polyline points="6 9 12 15 18 9" />
      </svg>
    );
  }

  if (name === 'camera') {
    return (
      <svg {...inlineIconProps} strokeWidth="1.8">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
        <circle cx="12" cy="13" r="4" />
      </svg>
    );
  }

  if (name === 'lock') {
    return (
      <svg {...inlineIconProps} strokeWidth="1.8">
        <rect x="4" y="11" width="16" height="10" rx="2.5" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
    );
  }

  if (name === 'arrowRight') {
    return (
      <svg {...inlineIconProps} strokeWidth="2">
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="13 6 19 12 13 18" />
      </svg>
    );
  }

  if (name === 'download') {
    return (
      <svg {...inlineIconProps} strokeWidth="2">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
    );
  }

  if (name === 'check') {
    return (
      <svg {...inlineIconProps} strokeWidth="2.4">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    );
  }

  if (name === 'plus') {
    return (
      <svg {...inlineIconProps} strokeWidth="2">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    );
  }

  if (name === 'send') {
    return (
      <svg {...inlineIconProps} strokeWidth="1.9">
        <line x1="22" y1="2" x2="11" y2="13" />
        <polygon points="22 2 15 22 11 13 2 9 22 2" />
      </svg>
    );
  }

  if (name === 'more') {
    return (
      <svg {...inlineIconProps} strokeWidth="2">
        <circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
        <circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (name === 'glasses') {
    return (
      <svg {...inlineIconProps} strokeWidth="2">
        <circle cx="7.5" cy="12" r="4" />
        <circle cx="16.5" cy="12" r="4" />
        <line x1="11.5" y1="12" x2="12.5" y2="12" />
      </svg>
    );
  }

  if (name === 'coin') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={['inline-block shrink-0', className].filter(Boolean).join(' ')}
        {...props}
      >
        <circle cx="18" cy="18" r="17" fill="#FDE68A" />
        <circle cx="18" cy="18" r="13" stroke="#D97706" strokeWidth="1.6" />
        <text
          x="18"
          y="23"
          textAnchor="middle"
          fill="#B45309"
          fontSize="15"
          fontWeight="700"
          fontFamily="Noto Sans TC, sans-serif"
        >
          $
        </text>
      </svg>
    );
  }

  const src = ICON_ASSETS[name];
  if (!src) return null;

  return (
    <img
      src={src}
      alt={label || ''}
      aria-hidden={label ? undefined : true}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={['inline-block shrink-0 object-contain', className].filter(Boolean).join(' ')}
      {...props}
    />
  );
}

export default Icon;
