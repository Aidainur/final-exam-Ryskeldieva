create table public.reports (
  id bigint generated always as identity primary key,
  district text not null check (district in ('Leninsky','Oktyabrsky','Pervomaisky','Sverdlovsky')),
  aqi int not null check (aqi between 0 and 500),
  comment text check (char_length(comment) <= 200),
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;
grant select, insert on public.reports to anon;

create policy "anyone can read" on public.reports for select to anon using (true);
create policy "anyone can add" on public.reports for insert to anon with check (true);
