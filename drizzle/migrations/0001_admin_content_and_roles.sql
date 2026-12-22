create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- The portfolio owner's account becomes admin once its email address is confirmed.
create or replace function public.grant_owner_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if lower(new.email) = 'kasthuripirabakaran@gmail.com' and new.email_confirmed_at is not null then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.grant_owner_admin() from public, anon, authenticated;

create trigger grant_owner_admin_on_confirm
  after insert or update of email_confirmed_at on auth.users
  for each row execute function public.grant_owner_admin();

create table public.site_content (
  id text primary key default 'main' check (id = 'main'),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.site_content to anon;
grant select, insert, update on public.site_content to authenticated;
grant all on public.site_content to service_role;
alter table public.site_content enable row level security;
create policy "Visitors can read site content" on public.site_content
  for select to anon using (true);
create policy "Signed-in users can read site content" on public.site_content
  for select to authenticated using (true);
create policy "Admins can add site content" on public.site_content
  for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can change site content" on public.site_content
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins can view portfolio media" on storage.objects
  for select to authenticated
  using (bucket_id = 'portfolio-media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can upload portfolio media" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'portfolio-media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can replace portfolio media" on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio-media' and (select public.has_role((select auth.uid()), 'admin')))
  with check (bucket_id = 'portfolio-media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete portfolio media" on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio-media' and (select public.has_role((select auth.uid()), 'admin')));