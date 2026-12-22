import React, { useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Button,
  Card,
  FloatingDock,
  Heading,
  Icon,
  PersonaCanvas,
  SafeAreaLayout,
  Text,
} from '../design-system';
import {
  BehaviorList,
  BlindSpotReminder,
  Disclaimer,
  ExportCardSheet,
  MatchRecommendations,
  PhilosophyCard,
  ResultHeroCard,
  StrengthCard,
  ValueSpectrum,
} from '../components/quiz-report';
import { PERSONA_REPORTS } from '../data/content/personaReports';
import { useQuizResult } from '../hooks/useQuizResult';

const DOCK_ROUTES = {
  quiz: '/quiz',
  chat: '/chat',
  explore: '/explore',
  wardrobe: '/wardrobe',
  profile: '/profile',
};

const QUIZ_TITLES_BY_TAG_PREFIX = {
  'tag-commitment': { id: 'intimacy', title: '親密關係與承諾價值' },
  'tag-loyalty': { id: 'intimacy', title: '親密關係與承諾價值' },
  'tag-rel-autonomy': { id: 'intimacy', title: '親密關係與承諾價值' },
  'tag-growth': { id: 'intimacy', title: '親密關係與承諾價值' },
  'tag-equality': { id: 'equality', title: '平等與性別角色價值' },
  'tag-division': { id: 'equality', title: '平等與性別角色價值' },
  'tag-traditional': { id: 'equality', title: '平等與性別角色價值' },
  'tag-individual-dev': { id: 'equality', title: '平等與性別角色價值' },
  'tag-security': { id: 'finance', title: '金錢與經濟價值' },
  'tag-sharing': { id: 'finance', title: '金錢與經濟價值' },
  'tag-fin-autonomy': { id: 'finance', title: '金錢與經濟價值' },
  'tag-quality': { id: 'finance', title: '金錢與經濟價值' },
  'tag-family': { id: 'family', title: '家庭與未來生涯價值' },
  'tag-career': { id: 'family', title: '家庭與未來生涯價值' },
  'tag-ind-life': { id: 'family', title: '家庭與未來生涯價值' },
  'tag-flexible': { id: 'family', title: '家庭與未來生涯價值' },
  'tag-personal-autonomy': { id: 'autonomy', title: '自主、個人自由與成長價值' },
  'tag-companion': { id: 'autonomy', title: '自主、個人自由與成長價值' },
  'tag-privacy': { id: 'autonomy', title: '自主、個人自由與成長價值' },
  'tag-explore': { id: 'autonomy', title: '自主、個人自由與成長價值' },
};

const QUIZ_TAG_GROUPS = {
  intimacy: ['tag-commitment', 'tag-loyalty', 'tag-rel-autonomy', 'tag-growth'],
  equality: ['tag-equality', 'tag-division', 'tag-traditional', 'tag-individual-dev'],
  finance: ['tag-security', 'tag-sharing', 'tag-fin-autonomy', 'tag-quality'],
  family: ['tag-family', 'tag-career', 'tag-ind-life', 'tag-flexible'],
  autonomy: ['tag-personal-autonomy', 'tag-companion', 'tag-privacy', 'tag-explore'],
};

function buildDevPreviewData(tagCode) {
  const report = PERSONA_REPORTS[tagCode];
  if (!report) return null;
  const quizMeta = QUIZ_TITLES_BY_TAG_PREFIX[tagCode] || { id: 'intimacy', title: '親密關係與承諾價值' };
  const group = QUIZ_TAG_GROUPS[quizMeta.id] || [];
  const ordered = [tagCode, ...group.filter((c) => c !== tagCode)];
  const spectrum = ordered.map((code) => {
    const r = PERSONA_REPORTS[code];
    return {
      code,
      name: r?.name || code,
      personaId: r?.personaId || 'cookie',
      avatarTone: r?.avatarTone || 'lavender',
      percent: null,
      isPrimary: code === tagCode,
    };
  });
  const matchedPersonas = (report.matches || []).map((m) => {
    const target = PERSONA_REPORTS[m.targetCode];
    return {
      code: m.targetCode,
      name: m.targetName,
      mascot: m.targetMascot,
      personaId: target?.personaId || 'cookie',
      avatarTone: target?.avatarTone || 'lavender',
      badge: m.badge,
      score: m.figmaScore,
      description: m.description,
      tip: m.tip,
    };
  });
  return {
    quiz: { id: quizMeta.id, title: quizMeta.title },
    completed: true,
    completedDate: '2026.12.16',
    personaTag: { id: tagCode, name: report.name, personaId: report.personaId },
    report,
    primaryPercent: null,
    spectrum,
    matchedPersonas,
  };
}

/**
 * 完整測驗結果報告頁 (Figma node 237:10909 Complete Result Report · switch Role)
 * 路由：/quiz/:quizId/result
 */
