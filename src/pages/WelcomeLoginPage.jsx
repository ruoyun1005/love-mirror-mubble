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
import { useAuth } from '../hooks/useAuth';

const MAX_ACCOUNT_LENGTH = 100;
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const MIN_PASSWORD_LENGTH = 6; // Supabase 預設的密碼最小長度

// 示範帳號：需先在 Supabase → Authentication → Users 建立（與 authApi 的 DEMO_EMAIL 相同）
const DEMO_EMAIL = 'demo@lovemirror.app';
const DEMO_PASSWORD = 'demo1234';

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
 */
export function WelcomeLoginPage({ onAuthenticate }) {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ account: '', password: '' });
  const [submittingAction, setSubmittingAction] = useState(null); // 'login' | 'register' | 'demo' | null

  const isSubmitting = Boolean(submittingAction);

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

  const validate = (accVal = account, pwdVal = password) => {
    const trimmedAccount = accVal.trim();
    const nextErrors = { account: '', password: '' };

    if (!trimmedAccount) {
      nextErrors.account = '請輸入你的 Email 帳號';
    } else if (!EMAIL_PATTERN.test(trimmedAccount)) {
      nextErrors.account = '帳號必須是正確的 Email 格式';
    }

    if (!pwdVal) {
      nextErrors.password = '請輸入你的密碼';
    } else if (pwdVal.length < MIN_PASSWORD_LENGTH) {
      nextErrors.password = `密碼至少需要 ${MIN_PASSWORD_LENGTH} 個字元`;
    }

    setErrors(nextErrors);
    return !nextErrors.account && !nextErrors.password;
  };

  const applyAuthError = (err) => {
    const msg = err?.message || '操作失敗，請稍後再試';
    if (msg.includes('帳號')) {
      setErrors({ account: msg, password: '' });
    } else {
      setErrors({ account: '', password: msg });
    }
  };

  const handleLogin = async (e, overrideCreds = null, actionName = 'login') => {
    if (e) e.preventDefault();
    if (isSubmitting) return;

    const acc = overrideCreds ? overrideCreds.account : account;
    const pwd = overrideCreds ? overrideCreds.password : password;
    if (!validate(acc, pwd)) return;

    setSubmittingAction(actionName);
    try {
      const credentials = { account: acc.trim(), password: pwd };
      if (typeof onAuthenticate === 'function') {
        await onAuthenticate(credentials);
        navigate('/explore', { replace: true });
        return;
      }
      const res = await login(credentials);
      navigate(res.profileComplete ? '/explore' : '/create-profile', { replace: true });
    } catch (err) {
      applyAuthError(err);
    } finally {
      setSubmittingAction(null);
    }
  };

  const handleRegister = async () => {
    if (isSubmitting) return;
    if (!validate()) return;

    setSubmittingAction('register');
    try {
      const credentials = { account: account.trim(), password };
      if (typeof onAuthenticate === 'function') {
        await onAuthenticate(credentials);
        navigate('/create-profile', { replace: true });
        return;
      }
      await register(credentials);
      navigate('/create-profile', { replace: true });
    } catch (err) {
      applyAuthError(err);
    } finally {
      setSubmittingAction(null);
    }
  };

  const handleDemoLogin = async () => {
    if (isSubmitting) return;
    setAccount(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setErrors({ account: '', password: '' });
    await handleLogin(null, { account: DEMO_EMAIL, password: DEMO_PASSWORD }, 'demo');
  };

  return (
    <SafeAreaLayout padded={false} contentClassName="pt-0">
      {/* Top Deep-Indigo Persona Collage Hero */}
      <section
        aria-label="戀愛魔鏡泡泡歡迎視覺"
        className="relative w-full h-[470px] bg-hero-gradient overflow-hidden shrink-0"
      >
        <div className="relative mx-auto w-full max-w-[402px] h-full">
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

          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[140px] bg-hero-fade pointer-events-none z-10"
          />

          <img
            src={heroBubblesSvg}
            alt=""
            aria-hidden="true"
            className="absolute inset-x-[24px] top-[110px] w-[361px] h-auto pointer-events-none z-10"
          />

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

      {/* Bottom Rounded Form Sheet */}
      <form
        onSubmit={handleLogin}
        noValidate
        className="relative z-20 -mt-[20px] flex-1 flex flex-col bg-canvas rounded-t-[28px] px-6 pt-8 pb-8"
      >
        <div className="flex flex-col gap-3.5">
          <Input
            name="account"
            type="email"
            label="Email 帳號"
            placeholder="輸入你的 Email"
            value={account}
            onChange={handleAccountChange}
            maxLength={MAX_ACCOUNT_LENGTH}
            autoComplete="email"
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

        <div className="mt-6 flex flex-col items-center gap-3">
          <Button
            type="submit"
            variant="cta"
            fullWidth
            loading={submittingAction === 'login' || submittingAction === 'demo'}
            disabled={isSubmitting}
          >
            登入
          </Button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleDemoLogin}
            className="text-sub font-bold text-primary hover:underline cursor-pointer disabled:opacity-50 py-0.5"
          >
            使用示範帳號登入
          </button>

          <Button
            type="button"
            variant="secondary"
            fullWidth
            loading={submittingAction === 'register'}
            disabled={isSubmitting}
            onClick={handleRegister}
          >
            註冊新帳號
          </Button>

          <Text variant="caption" className="text-hint text-center pt-1">
            繼續即表示你已年滿 18 歲，並同意服務條款與隱私政策
          </Text>
        </div>
      </form>
    </SafeAreaLayout>
  );
}

export default WelcomeLoginPage;
