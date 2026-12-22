-- The demo company's story, rebuilt every night at 00:00 India time.
--
-- Drishti Labs makes camera software for traffic police: it reads number
-- plates, cleans up blurry faces and follows a car from signal to signal.
-- TrafficEye v1 was built Sep 2025 – Mar 2026 (with a students' hackathon in
-- Oct 2025 for face photos); now the team runs phase 2, a pilot on live signals.
--
-- reset_demo_company() deletes the demo workspace (everything hangs off it)
-- and writes it again. Recent work is dated from "today" in India, so the demo
-- always shows a live company: tasks due today, late ones, reviews waiting,
-- yesterday's reports. Nothing is dated later than the moment it is rebuilt.
--
-- While it runs, the rebuild turns on a switch (ceodesk.demo_reset) that four
-- triggers check, so keys, finish times, history and message times stay
-- exactly as written here. (session_replication_role can't be set here.)

-- Fixed ids: d5000000-0000-4000-8000-<12 digits>.
--   1 workspace · 101–112 people · 201–203 teams · 301–303 projects · 1101–1132 tasks
create or replace function public.demo_uuid(p_n int)
returns uuid
language sql
immutable
as $$
  select ('d5000000-0000-4000-8000-' || lpad(p_n::text, 12, '0'))::uuid;
$$;

-- A time on a day counted from today in India: demo_at(-1, '16:30') is yesterday at 4:30 pm.
create or replace function public.demo_at(p_days int, p_time text)
returns timestamptz
language sql
stable
as $$
  select (((now() at time zone 'Asia/Kolkata')::date + p_days) + p_time::time) at time zone 'Asia/Kolkata';
$$;

revoke execute on function public.demo_uuid(int) from public, anon, authenticated;
revoke execute on function public.demo_at(int, text) from public, anon, authenticated;

-- The switch. Only the rebuild sets it, inside its own transaction.
create or replace function public.demo_reset_running()
returns boolean
language sql
stable
as $$
  select coalesce(current_setting('ceodesk.demo_reset', true), '') = 'on';
$$;

create or replace function public.assign_issue_key()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare n int;
begin
  if public.demo_reset_running() then
    return new;
  end if;
  if new.issue_key is null or new.issue_key ~ '^(CEO|ERR)-[0-9]+$' then
    perform pg_advisory_xact_lock(hashtextextended('issue_key:' || new.workspace_id::text, 0));
    select coalesce(max(substring(issue_key from '[0-9]+$')::int), 100) + 1 into n
      from public.issues
      where workspace_id = new.workspace_id
        and issue_key ~ '^(CEO|ERR)-[0-9]+$';
    new.issue_key := (case when new.issue_type = 'bug' then 'ERR' else 'CEO' end) || '-' || n;
  end if;
  return new;
end $function$;

create or replace function public.set_issue_timestamps()
returns trigger
language plpgsql
set search_path to 'public'
as $function$
begin
  if public.demo_reset_running() then
    return new;
  end if;

  new.updated_at := now();

  if new.status = 'done' and (tg_op = 'INSERT' or old.status is distinct from 'done') then
    new.completed_at := now();
  elsif new.status <> 'done' then
    new.completed_at := null;
  elsif tg_op = 'UPDATE' then
    -- Still done: keep the original completion time whatever the client sent.
    new.completed_at := old.completed_at;
  end if;

  if new.assignee_id is null then
    new.assigned_at := null;
  elsif tg_op = 'INSERT' or new.assignee_id is distinct from old.assignee_id then
    new.assigned_at := now();
  else
    -- Same assignee: keep the original time whatever the client sent.
    new.assigned_at := old.assigned_at;
  end if;

  return new;
end;
$function$;

create or replace function public.record_issue_status_event()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if public.demo_reset_running() then
    return null;
  end if;
  if tg_op = 'INSERT' then
    insert into public.issue_status_events (workspace_id, issue_id, from_status, to_status, actor_id)
    values (new.workspace_id, new.id, null, new.status, auth.uid());
  elsif new.status is distinct from old.status then
    insert into public.issue_status_events (workspace_id, issue_id, from_status, to_status, actor_id)
    values (new.workspace_id, new.id, old.status, new.status, auth.uid());
  end if;
  return null;
end;
$function$;

create or replace function public.prepare_direct_message()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  ws uuid;
begin
  if public.demo_reset_running() then
    return new;
  end if;
  select workspace_id into ws from direct_conversations where id = new.conversation_id;
  if ws is null then
    raise exception 'That conversation does not exist.';
  end if;
  new.workspace_id := ws;
  new.message := btrim(new.message);
  new.edited_at := null;
  new.created_at := now();

  select coalesce(nullif(btrim(coalesce(p.first_name, '') || ' ' || coalesce(p.last_name, '')), ''), p.email, 'Member')
    into new.sender_name
  from profiles p
  where p.id = new.sender_id;
  new.sender_name := coalesce(new.sender_name, 'Member');

  select coalesce(nullif(btrim(wm.job_title), ''), 'Member')
    into new.sender_title
  from workspace_members wm
  where wm.workspace_id = ws and wm.user_id = new.sender_id;
  new.sender_title := coalesce(new.sender_title, 'Member');

  if new.reply_to_id is not null and not exists (
    select 1 from direct_messages m where m.id = new.reply_to_id and m.conversation_id = new.conversation_id
  ) then
    raise exception 'You can only reply to a message in this conversation.';
  end if;
  return new;
end;
$function$;

create or replace function public.reset_demo_company()
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  W constant uuid := public.demo_uuid(1);
  d constant date := (now() at time zone 'Asia/Kolkata')::date;
begin
  -- 1. Clear the old copy: the delete reaches every table that hangs off the workspace.
  delete from workspaces where id = W;
  delete from search_embed_queue where workspace_id = W;
  delete from google_drive_links where workspace_id = W::text;

  perform set_config('ceodesk.demo_reset', 'on', true);

  -- 2. The company, its people and teams --------------------------------------
  insert into workspaces (id, name, description, industry, company_size, ceo_id, created_by, master_admin_id, is_demo, created_at, updated_at)
  values (W, 'Drishti Labs',
    'We build camera software for traffic police: it reads number plates, cleans up blurry faces and follows a car from signal to signal.',
    'Computer vision', '11-50', demo_uuid(101), demo_uuid(101), demo_uuid(101), true,
    '2025-08-04 10:00+05:30', '2025-08-04 10:00+05:30');

  insert into departments (id, workspace_id, name, created_by, created_at) values
    (demo_uuid(201), W, 'Vision AI', demo_uuid(101), '2025-08-04 10:20+05:30'),
    (demo_uuid(202), W, 'Platform', demo_uuid(101), '2025-08-04 10:21+05:30'),
    (demo_uuid(203), W, 'Field & Partnerships', demo_uuid(101), '2025-08-04 10:22+05:30');

  insert into workspace_members (workspace_id, user_id, role, job_title, department_id, created_at, last_accessed_at)
  select W, demo_uuid(m.p), m.role, m.title, case when m.dept = 0 then null else demo_uuid(m.dept) end, m.joined::timestamptz,
         case when m.p in (101, 102, 103) then now() else m.joined::timestamptz end
  from (values
    (101, 'ceo',    'CEO & Co-founder',          0,   '2025-08-04 10:00+05:30'),
    (102, 'member', 'Head of Vision AI',         201, '2025-08-04 11:00+05:30'),
    (103, 'member', 'ML Engineer',               201, '2025-08-11 10:00+05:30'),
    (104, 'member', 'ML Engineer, Face Models',  201, '2025-08-18 10:00+05:30'),
    (105, 'member', 'Data Engineer',             201, '2025-08-18 10:30+05:30'),
    (106, 'member', 'Platform Lead',             202, '2025-08-04 11:30+05:30'),
    (107, 'member', 'Backend Engineer',          202, '2025-08-25 10:00+05:30'),
    (108, 'member', 'Edge Devices Engineer',     202, '2025-09-01 10:00+05:30'),
    (109, 'member', 'Field Operations Lead',     203, '2025-08-11 11:00+05:30'),
    (110, 'member', 'Partnerships Manager',      203, '2025-09-15 10:00+05:30'),
    (111, 'admin',  'Operations & Finance',      0,   '2025-08-04 12:00+05:30'),
    (112, 'member', 'QA Engineer',               202, '2025-10-06 10:00+05:30')
  ) as m(p, role, title, dept, joined);

  insert into department_members (workspace_id, department_id, user_id, is_lead, created_at)
  select W, demo_uuid(x.dept), demo_uuid(x.p), x.lead, '2025-08-25 10:00+05:30'
  from (values
    (201, 102, true), (201, 103, false), (201, 104, false), (201, 105, false),
    (202, 106, true), (202, 107, false), (202, 108, false), (202, 112, false),
    (203, 109, true), (203, 110, false)
  ) as x(dept, p, lead);

  -- 3. Projects ----------------------------------------------------------------
  insert into projects (id, workspace_id, department_id, name, description, status, lead_id, created_by, created_at, updated_at) values
    (demo_uuid(301), W, demo_uuid(201), 'TrafficEye v1',
     'The first full system: find and read number plates, clean up blurry faces, and follow a car from one signal to the next. Built from September 2025 to March 2026 and handed over to the traffic police control room on 12 signals.',
     'completed', demo_uuid(102), demo_uuid(101), '2025-09-01 10:00+05:30', '2026-03-20 17:00+05:30'),
    (demo_uuid(302), W, demo_uuid(202), 'Signal Pilot (Phase 2)',
     'Run TrafficEye on 40 live signals, keep it fast and correct at night and in rain, and get ready for a second city.',
     'active', demo_uuid(106), demo_uuid(101), '2026-04-01 10:00+05:30', demo_at(-1, '18:00')),
    (demo_uuid(303), W, demo_uuid(201), 'Face clean-up v2',
     'A better model for cleaning up blurry faces in night and low-light camera images, trained on the hackathon face photos.',
     'active', demo_uuid(102), demo_uuid(102), '2026-10-05 10:00+05:30', demo_at(-1, '18:00'));

  -- 4. Tasks and errors ----------------------------------------------------------
  -- status_at: when the task reached its present status (its finish time if done).
  drop table if exists demo_tasks;
  create temp table demo_tasks on commit drop as
  select * from (values
    -- TrafficEye v1: how it was built
    (101, 'feature', 201, 301, 'Collect night-time number plate images from 6 signals',
     'Get 3 weeks of camera video from 6 signals and pull out about 40,000 plate images, day and night.',
     'done', 'high', null::text, 105, 102, '2025-09-20'::date, '2025-09-02 10:00+05:30'::timestamptz, '2025-09-19 17:30+05:30'::timestamptz, false, null::timestamptz, ''),
    (102, 'feature', 201, 301, 'Train the plate finder on a ResNet-50 backbone (ImageNet weights)',
     'Start from a ResNet-50 that already learned general shapes on ImageNet, then fine-tune it on our plate images so it finds every plate in a full camera frame. Goal: finds 95% of plates in daytime.',
     'done', 'high', null, 103, 102, '2025-10-10', '2025-09-08 10:00+05:30', '2025-10-06 18:10+05:30', false, null, ''),
    (103, 'feature', 201, 301, 'Plan a students'' hackathon to collect face photos',
     'We don''t have enough face photos to train the face model. Plan: a 2-day hackathon. Students connect their Google Photos to our server and build small image models on them. Prizes: ₹5,00,000 for the winner, laptops and cameras for the runner-up, and one year of Claude for every participant.',
     'done', 'urgent', null, 102, 101, '2025-09-30', '2025-09-10 11:00+05:30', '2025-09-29 16:00+05:30', false, null, ''),
    (104, 'feature', 203, 301, 'Run the Drishti Hackathon (18–19 Oct)',
     'Book the hall, set up the GPU machines, judges, food and prizes. Result: 1,140 students from 38 colleges and about 2.6 lakh face photos. Winner: team PixelPeers.',
     'done', 'urgent', null, 109, 102, '2025-10-19', '2025-10-01 10:00+05:30', '2025-10-20 12:00+05:30', false, null, ''),
    (105, 'feature', 201, 301, 'Clean and label the hackathon face photos',
     'Remove copies, blurry and tiny faces, and group the photos by person. 2.6 lakh photos became 1.9 lakh usable faces of about 9,400 people.',
     'done', 'high', null, 105, 102, '2025-11-21', '2025-10-21 10:00+05:30', '2025-11-21 18:00+05:30', false, null, ''),
    (106, 'feature', 201, 301, 'Fine-tune ArcFace on our face photos',
     'Use ArcFace with a ResNet-100 backbone and fine-tune it on the cleaned hackathon faces, so the same person is matched across cameras. Match accuracy on our test set: from 81% to 94%.',
     'done', 'high', null, 104, 102, '2026-01-09', '2025-11-24 10:00+05:30', '2026-01-09 17:45+05:30', false, null, ''),
    (107, 'feature', 201, 301, 'Face clean-up v1: unblur faces with Real-ESRGAN and GFPGAN',
     'Real-ESRGAN makes the whole image sharper; GFPGAN rebuilds the face details. Both tuned on our own camera images.',
     'done', 'medium', null, 104, 102, '2026-01-31', '2025-12-01 10:00+05:30', '2026-01-30 16:20+05:30', false, null, ''),
    (108, 'feature', 201, 301, 'Plate reader: 96% correct on night images',
     'After the plate finder, read the letters on the plate. Trained on 40,000 plates. Now 96% correct at night and 98.5% in daytime.',
     'done', 'high', null, 103, 102, '2026-01-23', '2025-11-03 10:00+05:30', '2026-01-23 19:00+05:30', false, null, ''),
    (109, 'feature', 202, 301, 'Follow one car across signals',
     'Track the car inside one camera with ByteTrack, then find it again at the next signal by its look (car re-ID) and its plate.',
     'done', 'high', null, 106, 101, '2026-02-27', '2026-01-12 10:00+05:30', '2026-02-27 18:30+05:30', false, null, ''),
    (110, 'feature', 202, 301, 'Officer dashboard: search a plate and see where the car went',
     'One search box for a plate number. Shows each signal the car passed, with the time and the camera image.',
     'done', 'medium', null, 107, 106, '2026-03-06', '2026-01-19 10:00+05:30', '2026-03-06 17:00+05:30', false, null, ''),
    (111, 'feature', 203, 301, 'Hand over TrafficEye v1 to the traffic police control room',
     'Install on 12 signals, train 20 officers, and get the sign-off.',
     'done', 'urgent', null, 109, 101, '2026-03-20', '2026-03-02 10:00+05:30', '2026-03-20 16:30+05:30', false, null, ''),

    -- Now: the pilot and face clean-up v2
    (112, 'bug', 202, 302, 'Silk Board camera sends no images after 9 pm',
     'The camera stops sending images every night after 9 pm, so cars passing Silk Board at night are missed.',
     'blocked', 'high', 'high', 108, 109, d + 1, demo_at(-4, '10:00'), demo_at(-1, '10:15'), false, null,
     'camera=SB-03 last_frame=21:02:44 status=NO_SIGNAL power=0V'),
    (113, 'feature', 201, 302, 'Read Hindi and Kannada number plates',
     'About 7% of plates in the pilot have Hindi or Kannada letters. Add them to the plate reader''s training images and train it again.',
     'in_progress', 'high', null, 103, 102, d - 2, demo_at(-12, '10:00'), demo_at(-11, '10:00'), false, null, ''),
    (114, 'feature', 201, 303, 'Night unblur: test GFPGAN and CodeFormer on 500 night faces',
     'Run both models on the same 500 night faces from 6 signals. Compare how natural the faces look and how fast each model is.',
     'in_review', 'high', null, 104, 102, d, demo_at(-6, '10:00'), demo_at(-1, '18:10'), true, null, ''),
    (115, 'feature', 201, 302, 'Write the model card for the plate reader',
     'One page: what the model does, what it was trained on, how correct it is, and where it makes mistakes.',
     'in_progress', 'medium', null, 103, 102, d + 2, demo_at(-7, '10:00'), demo_at(-1, '16:30'), true, demo_at(-1, '16:30'), ''),
    (116, 'feature', 202, 302, 'Show a car''s route on the map in the officer dashboard',
     'After a plate search, draw the signals the car passed on a city map, in time order.',
     'in_progress', 'medium', null, 107, 106, d, demo_at(-9, '10:00'), demo_at(-8, '10:00'), false, null, ''),
    (117, 'feature', 0, 0, 'Approve the GPU budget for January–March 2027',
     '4 rented A100 GPUs for 3 months: ₹9.6 lakh. Needed to train face clean-up v2.',
     'todo', 'high', null, 101, 111, d, demo_at(-2, '10:00'), demo_at(-2, '10:00'), false, null, ''),
    (118, 'feature', 203, 302, 'Sign the data agreement with the second city',
     'The second city wants the pilot. Before we start, both sides sign how camera images are stored and who can see them.',
     'blocked', 'high', null, 110, 101, d + 3, demo_at(-10, '10:00'), demo_at(-2, '12:20'), false, null, ''),
    (119, 'feature', 202, 302, 'Make car re-ID 2× faster on the edge box',
     'The edge box at each signal takes 84 ms per frame. Get it under 42 ms without losing accuracy.',
     'in_review', 'high', null, 106, 101, d, demo_at(-14, '10:00'), demo_at(-1, '17:55'), true, null, ''),
    (120, 'bug', 201, 302, 'Two cars close together get each other''s plate numbers',
     'When two cars stop bumper to bumper at the stop line, the second car is given the first car''s plate.',
     'todo', 'urgent', 'critical', 103, 112, d + 1, demo_at(-1, '16:00'), demo_at(-1, '16:00'), false, null,
     E'track=4411 plate=KA01MX2231 conf=0.91\ntrack=4412 plate=KA01MX2231 conf=0.88   <- same plate on two cars'),
    (121, 'feature', 201, 302, 'Label 3,000 rainy night plates',
     'Rain makes plates shine and blur. Label 3,000 of these so the plate reader learns them.',
     'in_progress', 'medium', null, 103, 102, d, demo_at(-5, '10:00'), demo_at(-4, '10:00'), false, null, ''),
    (122, 'feature', 201, 0, 'Hire 2 ML engineers',
     'For face clean-up v2 and the second city. Needs someone to own it.',
     'todo', 'urgent', null, 0, 101, d + 14, demo_at(-3, '10:00'), demo_at(-3, '10:00'), false, null, ''),
    (123, 'feature', 201, 302, 'Add rain images to the plate finder''s test set',
     '600 rainy images from 4 signals, so we know how the plate finder does in rain.',
     'done', 'medium', null, 105, 102, d - 1, demo_at(-6, '10:00'), demo_at(-1, '15:20'), false, null, ''),
    (124, 'bug', 202, 302, 'Dashboard search fails for plates typed with spaces',
     'Searching "KA 01 MX 2231" finds nothing; "KA01MX2231" works.',
     'done', 'medium', 'medium', 107, 112, d - 1, demo_at(-3, '10:00'), demo_at(-1, '12:05'), false, null, ''),
    (125, 'feature', 202, 302, 'Test the pilot on 5 new signals',
     'Check plates, faces and car tracking on the 5 signals added this month, day and night.',
     'done', 'high', null, 112, 106, d - 1, demo_at(-7, '10:00'), demo_at(-1, '17:40'), false, null, ''),
    (126, 'feature', 203, 302, 'Send the November pilot report to the control room',
     'Cars found, plates read, average search time, and what went wrong.',
     'done', 'medium', null, 109, 106, d - 1, demo_at(-5, '10:00'), demo_at(-1, '11:00'), false, null, ''),
    (127, 'feature', 201, 303, 'Train face clean-up v2 on the hackathon photos',
     'Fine-tune the face clean-up model on 1.9 lakh hackathon faces, with extra night and low-light examples.',
     'in_progress', 'high', null, 104, 102, d + 9, demo_at(-20, '10:00'), demo_at(-19, '10:00'), false, null, ''),
    (128, 'feature', 202, 302, 'Update the edge boxes to the new model safely',
     'Update 3 boxes first, watch them for a day, then the rest. Keep the old model ready to switch back.',
     'in_progress', 'medium', null, 108, 106, d + 4, demo_at(-8, '10:00'), demo_at(-7, '10:00'), false, null, ''),
    (129, 'feature', 201, 0, 'Plan the 2027 roadmap for Vision AI',
     'What we build next year, in order, with rough dates and the people we need.',
     'in_progress', 'high', null, 102, 101, d - 1, demo_at(-15, '10:00'), demo_at(-6, '10:00'), false, null, ''),
    (130, 'feature', 201, 303, 'Get more GPU hours from the cloud provider',
     'Ask for 8 GPUs instead of 2, so face clean-up v2 trains in 1 week instead of 4.',
     'blocked', 'high', null, 105, 102, d + 2, demo_at(-4, '10:00'), demo_at(-1, '11:30'), false, null, ''),
    (131, 'bug', 201, 303, 'Face clean-up adds fake details to faces wearing helmets',
     'With a helmet visor, the model sometimes draws eyes and a nose that are not there.',
     'todo', 'medium', 'medium', 104, 112, d + 5, demo_at(-2, '15:00'), demo_at(-2, '15:00'), false, null, ''),
    (132, 'feature', 0, 0, 'Review December costs',
     'Cloud, GPUs, travel and salaries against the plan.',
     'todo', 'medium', null, 111, 101, d + 6, demo_at(-3, '11:00'), demo_at(-3, '11:00'), false, null, '')
  ) as t(n, kind, dept, proj, title, descr, status, priority, severity, assignee, reporter, due, created, status_at, review, changes_at, snippet);

  insert into issues (id, issue_key, workspace_id, department_id, project_id, title, description, issue_type, status, priority,
                      severity, error_snippet, assignee_id, reporter_id, due_date, created_at, updated_at, completed_at,
                      assigned_at, needs_review, changes_asked_at)
  select demo_uuid(1000 + t.n), (case when t.kind = 'bug' then 'ERR-' else 'CEO-' end) || t.n, W,
         case when t.dept = 0 then null else demo_uuid(t.dept) end,
         case when t.proj = 0 then null else demo_uuid(t.proj) end,
         t.title, t.descr, t.kind, t.status, t.priority, t.severity, t.snippet,
         case when t.assignee = 0 then null else demo_uuid(t.assignee) end, demo_uuid(t.reporter),
         t.due, t.created, t.status_at, case when t.status = 'done' then t.status_at end,
         case when t.assignee = 0 then null else t.created end, t.review, t.changes_at
  from demo_tasks t;

  -- Status history: created → started → where it is now.
  insert into issue_status_events (workspace_id, issue_id, from_status, to_status, actor_id, created_at)
  select W, demo_uuid(1000 + t.n), null, 'todo', demo_uuid(t.reporter), t.created from demo_tasks t
  union all
  select W, demo_uuid(1000 + t.n), 'todo', 'in_progress', demo_uuid(t.assignee),
         least(t.created + interval '1 day', t.status_at - interval '1 hour')
  from demo_tasks t where t.status <> 'todo' and t.assignee <> 0
  union all
  select W, demo_uuid(1000 + t.n), 'in_progress', t.status,
         case when t.status = 'done' and t.review then demo_uuid(t.reporter) else demo_uuid(t.assignee) end, t.status_at
  from demo_tasks t where t.status in ('blocked', 'in_review', 'done') and t.assignee <> 0
  union all
  -- CEO-115 went for review and came back with changes.
  select W, demo_uuid(1115), 'in_progress', 'in_review', demo_uuid(103), demo_at(-2, '14:00')
  union all
  select W, demo_uuid(1115), 'in_review', 'in_progress', demo_uuid(102), demo_at(-1, '16:30');

  insert into project_members (workspace_id, project_id, user_id, created_at)
  select distinct W, p.project_id, p.user_id, '2025-09-01 10:00+05:30'::timestamptz
  from (
    select i.project_id, i.assignee_id as user_id from issues i where i.workspace_id = W and i.project_id is not null and i.assignee_id is not null
    union
    select id, lead_id from projects where workspace_id = W
    union
    select demo_uuid(301), demo_uuid(101)
  ) p
  on conflict (project_id, user_id) do nothing;

  -- 5. Comments --------------------------------------------------------------------
  insert into issue_comments (workspace_id, issue_id, author_id, author_name, author_title, body, created_at, updated_at)
  select W, demo_uuid(1000 + c.n), demo_uuid(c.author), p.first_name || ' ' || p.last_name, wm.job_title, c.body, c.at, c.at
  from (values
    (103, 101, '2025-09-12 11:00+05:30'::timestamptz, 'Budget is fine. Make the prizes big enough that students join even if they don''t expect to win.'),
    (103, 102, '2025-09-15 15:30+05:30', 'Done: ₹5,00,000 for the winner, laptops and cameras for the runner-up, one year of Claude for everyone who takes part.'),
    (104, 109, '2025-10-19 20:00+05:30', '1,140 students checked in over two days. The GPU room held up fine.'),
    (106, 104, '2026-01-09 17:40+05:30', 'Final numbers on our test set: 94.1% match accuracy (81% with the plain ArcFace weights). Most of the gain is on night photos.'),
    (108, 103, '2026-01-23 18:55+05:30', 'Night accuracy is 96.0%. Most mistakes left are dirty plates and plates with stickers.'),
    (111, 101, '2026-03-20 16:40+05:30', 'Signed off by the control room today. Great work, everyone. Phase 2 starts in April.'),
    (112, 108, demo_at(-1, '10:15'), 'Blocked: The camera''s power box needs a city electrician. Farhan has asked the control room; no date yet.'),
    (112, 109, demo_at(-1, '13:40'), 'Spoke to the control room. They will send an electrician this week, maybe Thursday.'),
    (113, 103, demo_at(-2, '19:00'), 'Kannada letters are done. Hindi plates need about 800 more examples.'),
    (114, 104, demo_at(-1, '18:05'), 'CodeFormer looks more natural on 61% of the faces; GFPGAN is 30% faster. I suggest CodeFormer in the control room and GFPGAN on the edge box.'),
    (115, 102, demo_at(-1, '16:30'), 'Changes asked: Add the night and rain numbers separately, and list which signals the test images came from.'),
    (118, 110, demo_at(-2, '12:20'), 'Blocked: Their legal team wants changes to the data storage part. Waiting for their draft.'),
    (119, 106, demo_at(-1, '17:50'), 'Down from 84 ms to 39 ms a frame on the edge box (TensorRT, half precision). Accuracy dropped 0.3%. Ready for your review.'),
    (120, 112, demo_at(-1, '16:10'), '@Rohan Das it happens when two cars stop bumper to bumper at the line. Seen 14 times at the Hebbal signal yesterday.'),
    (127, 104, demo_at(-3, '18:20'), 'First run done on 40% of the photos. The loss is still going down.'),
    (129, 101, demo_at(-6, '11:00'), 'Please include the second city and the helmet problem (#ERR-131).'),
    (130, 105, demo_at(-1, '11:30'), 'Blocked: Our GPU limit is 2 cards. The request for 8 is with the cloud provider''s support team.')
  ) as c(n, author, at, body)
  join profiles p on p.id = demo_uuid(c.author)
  join workspace_members wm on wm.workspace_id = W and wm.user_id = p.id;

  -- 6. Channels ------------------------------------------------------------------------
  -- team: 0 = company channel; proj: a project channel.
  insert into chat_messages (workspace_id, department_id, project_id, sender_id, sender_name, sender_title, message, date_key, created_at)
  select W, case when m.team = 0 then null else demo_uuid(m.team) end, case when m.proj = 0 then null else demo_uuid(m.proj) end,
         demo_uuid(m.author), p.first_name || ' ' || p.last_name, wm.job_title, m.body,
         (m.at at time zone 'Asia/Kolkata')::date, m.at
  from (values
    (0, 0, 101, '2025-08-05 10:00+05:30'::timestamptz, 'Welcome to Drishti Labs. Our goal: help the traffic police find a car in minutes, not days.'),
    (0, 0, 101, '2025-10-20 11:00+05:30', 'Hackathon numbers: 1,140 students, 38 colleges, about 2.6 lakh face photos. Thank you @Kavya Iyer and @Farhan Qureshi for pulling this off.'),
    (0, 0, 101, '2026-03-20 18:00+05:30', 'TrafficEye v1 is live on 12 signals. Phase 2 (Signal Pilot) starts next month.'),
    (0, 0, 111, demo_at(-3, '10:00'), 'Reminder: please send your November travel bills by Friday.'),
    (0, 0, 101, demo_at(-1, '09:30'), 'This week: fix the close-cars plate mix-up (#ERR-120) and close the second city agreement.'),
    (201, 0, 105, '2025-11-21 18:10+05:30', 'The clean face set is ready: 1.9 lakh faces, about 9,400 people.'),
    (201, 0, 102, demo_at(-2, '11:00'), 'Face clean-up v2 needs more GPUs. Imran is asking the cloud provider.'),
    (201, 0, 103, demo_at(-1, '15:10'), '@Kavya Iyer is the model card format the same as last time?'),
    (201, 0, 102, demo_at(-1, '15:25'), 'Same format, plus the night and rain numbers separately.'),
    (202, 0, 106, demo_at(-1, '18:00'), 'Car re-ID is 2× faster on the edge box. Sent for Arjun''s review.'),
    (202, 0, 108, demo_at(-1, '21:30'), 'Silk Board is still dark after 9 pm. Waiting on the electrician.'),
    (203, 0, 110, demo_at(-2, '12:30'), 'The second city''s legal team sent comments. Waiting for their draft.'),
    (203, 0, 109, demo_at(-1, '11:05'), 'November pilot report sent to the control room.'),
    (0, 302, 112, demo_at(-1, '17:45'), 'Tested the 5 new signals. All good except plates at the Hebbal stop line (#ERR-120).'),
    (0, 303, 104, demo_at(-6, '10:30'), 'Starting the GFPGAN vs CodeFormer test on 500 night faces today.')
  ) as m(team, proj, author, at, body)
  join profiles p on p.id = demo_uuid(m.author)
  join workspace_members wm on wm.workspace_id = W and wm.user_id = p.id;

  -- 7. Daily reports -----------------------------------------------------------------
  drop table if exists demo_reports;
  create temp table demo_reports on commit drop as
  select * from (values
    (102, -1, 'Reviewed Rohan''s model card and asked for the night and rain numbers. Planned the GPUs for face clean-up v2.', 'Review Sneha''s night unblur results. Start the 2027 roadmap.', '', 'on_track', 303),
    (103, -1, 'Kannada letters added to the plate reader. Labelled 1,200 of 3,000 rainy night plates.', 'Fix the model card. Look at the close-cars plate mix-up.', 'Need about 800 more Hindi plate examples.', 'at_risk', 302),
    (104, -1, 'Finished the GFPGAN vs CodeFormer test on 500 night faces and sent it for review.', 'Keep training face clean-up v2. Look into the helmet problem.', '', 'on_track', 303),
    (105, -1, 'Added rain images to the plate finder''s test set. Asked the cloud provider for 8 GPUs.', 'Follow up on the GPUs. Get Rohan the Hindi plate images.', 'Our GPU limit is still 2 cards.', 'blocked', 303),
    (106, -1, 'Car re-ID is now 2× faster on the edge box. Sent it for Arjun''s review.', 'Plan the update for the 5 new signals.', '', 'on_track', 302),
    (107, -1, 'Fixed the dashboard search for plates typed with spaces. The route map is half done.', 'Finish the route on the map.', '', 'on_track', 302),
    (108, -1, 'Tested the new model on 3 edge boxes. Silk Board camera is still off after 9 pm.', 'Update 10 more edge boxes.', 'Silk Board needs a city electrician.', 'blocked', 302),
    (109, -1, 'Sent the November pilot report to the control room. Chased the electrician for Silk Board.', 'Visit the Hebbal signal with Divya.', '', 'on_track', 302),
    (110, -1, 'Call with the second city''s legal team.', 'Send them our answers on data storage.', 'Waiting for their draft.', 'at_risk', 302),
    (112, -1, 'Tested the pilot on 5 new signals. Found the close-cars plate mix-up (ERR-120).', 'Test ERR-120 again once Rohan has a fix.', '', 'on_track', 302),
    (103, -2, 'Cleaned 2,100 Kannada plate examples.', 'Train with the Kannada letters.', '', 'on_track', 302),
    (104, -2, 'Ran CodeFormer on all 500 night faces.', 'Compare with GFPGAN and write it up.', '', 'on_track', 303),
    (106, -2, 'The TensorRT version of car re-ID works: 39 ms a frame.', 'Check accuracy and send it for review.', '', 'on_track', 302),
    (108, -2, 'Checked the Silk Board camera at night: power drops after 9 pm.', 'Ask Farhan to get an electrician.', 'Power box problem.', 'at_risk', 302),
    (110, -2, 'Sent the agreement draft to the second city.', 'Wait for their comments.', '', 'on_track', 302),
    (103, -3, 'Started on Hindi and Kannada plates. Collected 2,100 Kannada examples.', 'Clean the Kannada examples.', '', 'on_track', 302),
    (104, -3, 'Set up the night unblur test: 500 faces from 6 signals.', 'Run CodeFormer.', '', 'on_track', 303),
    (105, -3, 'Moved the hackathon face photos to the new storage.', 'Add rain images to the test set.', '', 'on_track', 303)
  ) as r(p, day, done_text, next_text, blockers, mood, proj);

  insert into eod_reports (workspace_id, user_id, department_id, report_date, done_summary, next_summary, blockers, mood, created_at, updated_at)
  select W, demo_uuid(r.p), wm.department_id, d + r.day, r.done_text, r.next_text, r.blockers, r.mood,
         demo_at(r.day, '18:00') + make_interval(mins => (r.p % 12) * 4),
         demo_at(r.day, '18:00') + make_interval(mins => (r.p % 12) * 4)
  from demo_reports r
  join workspace_members wm on wm.workspace_id = W and wm.user_id = demo_uuid(r.p);

  insert into eod_report_projects (workspace_id, report_id, project_id)
  select W, e.id, demo_uuid(r.proj)
  from demo_reports r
  join eod_reports e on e.workspace_id = W and e.user_id = demo_uuid(r.p) and e.report_date = d + r.day;

  -- 8. To-dos for the three people a visitor can be --------------------------------------
  insert into personal_todos (workspace_id, user_id, issue_id, title, due_date, done_at, created_at, updated_at)
  select W, demo_uuid(t.p), case when t.n = 0 then null else demo_uuid(1000 + t.n) end, t.title, d + t.due,
         t.done_at, demo_at(-1, '19:00'), coalesce(t.done_at, demo_at(-1, '19:00'))
  from (values
    (101, 0,   'Read Priya''s re-ID speed results', 0, null::timestamptz),
    (101, 0,   'Call Meera about the second city agreement', 0, null),
    (101, 117, 'Decide on the GPU budget', 0, null),
    (101, 0,   'Send the monthly update to investors', -1, demo_at(-1, '20:15')),
    (102, 0,   'Look at Sneha''s night unblur results', 0, null),
    (102, 129, 'Write the first page of the 2027 roadmap', 0, null),
    (102, 0,   'Ask Arjun about the 2 ML engineer roles', 1, null),
    (103, 0,   'Ask Imran for the Hindi plate images', 0, null),
    (103, 115, 'Add night and rain numbers to the model card', 0, null),
    (103, 0,   'Book the Hebbal signal visit with Divya', 2, null)
  ) as t(p, n, title, due, done_at);

  -- 9. Notifications -------------------------------------------------------------------
  insert into notifications (workspace_id, user_id, actor_id, type, title, body, target_view, target_id, is_read, created_at)
  select W, demo_uuid(x.p), demo_uuid(x.actor), x.kind, x.title, x.body, 'issues', demo_uuid(1000 + x.n)::text, x.is_read, x.at
  from (values
    (101, 106, 'issue_review', 'Priya Nair sent CEO-119 for review', 'Make car re-ID 2× faster on the edge box', 119, false, demo_at(-1, '17:55')),
    (101, 111, 'issue_assigned', 'Nikhil Jain assigned you a task: CEO-117', 'Approve the GPU budget for January–March 2027', 117, false, demo_at(-2, '10:00')),
    (101, 110, 'issue_status', 'Meera Pillai marked CEO-118 as Blocked', 'Sign the data agreement with the second city: Their legal team wants changes to the data storage part. Waiting for their draft.', 118, true, demo_at(-2, '12:20')),
    (102, 104, 'issue_review', 'Sneha Kulkarni sent CEO-114 for review', 'Night unblur: test GFPGAN and CodeFormer on 500 night faces', 114, false, demo_at(-1, '18:10')),
    (102, 105, 'issue_status', 'Imran Shaikh marked CEO-130 as Blocked', 'Get more GPU hours from the cloud provider: Our GPU limit is 2 cards. The request for 8 is with the cloud provider''s support team.', 130, false, demo_at(-1, '11:30')),
    (102, 103, 'issue_review', 'Rohan Das sent CEO-115 for review', 'Write the model card for the plate reader', 115, true, demo_at(-2, '14:00')),
    (103, 102, 'issue_review', 'Kavya Iyer sent CEO-115 back', 'Write the model card for the plate reader: Add the night and rain numbers separately, and list which signals the test images came from.', 115, false, demo_at(-1, '16:30')),
    (103, 112, 'issue_assigned', 'Divya Menon assigned you an error: ERR-120', 'Two cars close together get each other''s plate numbers', 120, false, demo_at(-1, '16:00')),
    (103, 112, 'mention', 'Divya Menon mentioned you in ERR-120', '@Rohan Das it happens when two cars stop bumper to bumper at the line. Seen 14 times at the Hebbal signal yesterday.', 120, false, demo_at(-1, '16:10'))
  ) as x(p, actor, kind, title, body, n, is_read, at);

  -- 10. Direct messages ------------------------------------------------------------------
  insert into direct_conversations (id, workspace_id, user_low, user_high, created_at) values
    (demo_uuid(401), W, demo_uuid(102), demo_uuid(103), '2025-08-12 10:00+05:30'),
    (demo_uuid(402), W, demo_uuid(101), demo_uuid(102), '2025-08-05 10:00+05:30');

  insert into direct_messages (workspace_id, conversation_id, sender_id, sender_name, sender_title, message, date_key, created_at)
  select W, demo_uuid(m.conv), demo_uuid(m.author), p.first_name || ' ' || p.last_name, wm.job_title, m.body,
         (m.at at time zone 'Asia/Kolkata')::date, m.at
  from (values
    (402, 101, demo_at(-2, '20:10'), 'Can we show the face clean-up v2 results to the second city next week?'),
    (402, 102, demo_at(-2, '20:40'), 'Yes, if the GPU hours come through. Otherwise the week after.'),
    (401, 102, demo_at(-1, '16:35'), 'I left notes on the model card. Mostly small things.'),
    (401, 103, demo_at(-1, '16:50'), 'Got it. I''ll fix it first thing tomorrow.')
  ) as m(conv, author, at, body)
  join profiles p on p.id = demo_uuid(m.author)
  join workspace_members wm on wm.workspace_id = W and wm.user_id = p.id;

  perform set_config('ceodesk.demo_reset', 'off', true);

  -- 11. Search: make sure every new row is queued (the insert triggers do most of it).
  insert into search_embed_queue (kind, ref_id, workspace_id)
  select 'task', id, W from issues where workspace_id = W
  union all select 'comment', id, W from issue_comments where workspace_id = W
  union all select 'message', id, W from chat_messages where workspace_id = W
  union all select 'report', id, W from eod_reports where workspace_id = W
  on conflict (kind, ref_id) do update set queued_at = now(), claimed_at = null;
end;
$$;

revoke execute on function public.reset_demo_company() from public, anon, authenticated, service_role;

-- Every night at 00:00 India time (18:30 UTC).
do $$
begin
  if exists (select 1 from cron.job where jobname = 'demo-reset') then
    perform cron.unschedule('demo-reset');
  end if;
  perform cron.schedule('demo-reset', '30 18 * * *', 'select public.reset_demo_company()');
end;
$$;

select public.reset_demo_company();
