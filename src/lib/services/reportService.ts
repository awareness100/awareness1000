// =============================================================================
// Report Service - Dashboard & Reports
// =============================================================================

import { supabase } from '@/lib/supabase/client';
import type {
  DashboardStats,
  UserPerformance,
  QuestionStats,
  QuizSession,
  User,
  QuizAnswer,
} from '@/types';

export async function getDashboardStats(): Promise<DashboardStats> {
  // Get total users
  const { count: totalUsers } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('role', 'user');

  // Get total quizzes
  const { count: totalQuizzes } = await supabase
    .from('quiz_sessions')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'completed');

  // Get average score
  const { data: scoreData } = await supabase
    .from('quiz_sessions')
    .select('score')
    .eq('status', 'completed');

  const sessions = scoreData || [];
  const averageScore = sessions.length > 0
    ? Math.round(sessions.reduce((sum, s: any) => sum + (s.score || 0), 0) / sessions.length)
    : 0;

  // Get total questions
  const { count: totalQuestions } = await supabase
    .from('questions')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true);

  // Get completion rate
  const { count: totalSessions } = await supabase
    .from('quiz_sessions')
    .select('*', { count: 'exact', head: true });

  const completionRate = totalSessions && totalSessions > 0
    ? Math.round(((totalQuizzes || 0) / totalSessions) * 100)
    : 0;

  return {
    totalUsers: totalUsers || 0,
    totalQuizzes: totalQuizzes || 0,
    averageScore,
    totalQuestions: totalQuestions || 0,
    completionRate,
  };
}

export async function getUserPerformance(): Promise<UserPerformance[]> {
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'user');

  if (error || !profiles) {
    console.error('Error fetching user performance:', error);
    return [];
  }

  const usersWithStats: UserPerformance[] = [];

  for (const profile of profiles as User[]) {
    const { data: sessions } = await supabase
      .from('quiz_sessions')
      .select('*')
      .eq('user_id', profile.id)
      .eq('status', 'completed');

    const userSessions = (sessions || []) as QuizSession[];
    const totalQuizzes = userSessions.length;
    const averageScore = userSessions.length > 0
      ? Math.round(userSessions.reduce((sum, s) => sum + s.score, 0) / userSessions.length)
      : 0;
    const correctAnswers = userSessions.reduce((sum, s) => sum + s.correct_answers, 0);
    const wrongAnswers = userSessions.reduce((sum, s) => sum + s.wrong_answers, 0);
    const lastQuizDate = userSessions.length > 0 ? userSessions[0].started_at : '';

    usersWithStats.push({
      userId: profile.id,
      fullName: profile.full_name,
      department: profile.department || '-',
      totalQuizzes,
      averageScore,
      correctAnswers,
      wrongAnswers,
      lastQuizDate,
    });
  }

  return usersWithStats.sort((a, b) => b.averageScore - a.averageScore);
}

export async function getQuestionStats(): Promise<QuestionStats[]> {
  const { data: questions, error } = await supabase
    .from('questions')
    .select('*');

  if (error || !questions) {
    console.error('Error fetching question stats:', error);
    return [];
  }

  const statsData: QuestionStats[] = [];

  for (const question of questions as { id: string; title: string; type: string }[]) {
    const { data: answers } = await supabase
      .from('quiz_answers')
      .select('*')
      .eq('question_id', question.id);

    const questionAnswers = (answers || []) as QuizAnswer[];
    const totalAttempts = questionAnswers.length;
    const correctAttempts = questionAnswers.filter(a => a.is_correct).length;
    const wrongAttempts = totalAttempts - correctAttempts;
    const successRate = totalAttempts > 0
      ? Math.round((correctAttempts / totalAttempts) * 100)
      : 0;

    statsData.push({
      questionId: question.id,
      questionTitle: question.title,
      questionType: question.type as any,
      totalAttempts,
      correctAttempts,
      wrongAttempts,
      successRate,
    });
  }

  return statsData.sort((a, b) => a.successRate - b.successRate);
}

export async function getRecentSessions(limit: number = 10): Promise<QuizSession[]> {
  const { data, error } = await supabase
    .from('quiz_sessions')
    .select('*')
    .eq('status', 'completed')
    .order('ended_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching recent sessions:', error);
    return [];
  }

  return (data || []) as QuizSession[];
}

export async function getUserSessionsWithDetails(userId: string) {
  const { data: sessions, error } = await supabase
    .from('quiz_sessions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .order('started_at', { ascending: false });

  if (error || !sessions) {
    console.error('Error fetching user sessions:', error);
    return [];
  }

  const sessionsWithDetails = [];

  for (const session of sessions as QuizSession[]) {
    const { data: answers } = await supabase
      .from('quiz_answers')
      .select('*')
      .eq('session_id', session.id);

    sessionsWithDetails.push({
      ...session,
      answers: answers || [],
    });
  }

  return sessionsWithDetails;
}
