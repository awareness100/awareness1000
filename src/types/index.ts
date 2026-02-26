// =============================================================================
// Types for Phishing Awareness Simulation
// =============================================================================

// -- User Types ---------------------------------------------------------------
export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  department?: string;
  created_at: string;
}

// -- Question Types -----------------------------------------------------------
export type QuestionType = 'email' | 'sms' | 'website' | 'social';
export type AnswerType = 'safe' | 'phishing';

export interface Question {
  id: string;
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
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

// -- Quiz Session Types -------------------------------------------------------
export interface QuizSession {
  id: string;
  user_id: string;
  started_at: string;
  ended_at?: string;
  total_questions: number;
  answered_questions: number;
  correct_answers: number;
  wrong_answers: number;
  score: number;
  status: 'in_progress' | 'completed' | 'abandoned';
}

export interface QuizAnswer {
  id: string;
  session_id: string;
  question_id: string;
  user_id: string;
  selected_option: string;
  is_correct: boolean;
  answered_at: string;
  time_spent: number;
}

// -- Dashboard Types ----------------------------------------------------------
export interface DashboardStats {
  totalUsers: number;
  totalQuizzes: number;
  averageScore: number;
  totalQuestions: number;
  completionRate: number;
}

export interface UserPerformance {
  userId: string;
  fullName: string;
  department: string;
  totalQuizzes: number;
  averageScore: number;
  correctAnswers: number;
  wrongAnswers: number;
  lastQuizDate: string;
}

export interface QuestionStats {
  questionId: string;
  questionTitle: string;
  questionType: QuestionType;
  totalAttempts: number;
  correctAttempts: number;
  wrongAttempts: number;
  successRate: number;
}

// -- Report Types -------------------------------------------------------------
export interface ReportData {
  users: UserPerformance[];
  stats: DashboardStats;
  questionStats: QuestionStats[];
  dateRange: {
    from: string;
    to: string;
  };
}

// -- UI Types -----------------------------------------------------------------
export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  roles?: UserRole[];
}
