import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Heading,
  Input,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
  glassMagicMirrorSvg,
} from '../design-system';

const MAX_ACCOUNT_LENGTH = 20;

/**
 * 01 歡迎與登入 (Figma node 65:718)
 * Follows Love Mirror Bubble Design System tokens, components, and local SVG assets.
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
    <SafeAreaLayout padded={false} contentClassName="pt-0 sm:safe-area-top">
      {/* Top Aurora Hero Section (Figma node 65:733 - 65:745) */}
      <section
        aria-label="戀愛魔鏡泡泡歡迎視覺"
        className="relative w-full bg-aurora overflow-hidden pt-12 pb-3 sm:pt-7"
      >
        <div className="relative mx-auto w-full max-w-[402px] h-[358px]">
          {/* Center Glass Magic Mirror Bubble */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2 top-[17px] size-[256px] pointer-events-none"
          >
            <div className="absolute inset-[-3.91%_-11.72%_-19.53%_-11.72%]">
              <img
                src={glassMagicMirrorSvg}
                alt=""
                className="block size-full max-w-none"
              />
            </div>
          </div>

          {/* Center Persona: 04 green-apple · 共同成長型 */}
          <div className="absolute left-1/2 -translate-x-1/2 top-[49px] z-10">
            <PersonaCanvas personaId="green-apple" size={174} />
          </div>

          {/* Bottom-left Persona: 01 cookie · 長期承諾型 */}
          <div className="absolute left-[21px] top-[180px] z-10 max-[360px]:left-2 max-[360px]:scale-90">
            <PersonaCanvas personaId="cookie" size={104} />
          </div>

          {/* Bottom-right Persona: 19 crescent-moon · 隱私界線型 */}
          <div className="absolute right-[18px] top-[160px] z-10 max-[360px]:right-2 max-[360px]:scale-90">
            <PersonaCanvas personaId="crescent-moon" size={106} />
          </div>

          {/* Title Pill & Tagline */}
          <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center px-6">
            <div className="bg-white rounded-pill min-h-[51px] px-7 flex items-center justify-center shadow-card">
              <Heading level="display" className="tracking-tight whitespace-nowrap">
                戀愛魔鏡泡泡
              </Heading>
            </div>
            <Text variant="body" className="mt-1.5 text-center">
              用客觀標籤，遇見同頻靈魂
            </Text>
          </div>
        </div>
      </section>

      {/* Login / Register Form Section (Figma node 65:746 - 65:766) */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex-1 flex flex-col px-6 pt-6 pb-8"
      >
        <div className="flex flex-col gap-3">
          <Input
            name="account"
            label="帳號  ·  最多 20 字"
            placeholder="輸入你的帳號"
            value={account}
            onChange={handleAccountChange}
            maxLength={MAX_ACCOUNT_LENGTH}
            showCount
            autoComplete="username"
            error={errors.account}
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

        <div className="mt-auto pt-14 flex flex-col items-center gap-2">
          <Button type="submit" variant="primary" fullWidth loading={isSubmitting}>
            登入 / 註冊帳號
          </Button>
          <Text variant="micro" className="text-center">
            繼續即表示你已年滿 18 歲，並同意服務條款與隱私政策
          </Text>
        </div>
      </form>
    </SafeAreaLayout>
  );
}

export default WelcomeLoginPage;
