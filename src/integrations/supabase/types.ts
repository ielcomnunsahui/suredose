export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      dose_events: {
        Row: {
          dose_index: number
          id: string
          recorded_at: string
          scheduled_at: string | null
          status: string
          treatment_id: string
        }
        Insert: {
          dose_index: number
          id?: string
          recorded_at?: string
          scheduled_at?: string | null
          status: string
          treatment_id: string
        }
        Update: {
          dose_index?: number
          id?: string
          recorded_at?: string
          scheduled_at?: string | null
          status?: string
          treatment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dose_events_treatment_id_fkey"
            columns: ["treatment_id"]
            isOneToOne: false
            referencedRelation: "treatments"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reminder_jobs: {
        Row: {
          attempts: number
          body: string
          channel: string
          created_at: string
          dose_index: number
          id: string
          last_error: string | null
          provider_sid: string | null
          scheduled_at: string
          sent_at: string | null
          status: string
          to_phone: string
          treatment_id: string
          updated_at: string
        }
        Insert: {
          attempts?: number
          body: string
          channel: string
          created_at?: string
          dose_index: number
          id?: string
          last_error?: string | null
          provider_sid?: string | null
          scheduled_at: string
          sent_at?: string | null
          status?: string
          to_phone: string
          treatment_id: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          body?: string
          channel?: string
          created_at?: string
          dose_index?: number
          id?: string
          last_error?: string | null
          provider_sid?: string | null
          scheduled_at?: string
          sent_at?: string | null
          status?: string
          to_phone?: string
          treatment_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reminder_jobs_treatment_id_fkey"
            columns: ["treatment_id"]
            isOneToOne: false
            referencedRelation: "treatments"
            referencedColumns: ["id"]
          },
        ]
      }
      treatment_codes: {
        Row: {
          code: string
          created_at: string
          id: string
          treatment_id: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          treatment_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          treatment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "treatment_codes_treatment_id_fkey"
            columns: ["treatment_id"]
            isOneToOne: false
            referencedRelation: "treatments"
            referencedColumns: ["id"]
          },
        ]
      }
      treatments: {
        Row: {
          activated_by: string | null
          activator_role: Database["public"]["Enums"]["app_role"] | null
          caregiver_phone: string | null
          condition: string
          created_at: string
          dose_per_intake: string
          drug_name: string
          drug_strength: string | null
          duration_days: number
          first_dose_at: string | null
          frequency_hours: number
          id: string
          language: string | null
          patient_age: number | null
          patient_phone: string | null
          patient_type: string | null
          patient_weight: number | null
          reminder_mode: string | null
          schedule: Json
          status: string
          total_doses: number
          updated_at: string
        }
        Insert: {
          activated_by?: string | null
          activator_role?: Database["public"]["Enums"]["app_role"] | null
          caregiver_phone?: string | null
          condition?: string
          created_at?: string
          dose_per_intake: string
          drug_name: string
          drug_strength?: string | null
          duration_days: number
          first_dose_at?: string | null
          frequency_hours: number
          id?: string
          language?: string | null
          patient_age?: number | null
          patient_phone?: string | null
          patient_type?: string | null
          patient_weight?: number | null
          reminder_mode?: string | null
          schedule?: Json
          status?: string
          total_doses: number
          updated_at?: string
        }
        Update: {
          activated_by?: string | null
          activator_role?: Database["public"]["Enums"]["app_role"] | null
          caregiver_phone?: string | null
          condition?: string
          created_at?: string
          dose_per_intake?: string
          drug_name?: string
          drug_strength?: string | null
          duration_days?: number
          first_dose_at?: string | null
          frequency_hours?: number
          id?: string
          language?: string | null
          patient_age?: number | null
          patient_phone?: string | null
          patient_type?: string | null
          patient_weight?: number | null
          reminder_mode?: string | null
          schedule?: Json
          status?: string
          total_doses?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_treatment: {
        Args: { _code: string; _phone: string }
        Returns: {
          activated_by: string | null
          activator_role: Database["public"]["Enums"]["app_role"] | null
          caregiver_phone: string | null
          condition: string
          created_at: string
          dose_per_intake: string
          drug_name: string
          drug_strength: string | null
          duration_days: number
          first_dose_at: string | null
          frequency_hours: number
          id: string
          language: string | null
          patient_age: number | null
          patient_phone: string | null
          patient_type: string | null
          patient_weight: number | null
          reminder_mode: string | null
          schedule: Json
          status: string
          total_doses: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "treatments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      patient_record_dose: {
        Args: {
          _code: string
          _dose_index: number
          _phone: string
          _scheduled_at: string
          _status: string
        }
        Returns: {
          dose_index: number
          id: string
          recorded_at: string
          scheduled_at: string | null
          status: string
          treatment_id: string
        }
        SetofOptions: {
          from: "*"
          to: "dose_events"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      patient_schedule_reminders: {
        Args: {
          _channel: string
          _code: string
          _items: Json
          _phone: string
          _to_phone: string
        }
        Returns: number
      }
      patient_update_treatment: {
        Args: {
          _code: string
          _first_dose_at: string
          _language: string
          _phone: string
          _reminder_mode: string
          _schedule: Json
          _status: string
        }
        Returns: {
          activated_by: string | null
          activator_role: Database["public"]["Enums"]["app_role"] | null
          caregiver_phone: string | null
          condition: string
          created_at: string
          dose_per_intake: string
          drug_name: string
          drug_strength: string | null
          duration_days: number
          first_dose_at: string | null
          frequency_hours: number
          id: string
          language: string | null
          patient_age: number | null
          patient_phone: string | null
          patient_type: string | null
          patient_weight: number | null
          reminder_mode: string | null
          schedule: Json
          status: string
          total_doses: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "treatments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      app_role: "pharmacist" | "doctor" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["pharmacist", "doctor", "admin"],
    },
  },
} as const
