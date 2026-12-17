import React from 'react';
import {
  Badge,
  Button,
  Card,
  CardStage,
  Character,
  Chip,
  Heading,
  Text,
} from '../design-system';

/**
 * 03 探索推薦卡片 (Figma node 93:1435)
 * @param {{
 *   candidate: import('../data/api/recommendationsApi').Candidate,
 *   onSkip?: (candidate: import('../data/api/recommendationsApi').Candidate) => void,
 *   onInvite?: (candidate: import('../data/api/recommendationsApi').Candidate) => void,
 *   skipping?: boolean,
 * }} props
 */
export function RecommendationCard({ candidate, onSkip, onInvite, skipping = false }) {
  if (!candidate) return null;

  const metaParts = [];
  if (candidate.age != null) metaParts.push(`${candidate.age} 歲`);
  if (candidate.city) metaParts.push(candidate.city);
  const metaText = metaParts.join(' · ');

  const hasOutfit = Array.isArray(candidate.outfit) && candidate.outfit.length > 0;

  return (
    <Card padding="none" className="rounded-[28px] shadow-card-elevated">
      <CardStage
        tone={candidate.stageTone || 'rose-pink'}
        showHalo={false}
        className="rounded-t-[28px] min-h-[212px] py-3"
        leadingBadge={
          candidate.categoryLabel ? (
            <Badge variant="category">{candidate.categoryLabel}</Badge>
          ) : null
        }
        badge={<Badge variant="primary">契合度 {candidate.matchScore}%</Badge>}
      >
        <Character
          id={candidate.personaId}
          outfit={candidate.outfit}
          size={172}
          showLimbs={hasOutfit}
        />
      </CardStage>

      <div className="px-5 pt-4 pb-5 flex flex-col">
        <div className="flex items-baseline gap-3">
          <Heading level="h2">{candidate.name}</Heading>
          {metaText && (
            <Text variant="sub" className="text-hint">
              {metaText}
            </Text>
          )}
        </div>

        <Text variant="body" className="mt-1.5 text-muted leading-[22.5px]">
          {candidate.bio}
        </Text>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {candidate.tags?.map((tag) => (
            <Chip key={tag.id || tag.label} variant={tag.variant} size="sm">
              {tag.label}
            </Chip>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <Button
            variant="muted"
            size="pill"
            disabled={skipping}
            aria-label={`略過 ${candidate.name}`}
            onClick={() => onSkip?.(candidate)}
            className="w-[100px] shrink-0"
          >
            略過
          </Button>
          <Button
            variant="primary"
            size="pill"
            fullWidth
            disabled={skipping}
            onClick={() => onInvite?.(candidate)}
          >
            送出破冰邀請
          </Button>
        </div>
      </div>
    </Card>
  );
}

/**
 * 推薦卡片載入中的骨架卡
 */
export function RecommendationCardSkeleton() {
  return (
    <Card
      padding="none"
      aria-label="推薦卡片載入中"
      className="rounded-[28px] shadow-card-elevated animate-pulse"
    >
      <div className="relative min-h-[212px] rounded-t-[28px] bg-aurora/70 flex items-center justify-center">
        <div className="absolute top-4 left-4 h-[30px] w-[112px] rounded-pill bg-white/80" />
        <div className="absolute top-4 right-4 h-[30px] w-[92px] rounded-pill bg-primary/20" />
        <div className="size-[132px] rounded-full bg-white/60" />
      </div>

      <div className="px-5 pt-4 pb-5 flex flex-col gap-3">
        <div className="flex items-baseline gap-3">
          <div className="h-[28px] w-[64px] rounded-lg bg-line/80" />
          <div className="h-[16px] w-[88px] rounded-md bg-line/60" />
        </div>
        <div className="h-[20px] w-[85%] rounded-md bg-line/70" />
        <div className="flex items-center gap-1.5 pt-1">
          <div className="h-[28px] w-[84px] rounded-pill bg-rose/70" />
          <div className="h-[28px] w-[84px] rounded-pill bg-peach/70" />
          <div className="h-[28px] w-[84px] rounded-pill bg-lavender/70" />
        </div>
        <div className="mt-1 flex items-center gap-2.5">
          <div className="h-[48px] w-[100px] rounded-pill bg-line/70 shrink-0" />
          <div className="h-[48px] flex-1 rounded-pill bg-primary/25" />
        </div>
      </div>
    </Card>
  );
}

export default RecommendationCard;
