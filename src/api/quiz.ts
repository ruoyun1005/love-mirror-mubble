import { supabase } from './supabaseClient';
import { fail, requireUserId } from './helpers';
import type { per_tag, quiz_detail, quiz_result, quiz_reward, quiz_summary } from './types';

/**
 * 測驗列表：每份測驗的題數，以及自己做過沒有、得到哪個人格
 * SQL 的意思：
 *   SELECT q.*, COUNT(question), 自己的 quiz_fills
 *   FROM quiz q LEFT JOIN question ... LEFT JOIN quiz_fills (只取自己的) ...
 */
export async function listQuizzes(): Promise<quiz_summary[]> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('quiz')
    .select(
      'quiz_id, code, name, category, description, question(count), quiz_fills(user_id, fill_time, per_tag!quiz_fills_ptag_id_fkey(code))',
    )
    .eq('quiz_fills.user_id', userId) // 只篩掉別人的作答紀錄，不會篩掉測驗本身
    .order('quiz_id');
  if (error) fail(error);

  return (data ?? []).map((q: any) => {
    const mine = (q.quiz_fills ?? [])[0];
    return {
      quiz_id: q.quiz_id,
      code: q.code,
      name: q.name,
      category: q.category,
      description: q.description,
      question_count: q.question?.[0]?.count ?? 0,
      is_completed: Boolean(mine),
      my_tag_code: mine?.per_tag?.code ?? null,
      completed_at: mine?.fill_time ?? null,
    };
  });
}

/**
 * 作答頁：一份測驗的所有題目與選項，依 seq 排序
 */
export async function getQuiz(quizCode: string): Promise<quiz_detail> {
  const { data, error } = await supabase
    .from('quiz')
    .select('quiz_id, code, name, question(ques_id, seq, ques_text, option(option_id, seq, option_text, per_tag(code)))')
    .eq('code', quizCode)
    .order('seq', { referencedTable: 'question' })
    .order('seq', { referencedTable: 'question.option' })
    .maybeSingle();
  if (error) fail(error);
  if (!data) throw new Error(`找不到測驗：${quizCode}`);

  const q: any = data;
  return {
    quiz_id: q.quiz_id,
    code: q.code,
    name: q.name,
    questions: (q.question ?? []).map((qs: any) => ({
      ques_id: qs.ques_id,
      seq: qs.seq,
      text: qs.ques_text,
      options: (qs.option ?? []).map((o: any) => ({
        option_id: o.option_id,
        seq: o.seq,
        text: o.option_text,
        per_tag_code: o.per_tag?.code,
      })),
    })),
  };
}

/**
 * 交卷：前端算出結果人格後送進來
 * 資料庫函數在同一個交易裡：更新 quiz_fills（重做時覆蓋、更新 fill_time）、新增 gets（沒解鎖過才加）、
 * 第一次完成這份測驗才發金幣（coin_ledger 的 source_key 'quiz:<測驗代碼>' 防止重複領）、檢查成就
 * rpc：submit_quiz(p_quiz_code text, p_ptag_code text) RETURNS jsonb
 *   { "coins_earned": [{ "amount": 80, "reason": "...", "type": "quiz" }, ...],
 *     "reward_already_claimed": false }
 */
export async function submitQuiz(quizCode: string, ptagCode: string): Promise<quiz_reward> {
  const { data, error } = await supabase.rpc('submit_quiz', { p_quiz_code: quizCode, p_ptag_code: ptagCode });
  if (error) fail(error);
  const r: any = data ?? {};
  return {
    coins_earned: r.coins_earned ?? [],
    reward_already_claimed: Boolean(r.reward_already_claimed),
  };
}

/**
 * 自己在某份測驗目前的結果與完成時間；沒做過回傳 null
 * （結果頁的「最契合的使用者」另外呼叫 match.ts 的 getBestMatchUsers）
 */
export async function getResult(quizCode: string): Promise<quiz_result | null> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('quiz_fills')
    .select('fill_time, quiz!inner(code), per_tag!quiz_fills_ptag_id_fkey(ptag_id, code, ptag_name, description)')
    .eq('user_id', userId)
    .eq('quiz.code', quizCode)
    .maybeSingle();
  if (error) fail(error);
  if (!data) return null;

  const r: any = data;
  return {
    per_tag_id: r.per_tag.ptag_id,
    code: r.per_tag.code,
    per_tagname: r.per_tag.ptag_name,
    description: r.per_tag.description,
    quiz_code: r.quiz.code,
    completed_at: r.fill_time ?? null,
  };
}

/**
 * 解鎖過的所有人格（人格圖鑑、更衣室選角色用）
 */
export async function listUnlockedPersonas(): Promise<per_tag[]> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('gets')
    .select('get_time, per_tag(ptag_id, code, ptag_name, description, quiz(code))')
    .eq('user_id', userId)
    .order('get_time');
  if (error) fail(error);

  return (data ?? []).map((g: any) => ({
    per_tag_id: g.per_tag.ptag_id,
    code: g.per_tag.code,
    per_tagname: g.per_tag.ptag_name,
    description: g.per_tag.description,
    quiz_code: g.per_tag.quiz?.code,
  }));
}
