import * as supabaseWardrobe from '../../api/wardrobe';

/**
 * 取得所有成就與目前使用者的達成狀態（讀取 Supabase achievement / earns 表）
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
  const rows = await supabaseWardrobe.listAchievements();

  return rows.map((ach) => {
    const earned = Boolean(ach.earned_time);
    return {
      id: ach.code,
      name: ach.name,
      description: ach.description,
      rewardCoins: ach.reward_coins,
      earned,
      earnedTime: ach.earned_time || null,
      progress: earned ? '1 / 1' : '0 / 1',
    };
  });
}
