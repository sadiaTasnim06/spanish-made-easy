-- A daily vocabulary target can be any whole number from 5 to 100.
-- Apply this after 0001_profiles.sql.

alter table public.profiles drop constraint profiles_daily_target;

alter table public.profiles add constraint profiles_daily_target check (
  daily_learning_target is null
  or daily_learning_target between 5 and 100
);
