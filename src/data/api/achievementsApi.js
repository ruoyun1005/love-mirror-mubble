import {
  CURRENT_USER_ID,
  getMockQueryMode,
  getState,
  mockDelay,
} from '../mock/mockBackend';

/**
 * 取得所有成就與目前使用者的達成狀態
 * @returns {Promise<Array<{
 *   id: string,
 *   name: string,
 *   description: string,
 *   rewardCoins: number,
 *   earned: boolean,
 *   earnedTime: string | null,
 *   progress: string,
 * }>>}
 */
export async function listAchievements() {
  // TODO: 之後改成呼叫資料庫（讀取 ACHIEVEMENT 與 EARNS 表）
  await mockDelay(300, 500);

  if (getMockQueryMode() === 'error') {
    throw new Error('暫時無法載入成就清單，請稍後再試。');
  }

  const state = getState();
  const earnedByAchId = new Map(
    state.earned
      .filter((e) => e.userId === CURRENT_USER_ID)
      .map((e) => [e.achievementId, e]),
  );

  return state.achievements.map((ach) => {
    const record = earnedByAchId.get(ach.id);
    const earned = Boolean(record);
    return {
      id: ach.id,
      name: ach.name,
      description: ach.description,
      rewardCoins: ach.rewardCoins,
      earned,
      earnedTime: record?.time || null,
      progress: earned ? '1 / 1' : '0 / 1',
    };
  });
}
