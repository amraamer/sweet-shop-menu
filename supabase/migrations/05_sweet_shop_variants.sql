-- ============================================================================
-- Migration 05: Add Sweets Shop Variants & Sweet Type to menu_items
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard/project/leuupdzcwiegxsqnclee/sql
-- ============================================================================

alter table menu_items
  add column if not exists variants jsonb not null default '[]'::jsonb,
  add column if not exists sweet_type text not null default 'oriental';