export function QuizResultPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { quizId = 'intimacy' } = useParams();
  const [searchParams] = useSearchParams();
  const [exportOpen, setExportOpen] = useState(false);
  const devPreviewTag = import.meta.env.DEV ? searchParams.get('previewTag') : null;
  const devPreviewResult = devPreviewTag ? buildDevPreviewData(devPreviewTag) : null;

  const { status: hookStatus, result: hookResult, error, reload } = useQuizResult(quizId);
  const status = devPreviewResult ? 'ready' : hookStatus;
  const result = devPreviewResult || hookResult;

  const handleExplorePersona = (targetTagCode) => {
    // TODO: 探索頁支援依人格標籤篩選後，改為帶入 ?persona=<targetTagCode> 篩選該人格
    void targetTagCode;
    navigate('/explore');
  };

  const report = result?.report || (result?.personaTag?.id ? PERSONA_REPORTS[result.personaTag.id] : null);

  return (
    <SafeAreaLayout
      className="bg-[#f8f9fc]"
      contentClassName="pt-4 sm:safe-area-top pb-28 gap-3"
      bottomSlot={
        <FloatingDock
          activeTab="quiz"
          onTabChange={(tab) => navigate(DOCK_ROUTES[tab] || '/quiz')}
        />
      }
    >
      {/* Top bar */}
      <header className="flex items-center justify-between gap-3 w-full">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(location.state?.from || '/quiz')}
            aria-label="返回上一頁"
            className="inline-flex items-center justify-center size-[40px] rounded-full bg-white shadow-card text-ink hover:bg-aurora transition-colors cursor-pointer shrink-0"
          >
            <Icon name="back" size={18} />
          </button>
          <h1 className="text-[18px] font-bold text-ink truncate">完整測驗結果報告</h1>
        </div>

        {status === 'ready' && result?.completed && (
          <button
            type="button"
            onClick={() => navigate(`/quiz/${quizId}/start`)}
            className="text-caption font-bold text-primary bg-white px-3 py-1.5 rounded-pill border border-line shadow-card hover:bg-aurora transition-colors cursor-pointer shrink-0"
          >
            重新測驗
          </button>
        )}
      </header>

      {/* Loading */}
      {status === 'loading' && (
        <div className="flex flex-col gap-3 w-full">
          <div className="rounded-[24px] bg-white h-[480px] animate-pulse border border-line" />
          <div className="rounded-[24px] bg-white h-[210px] animate-pulse border border-line" />
          <div className="rounded-[24px] bg-white h-[140px] animate-pulse border border-line" />
        </div>
      )}

      {/* Error */}
      {status === 'error' && (
        <Card className="py-10 flex flex-col items-center text-center gap-3 rounded-[24px]">
          <PersonaCanvas personaId="star" size={84} showDefaultOutfit={false} />
          <Heading level="h3">無法載入測驗結果</Heading>
          <Text variant="sub">{error || '請稍後再試'}</Text>
          <Button variant="primary" size="sm" onClick={() => reload()}>
            重新載入
          </Button>
        </Card>
      )}

      {/* Not completed yet */}
      {status === 'ready' && result && !result.completed && (
        <Card className="py-10 flex flex-col items-center text-center gap-3 rounded-[24px]">
          <PersonaCanvas personaId="star" size={88} showDefaultOutfit={false} />
          <Heading level="h3">你還沒做這份測驗喔</Heading>
          <Text variant="sub">完成「{result.quiz?.title}」就能解鎖專屬完整分析報告。</Text>
          <Button
            variant="cta"
            fullWidth
            onClick={() => navigate(`/quiz/${quizId}/start`)}
            className="mt-2"
          >
            開始這份測驗
          </Button>
        </Card>
      )}

      {/* Ready: Complete Result Report */}
      {status === 'ready' && result?.completed && report && (
        <>
          <ResultHeroCard
            report={report}
            quizTitle={result.quiz?.title || ''}
            completedDate={result.completedDate}
            primaryPercent={result.primaryPercent}
          />

          <Button variant="cta" fullWidth onClick={() => setExportOpen(true)}>
            匯出圖文卡片
          </Button>

          <ValueSpectrum
            spectrum={result.spectrum}
            primaryName={report.name}
            primaryPercent={result.primaryPercent}
          />

          <PhilosophyCard text={report.philosophy} />

          <BehaviorList behaviors={report.behaviors} />

          <StrengthCard
            title={report.strength.title}
            description={report.strength.description}
          />

          <BlindSpotReminder
            blindSpot={report.blindSpot}
            reminder={report.reminder}
          />

          <MatchRecommendations
            matches={result.matchedPersonas}
            onExplorePersona={handleExplorePersona}
          />

          <Disclaimer />

          {exportOpen && (
            <ExportCardSheet
              report={report}
              quizTitle={result.quiz?.title || ''}
              onClose={() => setExportOpen(false)}
            />
          )}
        </>
      )}
    </SafeAreaLayout>
  );
}

export default QuizResultPage;
