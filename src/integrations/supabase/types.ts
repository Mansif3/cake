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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      auto_replies: {
        Row: {
          active: boolean
          created_at: string
          id: string
          keyword: string
          match_type: string
          response: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          keyword: string
          match_type?: string
          response: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          keyword?: string
          match_type?: string
          response?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      banners: {
        Row: {
          active: boolean
          created_at: string
          id: string
          image_url: string
          link_url: string | null
          sort_order: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          image_url: string
          link_url?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          image_url?: string
          link_url?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          conversation_id: string
          created_at: string
          id: string
          is_admin: boolean
          message: string
          read: boolean
          sender_id: string
        }
        Insert: {
          conversation_id: string
          created_at?: string
          id?: string
          is_admin?: boolean
          message: string
          read?: boolean
          sender_id: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          id?: string
          is_admin?: boolean
          message?: string
          read?: boolean
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_banners: {
        Row: {
          active: boolean
          collection_id: string
          created_at: string
          id: string
          image_url: string
          link_url: string | null
          sort_order: number
        }
        Insert: {
          active?: boolean
          collection_id: string
          created_at?: string
          id?: string
          image_url: string
          link_url?: string | null
          sort_order?: number
        }
        Update: {
          active?: boolean
          collection_id?: string
          created_at?: string
          id?: string
          image_url?: string
          link_url?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "collection_banners_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_products: {
        Row: {
          collection_id: string
          created_at: string
          id: string
          product_id: string
          sort_order: number
        }
        Insert: {
          collection_id: string
          created_at?: string
          id?: string
          product_id: string
          sort_order?: number
        }
        Update: {
          collection_id?: string
          created_at?: string
          id?: string
          product_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "collection_products_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      collections: {
        Row: {
          active: boolean
          created_at: string
          id: string
          name: string
          sort_order: number
          title_color: string | null
          title_font: string | null
          title_size: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          title_color?: string | null
          title_font?: string | null
          title_size?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          title_color?: string | null
          title_font?: string | null
          title_size?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      conversations: {
        Row: {
          created_at: string
          customer_id: string
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          customer_id: string
          id?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          color: string | null
          created_at: string
          id: string
          order_id: string
          price: number
          product_id: string | null
          product_image: string | null
          product_name: string
          quantity: number
          size: string | null
        }
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          order_id: string
          price?: number
          product_id?: string | null
          product_image?: string | null
          product_name: string
          quantity?: number
          size?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          order_id?: string
          price?: number
          product_id?: string | null
          product_image?: string | null
          product_name?: string
          quantity?: number
          size?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          id: string
          payment_method: string | null
          sender_phone: string | null
          shipping_address: string | null
          status: string
          total_amount: number
          trx_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          payment_method?: string | null
          sender_phone?: string | null
          shipping_address?: string | null
          status?: string
          total_amount?: number
          trx_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          payment_method?: string | null
          sender_phone?: string | null
          shipping_address?: string | null
          status?: string
          total_amount?: number
          trx_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          category: string | null
          color_images: Json | null
          colors: string[] | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          gender: string | null
          id: string
          image_url: string | null
          in_stock: boolean
          name: string
          previous_price: number | null
          price: number
          sizes: string[] | null
          sku: string | null
          updated_at: string
        }
        Insert: {
          category?: string | null
          color_images?: Json | null
          colors?: string[] | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          gender?: string | null
          id?: string
          image_url?: string | null
          in_stock?: boolean
          name: string
          previous_price?: number | null
          price?: number
          sizes?: string[] | null
          sku?: string | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          color_images?: Json | null
          colors?: string[] | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          gender?: string | null
          id?: string
          image_url?: string | null
          in_stock?: boolean
          name?: string
          previous_price?: number | null
          price?: number
          sizes?: string[] | null
          sku?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address: string | null
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          suspended: boolean
          updated_at: string
        }
        Insert: {
          address?: string | null
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          suspended?: boolean
          updated_at?: string
        }
        Update: {
          address?: string | null
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          suspended?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          about_address: string | null
          about_email: string | null
          about_phone: string | null
          about_text: string | null
          accent_color: string | null
          background_color: string | null
          bkash_number: string | null
          body_font: string | null
          border_color: string | null
          card_color: string | null
          created_at: string
          delivery_charge: number | null
          featured_heading: string | null
          featured_heading_color: string | null
          featured_heading_font: string | null
          featured_label: string | null
          featured_label_color: string | null
          featured_label_font: string | null
          footer_color: string | null
          heading_font: string | null
          hero_image_url: string | null
          hero_name_first_color: string | null
          hero_name_first_font: string | null
          hero_name_first_size: string | null
          hero_name_last_color: string | null
          hero_name_last_font: string | null
          hero_name_last_size: string | null
          hero_subtitle: string | null
          hero_subtitle_color: string | null
          hero_subtitle_font: string | null
          hero_tagline: string | null
          hero_tagline_color: string | null
          hero_tagline_font: string | null
          id: string
          logo_url: string | null
          nagad_number: string | null
          navbar_color: string | null
          payment_methods: Json | null
          primary_color: string | null
          rocket_number: string | null
          secondary_color: string | null
          service_highlights: Json
          show_gender_filter: boolean
          site_first_name: string | null
          site_last_name: string | null
          site_name: string
          site_name_first_color: string | null
          site_name_first_font: string | null
          site_name_first_size: string | null
          site_name_last_color: string | null
          site_name_last_font: string | null
          site_name_last_size: string | null
          text_color: string | null
          upay_number: string | null
          updated_at: string
          whatsapp_number: string | null
        }
        Insert: {
          about_address?: string | null
          about_email?: string | null
          about_phone?: string | null
          about_text?: string | null
          accent_color?: string | null
          background_color?: string | null
          bkash_number?: string | null
          body_font?: string | null
          border_color?: string | null
          card_color?: string | null
          created_at?: string
          delivery_charge?: number | null
          featured_heading?: string | null
          featured_heading_color?: string | null
          featured_heading_font?: string | null
          featured_label?: string | null
          featured_label_color?: string | null
          featured_label_font?: string | null
          footer_color?: string | null
          heading_font?: string | null
          hero_image_url?: string | null
          hero_name_first_color?: string | null
          hero_name_first_font?: string | null
          hero_name_first_size?: string | null
          hero_name_last_color?: string | null
          hero_name_last_font?: string | null
          hero_name_last_size?: string | null
          hero_subtitle?: string | null
          hero_subtitle_color?: string | null
          hero_subtitle_font?: string | null
          hero_tagline?: string | null
          hero_tagline_color?: string | null
          hero_tagline_font?: string | null
          id?: string
          logo_url?: string | null
          nagad_number?: string | null
          navbar_color?: string | null
          payment_methods?: Json | null
          primary_color?: string | null
          rocket_number?: string | null
          secondary_color?: string | null
          service_highlights?: Json
          show_gender_filter?: boolean
          site_first_name?: string | null
          site_last_name?: string | null
          site_name?: string
          site_name_first_color?: string | null
          site_name_first_font?: string | null
          site_name_first_size?: string | null
          site_name_last_color?: string | null
          site_name_last_font?: string | null
          site_name_last_size?: string | null
          text_color?: string | null
          upay_number?: string | null
          updated_at?: string
          whatsapp_number?: string | null
        }
        Update: {
          about_address?: string | null
          about_email?: string | null
          about_phone?: string | null
          about_text?: string | null
          accent_color?: string | null
          background_color?: string | null
          bkash_number?: string | null
          body_font?: string | null
          border_color?: string | null
          card_color?: string | null
          created_at?: string
          delivery_charge?: number | null
          featured_heading?: string | null
          featured_heading_color?: string | null
          featured_heading_font?: string | null
          featured_label?: string | null
          featured_label_color?: string | null
          featured_label_font?: string | null
          footer_color?: string | null
          heading_font?: string | null
          hero_image_url?: string | null
          hero_name_first_color?: string | null
          hero_name_first_font?: string | null
          hero_name_first_size?: string | null
          hero_name_last_color?: string | null
          hero_name_last_font?: string | null
          hero_name_last_size?: string | null
          hero_subtitle?: string | null
          hero_subtitle_color?: string | null
          hero_subtitle_font?: string | null
          hero_tagline?: string | null
          hero_tagline_color?: string | null
          hero_tagline_font?: string | null
          id?: string
          logo_url?: string | null
          nagad_number?: string | null
          navbar_color?: string | null
          payment_methods?: Json | null
          primary_color?: string | null
          rocket_number?: string | null
          secondary_color?: string | null
          service_highlights?: Json
          show_gender_filter?: boolean
          site_first_name?: string | null
          site_last_name?: string | null
          site_name?: string
          site_name_first_color?: string | null
          site_name_first_font?: string | null
          site_name_first_size?: string | null
          site_name_last_color?: string | null
          site_name_last_font?: string | null
          site_name_last_size?: string | null
          text_color?: string | null
          upay_number?: string | null
          updated_at?: string
          whatsapp_number?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "customer" | "editor"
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
      app_role: ["admin", "customer", "editor"],
    },
  },
} as const
