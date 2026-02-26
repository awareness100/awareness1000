// =============================================================================
// Question Service - CRUD Operations
// =============================================================================

import { supabase } from '@/lib/supabase/client';
import type { Question, QuestionType, AnswerType } from '@/types';

export interface CreateQuestionData {
  type: QuestionType;
  title: string;
  content: string;
  sender?: string;
  sender_email?: string;
  options: {
    id: string;
    text: string;
    is_correct: boolean;
  }[];
  correct_answer: AnswerType;
  explanation: string;
  hints?: string[];
}

export async function getQuestions(): Promise<Question[]> {
  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching questions:', error);
    throw error;
  }

  return (data || []) as Question[];
}

export async function getAllQuestions(): Promise<Question[]> {
  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching all questions:', error);
    throw error;
  }

  return (data || []) as Question[];
}

export async function getQuestionById(id: string): Promise<Question | null> {
  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching question:', error);
    return null;
  }

  return data as Question;
}

export async function createQuestion(questionData: CreateQuestionData): Promise<Question> {
  const insertData: any = {
    type: questionData.type,
    title: questionData.title,
    content: questionData.content,
    sender: questionData.sender || null,
    sender_email: questionData.sender_email || null,
    options: questionData.options,
    correct_answer: questionData.correct_answer,
    explanation: questionData.explanation,
    hints: questionData.hints || null,
    is_active: true,
  };

  const { data, error } = await supabase
    .from('questions')
    .insert(insertData)
    .select()
    .single();

  if (error) {
    console.error('Error creating question:', error);
    throw error;
  }

  return data as Question;
}

export async function updateQuestion(
  id: string,
  questionData: Partial<CreateQuestionData>
): Promise<Question> {
  const updateData: any = {};
  
  if (questionData.type !== undefined) updateData.type = questionData.type;
  if (questionData.title !== undefined) updateData.title = questionData.title;
  if (questionData.content !== undefined) updateData.content = questionData.content;
  if (questionData.sender !== undefined) updateData.sender = questionData.sender;
  if (questionData.sender_email !== undefined) updateData.sender_email = questionData.sender_email;
  if (questionData.options !== undefined) updateData.options = questionData.options;
  if (questionData.correct_answer !== undefined) updateData.correct_answer = questionData.correct_answer;
  if (questionData.explanation !== undefined) updateData.explanation = questionData.explanation;
  if (questionData.hints !== undefined) updateData.hints = questionData.hints;

  const { data, error } = await supabase
    .from('questions')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating question:', error);
    throw error;
  }

  return data as Question;
}

export async function deleteQuestion(id: string): Promise<void> {
  const { error } = await supabase
    .from('questions')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting question:', error);
    throw error;
  }
}

export async function toggleQuestionStatus(id: string, isActive: boolean): Promise<void> {
  const { error } = await supabase
    .from('questions')
    .update({ is_active: isActive })
    .eq('id', id);

  if (error) {
    console.error('Error toggling question status:', error);
    throw error;
  }
}
