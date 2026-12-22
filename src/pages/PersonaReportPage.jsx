import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button, Card, Heading, Icon, PersonaCanvas, SafeAreaLayout, Text } from '../design-system';
import {
  BehaviorList,
  BlindSpotReminder,
  Disclaimer,
  PhilosophyCard,
  ResultHeroCard,
  StrengthCard,
} from '../components/quiz-report';
import { PERSONA_REPORTS } from '../data/content/personaReports';

// 角色編號每 4 個為一份測驗（1–4 親密關係、5–8 平等……）
const QUIZ_TITLES = [
  '親密關係與承諾價值',
  '平等與性別角色價值',
  '金錢與經濟價值',
  '家庭與未來生涯價值',
  '自主、個人自由與成長價值',
];

/**
 * 角色分析頁：查看聊天對象的代表角色，或自己已解鎖的角色
 * 路由：/personas/:personaId/report
 * location.state：{ from: 返回路徑, partnerName: 對方名字（看自己的角色時不帶） }
 */
export function PersonaReportPage() {
  const navigate = useNavigate();
  const { personaId } = useParams();
  const { state } = useLocation();
  const partnerName = state?.partnerName || '';
  const goBack = () => navigate(state?.from || '/personas');

  const report = Object.values(PERSONA_REPORTS).find((r) => r.personaId === personaId);

  return (
    <SafeAreaLayout className="bg-[#f8f9fc]" contentClassName="pt-4 sm:safe-area-top gap-3">
      <header className="flex items-center gap-3 w-full">
        <button
          type="button"
          onClick={goBack}
          aria-label="返回上一頁"
          className="inline-flex items-center justify-center size-[40px] rounded-full bg-white shadow-card text-ink hover:bg-aurora transition-colors cursor-pointer shrink-0"
        >
          <Icon name="back" size={18} />
        </button>
        <h1 className="text-[18px] font-bold text-ink truncate">
          {partnerName ? `${partnerName}的角色分析` : '角色分析'}
        </h1>
      </header>

      {!report && (
        <Card className="py-10 flex flex-col items-center text-center gap-3 rounded-[24px]">
          <PersonaCanvas personaId="star" size={84} showDefaultOutfit={false} />
          <Heading level="h3">找不到這個角色</Heading>
          <Text variant="sub">請返回上一頁再試一次。</Text>
          <Button variant="primary" size="sm" onClick={goBack}>
            返回
          </Button>
        </Card>
      )}

      {report && (
        <>
          <ResultHeroCard
            report={report}
            quizTitle={QUIZ_TITLES[Math.floor((report.number - 1) / 4)]}
            roleLabel={partnerName ? `${partnerName}是` : '你是'}
            showPercent={false}
          />

          {partnerName && (
            <p className="text-[13px] leading-[1.45] text-hint text-center">
              以下分析中的「你」，指的是{partnerName}
            </p>
          )}

          <PhilosophyCard text={report.philosophy} />
          <BehaviorList behaviors={report.behaviors} />
          <StrengthCard title={report.strength.title} description={report.strength.description} />
          <BlindSpotReminder blindSpot={report.blindSpot} reminder={report.reminder} />
          <Disclaimer />
        </>
      )}
    </SafeAreaLayout>
  );
}

export default PersonaReportPage;
