-- Demo company: one sample document every visitor sees in Docs, and GodsEye reads.
-- The nightly reset deletes the demo's Drive links; it now puts this one back
-- with the same id each night, so GodsEye's copy (ai_documents, keyed by the
-- link id and not touched by the reset) stays matched to it.
-- Visitors' own links are kept in their browser only and never reach this table.
-- Patches reset_demo_company() in place (as migration 66 did), then adds the link
-- now without rebuilding the demo.

do $$
declare
  def text := pg_get_functiondef('public.reset_demo_company()'::regprocedure);
  anchor constant text := $q$  perform set_config('ceodesk.demo_reset', 'off', true);$q$;
  sample constant text := $q$  -- The sample document (migration 71). Its id must not change: GodsEye's copy is keyed by it.
  insert into google_drive_links (id, workspace_id, user_id, drive_file_id, drive_folder_id, name, mime_type, is_folder,
                                  web_view_link, icon_link, scope, department_id, project_id, uploader_name, visibility, created_at)
  values (demo_uuid(501), W::text, demo_uuid(101), '1oZ3RLVlz4hubgqhgudhWcRvZpzpVsRbt', null,
          'Drishti Labs: plan for January to March 2027', 'text/markdown', false,
          'https://docs.google.com/document/d/1oZ3RLVlz4hubgqhgudhWcRvZpzpVsRbt/edit?usp=drive_link&rtpof=true&sd=true',
          null, 'company', null, null, 'Arjun Rao', 'company', demo_at(-6, '10:00'));

$q$;
begin
  if position('demo_uuid(501)' in def) = 0 then
    if position(anchor in def) = 0 then
      raise exception 'reset_demo_company(): end of rebuild not found';
    end if;
    def := replace(def, anchor, sample || anchor);
  end if;
  execute def;
end;
$$;

revoke execute on function public.reset_demo_company() from public, anon, authenticated, service_role;

-- Add the sample now, so it shows before tonight's reset.
insert into google_drive_links (id, workspace_id, user_id, drive_file_id, drive_folder_id, name, mime_type, is_folder,
                                web_view_link, icon_link, scope, department_id, project_id, uploader_name, visibility, created_at)
select public.demo_uuid(501), public.demo_uuid(1)::text, public.demo_uuid(101), '1oZ3RLVlz4hubgqhgudhWcRvZpzpVsRbt', null,
       'Drishti Labs: plan for January to March 2027', 'text/markdown', false,
       'https://docs.google.com/document/d/1oZ3RLVlz4hubgqhgudhWcRvZpzpVsRbt/edit?usp=drive_link&rtpof=true&sd=true',
       null, 'company', null, null, 'Arjun Rao', 'company', public.demo_at(-6, '10:00')
where exists (select 1 from workspaces where id = public.demo_uuid(1))
on conflict (id) do nothing;
