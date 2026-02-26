// =============================================================================
// Supabase Database Types
// =============================================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          role: 'admin' | 'user'
          department: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          role?: 'admin' | 'user'
          department?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          role?: 'admin' | 'user'
          department?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      questions: {
        Row: {
          id: string
          type: 'email' | 'sms' | 'website' | 'social'
          title: string
          content: string
          sender: string | null
          sender_email: string | null
          options: Json
          correct_answer: 'safe' | 'phishing'
          explanation: string
          hints: Json | null
          created_at: string
          updated_at: string
          is_active: boolean
        }
        Insert: {
          id?: string
          type: 'email' | 'sms' | 'website' | 'social'
          title: string
          content: string
          sender?: string | null
          sender_email?: string | null
          options: Json
          correct_answer: 'safe' | 'phishing'
          explanation: string
          hints?: Json | null
          created_at?: string
          updated_at?: string
          is_active?: boolean
        }
        Update: {
          id?: string
          type?: 'email' | 'sms' | 'website' | 'social'
          title?: string
          content?: string
          sender?: string | null
          sender_email?: string | null
          options?: Json
          correct_answer?: 'safe' | 'phishing'
          explanation?: string
          hints?: Json | null
          created_at?: string
          updated_at?: string
          is_active?: boolean
        }
      }
      quiz_sessions: {
        Row: {
          id: string
          user_id: string
          started_at: string
          ended_at: string | null
          total_questions: number
          answered_questions: number
          correct_answers: number
          wrong_answers: number
          score: number
          status: 'in_progress' | 'completed' | 'abandoned'
        }
        Insert: {
          id?: string
          user_id: string
          started_at?: string
          ended_at?: string | null
          total_questions?: number
          answered_questions?: number
          correct_answers?: number
          wrong_answers?: number
          score?: number
          status?: 'in_progress' | 'completed' | 'abandoned'
        }
        Update: {
          id?: string
          user_id?: string
          started_at?: string
          ended_at?: string | null
          total_questions?: number
          answered_questions?: number
          correct_answers?: number
          wrong_answers?: number
          score?: number
          status?: 'in_progress' | 'completed' | 'abandoned'
        }
      }
      quiz_answers: {
        Row: {
          id: string
          session_id: string
          question_id: string
          user_id: string
          selected_option: string
          is_correct: boolean
          answered_at: string
          time_spent: number
        }
        Insert: {
          id?: string
          session_id: string
          question_id: string
          user_id: string
          selected_option: string
          is_correct: boolean
          answered_at?: string
          time_spent?: number
        }
        Update: {
          id?: string
          session_id?: string
          question_id?: string
          user_id?: string
          selected_option?: string
          is_correct?: boolean
          answered_at?: string
          time_spent?: number
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
