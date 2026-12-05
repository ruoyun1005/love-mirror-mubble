import React from 'react';

const VARIANT_CLASSES = {
  match: 'bg-white text-teal h-[30px] px-3.5 text-caption font-bold shadow-card',
  primary: 'bg-primary text-white h-[30px] px-3 text-sub font-bold',
  category: 'bg-white text-primary h-[30px] px-3 text-sub font-bold',
  unread: 'bg-red text-white min-w-[18px] h-[18px] px-1 text-caption font-bold',
  aurora: 'bg-aurora text-primary h-[24px] px-2.5 text-caption font-bold',
  lavender: 'bg-lavender text-purple h-[24px] px-2.5 text-caption font-bold',
  mint: 'bg-mint text-teal h-[24px] px-2.5 text-caption font-bold',
  peach: 'bg-peach text-muted h-[24px] px-2.5 text-caption font-bold',
  rose: 'bg-rose text-red h-[24px] px-2.5 text-caption font-bold',
  blue: 'bg-blue text-muted h-[24px] px-2.5 text-caption font-bold',
};

/**
 * Shared Badge component mapped from Figma:
 * - Match score pill (node 65:932): White bg, Teal (#0D9488) 11px Bold text, 30px height
 * - Unread count badge (node 65:887): Red (#E0526C) bg, White 10px text, 17px pill
 */
export function Badge({ variant = 'aurora', className = '', children, ...props }) {
  return (
    <span
      className={[
        'inline-flex items-center justify-center rounded-pill whitespace-nowrap leading-none',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.aurora,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </span>
  );
}

export default Badge;
