import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Badge,
  Button,
  CalloutBox,
  Card,
  FloatingDock,
  Heading,
  PersonaAvatar,
  PersonaCanvas,
  SafeAreaLayout,
  SegmentedControl,
  Text,
} from '../design-system';

const INITIAL_RECEIVED = [
  {
    id: 'anan',
    name: '安安',
    personaId: 'green-apple',
    personaName: '共同成長型',
    matchScore: 96,
    time: '5 分鐘前',
    tagLabel: '關於你的「隱私界線型」',
    message: '「各自充電，再一起分享」也是我的理想相處。',
  },
  {
    id: 'acheng',
    name: '阿澄',
    personaId: 'peach',
    personaName: '共享互助型',
    matchScore: 92,
    time: '23 分鐘前',
    tagLabel: '關於你的「隱私界線型」',
    message: '你會想一起找間安靜的咖啡店，各自看書嗎？',
  },
];

const INITIAL_SENT = [
  {
    id: 'ayang',
    name: '阿楊',
    personaId: 'crescent-moon',
    meta: '隱私界線型 · 剛剛',
    status: 'pending',
    statusLabel: '等待回覆',
    message: '我也覺得相處保有各自空間很自在～\n你通常會怎麼安排一個人的週末？',
  },
  {
    id: 'xiaoyan',
    name: '小言',
    personaId: 'cookie',
    meta: '長期承諾型 · 昨天 18:30',
    status: 'accepted',
    statusLabel: '已同意',
    message: '我也嚮往穩定的關係，從日常的小事開始認識吧。',
  },
  {
    id: 'xiaoyu',
    name: '小嶼',
    personaId: 'bluebird',
    meta: '個人自主型 · 11 月 30 日',
    status: 'unmatched',
    statusLabel: '未配對',
    message: '喜歡保留自己的節奏，也期待有一起分享的人。',
  },
];

const DOCK_ROUTES = {
  quiz: '/quiz',
  chat: '/chat',
  explore: '/explore',
  wardrobe: '/wardrobe',
  profile: '/profile',
};

/**
 * 05 配對邀請匣 (node 65:1144) & 15 已送出邀請 (node 65:2632)
 */
export function InvitesPage({ defaultTab }) {
  const navigate = useNavigate();
  const location = useLocation();
  const resolvedInitialTab =
    defaultTab || (location.pathname === '/invites/sent' ? 'sent' : 'received');

  const [activeTab, setActiveTab] = useState(resolvedInitialTab);
  const [receivedList, setReceivedList] = useState(INITIAL_RECEIVED);
  const [sentList] = useState(INITIAL_SENT);

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    navigate(nextTab === 'sent' ? '/invites/sent' : '/invites', { replace: true });
  };

  const handleDecline = (id) => {
    setReceivedList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAccept = (invite) => {
    setReceivedList((prev) => prev.filter((item) => item.id !== invite.id));
    navigate('/chat');
  };

  return (
    <SafeAreaLayout
      contentClassName="pt-3 sm:safe-area-top gap-4"
      footer={
        <FloatingDock
          activeTab="explore"
          onSelect={(tabId) => navigate(DOCK_ROUTES[tabId] || '/explore')}
        />
      }
    >
      {/* Header */}
      <div className="flex flex-col gap-1.5">
        <Heading level="h1">配對邀請匣</Heading>
        <Text variant="sub">每一份好奇，都是靠近的開始。</Text>
      </div>

      {/* Segmented Tabs */}
      <SegmentedControl
        value={activeTab}
        onChange={handleTabChange}
        options={[
          { id: 'received', label: '收到的邀請', count: receivedList.length },
          { id: 'sent', label: '已送出的邀請' },
        ]}
      />

      {/* Tab Content */}
      {activeTab === 'received' ? (
        <div className="flex flex-col gap-4">
          {receivedList.length === 0 ? (
            <Card className="py-10 flex flex-col items-center text-center gap-2">
              <PersonaCanvas personaId="star" size={84} />
              <Heading level="h3">目前沒有待回覆的邀請</Heading>
              <Text variant="sub">去探索頁面看看更多同頻靈魂吧！</Text>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/explore')}
                className="mt-2"
              >
                前往探索
              </Button>
            </Card>
          ) : (
            receivedList.map((invite) => (
              <Card key={invite.id} padding="sm" className="flex flex-col gap-3.5">
                <div className="flex items-start gap-2.5">
                  <PersonaAvatar personaId={invite.personaId} size="md" />
                  <div className="min-w-0 flex-1 pt-1">
                    <Heading level="h3">{invite.name}</Heading>
                    <Text variant="caption" className="text-muted mt-0.5">
                      {invite.personaName} &nbsp;·&nbsp; 契合度 {invite.matchScore}%
                    </Text>
                  </div>
                  <Text variant="caption" className="pt-2 shrink-0">
                    {invite.time}
                  </Text>
                </div>

                <CalloutBox label={invite.tagLabel}>{invite.message}</CalloutBox>

                <div className="flex items-center gap-2.5">
                  <Button
                    variant="secondary"
                    onClick={() => handleDecline(invite.id)}
                    className="w-[76px] shrink-0"
                  >
                    婉拒
                  </Button>
                  <Button
                    variant="primary"
                    fullWidth
                    onClick={() => handleAccept(invite)}
                  >
                    同意並解鎖聊天室
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {sentList.map((invite) => (
            <Card
              key={invite.id}
              padding="md"
              interactive={invite.status === 'accepted'}
              onClick={
                invite.status === 'accepted'
                  ? () => navigate(`/chat/${invite.id}`)
                  : undefined
              }
              className="flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <PersonaCanvas personaId={invite.personaId} size={52} />
                  <div className="min-w-0">
                    <Heading level="h3" className="truncate">
                      {invite.name}
                    </Heading>
                    <Text variant="caption" className="truncate">
                      {invite.meta}
                    </Text>
                  </div>
                </div>

                {invite.status === 'pending' && (
                  <Badge variant="lavender" className="h-[28px] px-3.5">
                    {invite.statusLabel}
                  </Badge>
                )}
                {invite.status === 'accepted' && (
                  <Badge variant="mint" className="h-[28px] px-3.5">
                    {invite.statusLabel}
                  </Badge>
                )}
                {invite.status === 'unmatched' && (
                  <span className="inline-flex items-center justify-center h-[28px] px-3.5 rounded-pill bg-line text-caption font-bold text-hint whitespace-nowrap">
                    {invite.statusLabel}
                  </span>
                )}
              </div>

              <Text variant="sub" className="text-ink whitespace-pre-line">
                {invite.message}
              </Text>
            </Card>
          ))}

          <Text variant="caption" className="text-center pt-1 pb-2">
            邀請只會通知一次，留一點空間給彼此。
          </Text>
        </div>
      )}
    </SafeAreaLayout>
  );
}

export default InvitesPage;
