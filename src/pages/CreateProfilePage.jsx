import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Icon,
  Input,
  SafeAreaLayout,
  Select,
  Text,
  TopBar,
} from '../design-system';

const MAX_NICKNAME_LENGTH = 15;

const GENDER_OPTIONS = [
  { value: 'unspecified', label: '不指定' },
  { value: 'female', label: '女性' },
  { value: 'male', label: '男性' },
  { value: 'non-binary', label: '非二元性別' },
  { value: 'other', label: '其他' },
];

const REGION_OPTIONS = [
  '台北市',
  '新北市',
  '基隆市',
  '桃園市',
  '新竹市',
  '新竹縣',
  '苗栗縣',
  '台中市',
  '彰化縣',
  '南投縣',
  '雲林縣',
  '嘉義市',
  '嘉義縣',
  '台南市',
  '高雄市',
  '屏東縣',
  '宜蘭縣',
  '花蓮縣',
  '台東縣',
  '澎湖縣',
  '金門縣',
  '連江縣',
];

function isAtLeast18(dateStr) {
  if (!dateStr) return false;
  const birth = new Date(dateStr);
  if (Number.isNaN(birth.getTime())) return false;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age >= 18;
}

/**
 * 02 建立個人檔案 (Figma node 65:769)
 * Uses existing Design System tokens, TopBar, Input, Select, Button, Icon, SafeAreaLayout.
 */
export function CreateProfilePage({ onSaveProfile }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [nickname, setNickname] = useState('');
  const [gender, setGender] = useState('unspecified');
  const [birthday, setBirthday] = useState('');
  const [region, setRegion] = useState('台北市');
  const [bio, setBio] = useState('');
  const [errors, setErrors] = useState({ nickname: '', birthday: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/login');
    }
  };

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleNicknameChange = (e) => {
    setNickname(e.target.value.slice(0, MAX_NICKNAME_LENGTH));
    if (errors.nickname) {
      setErrors((prev) => ({ ...prev, nickname: '' }));
    }
  };

  const handleBirthdayChange = (e) => {
    setBirthday(e.target.value);
    if (errors.birthday) {
      setErrors((prev) => ({ ...prev, birthday: '' }));
    }
  };

  const validate = () => {
    const nextErrors = { nickname: '', birthday: '' };
    const trimmedNickname = nickname.trim();

    if (!trimmedNickname) {
      nextErrors.nickname = '請輸入你的暱稱';
    } else if (trimmedNickname.length > MAX_NICKNAME_LENGTH) {
      nextErrors.nickname = `暱稱最多 ${MAX_NICKNAME_LENGTH} 字`;
    }

    if (!birthday) {
      nextErrors.birthday = '請選擇你的生日';
    } else if (!isAtLeast18(birthday)) {
      nextErrors.birthday = '需年滿 18 歲才能使用';
    }

    setErrors(nextErrors);
    return !nextErrors.nickname && !nextErrors.birthday;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const profileData = {
        nickname: nickname.trim(),
        gender,
        birthday,
        region,
        bio: bio.trim(),
        avatarPreview,
        avatarFile,
      };

      if (typeof onSaveProfile === 'function') {
        await onSaveProfile(profileData);
      } else {
        sessionStorage.setItem(
          'loveBubbleProfile',
          JSON.stringify({
            nickname: profileData.nickname,
            gender: profileData.gender,
            birthday: profileData.birthday,
            region: profileData.region,
            bio: profileData.bio,
          }),
        );
      }
      navigate('/explore');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaLayout contentClassName="pt-3 sm:safe-area-top pb-8">
      {/* Header Row: Back + Title + Step 1/2 (Figma node 65:784 - 65:794) */}
      <TopBar
        title="建立你的泡泡身分"
        leading={
          <button
            type="button"
            onClick={handleBack}
            aria-label="返回上一頁"
            className="-ml-1.5 inline-flex items-center justify-center size-8 rounded-pill text-ink hover:bg-aurora transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
          >
            <Icon name="back" size={22} />
          </button>
        }
        rightActions={
          <span className="text-sub font-normal text-primary tabular-nums whitespace-nowrap">
            1 / 2
          </span>
        }
      />

      {/* Progress Bar (Figma node 65:795 - 65:798) */}
      <div
        role="progressbar"
        aria-valuenow={50}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="建立個人檔案進度 1 / 2"
        className="mt-3 h-[4px] w-full rounded-pill bg-line overflow-hidden"
      >
        <div className="h-full w-1/2 rounded-pill bg-primary transition-all duration-300" />
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} noValidate className="flex-1 flex flex-col pt-4">
        {/* Upload Profile Photo (Figma node 65:799 - 65:807) */}
        <div className="flex flex-col items-center">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoSelect}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label={avatarPreview ? '更換頭像照片' : '上傳頭像照片'}
            className="relative size-[94px] rounded-pill bg-lavender text-primary flex items-center justify-center overflow-hidden cursor-pointer transition-transform duration-150 hover:scale-[1.03] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="頭像預覽"
                className="size-full object-cover"
              />
            ) : (
              <Icon name="camera" size={28} className="text-primary" />
            )}
          </button>
          <Text variant="caption" className="mt-2 text-center">
            上傳頭像 · 僅配對後公開
          </Text>
        </div>

        {/* Profile Form Fields (Figma node 65:808 - 65:849) */}
        <div className="mt-5 flex flex-col gap-3.5">
          <Input
            name="nickname"
            label="暱稱  ·  最多 15 字"
            placeholder="小沐"
            value={nickname}
            onChange={handleNicknameChange}
            maxLength={MAX_NICKNAME_LENGTH}
            showCount
            error={errors.nickname}
          />

          <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-3.5 items-start">
            <Select
              name="gender"
              label="性別"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              options={GENDER_OPTIONS}
              selectClassName={gender === 'unspecified' ? 'text-hint' : 'text-ink'}
            />

            <Input
              name="birthday"
              type="date"
              label="生日"
              placeholder="2003 / 06 / 18"
              value={birthday}
              onChange={handleBirthdayChange}
              max={new Date().toISOString().split('T')[0]}
              error={errors.birthday}
              inputClassName={birthday ? 'text-ink' : 'text-hint'}
            />
          </div>

          <Select
            name="region"
            label="所在地區"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            options={REGION_OPTIONS}
          />

          <Input
            name="bio"
            label="關於我"
            placeholder="這裡還沒有被記錄ㄛ"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={100}
          />
        </div>

        {/* Privacy Notice (Figma node 65:850 - 65:858) */}
        <div className="mt-5 flex items-center gap-1.5">
          <Icon name="lock" size={16} className="text-teal" />
          <Text variant="label">你的生日與個人資訊不會完整公開</Text>
        </div>

        {/* Primary CTA (Figma node 65:859 - 65:860) */}
        <div className="mt-auto pt-8">
          <Button type="submit" variant="primary" fullWidth loading={isSubmitting}>
            完成設定，進入泡泡世界
          </Button>
        </div>
      </form>
    </SafeAreaLayout>
  );
}

export default CreateProfilePage;
