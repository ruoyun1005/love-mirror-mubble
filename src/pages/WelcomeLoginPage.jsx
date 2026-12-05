import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Input,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
  heroBubblesSvg,
} from '../design-system';

const MAX_ACCOUNT_LENGTH = 20;

const HERO_PERSONAS = [
  { id: 'fox', size: 150, left: -55, top: -2, rotate: -15 },
  { id: 'star', size: 190, left: 50, top: 4, rotate: 0 },
  { id: 'rocket', size: 180, left: 220, top: -20, rotate: -6 },
  { id: 'crescent-moon', size: 140, left: 312, top: 14, rotate: 12 },
  { id: 'arrow', size: 190, left: -60, top: 82, rotate: -12 },
  { id: 'capybara', size: 170, left: 288, top: 102, rotate: 8 },
  { id: 'octopus', size: 170, left: 82, top: 82, rotate: -6 },
  { id: 'heart', size: 190, left: 190, top: 86, rotate: 10 },
  { id: 'peach', size: 190, left: -44, top: 176, rotate: 0 },
  { id: 'bluebird', size: 120, left: 326, top: 190, rotate: 0 },
  { id: 'bear', size: 170, left: 94, top: 166, rotate: 4 },
  { id: 'sun', size: 160, left: 222, top: 172, rotate: -10 },
  { id: 'cube', size: 170, left: -22, top: 248, rotate: 6 },
  { id: 'cheese-wedge', size: 170, left: 246, top: 248, rotate: -8 },
  { id: 'avocado', size: 190, left: 104, top: 262, rotate: 0 },
  { id: 'ladybug', size: 130, left: 326, top: 280, rotate: 0 },
];

/**
 * 01 歡迎與登入 (Figma node 93:1290)
 * Follows updated Love Mirror Bubble Design System with deep indigo persona collage hero & pill CTA.
 */
export function WelcomeLoginPage({ onAuthenticate }) {
  const navigate = useNavigate();
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ account: '', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAccountChange = (e) => {
    const value = e.target.value.slice(0, MAX_ACCOUNT_LENGTH);
    setAccount(value);
    if (errors.account) {
      setErrors((prev) => ({ ...prev, account: '' }));
    }
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (errors.password) {
      setErrors((prev) => ({ ...prev, password: '' }));
    }
  };

  const validate = () => {
    const trimmedAccount = account.trim();
    const nextErrors = { account: '', password: '' };

    if (!trimmedAccount) {
      nextErrors.account = '請輸入你的帳號';
    } else if (trimmedAccount.length > MAX_ACCOUNT_LENGTH) {
      nextErrors.account = `帳號最多 ${MAX_ACCOUNT_LENGTH} 字`;
    }

    if (!password) {
      nextErrors.password = '請輸入你的密碼';
    } else if (password.length < 4) {
      nextErrors.password = '密碼至少需要 4 個字元';
    }

    setErrors(nextErrors);
    return !nextErrors.account && !nextErrors.password;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const credentials = { account: account.trim(), password };
      if (typeof onAuthenticate === 'function') {
        await onAuthenticate(credentials);
      } else {
        sessionStorage.setItem('loveBubbleAccount', credentials.account);
      }
      const hasProfile = Boolean(sessionStorage.getItem('loveBubbleProfile'));
      navigate(hasProfile ? '/explore' : '/create-profile');
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        password: err?.message || '登入失敗，請稍後再試',
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaLayout padded={false} contentClassName="pt-0">
      {/* Top Deep-Indigo Persona Collage Hero (Figma node 96:2417 - 96:2580) */}
      <section
        aria-label="戀愛魔鏡泡泡歡迎視覺"
        className="relative w-full h-[470px] bg-hero-gradient overflow-hidden shrink-0"
      >
        <div className="relative mx-auto w-full max-w-[402px] h-full">
          {/* 16 Geometric Shape Personas Collage */}
          {HERO_PERSONAS.map((item) => (
            <div
              key={item.id}
              aria-hidden="true"
              className="absolute pointer-events-none"
              style={{
                left: `${item.left}px`,
                top: `${item.top}px`,
                transform: item.rotate ? `rotate(${item.rotate}deg)` : undefined,
              }}
            >
              <PersonaCanvas personaId={item.id} size={item.size} showDefaultOutfit={false} />
            </div>
          ))}

          {/* Bottom Fade Gradient for Text Contrast */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[140px] bg-hero-fade pointer-events-none z-10"
          />

          {/* Floating Bubbles & Sparkles Overlay */}
          <img
            src={heroBubblesSvg}
            alt=""
            aria-hidden="true"
            className="absolute inset-x-[24px] top-[110px] w-[361px] h-auto pointer-events-none z-10"
          />

          {/* Title & Tagline */}
          <div className="absolute inset-x-0 bottom-[32px] z-20 flex flex-col items-center px-6 text-center">
            <h1 className="font-display text-[40px] leading-[1.2] text-white tracking-wide whitespace-nowrap">
              戀愛魔鏡泡泡
            </h1>
            <p className="mt-2 text-body font-normal text-[#e0e7ff] whitespace-nowrap">
              用客觀標籤，遇見同頻靈魂
            </p>
          </div>
        </div>
      </section>

      {/* Bottom Rounded Form Sheet (Figma node 96:2581 - 96:2590) */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative z-20 -mt-[20px] flex-1 flex flex-col bg-canvas rounded-t-[28px] px-6 pt-8 pb-8"
      >
        <div className="flex flex-col gap-3.5">
          <Input
            name="account"
            label="帳號 · 最多 20 字"
            placeholder="輸入你的帳號"
            value={account}
            onChange={handleAccountChange}
            maxLength={MAX_ACCOUNT_LENGTH}
            showCount
            autoComplete="username"
            error={errors.account}
            inputClassName="h-[50px]"
          />

          <Input
            name="password"
            type={showPassword ? 'text' : 'password'}
            label="密碼"
            placeholder="輸入你的密碼"
            value={password}
            onChange={handlePasswordChange}
            autoComplete="current-password"
            error={errors.password}
            inputClassName="h-[50px]"
            rightAdornment={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? '隱藏密碼' : '顯示密碼'}
                className="text-caption font-bold text-hint hover:text-primary transition-colors cursor-pointer px-1"
              >
                {showPassword ? '隱藏' : '顯示'}
              </button>
            }
          />
        </div>

        <div className="mt-7 flex flex-col items-center gap-4">
          <Button type="submit" variant="cta" fullWidth loading={isSubmitting}>
            登入 / 註冊帳號
          </Button>
          <Text variant="caption" className="text-hint text-center">
            繼續即表示你已年滿 18 歲，並同意服務條款與隱私政策
          </Text>
        </div>
      </form>
    </SafeAreaLayout>
  );
}

export default WelcomeLoginPage;
