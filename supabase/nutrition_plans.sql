-- SyncVitals: nutrition_plans table (FoodLens Phase 1)
-- Project: qbaougugtogrybssgjwb. Additive only: no existing table is changed.
-- Rollback: drop table if exists nutrition_plans;
-- Lets the nurse's plan (AI Build / manual) reach the patient's own device instead of living only in the nurse's browser.

create table if not exists nutrition_plans (
  patient_id text primary key,
  plan jsonb not null,
  updated_at timestamptz not null default now()
);

-- Same demo-only open policies as nutrition_logs (no real patient auth yet).
-- Tighten to auth.uid()-scoped policies before any real patient data.
alter table nutrition_plans enable row level security;
create policy "anon can read nutrition_plans"   on nutrition_plans for select to anon using (true);
create policy "anon can insert nutrition_plans" on nutrition_plans for insert to anon with check (true);
create policy "anon can update nutrition_plans" on nutrition_plans for update to anon using (true) with check (true);
create policy "anon can delete nutrition_plans" on nutrition_plans for delete to anon using (true);

alter publication supabase_realtime add table nutrition_plans;
