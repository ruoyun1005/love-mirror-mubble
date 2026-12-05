import React from 'react';

const HEADING_CLASSES = {
  display: 'text-display font-bold text-ink',
  h1: 'text-h1 font-bold text-ink',
  h2: 'text-h2 font-bold text-ink',
  h3: 'text-h3 font-bold text-ink',
};

const TEXT_CLASSES = {
  body: 'text-body font-normal text-muted',
  bodyBold: 'text-body font-bold text-ink',
  sub: 'text-sub font-normal text-muted',
  subBold: 'text-sub font-bold text-ink',
  label: 'text-label font-normal text-muted',
  caption: 'text-caption font-normal text-hint',
  captionBold: 'text-caption font-bold text-ink',
  micro: 'text-micro font-normal text-hint',
};

/**
 * Uppercase section eyebrow in Primary (#4F46E5), 13px Bold (nodes 65:276, 65:279, 65:328)
 */
export function Eyebrow({ className = '', children, ...props }) {
  return (
    <p
      className={['text-sub font-bold text-primary tracking-wide', className]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </p>
  );
}

/**
 * Semantic Heading mapped to Noto Sans TC scale (32 / 29 / 24 / 18)
 */
export function Heading({ level = 'h1', as, className = '', children, ...props }) {
  const Tag = as || (level === 'display' ? 'h1' : level);
  return (
    <Tag
      className={[HEADING_CLASSES[level] || HEADING_CLASSES.h1, className]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </Tag>
  );
}

/**
 * Semantic Text mapped to Noto Sans TC scale (15 / 13 / 12 / 11 / 10)
 */
export function Text({ variant = 'body', as = 'p', className = '', children, ...props }) {
  const Tag = as;
  return (
    <Tag
      className={[TEXT_CLASSES[variant] || TEXT_CLASSES.body, className]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </Tag>
  );
}
