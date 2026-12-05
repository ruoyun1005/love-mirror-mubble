import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { WelcomeLoginPage } from './pages/WelcomeLoginPage';
import { CreateProfilePage } from './pages/CreateProfilePage';
import { ExplorePage } from './pages/ExplorePage';
import { QuizOverviewPage } from './pages/QuizOverviewPage';
import { QuizQuestionPage } from './pages/QuizQuestionPage';
import { QuizResultPage } from './pages/QuizResultPage';
import { PersonasEncyclopediaPage } from './pages/PersonasEncyclopediaPage';
import { ChatListPage } from './pages/ChatListPage';
import { ChatRoomPage } from './pages/ChatRoomPage';
import { WardrobePage } from './pages/WardrobePage';
import { ShopPage } from './pages/ShopPage';
import { ProfilePage } from './pages/ProfilePage';
import { InvitesPage } from './pages/InvitesPage';

export function App() {
  return (
    <Routes>
      {/* 01 歡迎與登入 */}
      <Route path="/" element={<WelcomeLoginPage />} />
      <Route path="/login" element={<WelcomeLoginPage />} />

      {/* 02 建立個人檔案 */}
      <Route path="/create-profile" element={<CreateProfilePage />} />
      <Route path="/onboarding" element={<CreateProfilePage />} />

      {/* 03 探索推薦 */}
      <Route path="/explore" element={<ExplorePage />} />

      {/* 05 配對邀請匣 & 15 已送出邀請 */}
      <Route path="/invites" element={<InvitesPage defaultTab="received" />} />
      <Route path="/invites/sent" element={<InvitesPage defaultTab="sent" />} />
      <Route path="/invite/:candidateId" element={<InvitesPage defaultTab="sent" />} />

      {/* 06 心理測驗總覽、07 心理測驗作答、08 測驗結果與分享 */}
      <Route path="/quiz" element={<QuizOverviewPage />} />
      <Route path="/quiz/:quizId" element={<QuizQuestionPage />} />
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
