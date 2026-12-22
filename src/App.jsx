import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { SplashPage } from './pages/SplashPage';
import { WelcomeLoginPage } from './pages/WelcomeLoginPage';
import { CreateProfilePage } from './pages/CreateProfilePage';
import { OnboardingQuizInvitePage } from './pages/OnboardingQuizInvitePage';
import { ExplorePage } from './pages/ExplorePage';
import { InvitesPage } from './pages/InvitesPage';
import { MatchSuccessPage } from './pages/MatchSuccessPage';
import { QuizOverviewPage } from './pages/QuizOverviewPage';
import { QuizStartPage } from './pages/QuizStartPage';
import { QuizQuestionPage } from './pages/QuizQuestionPage';
import { QuizUnlockPage } from './pages/QuizUnlockPage';
import { QuizResultPage } from './pages/QuizResultPage';
import { PersonasEncyclopediaPage } from './pages/PersonasEncyclopediaPage';
import { PersonaReportPage } from './pages/PersonaReportPage';
import { ChatListPage } from './pages/ChatListPage';
import { ChatRoomPage } from './pages/ChatRoomPage';
import { WardrobePage } from './pages/WardrobePage';
import { ShopPage } from './pages/ShopPage';
import { ProfilePage } from './pages/ProfilePage';
import { useAuth } from './hooks/useAuth';

function RequireAuth({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null; // 還在確認登入狀態（例如重新整理後），先不渲染
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function GuestOnly({ children }) {
  const { isAuthenticated, profileComplete, loading } = useAuth();
  if (loading) return null;
  if (isAuthenticated) {
    return <Navigate to={profileComplete ? '/explore' : '/create-profile'} replace />;
  }
  return children;
}

export function App() {
  return (
    <>
      <Routes>
        {/* 00 啟動頁 */}
        <Route path="/" element={<SplashPage />} />
        <Route path="/splash" element={<SplashPage />} />

        {/* 01 歡迎與登入（已登入直接導向探索頁） */}
        <Route
          path="/login"
          element={
            <GuestOnly>
              <WelcomeLoginPage />
            </GuestOnly>
          }
        />

        {/* 02 建立個人檔案 & 02-1 測驗邀請頁 */}
        <Route
          path="/create-profile"
          element={
            <RequireAuth>
              <CreateProfilePage />
            </RequireAuth>
          }
        />
        <Route
          path="/onboarding"
          element={
            <RequireAuth>
              <CreateProfilePage />
            </RequireAuth>
          }
        />
        <Route
          path="/onboarding/quiz-invite"
          element={
            <RequireAuth>
              <OnboardingQuizInvitePage />
            </RequireAuth>
          }
        />

        {/* 03 探索推薦 & 04 標籤破冰邀請 */}
        <Route
          path="/explore"
          element={
            <RequireAuth>
              <ExplorePage />
            </RequireAuth>
          }
        />

        {/* 05 配對邀請匣、05-1 配對成功 & 15 已送出邀請 */}
        <Route
          path="/invites"
          element={
            <RequireAuth>
              <InvitesPage defaultTab="received" />
            </RequireAuth>
          }
        />
        <Route
          path="/invites/sent"
          element={
            <RequireAuth>
              <InvitesPage defaultTab="sent" />
            </RequireAuth>
          }
        />
        <Route
          path="/invite/:candidateId"
          element={
            <RequireAuth>
              <InvitesPage defaultTab="sent" />
            </RequireAuth>
          }
        />
        <Route
          path="/match-success"
          element={
            <RequireAuth>
              <MatchSuccessPage />
            </RequireAuth>
          }
        />
        <Route
          path="/match-success/:requestId"
          element={
            <RequireAuth>
              <MatchSuccessPage />
            </RequireAuth>
          }
        />

        {/* 06 心理測驗總覽、06-1 開始頁、07 作答、07-1 解鎖角色、08 結果與分享 */}
        <Route
          path="/quiz"
          element={
            <RequireAuth>
              <QuizOverviewPage />
            </RequireAuth>
          }
        />
        <Route
          path="/quiz/:quizId/start"
          element={
            <RequireAuth>
              <QuizStartPage />
            </RequireAuth>
          }
        />
        <Route
          path="/quiz/:quizId"
          element={
            <RequireAuth>
              <QuizQuestionPage />
            </RequireAuth>
          }
        />
        <Route
          path="/quiz/:quizId/unlock"
          element={
            <RequireAuth>
              <QuizUnlockPage />
            </RequireAuth>
          }
        />
        <Route
          path="/quiz/:quizId/result"
          element={
            <RequireAuth>
              <QuizResultPage />
            </RequireAuth>
          }
        />

        {/* 09 二十人格圖鑑 */}
        <Route
          path="/personas"
          element={
            <RequireAuth>
              <PersonasEncyclopediaPage />
            </RequireAuth>
          }
        />
        <Route
          path="/personas/:personaId/report"
          element={
            <RequireAuth>
              <PersonaReportPage />
            </RequireAuth>
          }
        />

        {/* 10 私密聊天室列表 & 11 一對一聊天室 */}
        <Route
          path="/chat"
          element={
            <RequireAuth>
              <ChatListPage />
            </RequireAuth>
          }
        />
        <Route
          path="/chat/:chatId"
          element={
            <RequireAuth>
              <ChatRoomPage />
            </RequireAuth>
          }
        />

        {/* 12 魔法更衣室 & 13 泡泡造型商店 */}
        <Route
          path="/wardrobe"
          element={
            <RequireAuth>
              <WardrobePage />
            </RequireAuth>
          }
        />
        <Route
          path="/shop"
          element={
            <RequireAuth>
              <ShopPage />
            </RequireAuth>
          }
        />

        {/* 14 個人與成就 */}
        <Route
          path="/profile"
          element={
            <RequireAuth>
              <ProfilePage />
            </RequireAuth>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
