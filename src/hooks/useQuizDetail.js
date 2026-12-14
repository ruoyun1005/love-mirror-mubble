import { useCallback, useEffect, useState } from 'react';
import { getQuiz, submitQuiz as submitQuizApi } from '../data/api/quizApi';

/**
 * 依 quizId 讀取測驗開始頁與作答題目，提供提交函式
 */
export function useQuizDetail(quizId) {
  const [status, setStatus] = useState('loading');
  const [quiz, setQuiz] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setStatus('loading');
    setError('');
    try {
      const data = await getQuiz(quizId);
      setQuiz(data);
      setStatus('ready');
    } catch (err) {
      setError(err?.message || '載入測驗題目失敗');
      setStatus('error');
    }
  }, [quizId]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = useCallback(
    async (answers) => {
      if (submitting) return null;
      setSubmitting(true);
      try {
        return await submitQuizApi(quizId, answers);
      } finally {
        setSubmitting(false);
      }
    },
    [quizId, submitting],
  );

  return { status, quiz, error, submitting, reload: load, submit };
}
