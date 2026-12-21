import * as supabaseMatch from '../../api/match';
import { PERSONA_REPORTS } from '../content/personaReports';

/**
 * 列出所有已配對（accepted）的好友，附帶對應的 roomId（呼叫 Supabase listFriends）
 */
export async function listFriends() {
  const friends = await supabaseMatch.listFriends();

  return friends.map((f) => {
    const report = f.partner_tag_code ? PERSONA_REPORTS[f.partner_tag_code] : null;
    return {
      userId: f.user_id,
      name: f.user_name || '同頻好友',
      city: f.location || '',
      personaId: report?.personaId || 'cookie',
      personaName: report?.name || '同頻夥伴',
      requestId: String(f.match_id),
      roomId: f.room_id != null ? String(f.room_id) : null,
      matchedAt: f.matched_at,
    };
  });
}
