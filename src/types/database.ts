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
      hn_sp_projects: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          members: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          members?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          members?: Json
          created_at?: string
          updated_at?: string
        }
      }
      hn_sp_expenses: {
        Row: {
          id: string
          project_id: string
          member_id: string
          member_name: string
          amount: number
          description: string | null
          date: string
          participants: string[] | null
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          member_id: string
          member_name: string
          amount: number
          description?: string | null
          date?: string
          participants?: string[] | null
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          member_id?: string
          member_name?: string
          amount?: number
          description?: string | null
          date?: string
          participants?: string[] | null
          created_at?: string
        }
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

// Helper types
export type Project = Database['public']['Tables']['hn_sp_projects']['Row']
export type ProjectInsert = Database['public']['Tables']['hn_sp_projects']['Insert']
export type ProjectUpdate = Database['public']['Tables']['hn_sp_projects']['Update']

export type Expense = Database['public']['Tables']['hn_sp_expenses']['Row']
export type ExpenseInsert = Database['public']['Tables']['hn_sp_expenses']['Insert']
export type ExpenseUpdate = Database['public']['Tables']['hn_sp_expenses']['Update']

export interface Member {
  id: string
  name: string
}
