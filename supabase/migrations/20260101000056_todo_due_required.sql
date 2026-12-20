-- Every to-do has a date (decided 2026-12-20): the add form requires one, and a
-- set date can be moved but not removed. The database refuses a to-do without one.
alter table public.personal_todos alter column due_date set not null;
