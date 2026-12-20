begin;

create table public.k2_blog_posts (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 110),
  title text not null check (length(btrim(title)) between 4 and 170),
  seo_title text not null check (length(seo_title) between 50 and 60),
  description text not null check (length(description) between 140 and 160),
  body text not null check (length(btrim(body)) between 100 and 100000),
  image text check (image ~ '^/media/[a-zA-Z0-9_-]+[.]webp$'),
  published_at timestamptz,
  updated_at timestamptz not null default now()
);

create index k2_blog_publication on public.k2_blog_posts (published_at desc, slug)
  where published_at is not null;

create function public.k2_stamp_blog_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke execute on function public.k2_stamp_blog_update() from public, anon, authenticated;
create trigger stamp_update before update on public.k2_blog_posts
for each row execute function public.k2_stamp_blog_update();

create table public.k2_enquiries (
  id uuid primary key,
  created_at timestamptz not null default now(),
  name text not null check (length(btrim(name)) between 1 and 100),
  contact text not null check (length(btrim(contact)) between 5 and 160),
  tour text not null check (length(btrim(tour)) between 1 and 250),
  preferred_month text check (length(preferred_month) <= 40),
  group_size smallint check (group_size between 1 and 100),
  question text check (length(question) <= 1500)
);
create index k2_enquiries_recent on public.k2_enquiries (created_at desc);

alter table public.k2_blog_posts enable row level security;
alter table public.k2_enquiries enable row level security;
revoke all on public.k2_blog_posts, public.k2_enquiries from public, anon, authenticated;
grant select (slug, title, seo_title, description, body, image, published_at, updated_at)
  on public.k2_blog_posts to anon;
create policy read_published_posts on public.k2_blog_posts for select to anon
  using (published_at is not null and published_at <= now());
grant insert (id, name, contact, tour, preferred_month, group_size, question)
  on public.k2_enquiries to anon;
create policy accept_enquiry on public.k2_enquiries for insert to anon
  with check (contact ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
    or (contact ~ '^[+]?[0-9 ().-]+$' and length(regexp_replace(contact, '[^0-9]', '', 'g')) between 7 and 15));

commit;
