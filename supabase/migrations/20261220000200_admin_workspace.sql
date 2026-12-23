begin;

-- Accounts can only be enrolled by a database operator. Public signup conveys no access.
create table public.k2_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.k2_admins enable row level security;
revoke all on public.k2_admins from public, anon, authenticated;
grant select on public.k2_admins to authenticated;
create policy own_membership on public.k2_admins for select to authenticated
  using (user_id = (select auth.uid()));

alter table public.k2_enquiries add column status text not null default 'New'
  check (status in ('New','Contacted','Closed'));
grant select, update (status) on public.k2_enquiries to authenticated;
create policy team_enquiry_read on public.k2_enquiries for select to authenticated
  using (exists (select 1 from public.k2_admins));
create policy team_enquiry_update on public.k2_enquiries for update to authenticated
  using (exists (select 1 from public.k2_admins))
  with check (exists (select 1 from public.k2_admins));

grant select, insert (slug,title,seo_title,description,body,image,published_at),
  update (title,seo_title,description,body,image,published_at)
  on public.k2_blog_posts to authenticated;
create policy team_posts on public.k2_blog_posts for all to authenticated
  using (exists (select 1 from public.k2_admins))
  with check (exists (select 1 from public.k2_admins));

create table public.k2_departures (
  path text not null check (path ~ '^/tour/[a-z0-9-]+/$'),
  start_date date not null,
  end_date date not null check (end_date >= start_date),
  usd numeric(10,2) not null check (usd > 0),
  seats integer not null check (seats between 0 and 1000),
  verified_on date not null default (now() at time zone 'Asia/Karachi')::date,
  valid_through date not null check (valid_through >= verified_on and valid_through <= start_date),
  primary key (path,start_date)
);
alter table public.k2_departures enable row level security;
revoke all on public.k2_departures from public, anon, authenticated;
grant select on public.k2_departures to anon;
grant select, insert, update (seats,usd,end_date,verified_on,valid_through), delete
  on public.k2_departures to authenticated;
create policy current_dates on public.k2_departures for select to anon
  using (start_date > (now() at time zone 'Asia/Karachi')::date
    and (now() at time zone 'Asia/Karachi')::date between verified_on and valid_through);
create policy team_dates on public.k2_departures for all to authenticated
  using (exists (select 1 from public.k2_admins))
  with check (exists (select 1 from public.k2_admins));

commit;
