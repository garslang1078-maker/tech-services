create table profiles(id uuid primary key references auth.users on delete cascade, full_name text, role text not null default 'user' check(role in('user','admin')));
create table categories(name text not null, slug text unique not null);
create table services(title text not null, slug text unique not null, summary text, body text, features text[], published boolean not null default false, sort_order int not null default 0);
create table projects(title text not null, slug text unique not null, summary text, body text, image_url text, technologies text[], category_id uuid, published boolean not null default false);
create table project_images(project_id uuid not null, image_url text not null, alt text);
create table testimonials(author text not null, company text, quote text not null, published boolean not null default false);
create table team_members(title text not null, job_role text, summary text, image_url text, published boolean not null default false);
create table blog_posts(title text not null, slug text unique not null, summary text, body text, image_url text, author text, category_id uuid, published_at date default current_date, published boolean not null default false);
create table pricing_plans(title text not null, price text, summary text, features text[], published boolean not null default false);
create table faqs(question text not null, answer text not null, published boolean not null default false);
create table contact_submissions(full_name text not null check(length(full_name)<=100), email text not null check(length(email)<=200), phone text, company text, service text, budget text, timeline text, description text not null check(length(description)<=5000), status text not null default 'new' check(status in('new','contacted','closed')));
create table newsletter_subscribers(email text unique not null check(length(email)<=200));
create table site_settings(key text unique not null, value text);

create function touch() returns trigger language plpgsql as $$begin new.updated_at=now(); return new; end$$;
do $$ declare t text; begin
 foreach t in array array['profiles','categories','services','projects','project_images','testimonials','team_members','blog_posts','pricing_plans','faqs','contact_submissions','newsletter_subscribers','site_settings'] loop
  if t<>'profiles' then execute format('alter table %I add id uuid primary key default gen_random_uuid()',t); end if;
  execute format('alter table %I add created_at timestamptz not null default now(), add updated_at timestamptz not null default now()',t);
  execute format('create trigger touch before update on %I for each row execute function touch()',t);
  execute format('alter table %I enable row level security',t);
 end loop; end$$;

alter table projects add foreign key(category_id) references categories on delete set null;
alter table blog_posts add foreign key(category_id) references categories on delete set null;
alter table project_images add foreign key(project_id) references projects on delete cascade;
create index on projects(category_id); create index on blog_posts(category_id);
create index on project_images(project_id); create index on blog_posts(published,published_at desc);
create index on contact_submissions(created_at desc);

create function is_admin() returns boolean language sql stable security definer set search_path=public as
$$select exists(select 1 from profiles where id=auth.uid() and role='admin')$$;
create function new_user() returns trigger language plpgsql security definer set search_path=public as
$$begin insert into profiles(id) values(new.id); return new; end$$;
create trigger on_signup after insert on auth.users for each row execute function new_user();

create policy own on profiles for select using(id=auth.uid());
do $$ declare t text; begin
 foreach t in array array['categories','services','projects','project_images','testimonials','team_members','blog_posts','pricing_plans','faqs','contact_submissions','newsletter_subscribers','site_settings'] loop
  execute format('create policy admin on %I for all using(is_admin()) with check(is_admin())',t);
 end loop;
 foreach t in array array['services','projects','testimonials','team_members','blog_posts','pricing_plans','faqs'] loop
  execute format('create policy public_read on %I for select using(published)',t);
 end loop; end$$;
create policy public_read on categories for select using(true);
create policy public_read on site_settings for select using(true);
create policy public_read on project_images for select using(exists(select 1 from projects p where p.id=project_id and p.published));
create policy inquire on contact_submissions for insert with check(status='new');
create policy subscribe on newsletter_subscribers for insert with check(true);

insert into storage.buckets(id,name,public) values('media','media',true);
create policy media_admin on storage.objects for all using(bucket_id='media' and is_admin()) with check(bucket_id='media' and is_admin());

insert into services(title,slug,published,sort_order)
select n, lower(regexp_replace(n,'[^a-zA-Z]+','-','g')), true, i from unnest(array['Website Development','Custom Software Development','Mobile App Development','E-commerce Development','UI/UX Design','SaaS Development','AI Integration and Automation','API Development and Integration','Website Maintenance','Cloud Solutions']) with ordinality a(n,i);
