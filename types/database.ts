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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      drag_runs: {
        Row: {
          client_id: string | null
          distance_type: string
          elapsed_ms: number
          id: string
          recorded_at: string
          run_type: string
          top_speed: number
          user_id: string
          vehicle_id: string | null
        }
        Insert: {
          client_id?: string | null
          distance_type: string
          elapsed_ms: number
          id?: string
          recorded_at?: string
          run_type?: string
          top_speed?: number
          user_id: string
          vehicle_id?: string | null
        }
        Update: {
          client_id?: string | null
          distance_type?: string
          elapsed_ms?: number
          id?: string
          recorded_at?: string
          run_type?: string
          top_speed?: number
          user_id?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "drag_runs_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      hazard_confirmations: {
        Row: {
          created_at: string
          hazard_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          hazard_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          hazard_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hazard_confirmations_hazard_id_fkey"
            columns: ["hazard_id"]
            isOneToOne: false
            referencedRelation: "hazard_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      hazard_reports: {
        Row: {
          client_id: string | null
          confirmations: number
          expires_at: string
          id: string
          location: unknown
          reported_at: string
          type: string
          user_id: string
        }
        Insert: {
          client_id?: string | null
          confirmations?: number
          expires_at?: string
          id?: string
          location: unknown
          reported_at?: string
          type: string
          user_id: string
        }
        Update: {
          client_id?: string | null
          confirmations?: number
          expires_at?: string
          id?: string
          location?: unknown
          reported_at?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      laps: {
        Row: {
          id: string
          lap_time_ms: number
          path_points: Json
          recorded_at: string
          sector_times: Json
          track_id: string
          user_id: string
          vehicle_id: string | null
        }
        Insert: {
          id?: string
          lap_time_ms: number
          path_points?: Json
          recorded_at?: string
          sector_times?: Json
          track_id: string
          user_id: string
          vehicle_id?: string | null
        }
        Update: {
          id?: string
          lap_time_ms?: number
          path_points?: Json
          recorded_at?: string
          sector_times?: Json
          track_id?: string
          user_id?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "laps_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "laps_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_logs: {
        Row: {
          cost: number
          created_at: string
          description: string
          id: string
          next_due_date: string | null
          odometer: number
          service_date: string
          type: string
          updated_at: string
          user_id: string
          vehicle_id: string
        }
        Insert: {
          cost?: number
          created_at?: string
          description: string
          id?: string
          next_due_date?: string | null
          odometer: number
          service_date: string
          type: string
          updated_at?: string
          user_id: string
          vehicle_id: string
        }
        Update: {
          cost?: number
          created_at?: string
          description?: string
          id?: string
          next_due_date?: string | null
          odometer?: number
          service_date?: string
          type?: string
          updated_at?: string
          user_id?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_logs_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_ledger: {
        Row: {
          created_at: string
          id: string
          new_status: Database["public"]["Enums"]["payment_status"]
          note: string | null
          payment_id: string
          previous_status: Database["public"]["Enums"]["payment_status"] | null
          provider_event_id: string | null
          raw_payload: Json | null
        }
        Insert: {
          created_at?: string
          id?: string
          new_status: Database["public"]["Enums"]["payment_status"]
          note?: string | null
          payment_id: string
          previous_status?: Database["public"]["Enums"]["payment_status"] | null
          provider_event_id?: string | null
          raw_payload?: Json | null
        }
        Update: {
          created_at?: string
          id?: string
          new_status?: Database["public"]["Enums"]["payment_status"]
          note?: string | null
          payment_id?: string
          previous_status?: Database["public"]["Enums"]["payment_status"] | null
          provider_event_id?: string | null
          raw_payload?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_ledger_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          error_message: string | null
          id: string
          idempotency_key: string
          phone_masked: string | null
          provider: string
          provider_tx_id: string | null
          status: Database["public"]["Enums"]["payment_status"]
          tier_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          currency: string
          error_message?: string | null
          id?: string
          idempotency_key: string
          phone_masked?: string | null
          provider: string
          provider_tx_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          tier_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          error_message?: string | null
          id?: string
          idempotency_key?: string
          phone_masked?: string | null
          provider?: string
          provider_tx_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          tier_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          gauge_theme: string | null
          id: string
          referral_code: string | null
          supporter_badge: string | null
          supporter_tier: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          gauge_theme?: string | null
          id: string
          referral_code?: string | null
          supporter_badge?: string | null
          supporter_tier?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          gauge_theme?: string | null
          id?: string
          referral_code?: string | null
          supporter_badge?: string | null
          supporter_tier?: string | null
        }
        Relationships: []
      }
      referrals: {
        Row: {
          created_at: string
          id: string
          referral_code: string
          referred_user_id: string
          referrer_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          referral_code: string
          referred_user_id: string
          referrer_id: string
        }
        Update: {
          created_at?: string
          id?: string
          referral_code?: string
          referred_user_id?: string
          referrer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referrals_referred_user_id_fkey"
            columns: ["referred_user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_road_reports: {
        Row: {
          created_at: string
          details: string | null
          id: string
          reason: string
          reporter_id: string
          road_id: string
        }
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          reason: string
          reporter_id: string
          road_id: string
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          reporter_id?: string
          road_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_road_reports_road_id_fkey"
            columns: ["road_id"]
            isOneToOne: false
            referencedRelation: "saved_roads"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_roads: {
        Row: {
          best_avg_speed_kmh: number | null
          centroid: unknown
          created_at: string
          curviness_score: number | null
          description: string | null
          elevation_gain_m: number | null
          id: string
          is_public: boolean
          length_meters: number | null
          name: string
          route: unknown
          saved_count: number | null
          surface_type: string | null
          tags: string[] | null
          user_id: string
        }
        Insert: {
          best_avg_speed_kmh?: number | null
          centroid?: unknown
          created_at?: string
          curviness_score?: number | null
          description?: string | null
          elevation_gain_m?: number | null
          id?: string
          is_public?: boolean
          length_meters?: number | null
          name: string
          route: unknown
          saved_count?: number | null
          surface_type?: string | null
          tags?: string[] | null
          user_id: string
        }
        Update: {
          best_avg_speed_kmh?: number | null
          centroid?: unknown
          created_at?: string
          curviness_score?: number | null
          description?: string | null
          elevation_gain_m?: number | null
          id?: string
          is_public?: boolean
          length_meters?: number | null
          name?: string
          route?: unknown
          saved_count?: number | null
          surface_type?: string | null
          tags?: string[] | null
          user_id?: string
        }
        Relationships: []
      }
      spatial_ref_sys: {
        Row: {
          auth_name: string | null
          auth_srid: number | null
          proj4text: string | null
          srid: number
          srtext: string | null
        }
        Insert: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid: number
          srtext?: string | null
        }
        Update: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid?: number
          srtext?: string | null
        }
        Relationships: []
      }
      tracks: {
        Row: {
          best_lap_ms: number | null
          created_at: string
          creator_id: string
          id: string
          is_public: boolean
          lap_count: number | null
          length_meters: number | null
          location_name: string | null
          name: string
          outline_points: Json | null
          sector_points: Json
          start_finish_heading: number | null
          start_finish_point: unknown
          updated_at: string
        }
        Insert: {
          best_lap_ms?: number | null
          created_at?: string
          creator_id: string
          id?: string
          is_public?: boolean
          lap_count?: number | null
          length_meters?: number | null
          location_name?: string | null
          name: string
          outline_points?: Json | null
          sector_points?: Json
          start_finish_heading?: number | null
          start_finish_point: unknown
          updated_at?: string
        }
        Update: {
          best_lap_ms?: number | null
          created_at?: string
          creator_id?: string
          id?: string
          is_public?: boolean
          lap_count?: number | null
          length_meters?: number | null
          location_name?: string | null
          name?: string
          outline_points?: Json | null
          sector_points?: Json
          start_finish_heading?: number | null
          start_finish_point?: unknown
          updated_at?: string
        }
        Relationships: []
      }
      trips: {
        Row: {
          avg_speed: number
          client_id: string | null
          created_at: string
          distance_m: number
          duration_s: number
          end_latlng: Json
          ended_at: string
          id: string
          moving_time_s: number
          pit_stop_count: number
          pit_stop_total_s: number
          pit_stops: Json
          route: unknown
          route_chain: Json
          route_points: Json
          snapshot_url: string | null
          speed_samples: Json
          start_latlng: Json
          start_place: string | null
          end_place: string | null
          started_at: string
          top_speed: number
          user_id: string
          vehicle_id: string | null
        }
        Insert: {
          avg_speed?: number
          client_id?: string | null
          created_at?: string
          distance_m?: number
          duration_s?: number
          end_latlng?: Json
          ended_at: string
          id?: string
          moving_time_s?: number
          pit_stop_count?: number
          pit_stop_total_s?: number
          pit_stops?: Json
          route?: unknown
          route_chain?: Json
          route_points?: Json
          snapshot_url?: string | null
          speed_samples?: Json
          start_latlng?: Json
          start_place?: string | null
          end_place?: string | null
          started_at: string
          top_speed?: number
          user_id: string
          vehicle_id?: string | null
        }
        Update: {
          avg_speed?: number
          client_id?: string | null
          created_at?: string
          distance_m?: number
          duration_s?: number
          end_latlng?: Json
          ended_at?: string
          id?: string
          moving_time_s?: number
          pit_stop_count?: number
          pit_stop_total_s?: number
          pit_stops?: Json
          route?: unknown
          route_chain?: Json
          route_points?: Json
          snapshot_url?: string | null
          speed_samples?: Json
          start_latlng?: Json
          start_place?: string | null
          end_place?: string | null
          started_at?: string
          top_speed?: number
          user_id?: string
          vehicle_id?: string | null
        }
        Relationships: []
      }
      user_privacy_zones: {
        Row: {
          created_at: string
          id: string
          location: unknown
          name: string
          radius_m: number
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          location: unknown
          name?: string
          radius_m?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          location?: unknown
          name?: string
          radius_m?: number
          user_id?: string
        }
        Relationships: []
      }
      user_rate_limits: {
        Row: {
          action: string
          hit_count: number
          user_id: string
          window_start: string
        }
        Insert: {
          action: string
          hit_count?: number
          user_id: string
          window_start?: string
        }
        Update: {
          action?: string
          hit_count?: number
          user_id?: string
          window_start?: string
        }
        Relationships: []
      }
      vehicle_makes: {
        Row: {
          id: string
          name: string
          slug: string
          status: 'approved' | 'pending' | 'rejected'
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug?: string
          status?: 'approved' | 'pending' | 'rejected'
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          status?: 'approved' | 'pending' | 'rejected'
          created_by?: string | null
          created_at?: string
        }
        Relationships: []
      }
      vehicle_models: {
        Row: {
          id: string
          make_id: string
          name: string
          slug: string
          status: 'approved' | 'pending' | 'rejected'
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          make_id: string
          name: string
          slug?: string
          status?: 'approved' | 'pending' | 'rejected'
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          make_id?: string
          name?: string
          slug?: string
          status?: 'approved' | 'pending' | 'rejected'
          created_by?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_models_make_id_fkey"
            columns: ["make_id"]
            isOneToOne: false
            referencedRelation: "vehicle_makes"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          created_at: string
          custom_make: string | null
          custom_model: string | null
          id: string
          is_custom: boolean
          is_primary: boolean
          make: string
          make_id: string | null
          model: string
          model_id: string | null
          nickname: string | null
          odometer: number | null
          photo_url: string | null
          user_id: string
          year: number
        }
        Insert: {
          created_at?: string
          custom_make?: string | null
          custom_model?: string | null
          id?: string
          is_custom?: boolean
          is_primary?: boolean
          make: string
          make_id?: string | null
          model: string
          model_id?: string | null
          nickname?: string | null
          odometer?: number | null
          photo_url?: string | null
          user_id: string
          year: number
        }
        Update: {
          created_at?: string
          custom_make?: string | null
          custom_model?: string | null
          id?: string
          is_custom?: boolean
          is_primary?: boolean
          make?: string
          make_id?: string | null
          model?: string
          model_id?: string | null
          nickname?: string | null
          odometer?: number | null
          photo_url?: string | null
          user_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_make_id_fkey"
            columns: ["make_id"]
            isOneToOne: false
            referencedRelation: "vehicle_makes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "vehicle_models"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      geography_columns: {
        Row: {
          coord_dimension: number | null
          f_geography_column: unknown
          f_table_catalog: unknown
          f_table_name: unknown
          f_table_schema: unknown
          srid: number | null
          type: string | null
        }
        Relationships: []
      }
      geometry_columns: {
        Row: {
          coord_dimension: number | null
          f_geometry_column: unknown
          f_table_catalog: string | null
          f_table_name: unknown
          f_table_schema: unknown
          srid: number | null
          type: string | null
        }
        Insert: {
          coord_dimension?: number | null
          f_geometry_column?: unknown
          f_table_catalog?: string | null
          f_table_name?: unknown
          f_table_schema?: unknown
          srid?: number | null
          type?: string | null
        }
        Update: {
          coord_dimension?: number | null
          f_geometry_column?: unknown
          f_table_catalog?: string | null
          f_table_name?: unknown
          f_table_schema?: unknown
          srid?: number | null
          type?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      _postgis_deprecate: {
        Args: { newname: string; oldname: string; version: string }
        Returns: undefined
      }
      _postgis_index_extent: {
        Args: { col: string; tbl: unknown }
        Returns: unknown
      }
      _postgis_pgsql_version: { Args: never; Returns: string }
      _postgis_scripts_pgsql_version: { Args: never; Returns: string }
      _postgis_selectivity: {
        Args: { att_name: string; geom: unknown; mode?: string; tbl: unknown }
        Returns: number
      }
      _postgis_stats: {
        Args: { ""?: string; att_name: string; tbl: unknown }
        Returns: string
      }
      _st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_crosses: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      _st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_intersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      _st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      _st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      _st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_sortablehash: { Args: { geom: unknown }; Returns: number }
      _st_touches: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_voronoi: {
        Args: {
          clip?: unknown
          g1: unknown
          return_polygons?: boolean
          tolerance?: number
        }
        Returns: unknown
      }
      _st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      addauth: { Args: { "": string }; Returns: boolean }
      addgeometrycolumn:
        | {
            Args: {
              catalog_name: string
              column_name: string
              new_dim: number
              new_srid_in: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
      attach_drives_to_vehicle: {
        Args: { p_trip_ids?: string[]; p_vehicle_id: string }
        Returns: number
      }
      check_rate_limit: {
        Args: {
          p_action: string
          p_max_hits: number
          p_user_id: string
          p_window_seconds: number
        }
        Returns: boolean
      }
      claim_referral_code: {
        Args: { referral_code_input: string }
        Returns: Json
      }
      confirm_hazard: { Args: { target_hazard_id: string }; Returns: number }
      delete_user_account: { Args: never; Returns: boolean }
      disablelongtransactions: { Args: never; Returns: string }
      dropgeometrycolumn:
        | {
            Args: {
              catalog_name: string
              column_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | { Args: { column_name: string; table_name: string }; Returns: string }
      dropgeometrytable:
        | {
            Args: {
              catalog_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | { Args: { schema_name: string; table_name: string }; Returns: string }
        | { Args: { table_name: string }; Returns: string }
      enablelongtransactions: { Args: never; Returns: string }
      equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      export_user_data: { Args: never; Returns: Json }
      generate_unique_referral_code: { Args: never; Returns: string }
      geometry: { Args: { "": string }; Returns: unknown }
      geometry_above: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_below: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_cmp: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_contained_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_distance_box: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_distance_centroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_eq: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_ge: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_gt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_le: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_left: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_lt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overabove: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overbelow: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overleft: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overright: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_right: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_within: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geomfromewkt: { Args: { "": string }; Returns: unknown }
      get_distance_leaderboard:
        | {
            Args: {
              filter_make?: string
              filter_model?: string
              limit_count?: number
              scope_type?: string
            }
            Returns: {
              avatar_url: string
              display_name: string
              make: string
              model: string
              rank: number
              total_distance_m: number
              total_trips: number
              user_id: string
            }[]
          }
        | {
            Args: {
              filter_make?: string | null
              filter_model?: string | null
              limit_count: number
              offset_count: number
              period_type: string
              scope_type: string
            }
            Returns: {
              avatar_url: string
              display_name: string
              make: string
              model: string
              rank: number
              total_distance_m: number
              total_trips: number
              user_id: string
            }[]
          }
      get_drag_leaderboard:
        | {
            Args: {
              filter_make?: string
              filter_model?: string
              limit_count?: number
              scope_type?: string
              target_distance_type?: string
            }
            Returns: {
              avatar_url: string
              display_name: string
              elapsed_ms: number
              make: string
              model: string
              rank: number
              recorded_at: string
              top_speed: number
              user_id: string
              year: number
            }[]
          }
        | {
            Args: {
              filter_make?: string | null
              filter_model?: string | null
              limit_count: number
              offset_count: number
              period_type: string
              scope_type: string
              target_distance_type: string
            }
            Returns: {
              avatar_url: string
              display_name: string
              elapsed_ms: number
              make: string
              model: string
              rank: number
              recorded_at: string
              top_speed: number
              user_id: string
              year: number
            }[]
          }
      get_my_leaderboard_rank: {
        Args: {
          board_type: string
          filter_make?: string
          filter_model?: string
          period_type?: string
          scope_type?: string
          target_distance_type?: string
          target_user_id: string
        }
        Returns: {
          make: string
          model: string
          rank: number
          sub_value: number
          value: number
          year: number
        }[]
      }
      get_nearby_hazards: {
        Args: { radius_meters?: number; user_lat: number; user_lon: number }
        Returns: {
          confirmations: number
          distance_meters: number
          expires_at: string
          id: string
          latitude: number
          longitude: number
          reported_at: string
          type: string
          user_id: string
        }[]
      }
      get_nearby_roads:
        | {
            Args: { p_lat: number; p_lon: number; p_radius?: number }
            Returns: {
              description: string
              distance_meters: number
              id: string
              is_public: boolean
              length_meters: number
              name: string
              route_wkt: string
              user_id: string
            }[]
          }
        | {
            Args: {
              p_lat: number
              p_lon: number
              p_radius?: number
              p_tag?: string
            }
            Returns: {
              best_avg_speed_kmh: number
              curviness_score: number
              description: string
              distance_meters: number
              elevation_gain_m: number
              id: string
              is_public: boolean
              length_meters: number
              name: string
              route_wkt: string
              saved_count: number
              surface_type: string
              tags: string[]
              user_id: string
            }[]
          }
      get_nearby_tracks: {
        Args: { p_lat: number; p_lon: number; p_radius?: number }
        Returns: {
          best_lap_ms: number
          creator_id: string
          distance_meters: number
          id: string
          is_public: boolean
          lap_count: number
          length_meters: number
          location_name: string
          name: string
          outline_points: Json
          sector_points: Json
          start_finish_heading: number
          start_finish_point: Json
        }[]
      }
      get_nearby_tracks_legacy: {
        Args: { p_lat: number; p_lon: number; p_radius?: number }
        Returns: {
          creator_id: string
          distance_meters: number
          id: string
          is_public: boolean
          location_name: string
          name: string
          sector_points: Json
          start_finish_heading: number
          start_finish_point: Json
        }[]
      }
      get_sprint_leaderboard: {
        Args: {
          filter_make?: string | null
          filter_model?: string | null
          limit_count?: number
          scope_type?: string
          sprint_type?: string
        }
        Returns: {
          display_name: string
          elapsed_ms: number
          rank: number
          recorded_at: string
          top_speed: number
          user_id: string
          vehicle_make: string
          vehicle_model: string
          vehicle_year: number
        }[]
      }
      get_top_speed_leaderboard:
        | {
            Args: {
              filter_make?: string
              filter_model?: string
              limit_count?: number
              scope_type?: string
            }
            Returns: {
              avatar_url: string
              display_name: string
              make: string
              model: string
              rank: number
              recorded_at: string
              top_speed: number
              user_id: string
              year: number
            }[]
          }
        | {
            Args: {
              filter_make?: string | null
              filter_model?: string | null
              limit_count: number
              offset_count: number
              period_type: string
              scope_type: string
            }
            Returns: {
              avatar_url: string
              display_name: string
              make: string
              model: string
              rank: number
              recorded_at: string
              top_speed: number
              user_id: string
              year: number
            }[]
          }
      get_track_personal_bests: {
        Args: { p_track_id: string; p_user_id?: string }
        Returns: Json
      }
      get_vehicle_maintenance_summary: {
        Args: { p_vehicle_id: string }
        Returns: Json
      }
      gettransactionid: { Args: never; Returns: unknown }
      longtransactionsenabled: { Args: never; Returns: boolean }
      populate_geometry_columns:
        | { Args: { tbl_oid: unknown; use_typmod?: boolean }; Returns: number }
        | { Args: { use_typmod?: boolean }; Returns: string }
      postgis_constraint_dims: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_srid: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_type: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: string
      }
      postgis_extensions_upgrade: { Args: never; Returns: string }
      postgis_full_version: { Args: never; Returns: string }
      postgis_geos_version: { Args: never; Returns: string }
      postgis_lib_build_date: { Args: never; Returns: string }
      postgis_lib_revision: { Args: never; Returns: string }
      postgis_lib_version: { Args: never; Returns: string }
      postgis_libjson_version: { Args: never; Returns: string }
      postgis_liblwgeom_version: { Args: never; Returns: string }
      postgis_libprotobuf_version: { Args: never; Returns: string }
      postgis_libxml_version: { Args: never; Returns: string }
      postgis_proj_version: { Args: never; Returns: string }
      postgis_scripts_build_date: { Args: never; Returns: string }
      postgis_scripts_installed: { Args: never; Returns: string }
      postgis_scripts_released: { Args: never; Returns: string }
      postgis_svn_version: { Args: never; Returns: string }
      postgis_type_name: {
        Args: {
          coord_dimension: number
          geomname: string
          use_new_name?: boolean
        }
        Returns: string
      }
      postgis_version: { Args: never; Returns: string }
      postgis_wagyu_version: { Args: never; Returns: string }
      purge_old_speed_samples: {
        Args: { p_days_old?: number }
        Returns: number
      }
      report_hazard: {
        Args: { hazard_type: string; lat: number; lon: number }
        Returns: {
          client_id: string | null
          confirmations: number
          expires_at: string
          id: string
          location: unknown
          reported_at: string
          type: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "hazard_reports"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      sanitize_shared_route: {
        Args: { p_route: unknown; p_trim_meters?: number }
        Returns: unknown
      }
      st_3dclosestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3ddistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_3dlongestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmakebox: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmaxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dshortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_addpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_angle:
        | { Args: { line1: unknown; line2: unknown }; Returns: number }
        | {
            Args: { pt1: unknown; pt2: unknown; pt3: unknown; pt4?: unknown }
            Returns: number
          }
      st_area:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number }
      st_asencodedpolyline: {
        Args: { geom: unknown; nprecision?: number }
        Returns: string
      }
      st_asewkt: { Args: { "": string }; Returns: string }
      st_asgeojson:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | {
            Args: {
              geom_column?: string
              maxdecimaldigits?: number
              pretty_bool?: boolean
              r: Record<string, unknown>
            }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_asgml:
        | {
            Args: {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
            }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
        | {
            Args: {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
            Returns: string
          }
        | {
            Args: {
              geom: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
            Returns: string
          }
      st_askml:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; nprefix?: string }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; nprefix?: string }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_aslatlontext: {
        Args: { geom: unknown; tmpl?: string }
        Returns: string
      }
      st_asmarc21: { Args: { format?: string; geom: unknown }; Returns: string }
      st_asmvtgeom: {
        Args: {
          bounds: unknown
          buffer?: number
          clip_geom?: boolean
          extent?: number
          geom: unknown
        }
        Returns: unknown
      }
      st_assvg:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; rel?: number }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; rel?: number }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_astext: { Args: { "": string }; Returns: string }
      st_astwkb:
        | {
            Args: {
              geom: unknown
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              geom: unknown[]
              ids: number[]
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
            Returns: string
          }
      st_asx3d: {
        Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
        Returns: string
      }
      st_azimuth:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: number }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
      st_boundingdiagonal: {
        Args: { fits?: boolean; geom: unknown }
        Returns: unknown
      }
      st_buffer:
        | {
            Args: { geom: unknown; options?: string; radius: number }
            Returns: unknown
          }
        | {
            Args: { geom: unknown; quadsegs: number; radius: number }
            Returns: unknown
          }
      st_centroid: { Args: { "": string }; Returns: unknown }
      st_clipbybox2d: {
        Args: { box: unknown; geom: unknown }
        Returns: unknown
      }
      st_closestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_collect: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
      st_concavehull: {
        Args: {
          param_allow_holes?: boolean
          param_geom: unknown
          param_pctconvex: number
        }
        Returns: unknown
      }
      st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_coorddim: { Args: { geometry: unknown }; Returns: number }
      st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_crosses: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_curvetoline: {
        Args: { flags?: number; geom: unknown; tol?: number; toltype?: number }
        Returns: unknown
      }
      st_delaunaytriangles: {
        Args: { flags?: number; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_difference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_disjoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_distance:
        | {
            Args: { geog1: unknown; geog2: unknown; use_spheroid?: boolean }
            Returns: number
          }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
      st_distancesphere:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
        | {
            Args: { geom1: unknown; geom2: unknown; radius: number }
            Returns: number
          }
      st_distancespheroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_expand:
        | { Args: { box: unknown; dx: number; dy: number }; Returns: unknown }
        | {
            Args: { box: unknown; dx: number; dy: number; dz?: number }
            Returns: unknown
          }
        | {
            Args: {
              dm?: number
              dx: number
              dy: number
              dz?: number
              geom: unknown
            }
            Returns: unknown
          }
      st_force3d: { Args: { geom: unknown; zvalue?: number }; Returns: unknown }
      st_force3dm: {
        Args: { geom: unknown; mvalue?: number }
        Returns: unknown
      }
      st_force3dz: {
        Args: { geom: unknown; zvalue?: number }
        Returns: unknown
      }
      st_force4d: {
        Args: { geom: unknown; mvalue?: number; zvalue?: number }
        Returns: unknown
      }
      st_generatepoints:
        | { Args: { area: unknown; npoints: number }; Returns: unknown }
        | {
            Args: { area: unknown; npoints: number; seed: number }
            Returns: unknown
          }
      st_geogfromtext: { Args: { "": string }; Returns: unknown }
      st_geographyfromtext: { Args: { "": string }; Returns: unknown }
      st_geohash:
        | { Args: { geog: unknown; maxchars?: number }; Returns: string }
        | { Args: { geom: unknown; maxchars?: number }; Returns: string }
      st_geomcollfromtext: { Args: { "": string }; Returns: unknown }
      st_geometricmedian: {
        Args: {
          fail_if_not_converged?: boolean
          g: unknown
          max_iter?: number
          tolerance?: number
        }
        Returns: unknown
      }
      st_geometryfromtext: { Args: { "": string }; Returns: unknown }
      st_geomfromewkt: { Args: { "": string }; Returns: unknown }
      st_geomfromgeojson:
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": string }; Returns: unknown }
      st_geomfromgml: { Args: { "": string }; Returns: unknown }
      st_geomfromkml: { Args: { "": string }; Returns: unknown }
      st_geomfrommarc21: { Args: { marc21xml: string }; Returns: unknown }
      st_geomfromtext: { Args: { "": string }; Returns: unknown }
      st_gmltosql: { Args: { "": string }; Returns: unknown }
      st_hasarc: { Args: { geometry: unknown }; Returns: boolean }
      st_hausdorffdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_hexagon: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_hexagongrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_interpolatepoint: {
        Args: { line: unknown; point: unknown }
        Returns: number
      }
      st_intersection: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_intersects:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_isvaliddetail: {
        Args: { flags?: number; geom: unknown }
        Returns: Database["public"]["CompositeTypes"]["valid_detail"]
        SetofOptions: {
          from: "*"
          to: "valid_detail"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      st_length:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number }
      st_letters: { Args: { font?: Json; letters: string }; Returns: unknown }
      st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      st_linefromencodedpolyline: {
        Args: { nprecision?: number; txtin: string }
        Returns: unknown
      }
      st_linefromtext: { Args: { "": string }; Returns: unknown }
      st_linelocatepoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_linetocurve: { Args: { geometry: unknown }; Returns: unknown }
      st_locatealong: {
        Args: { geometry: unknown; leftrightoffset?: number; measure: number }
        Returns: unknown
      }
      st_locatebetween: {
        Args: {
          frommeasure: number
          geometry: unknown
          leftrightoffset?: number
          tomeasure: number
        }
        Returns: unknown
      }
      st_locatebetweenelevations: {
        Args: { fromelevation: number; geometry: unknown; toelevation: number }
        Returns: unknown
      }
      st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makebox2d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makeline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makevalid: {
        Args: { geom: unknown; params: string }
        Returns: unknown
      }
      st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_minimumboundingcircle: {
        Args: { inputgeom: unknown; segs_per_quarter?: number }
        Returns: unknown
      }
      st_mlinefromtext: { Args: { "": string }; Returns: unknown }
      st_mpointfromtext: { Args: { "": string }; Returns: unknown }
      st_mpolyfromtext: { Args: { "": string }; Returns: unknown }
      st_multilinestringfromtext: { Args: { "": string }; Returns: unknown }
      st_multipointfromtext: { Args: { "": string }; Returns: unknown }
      st_multipolygonfromtext: { Args: { "": string }; Returns: unknown }
      st_node: { Args: { g: unknown }; Returns: unknown }
      st_normalize: { Args: { geom: unknown }; Returns: unknown }
      st_offsetcurve: {
        Args: { distance: number; line: unknown; params?: string }
        Returns: unknown
      }
      st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_perimeter: {
        Args: { geog: unknown; use_spheroid?: boolean }
        Returns: number
      }
      st_pointfromtext: { Args: { "": string }; Returns: unknown }
      st_pointm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
        }
        Returns: unknown
      }
      st_pointz: {
        Args: {
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_pointzm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_polyfromtext: { Args: { "": string }; Returns: unknown }
      st_polygonfromtext: { Args: { "": string }; Returns: unknown }
      st_project: {
        Args: { azimuth: number; distance: number; geog: unknown }
        Returns: unknown
      }
      st_quantizecoordinates: {
        Args: {
          g: unknown
          prec_m?: number
          prec_x: number
          prec_y?: number
          prec_z?: number
        }
        Returns: unknown
      }
      st_reduceprecision: {
        Args: { geom: unknown; gridsize: number }
        Returns: unknown
      }
      st_relate: { Args: { geom1: unknown; geom2: unknown }; Returns: string }
      st_removerepeatedpoints: {
        Args: { geom: unknown; tolerance?: number }
        Returns: unknown
      }
      st_segmentize: {
        Args: { geog: unknown; max_segment_length: number }
        Returns: unknown
      }
      st_setsrid:
        | { Args: { geog: unknown; srid: number }; Returns: unknown }
        | { Args: { geom: unknown; srid: number }; Returns: unknown }
      st_sharedpaths: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_shortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_simplifypolygonhull: {
        Args: { geom: unknown; is_outer?: boolean; vertex_fraction: number }
        Returns: unknown
      }
      st_split: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
      st_square: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_squaregrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_srid:
        | { Args: { geog: unknown }; Returns: number }
        | { Args: { geom: unknown }; Returns: number }
      st_subdivide: {
        Args: { geom: unknown; gridsize?: number; maxvertices?: number }
        Returns: unknown[]
      }
      st_swapordinates: {
        Args: { geom: unknown; ords: unknown }
        Returns: unknown
      }
      st_symdifference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_symmetricdifference: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_tileenvelope: {
        Args: {
          bounds?: unknown
          margin?: number
          x: number
          y: number
          zoom: number
        }
        Returns: unknown
      }
      st_touches: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_transform:
        | {
            Args: { from_proj: string; geom: unknown; to_proj: string }
            Returns: unknown
          }
        | {
            Args: { from_proj: string; geom: unknown; to_srid: number }
            Returns: unknown
          }
        | { Args: { geom: unknown; to_proj: string }; Returns: unknown }
      st_triangulatepolygon: { Args: { g1: unknown }; Returns: unknown }
      st_union:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
        | {
            Args: { geom1: unknown; geom2: unknown; gridsize: number }
            Returns: unknown
          }
      st_voronoilines: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_voronoipolygons: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_wkbtosql: { Args: { wkb: string }; Returns: unknown }
      st_wkttosql: { Args: { "": string }; Returns: unknown }
      st_wrapx: {
        Args: { geom: unknown; move: number; wrap: number }
        Returns: unknown
      }
      toggle_saved_road_bookmark: {
        Args: { p_road_id: string }
        Returns: number
      }
      unlockrows: { Args: { "": string }; Returns: number }
      updategeometrysrid: {
        Args: {
          catalogn_name: string
          column_name: string
          new_srid_in: number
          schema_name: string
          table_name: string
        }
        Returns: string
      }
    }
    Enums: {
      payment_status:
        | "pending"
        | "processing"
        | "succeeded"
        | "failed"
        | "refunded"
    }
    CompositeTypes: {
      geometry_dump: {
        path: number[] | null
        geom: unknown
      }
      valid_detail: {
        valid: boolean | null
        reason: string | null
        location: unknown
      }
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
      payment_status: [
        "pending",
        "processing",
        "succeeded",
        "failed",
        "refunded",
      ],
    },
  },
} as const


export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Trip = Database['public']['Tables']['trips']['Row'];
export type TripInsert = Database['public']['Tables']['trips']['Insert'];
export type TripUpdate = Database['public']['Tables']['trips']['Update'];
export type VehicleMake = Database['public']['Tables']['vehicle_makes']['Row'];
export type VehicleModel = Database['public']['Tables']['vehicle_models']['Row'];
export type Vehicle = Database['public']['Tables']['vehicles']['Row'];
export type VehicleInsert = Database['public']['Tables']['vehicles']['Insert'];
export type VehicleUpdate = Database['public']['Tables']['vehicles']['Update'];
export type DragRun = Database['public']['Tables']['drag_runs']['Row'];
export type DragRunInsert = Database['public']['Tables']['drag_runs']['Insert'];
export type DragRunUpdate = Database['public']['Tables']['drag_runs']['Update'];
export type HazardReport = Database['public']['Tables']['hazard_reports']['Row'];
export type HazardReportInsert = Database['public']['Tables']['hazard_reports']['Insert'];
export type Referral = Database['public']['Tables']['referrals']['Row'];
export type ReferralInsert = Database['public']['Tables']['referrals']['Insert'];
export type MaintenanceLog = Database['public']['Tables']['maintenance_logs']['Row'];
export type MaintenanceLogInsert = Database['public']['Tables']['maintenance_logs']['Insert'];
export type MaintenanceLogUpdate = Database['public']['Tables']['maintenance_logs']['Update'];
export type TrackRow = Database['public']['Tables']['tracks']['Row'];
export type TrackRowInsert = Database['public']['Tables']['tracks']['Insert'];
export type LapRow = Database['public']['Tables']['laps']['Row'];
export type LapRowInsert = Database['public']['Tables']['laps']['Insert'];
export type SavedRoadRow = Database['public']['Tables']['saved_roads']['Row'];
export type SavedRoadRowInsert = Database['public']['Tables']['saved_roads']['Insert'];
export type Payment = Database['public']['Tables']['payments']['Row'];
export type PaymentInsert = Database['public']['Tables']['payments']['Insert'];
export type PaymentLedger = Database['public']['Tables']['payment_ledger']['Row'];
