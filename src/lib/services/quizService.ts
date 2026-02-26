// =============================================================================
// Quiz Service - Quiz Session & Answers
// =============================================================================

import { supabase } from '@/lib/supabase/client';
import type { QuizSession, QuizAnswer, Question } from '@/types';

export async function startQuizSession(
  userId: string,
  totalQuestions: number
): Promise<QuizSession> {
  const insertData: any = {
    user_id: userId,
    total_questions: totalQuestions,
    answered_questions: 0,
    correct_answers: 0,
    wrong_answers: 0,
    score: 0,
    status: 'in_progress',
  };

  const { data, error } = await supabase
    .from('quiz_sessions')
    .insert(insertData)
    .select()
    .single();

  if (error) {
    console.error('Error starting quiz session:', error);
    throw error;
  }

  return data as QuizSession;
}

export async function submitAnswer(
  sessionId: string,
  userId: string,
  question: Question,
  selectedOptionId: string,
  timeSpent: number
): Promise<{ isCorrect: boolean; correctAnswer: string }> {
  // Find the selected option
  const selectedOption = question.options.find(opt => opt.id === selectedOptionId);
  if (!selectedOption && selectedOptionId !== '') {
    throw new Error('Invalid option selected');
  }

  const isCorrect = selectedOption?.is_correct || false;

  // Save the answer
  const answerData: any = {
    session_id: sessionId,
    question_id: question.id,
    user_id: userId,
    selected_option: selectedOptionId || 'timeout',
    is_correct: isCorrect,
    time_spent: timeSpent,
  };

  const { error: answerError } = await supabase
    .from('quiz_answers')
    .insert(answerData);

  if (answerError) {
    console.error('Error saving answer:', answerError);
    throw answerError;
  }

  // Update session stats
  const { data: session } = await supabase
    .from('quiz_sessions')
    .select('*')
    .eq('id', sessionId)
    .single();

  if (session) {
    const sessionData = session as unknown as QuizSession;
    const newCorrectAnswers = sessionData.correct_answers + (isCorrect ? 1 : 0);
    const newWrongAnswers = sessionData.wrong_answers + (isCorrect ? 0 : 1);
    const newAnsweredQuestions = sessionData.answered_questions + 1;
    const newScore = Math.round((newCorrectAnswers / sessionData.total_questions) * 100);

    const updateData: any = {
      answered_questions: newAnsweredQuestions,
      correct_answers: newCorrectAnswers,
      wrong_answers: newWrongAnswers,
      score: newScore,
    };

    await supabase
      .from('quiz_sessions')
      .update(updateData)
      .eq('id', sessionId);
  }

  // Get correct answer
  const correctOption = question.options.find(opt => opt.is_correct);

  return {
    isCorrect,
    correctAnswer: correctOption?.id || '',
  };
}

export async function completeQuizSession(sessionId: string): Promise<QuizSession> {
  const updateData: any = {
    status: 'completed',
    ended_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('quiz_sessions')
    .update(updateData)
    .eq('id', sessionId)
    .select()
    .single();

  if (error) {
    console.error('Error completing quiz session:', error);
    throw error;
  }

  return data as QuizSession;
}

export async function abandonQuizSession(sessionId: string): Promise<void> {
  const updateData: any = {
    status: 'abandoned',
    ended_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from('quiz_sessions')
    .update(updateData)
    .eq('id', sessionId);

  if (error) {
    console.error('Error abandoning quiz session:', error);
    throw error;
  }
}

export async function getUserQuizSessions(userId: string): Promise<QuizSession[]> {
  const { data, error } = await supabase
    .from('quiz_sessions')
    .select('*')
    .eq('user_id', userId)
    .order('started_at', { ascending: false });

  if (error) {
    console.error('Error fetching user quiz sessions:', error);
    throw error;
  }

  return (data || []) as QuizSession[];
}

export async function getSessionAnswers(sessionId: string): Promise<QuizAnswer[]> {
  const { data, error } = await supabase
    .from('quiz_answers')
    .select('*')
    .eq('session_id', sessionId)
    .order('answered_at', { ascending: true });

  if (error) {
    console.error('Error fetching session answers:', error);
    throw error;
  }

  return (data || []) as QuizAnswer[];
}

export async function getActiveSession(userId: string): Promise<QuizSession | null> {
  const { data, error } = await supabase
    .from('quiz_sessions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'in_progress')
    .maybeSingle();

  if (error) {
    console.error('Error fetching active session:', error);
    return null;
  }

  return data as QuizSession | null;
}
