-- Malo Dwaa patient/doctor portal schema
-- Run the entire script in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default '',
  role text not null check (role in ('patient','doctor')),
  is_verified boolean not null default false,
  specialty text,
  date_of_birth date,
  phone text,
  gender text,
  created_at timestamptz not null default now()
);

create table if not exists public.patient_conditions (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id) on delete cascade,
  condition_name text not null,
  notes text,
  created_at timestamptz not null default now()
);
create table if not exists public.patient_allergies (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id) on delete cascade,
  substance text not null,
  reaction text,
  status text not null default 'suspected' check(status in ('confirmed','suspected')),
  created_at timestamptz not null default now()
);
create table if not exists public.patient_medications (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id) on delete cascade,
  drug_name text not null,
  dose text,
  start_date date,
  end_date date,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.doctor_patient_access (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.profiles(id) on delete cascade,
  patient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check(status in ('pending','approved','denied','revoked')),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  unique(doctor_id,patient_id)
);
create table if not exists public.prescriptions (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id) on delete cascade,
  doctor_id uuid not null references public.profiles(id) on delete cascade,
  drug_name text not null,
  dose text,
  instructions text,
  prescribed_on date,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
  insert into public.profiles(id,email,full_name,role,specialty)
  values(new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name',''),
    coalesce(new.raw_user_meta_data->>'role','patient'),
    new.raw_user_meta_data->>'specialty');
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_approved_doctor_for(p_patient uuid)
returns boolean language sql stable security definer set search_path=public
as $$
  select exists(select 1 from public.doctor_patient_access a
    join public.profiles d on d.id=a.doctor_id
    where a.doctor_id=auth.uid() and d.role='doctor' and d.is_verified=true
      and a.patient_id=p_patient and a.status='approved');
$$;
create or replace function public.is_approved_patient_for(p_doctor uuid)
returns boolean language sql stable security definer set search_path=public
as $$
  select exists(select 1 from public.doctor_patient_access a
    where a.patient_id=auth.uid() and a.doctor_id=p_doctor and a.status='approved');
$$;

create or replace function public.request_patient_access(patient_email text)
returns text language plpgsql security definer set search_path=public
as $$
declare p record;
begin
  if not exists(select 1 from public.profiles where id=auth.uid() and role='doctor' and is_verified=true) then
    raise exception 'Only doctor accounts can request access';
  end if;
  select id into p from public.profiles where lower(email)=lower(patient_email) and role='patient';
  if p.id is null then return 'لم يتم العثور على حساب مريض بهذا البريد.'; end if;
  insert into public.doctor_patient_access(doctor_id,patient_id,status)
  values(auth.uid(),p.id,'pending')
  on conflict(doctor_id,patient_id) do update set status='pending',created_at=now(),decided_at=null;
  return 'تم إرسال طلب الوصول للمريض.';
end; $$;

alter table public.profiles enable row level security;
alter table public.patient_conditions enable row level security;
alter table public.patient_allergies enable row level security;
alter table public.patient_medications enable row level security;
alter table public.doctor_patient_access enable row level security;
alter table public.prescriptions enable row level security;

drop policy if exists "profile read self or approved doctor" on public.profiles;
create policy "profile read self or approved doctor" on public.profiles for select to authenticated
using (id=auth.uid() or public.is_approved_doctor_for(id) or public.is_approved_patient_for(id));
drop policy if exists "profile update self" on public.profiles;
create policy "profile update self" on public.profiles for update to authenticated
using(id=auth.uid()) with check(id=auth.uid());

create or replace function public.prevent_profile_privilege_escalation()
returns trigger language plpgsql as $$
begin
  if auth.uid() is not null and (new.role is distinct from old.role or new.is_verified is distinct from old.is_verified) then
    raise exception 'Account role and doctor verification can only be changed by an administrator';
  end if;
  return new;
end; $$;
drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role before update on public.profiles
for each row execute procedure public.prevent_profile_privilege_escalation();

do $$ declare t text; begin
  foreach t in array array['patient_conditions','patient_allergies','patient_medications'] loop
    execute format('drop policy if exists "patient manages own %1$s" on public.%1$I',t);
    execute format('create policy "patient manages own %1$s" on public.%1$I for all to authenticated using(patient_id=auth.uid()) with check(patient_id=auth.uid())',t);
    execute format('drop policy if exists "approved doctor reads %1$s" on public.%1$I',t);
    execute format('create policy "approved doctor reads %1$s" on public.%1$I for select to authenticated using(public.is_approved_doctor_for(patient_id))',t);
  end loop;
end $$;

drop policy if exists "participants read access" on public.doctor_patient_access;
create policy "participants read access" on public.doctor_patient_access for select to authenticated
using(doctor_id=auth.uid() or patient_id=auth.uid());
drop policy if exists "doctor creates access request" on public.doctor_patient_access;
create policy "doctor creates access request" on public.doctor_patient_access for insert to authenticated
with check(doctor_id=auth.uid() and exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='doctor'));
drop policy if exists "patient decides access" on public.doctor_patient_access;
create policy "patient decides access" on public.doctor_patient_access for update to authenticated
using(patient_id=auth.uid()) with check(patient_id=auth.uid());

drop policy if exists "patient and linked doctor read prescriptions" on public.prescriptions;
create policy "patient and linked doctor read prescriptions" on public.prescriptions for select to authenticated
using(patient_id=auth.uid() or (doctor_id=auth.uid() and public.is_approved_doctor_for(patient_id)));
drop policy if exists "approved doctor writes prescriptions" on public.prescriptions;
create policy "approved doctor writes prescriptions" on public.prescriptions for insert to authenticated
with check(doctor_id=auth.uid() and public.is_approved_doctor_for(patient_id));
drop policy if exists "patient revokes doctor access" on public.doctor_patient_access;
create policy "patient revokes doctor access" on public.doctor_patient_access for update to authenticated
using(patient_id=auth.uid()) with check(patient_id=auth.uid());

grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.patient_conditions, public.patient_allergies, public.patient_medications to authenticated;
grant select, insert, update on public.doctor_patient_access to authenticated;
grant select, insert on public.prescriptions to authenticated;
grant execute on function public.request_patient_access(text) to authenticated;
grant execute on function public.is_approved_doctor_for(uuid) to authenticated;
grant execute on function public.is_approved_patient_for(uuid) to authenticated;
