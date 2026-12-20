-- Migration: 0025_add_trip_route_chain_and_places.sql
-- Stores resolved town/locality route chain and start/end place names on trips.

ALTER TABLE public.trips
  ADD COLUMN IF NOT EXISTS route_chain jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS start_place text,
  ADD COLUMN IF NOT EXISTS end_place text;
