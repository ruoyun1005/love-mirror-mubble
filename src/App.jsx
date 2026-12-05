import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { SplashPage } from './pages/SplashPage';
import { WelcomeLoginPage } from './pages/WelcomeLoginPage';
import { CreateProfilePage } from './pages/CreateProfilePage';
import { ExplorePage } from './pages/ExplorePage';
import { InvitesPage } from './pages/InvitesPage';
import { MatchSuccessPage } from './pages/MatchSuccessPage';
import { QuizOverviewPage } from './pages/QuizOverviewPage';
import { QuizStartPage } from './pages/QuizStartPage';
import { QuizQuestionPage } from './pages/QuizQuestionPage';
import { QuizUnlockPage } from './pages/QuizUnlockPage';
import { QuizResultPage } from './pages/QuizResultPage';
import { PersonasEncyclopediaPage } from './pages/PersonasEncyclopediaPage';
import { ChatListPage } from './pages/ChatListPage';
import { ChatRoomPage } from './pages/ChatRoomPage';
import { WardrobePage } from './pages/WardrobePage';
import { ShopPage } from './pages/ShopPage';
import { ProfilePage } from './pages/ProfilePage';

export function App() {
  return (
    <Routes>
      {/* 00 啟動頁 */}
      <Route path="/" element={<SplashPage />} />
      <Route path="/splash" element={<SplashPage />} />

      {/* 01 歡迎與登入 */}
      <Route path="/login" element={<WelcomeLoginPage />} />

      {/* 02 建立個人檔案 */}
      <Route path="/create-profile" element={<CreateProfilePage />} />
      <Route path="/onboarding" element={<CreateProfilePage />} />

      {/* 03 探索推薦 & 04 標籤破冰邀請 (BottomSheet) */}
      <Route path="/explore" element={<ExplorePage />} />

      {/* 05 配對邀請匣、05-1 配對成功 & 15 已送出邀請 */}
      <Route path="/invites" element={<InvitesPage defaultTab="received" />} />
      <Route path="/invites/sent" element={<InvitesPage defaultTab="sent" />} />
      <Route path="/invite/:candidateId" element={<InvitesPage defaultTab="sent" />} />
      <Route path="/match-success" element={<MatchSuccessPage />} />

      {/* 06 心理測驗總覽、06-1 開始頁、07 作答、07-1 解鎖角色、08 結果與分享 */}
      <Route path="/quiz" element={<QuizOverviewPage />} />
      <Route path="/quiz/:quizId/start" element={<QuizStartPage />} />
      <Route path="/quiz/:quizId" element={<QuizQuestionPage />} />
      <Route path="/quiz/:quizId/unlock" element={<QuizUnlockPage />} />
      <Route path="/quiz/:quizId/result" element={<QuizResultPage />} />

      {/* 09 二十人格圖鑑 */}
      <Route path="/personas" element={<PersonasEncyclopediaPage />} />

      {/* 10 私密聊天室列表 & 11 一對一聊天室 */}
      <Route path="/chat" element={<ChatListPage />} />
      <Route path="/chat/:chatId" element={<ChatRoomPage />} />

      {/* 12 魔法更衣室 & 13 泡泡造型商店 */}
      <Route path="/wardrobe" element={<WardrobePage />} />
      <Route path="/shop" element={<ShopPage />} />

      {/* 14 個人與成就 */}
      <Route path="/profile" element={<ProfilePage />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
