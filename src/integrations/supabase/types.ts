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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      access_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          id: string
          ip_address: string | null
          page: string | null
          user_agent: string | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          page?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          page?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      ai_feature_usage: {
        Row: {
          created_at: string
          feature_name: string
          id: string
          used_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feature_name: string
          id?: string
          used_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          feature_name?: string
          id?: string
          used_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_prompt_templates: {
        Row: {
          created_at: string
          default_template: string
          description: string | null
          id: string
          key: string
          label: string
          placeholders: string[]
          template: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_template: string
          description?: string | null
          id?: string
          key: string
          label: string
          placeholders?: string[]
          template: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          default_template?: string
          description?: string | null
          id?: string
          key?: string
          label?: string
          placeholders?: string[]
          template?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      allowed_users: {
        Row: {
          added_at: string | null
          added_by: string | null
          email: string
          id: string
          notes: string | null
        }
        ComputedFields: never
        Insert: {
          added_at?: string | null
          added_by?: string | null
          email: string
          id?: string
          notes?: string | null
        }
        Update: {
          added_at?: string | null
          added_by?: string | null
          email?: string
          id?: string
          notes?: string | null
        }
        Relationships: []
      }
      collection_feature_toggles: {
        Row: {
          collection_type: string
          created_at: string
          feature_key: string
          feature_name: string
          id: string
          is_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          collection_type: string
          created_at?: string
          feature_key: string
          feature_name: string
          id?: string
          is_enabled?: boolean
          updated_at?: string
        }
        Update: {
          collection_type?: string
          created_at?: string
          feature_key?: string
          feature_name?: string
          id?: string
          is_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      collection_gap_suggestions: {
        Row: {
          brand: string
          created_at: string
          dial_colors: string
          id: string
          model: string
          notes: string | null
          rank: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          brand: string
          created_at?: string
          dial_colors?: string
          id?: string
          model: string
          notes?: string | null
          rank?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          brand?: string
          created_at?: string
          dial_colors?: string
          id?: string
          model?: string
          notes?: string | null
          rank?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      collection_insights: {
        Row: {
          created_at: string
          id: string
          insights: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          insights: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          insights?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      collections: {
        Row: {
          collection_type: Database["public"]["Enums"]["collection_type"]
          created_at: string
          created_by: string
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          collection_type?: Database["public"]["Enums"]["collection_type"]
          created_at?: string
          created_by: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          collection_type?: Database["public"]["Enums"]["collection_type"]
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          updated_at: string
          user1_id: string
          user2_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          updated_at?: string
          user1_id: string
          user2_id: string
        }
        Update: {
          created_at?: string
          id?: string
          updated_at?: string
          user1_id?: string
          user2_id?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      events: {
        Row: {
          created_at: string
          days: number
          id: string
          location: string
          purpose: string
          special_date_key: string | null
          start_date: string
          updated_at: string
          user_id: string | null
          watch_model: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          days?: number
          id?: string
          location: string
          purpose: string
          special_date_key?: string | null
          start_date: string
          updated_at?: string
          user_id?: string | null
          watch_model?: Json | null
        }
        Update: {
          created_at?: string
          days?: number
          id?: string
          location?: string
          purpose?: string
          special_date_key?: string | null
          start_date?: string
          updated_at?: string
          user_id?: string | null
          watch_model?: Json | null
        }
        Relationships: []
      }
      feature_usage_events: {
        Row: {
          collection_type: string
          created_at: string
          feature_key: string
          id: string
          used_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          collection_type: string
          created_at?: string
          feature_key: string
          id?: string
          used_at?: string
          user_id: string
        }
        Update: {
          collection_type?: string
          created_at?: string
          feature_key?: string
          id?: string
          used_at?: string
          user_id?: string
        }
        Relationships: []
      }
      feedback: {
        Row: {
          admin_notes: string | null
          created_at: string
          description: string
          id: string
          status: string
          title: string
          type: string
          updated_at: string
          user_email: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          description: string
          id?: string
          status?: string
          title: string
          type: string
          updated_at?: string
          user_email: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          description?: string
          id?: string
          status?: string
          title?: string
          type?: string
          updated_at?: string
          user_email?: string
          user_id?: string
        }
        Relationships: []
      }
      followers: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
          id?: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
          id?: string
        }
        Relationships: []
      }
      friend_requests: {
        Row: {
          created_at: string
          from_user_id: string
          id: string
          message: string | null
          status: Database["public"]["Enums"]["friend_request_status"]
          to_user_id: string
          trade_match_watch_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_user_id: string
          id?: string
          message?: string | null
          status?: Database["public"]["Enums"]["friend_request_status"]
          to_user_id: string
          trade_match_watch_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          from_user_id?: string
          id?: string
          message?: string | null
          status?: Database["public"]["Enums"]["friend_request_status"]
          to_user_id?: string
          trade_match_watch_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      friendships: {
        Row: {
          created_at: string
          friend_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          friend_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          friend_id?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      list_items: {
        Row: {
          added_at: string
          id: string
          list_id: string
          watch_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          id?: string
          list_id: string
          watch_id: string
        }
        Update: {
          added_at?: string
          id?: string
          list_id?: string
          watch_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "list_items_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "user_lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "list_items_watch_id_fkey"
            columns: ["watch_id"]
            isOneToOne: false
            referencedRelation: "watches"
            referencedColumns: ["id"]
          },
        ]
      }
      login_history: {
        Row: {
          browser: string | null
          country: string | null
          created_at: string
          device_type: string | null
          failure_reason: string | null
          id: string
          ip_address: string | null
          login_at: string
          os: string | null
          success: boolean
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          country?: string | null
          created_at?: string
          device_type?: string | null
          failure_reason?: string | null
          id?: string
          ip_address?: string | null
          login_at?: string
          os?: string | null
          success?: boolean
          user_agent?: string | null
          user_id: string
        }
        Update: {
          browser?: string | null
          country?: string | null
          created_at?: string
          device_type?: string | null
          failure_reason?: string | null
          id?: string
          ip_address?: string | null
          login_at?: string
          os?: string | null
          success?: boolean
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          read_at: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      mfa_recovery_codes: {
        Row: {
          code_hash: string
          created_at: string
          id: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          created_at?: string
          id?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          id?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_color: string | null
          avatar_url: string | null
          city: string | null
          country: string | null
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          state: string | null
          updated_at: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_color?: string | null
          avatar_url?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          email: string
          full_name?: string | null
          id: string
          state?: string | null
          updated_at?: string | null
          username?: string | null
        }
        Update: {
          avatar_color?: string | null
          avatar_url?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          email?: string
          full_name?: string | null
          id?: string
          state?: string | null
          updated_at?: string | null
          username?: string | null
        }
        Relationships: []
      }
      purse_specs: {
        Row: {
          authenticity_card_included: boolean | null
          authenticity_verified: boolean | null
          box_included: boolean | null
          closure_type: string | null
          color: string | null
          created_at: string
          dust_bag_included: boolean | null
          hardware_color: string | null
          id: string
          item_id: string
          material: string | null
          pattern: string | null
          serial_number: string | null
          size_category: string | null
          strap_type: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          authenticity_card_included?: boolean | null
          authenticity_verified?: boolean | null
          box_included?: boolean | null
          closure_type?: string | null
          color?: string | null
          created_at?: string
          dust_bag_included?: boolean | null
          hardware_color?: string | null
          id?: string
          item_id: string
          material?: string | null
          pattern?: string | null
          serial_number?: string | null
          size_category?: string | null
          strap_type?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          authenticity_card_included?: boolean | null
          authenticity_verified?: boolean | null
          box_included?: boolean | null
          closure_type?: string | null
          color?: string | null
          created_at?: string
          dust_bag_included?: boolean | null
          hardware_color?: string | null
          id?: string
          item_id?: string
          material?: string | null
          pattern?: string | null
          serial_number?: string | null
          size_category?: string | null
          strap_type?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purse_specs_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "watches"
            referencedColumns: ["id"]
          },
        ]
      }
      registration_requests: {
        Row: {
          accepted_privacy: boolean
          accepted_terms: boolean
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          privacy_version: string | null
          status: string
          terms_version: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_privacy?: boolean
          accepted_terms?: boolean
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name: string
          privacy_version?: string | null
          status?: string
          terms_version?: string | null
        }
        Update: {
          accepted_privacy?: boolean
          accepted_terms?: boolean
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          privacy_version?: string | null
          status?: string
          terms_version?: string | null
        }
        Relationships: []
      }
      sneaker_specs: {
        Row: {
          box_included: boolean | null
          collaboration: string | null
          colorway: string | null
          condition: string | null
          created_at: string
          id: string
          item_id: string
          limited_edition: boolean | null
          og_all: boolean | null
          release_date: string | null
          shoe_size: string | null
          silhouette: string | null
          size_type: string | null
          sku: string | null
          style_code: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          box_included?: boolean | null
          collaboration?: string | null
          colorway?: string | null
          condition?: string | null
          created_at?: string
          id?: string
          item_id: string
          limited_edition?: boolean | null
          og_all?: boolean | null
          release_date?: string | null
          shoe_size?: string | null
          silhouette?: string | null
          size_type?: string | null
          sku?: string | null
          style_code?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          box_included?: boolean | null
          collaboration?: string | null
          colorway?: string | null
          condition?: string | null
          created_at?: string
          id?: string
          item_id?: string
          limited_edition?: boolean | null
          og_all?: boolean | null
          release_date?: string | null
          shoe_size?: string | null
          silhouette?: string | null
          size_type?: string | null
          sku?: string | null
          style_code?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sneaker_specs_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "watches"
            referencedColumns: ["id"]
          },
        ]
      }
      sports: {
        Row: {
          activity_date: string
          created_at: string
          duration_minutes: number | null
          id: string
          location: string | null
          notes: string | null
          sport_type: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          activity_date: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          location?: string | null
          notes?: string | null
          sport_type: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          activity_date?: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          location?: string | null
          notes?: string | null
          sport_type?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      tags: {
        Row: {
          category: string | null
          created_at: string
          created_by: string | null
          id: string
          is_global: boolean
          name: string
          usage_count: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_global?: boolean
          name: string
          usage_count?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_global?: boolean
          name?: string
          usage_count?: number | null
        }
        Relationships: []
      }
      terms_acceptances: {
        Row: {
          accepted_at: string
          accepted_privacy: boolean
          accepted_terms: boolean
          created_at: string
          email: string
          id: string
          ip_address: string | null
          privacy_version: string
          registration_request_id: string | null
          terms_version: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          accepted_privacy?: boolean
          accepted_terms?: boolean
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          privacy_version?: string
          registration_request_id?: string | null
          terms_version?: string
          user_agent?: string | null
        }
        Update: {
          accepted_at?: string
          accepted_privacy?: boolean
          accepted_terms?: boolean
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          privacy_version?: string
          registration_request_id?: string | null
          terms_version?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "terms_acceptances_registration_request_id_fkey"
            columns: ["registration_request_id"]
            isOneToOne: false
            referencedRelation: "registration_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_match_notifications: {
        Row: {
          created_at: string
          id: string
          is_dismissed: boolean
          is_read: boolean
          trade_owner_id: string
          trade_watch_id: string
          user_id: string
          wishlist_item_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_dismissed?: boolean
          is_read?: boolean
          trade_owner_id: string
          trade_watch_id: string
          user_id: string
          wishlist_item_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_dismissed?: boolean
          is_read?: boolean
          trade_owner_id?: string
          trade_watch_id?: string
          user_id?: string
          wishlist_item_id?: string
        }
        Relationships: []
      }
      trips: {
        Row: {
          created_at: string
          days: number
          id: string
          location: string
          notes: string | null
          purpose: string
          start_date: string
          updated_at: string
          user_id: string | null
          watch_model: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          days?: number
          id?: string
          location: string
          notes?: string | null
          purpose: string
          start_date: string
          updated_at?: string
          user_id?: string | null
          watch_model?: Json | null
        }
        Update: {
          created_at?: string
          days?: number
          id?: string
          location?: string
          notes?: string | null
          purpose?: string
          start_date?: string
          updated_at?: string
          user_id?: string | null
          watch_model?: Json | null
        }
        Relationships: []
      }
      user_collections: {
        Row: {
          collection_id: string
          created_at: string
          id: string
          role: Database["public"]["Enums"]["collection_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          collection_id: string
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["collection_role"]
          user_id: string
        }
        Update: {
          collection_id?: string
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["collection_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_collections_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      user_group_members: {
        Row: {
          added_at: string
          added_by: string | null
          group_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          added_by?: string | null
          group_id: string
          id?: string
          user_id: string
        }
        Update: {
          added_at?: string
          added_by?: string | null
          group_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "user_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      user_groups: {
        Row: {
          color: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_lists: {
        Row: {
          created_at: string
          id: string
          is_system: boolean | null
          list_type: string | null
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_system?: boolean | null
          list_type?: string | null
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_system?: boolean | null
          list_type?: string | null
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          canvas_widgets: Json | null
          created_at: string
          default_collection_id: string | null
          id: string
          is_collection_public: boolean | null
          last_selected_collection_id: string | null
          taste_description: string | null
          trade_match_scope: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          canvas_widgets?: Json | null
          created_at?: string
          default_collection_id?: string | null
          id?: string
          is_collection_public?: boolean | null
          last_selected_collection_id?: string | null
          taste_description?: string | null
          trade_match_scope?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          canvas_widgets?: Json | null
          created_at?: string
          default_collection_id?: string | null
          id?: string
          is_collection_public?: boolean | null
          last_selected_collection_id?: string | null
          taste_description?: string | null
          trade_match_scope?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_preferences_default_collection_id_fkey"
            columns: ["default_collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_preferences_last_selected_collection_id_fkey"
            columns: ["last_selected_collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_tags: {
        Row: {
          color: string
          created_at: string
          id: string
          name: string
          sort_order: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      vault_pal_conversations: {
        Row: {
          collection_type: string | null
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          collection_type?: string | null
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          collection_type?: string | null
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      vault_pal_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "vault_pal_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "vault_pal_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      watch_identification_feedback: {
        Row: {
          correct_aspects: string[]
          corrected: NonNullable<Json>
          created_at: string
          hint: string | null
          id: string
          suggested: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          correct_aspects?: string[]
          corrected: NonNullable<Json>
          created_at?: string
          hint?: string | null
          id?: string
          suggested: NonNullable<Json>
          user_id?: string
        }
        Update: {
          correct_aspects?: string[]
          corrected?: NonNullable<Json>
          created_at?: string
          hint?: string | null
          id?: string
          suggested?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      watch_provenance: {
        Row: {
          additional_notes: string | null
          created_at: string
          has_original_box: boolean
          has_original_papers: boolean
          has_original_receipt: boolean
          id: string
          original_owner: string | null
          purchase_year: number | null
          service_history: string | null
          updated_at: string
          user_id: string
          watch_id: string
        }
        ComputedFields: never
        Insert: {
          additional_notes?: string | null
          created_at?: string
          has_original_box?: boolean
          has_original_papers?: boolean
          has_original_receipt?: boolean
          id?: string
          original_owner?: string | null
          purchase_year?: number | null
          service_history?: string | null
          updated_at?: string
          user_id: string
          watch_id: string
        }
        Update: {
          additional_notes?: string | null
          created_at?: string
          has_original_box?: boolean
          has_original_papers?: boolean
          has_original_receipt?: boolean
          id?: string
          original_owner?: string | null
          purchase_year?: number | null
          service_history?: string | null
          updated_at?: string
          user_id?: string
          watch_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "watch_provenance_watch_id_fkey"
            columns: ["watch_id"]
            isOneToOne: true
            referencedRelation: "watches"
            referencedColumns: ["id"]
          },
        ]
      }
      watch_specs: {
        Row: {
          band: string | null
          case_material: string | null
          case_size: string | null
          caseback: string | null
          created_at: string
          crystal: string | null
          id: string
          lug_to_lug: string | null
          movement: string | null
          power_reserve: string | null
          price: number
          updated_at: string
          user_id: string | null
          watch_id: string
          water_resistance: string | null
        }
        ComputedFields: never
        Insert: {
          band?: string | null
          case_material?: string | null
          case_size?: string | null
          caseback?: string | null
          created_at?: string
          crystal?: string | null
          id?: string
          lug_to_lug?: string | null
          movement?: string | null
          power_reserve?: string | null
          price?: number
          updated_at?: string
          user_id?: string | null
          watch_id: string
          water_resistance?: string | null
        }
        Update: {
          band?: string | null
          case_material?: string | null
          case_size?: string | null
          caseback?: string | null
          created_at?: string
          crystal?: string | null
          id?: string
          lug_to_lug?: string | null
          movement?: string | null
          power_reserve?: string | null
          price?: number
          updated_at?: string
          user_id?: string | null
          watch_id?: string
          water_resistance?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "watch_specs_watch_id_fkey"
            columns: ["watch_id"]
            isOneToOne: false
            referencedRelation: "watches"
            referencedColumns: ["id"]
          },
        ]
      }
      watch_tags: {
        Row: {
          created_at: string
          id: string
          tag_id: string
          watch_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          tag_id: string
          watch_id: string
        }
        Update: {
          created_at?: string
          id?: string
          tag_id?: string
          watch_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "watch_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "user_tags"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "watch_tags_watch_id_fkey"
            columns: ["watch_id"]
            isOneToOne: false
            referencedRelation: "watches"
            referencedColumns: ["id"]
          },
        ]
      }
      watch_warranty_cards: {
        Row: {
          created_at: string
          updated_at: string
          user_id: string
          warranty_card_url: string
          watch_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          updated_at?: string
          user_id: string
          warranty_card_url: string
          watch_id: string
        }
        Update: {
          created_at?: string
          updated_at?: string
          user_id?: string
          warranty_card_url?: string
          watch_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "watch_warranty_cards_watch_id_fkey"
            columns: ["watch_id"]
            isOneToOne: true
            referencedRelation: "watches"
            referencedColumns: ["id"]
          },
        ]
      }
      watches: {
        Row: {
          ai_image_url: string | null
          archived_collection_id: string | null
          available_for_trade: boolean
          average_resale_price: number | null
          brand: string
          case_size: string | null
          caseback_material: string | null
          collection_id: string | null
          cost: number
          created_at: string
          dial_color: string
          has_sapphire: boolean | null
          historical_significance:
            | Database["public"]["Enums"]["watch_historical_significance"]
            | null
          id: string
          is_shared: boolean | null
          lug_to_lug_size: string | null
          metadata_analysis_reasoning: string | null
          metadata_analyzed_at: string | null
          model: string
          movement: string | null
          msrp: number | null
          rarity: Database["public"]["Enums"]["watch_rarity"] | null
          reference: string | null
          sale_notes: string | null
          sale_price: number | null
          sale_reason: string | null
          sentiment: string | null
          sentiment_analyzed_at: string | null
          sold_at: string | null
          sort_order: number
          status: string
          type: string
          updated_at: string
          user_id: string | null
          warranty_date: string | null
          what_i_dont_like: string | null
          what_i_like: string | null
          when_bought: string | null
          why_bought: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          ai_image_url?: string | null
          archived_collection_id?: string | null
          available_for_trade?: boolean
          average_resale_price?: number | null
          brand: string
          case_size?: string | null
          caseback_material?: string | null
          collection_id?: string | null
          cost?: number
          created_at?: string
          dial_color: string
          has_sapphire?: boolean | null
          historical_significance?:
            | Database["public"]["Enums"]["watch_historical_significance"]
            | null
          id?: string
          is_shared?: boolean | null
          lug_to_lug_size?: string | null
          metadata_analysis_reasoning?: string | null
          metadata_analyzed_at?: string | null
          model: string
          movement?: string | null
          msrp?: number | null
          rarity?: Database["public"]["Enums"]["watch_rarity"] | null
          reference?: string | null
          sale_notes?: string | null
          sale_price?: number | null
          sale_reason?: string | null
          sentiment?: string | null
          sentiment_analyzed_at?: string | null
          sold_at?: string | null
          sort_order?: number
          status?: string
          type: string
          updated_at?: string
          user_id?: string | null
          warranty_date?: string | null
          what_i_dont_like?: string | null
          what_i_like?: string | null
          when_bought?: string | null
          why_bought?: string | null
          year?: number | null
        }
        Update: {
          ai_image_url?: string | null
          archived_collection_id?: string | null
          available_for_trade?: boolean
          average_resale_price?: number | null
          brand?: string
          case_size?: string | null
          caseback_material?: string | null
          collection_id?: string | null
          cost?: number
          created_at?: string
          dial_color?: string
          has_sapphire?: boolean | null
          historical_significance?:
            | Database["public"]["Enums"]["watch_historical_significance"]
            | null
          id?: string
          is_shared?: boolean | null
          lug_to_lug_size?: string | null
          metadata_analysis_reasoning?: string | null
          metadata_analyzed_at?: string | null
          model?: string
          movement?: string | null
          msrp?: number | null
          rarity?: Database["public"]["Enums"]["watch_rarity"] | null
          reference?: string | null
          sale_notes?: string | null
          sale_price?: number | null
          sale_reason?: string | null
          sentiment?: string | null
          sentiment_analyzed_at?: string | null
          sold_at?: string | null
          sort_order?: number
          status?: string
          type?: string
          updated_at?: string
          user_id?: string | null
          warranty_date?: string | null
          what_i_dont_like?: string | null
          what_i_like?: string | null
          when_bought?: string | null
          why_bought?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "watches_archived_collection_id_fkey"
            columns: ["archived_collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "watches_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      water_usage: {
        Row: {
          activity_date: string
          activity_type: string
          created_at: string
          depth_meters: number | null
          duration_minutes: number | null
          id: string
          notes: string | null
          updated_at: string
          user_id: string | null
          watch_id: string
        }
        ComputedFields: never
        Insert: {
          activity_date: string
          activity_type: string
          created_at?: string
          depth_meters?: number | null
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          updated_at?: string
          user_id?: string | null
          watch_id: string
        }
        Update: {
          activity_date?: string
          activity_type?: string
          created_at?: string
          depth_meters?: number | null
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          updated_at?: string
          user_id?: string | null
          watch_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "water_usage_watch_id_fkey"
            columns: ["watch_id"]
            isOneToOne: false
            referencedRelation: "watches"
            referencedColumns: ["id"]
          },
        ]
      }
      wear_entries: {
        Row: {
          created_at: string
          days: number
          event_id: string | null
          id: string
          notes: string | null
          special_event_id: string | null
          sport_id: string | null
          trip_id: string | null
          updated_at: string
          user_id: string | null
          watch_id: string
          water_usage_id: string | null
          wear_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          days?: number
          event_id?: string | null
          id?: string
          notes?: string | null
          special_event_id?: string | null
          sport_id?: string | null
          trip_id?: string | null
          updated_at?: string
          user_id?: string | null
          watch_id: string
          water_usage_id?: string | null
          wear_date: string
        }
        Update: {
          created_at?: string
          days?: number
          event_id?: string | null
          id?: string
          notes?: string | null
          special_event_id?: string | null
          sport_id?: string | null
          trip_id?: string | null
          updated_at?: string
          user_id?: string | null
          watch_id?: string
          water_usage_id?: string | null
          wear_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "wear_entries_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wear_entries_special_event_id_fkey"
            columns: ["special_event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wear_entries_sport_id_fkey"
            columns: ["sport_id"]
            isOneToOne: false
            referencedRelation: "sports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wear_entries_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wear_entries_watch_id_fkey"
            columns: ["watch_id"]
            isOneToOne: false
            referencedRelation: "watches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wear_entries_water_usage_id_fkey"
            columns: ["water_usage_id"]
            isOneToOne: false
            referencedRelation: "water_usage"
            referencedColumns: ["id"]
          },
        ]
      }
      wear_entry_tags: {
        Row: {
          created_at: string
          id: string
          tag_id: string
          wear_entry_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          tag_id: string
          wear_entry_id: string
        }
        Update: {
          created_at?: string
          id?: string
          tag_id?: string
          wear_entry_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wear_entry_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wear_entry_tags_wear_entry_id_fkey"
            columns: ["wear_entry_id"]
            isOneToOne: false
            referencedRelation: "wear_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      wishlist: {
        Row: {
          brand: string
          created_at: string
          dial_colors: string
          id: string
          is_ai_suggested: boolean
          model: string
          notes: string | null
          rank: number
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          brand: string
          created_at?: string
          dial_colors: string
          id?: string
          is_ai_suggested?: boolean
          model: string
          notes?: string | null
          rank?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          brand?: string
          created_at?: string
          dial_colors?: string
          id?: string
          is_ai_suggested?: boolean
          model?: string
          notes?: string | null
          rank?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      feature_usage_stats: {
        Row: {
          collection_type: string | null
          feature_key: string | null
          last_used: string | null
          total_uses: number | null
          unique_users: number | null
          usage_date: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      public_profiles: {
        Row: {
          avatar_color: string | null
          avatar_url: string | null
          id: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_color?: string | null
          avatar_url?: string | null
          id?: string | null
          username?: string | null
        }
        Update: {
          avatar_color?: string | null
          avatar_url?: string | null
          id?: string | null
          username?: string | null
        }
        Relationships: []
      }
      usage_metrics: {
        Row: {
          action: string | null
          count: number | null
          date: string | null
          unique_users: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      accept_friend_request: {
        Args: { _request_id: string }
        Returns: undefined
      }
      anonymize_old_access_logs: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      can_use_ai_feature: {
        Args: { _feature_name: string; _user_id: string }
        Returns: boolean
      }
      create_collection: { Args: { _name: string }; Returns: string }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      get_ai_feature_usage: {
        Args: { _feature_name: string; _user_id: string }
        Returns: {
          remaining_count: number
          used_count: number
        }[]
      }
      get_feature_usage_summary: {
        Args: { _days_back?: number }
        Returns: {
          collection_type: string
          feature_key: string
          last_used: string
          total_uses: number
          unique_users: number
        }[]
      }
      get_friends_most_worn_this_week: {
        Args: { _user_id: string }
        Returns: {
          ai_image_url: string
          brand: string
          model: string
          user_count: number
          wear_count: number
        }[]
      }
      get_platform_most_worn_this_week: {
        Args: Record<PropertyKey, never>
        Returns: {
          ai_image_url: string
          brand: string
          model: string
          user_count: number
          wear_count: number
        }[]
      }
      get_profile_id_by_email: { Args: { _email: string }; Returns: string }
      get_public_profile: {
        Args: { _user_id: string }
        Returns: {
          avatar_color: string
          avatar_url: string
          id: string
          username: string
        }[]
      }
      get_public_profiles: {
        Args: { _user_ids: string[] }
        Returns: {
          avatar_color: string
          avatar_url: string
          id: string
          username: string
        }[]
      }
      get_public_trust_level: {
        Args: { _user_id: string }
        Returns: {
          completed_trades: number
          trust_level: string
          verified_at: string
        }[]
      }
      get_reputation_score: {
        Args: { _user_id: string }
        Returns: {
          account_age_days: number
          completed_trades: number
          friend_count: number
          post_count: number
          reputation_score: number
          trust_level: string
        }[]
      }
      get_usage_metrics: {
        Args: Record<PropertyKey, never>
        Returns: {
          action: string
          count: number
          date: string
          unique_users: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_allowed_user: { Args: { _user_id: string }; Returns: boolean }
      is_collection_owner: {
        Args: { _collection_id: string; _user_id: string }
        Returns: boolean
      }
      is_group_member: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      is_group_owner: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      mark_messages_as_read: {
        Args: { _conversation_id: string }
        Returns: undefined
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      purge_old_login_history: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      special_date_name:
        | { Args: { _date: string }; Returns: string }
        | { Args: { _country: string; _date: string }; Returns: string }
    }
    Enums: {
      app_role: "admin" | "user"
      collection_role: "owner" | "editor" | "viewer"
      collection_type: "watches" | "sneakers" | "purses"
      friend_request_status: "pending" | "accepted" | "declined"
      watch_historical_significance:
        | "regular"
        | "notable"
        | "historically_significant"
      watch_rarity: "common" | "uncommon" | "rare" | "very_rare" | "grail"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "user"],
      collection_role: ["owner", "editor", "viewer"],
      collection_type: ["watches", "sneakers", "purses"],
      friend_request_status: ["pending", "accepted", "declined"],
      watch_historical_significance: [
        "regular",
        "notable",
        "historically_significant",
      ],
      watch_rarity: ["common", "uncommon", "rare", "very_rare", "grail"],
    },
  },
} as const
