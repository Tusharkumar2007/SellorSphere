-- SellorSphere Supabase Schema & Seed Data
-- Run this script in your Supabase project's SQL Editor.

-- 1. Site Settings
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  brand_name text not null default 'SellorSphere',
  logo_url text not null default '',
  contact_email text not null default 'support@sellorsphere.in',
  contact_phone text not null default '+91 85869 50386',
  instagram_url text not null default '',
  youtube_url text not null default '',
  facebook_url text not null default '',
  whatsapp_number text not null default '918586950386',
  whatsapp_default_message text not null default 'Hi SellorSphere! I would like to learn more about your e-commerce services and workshops.',
  whatsapp_service_message text not null default 'Hi SellorSphere! I would like to enquire about your service: {service}.',
  whatsapp_workshop_message text not null default 'Hi SellorSphere! I want to enroll in "{workshop}" (₹{price}). Please share payment details.',
  show_service_prices boolean not null default false,
  hero_stats jsonb not null default '[
    {"value": "6+", "label": "Marketplaces"},
    {"value": "100%", "label": "Dedicated Support"},
    {"value": "End-to-End", "label": "Growth"},
    {"value": "Live", "label": "Seller Workshops"}
  ]'::jsonb,
  hero_title text not null default 'Scale Your E-Commerce Brand Across India',
  hero_title_size_desktop integer not null default 56,
  hero_title_size_mobile integer not null default 34,
  hero_subtitle text not null default 'Marketplace management services & practical seller workshops.',
  hero_primary_cta_text text not null default 'Explore Services',
  hero_secondary_cta_text text not null default 'Browse Workshops',
  hero_tertiary_cta_text text not null default 'Our Results',
  hero_image_url text not null default 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1400&q=85',
  home_sections_content jsonb not null default '{}'::jsonb,
  operational_address text not null default '',
  about_us_content text not null default '',
  privacy_policy_content text not null default '',
  terms_content text not null default '',
  refund_policy_content text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.site_settings add column if not exists brand_name text not null default 'SellorSphere';
alter table public.site_settings add column if not exists logo_url text not null default '';
alter table public.site_settings add column if not exists facebook_url text not null default '';
alter table public.site_settings add column if not exists whatsapp_default_message text not null default 'Hi SellorSphere! I would like to learn more about your e-commerce services and workshops.';
alter table public.site_settings add column if not exists whatsapp_service_message text not null default 'Hi SellorSphere! I would like to enquire about your service: {service}.';
alter table public.site_settings add column if not exists whatsapp_workshop_message text not null default 'Hi SellorSphere! I want to enroll in "{workshop}" (₹{price}). Please share payment details.';
alter table public.site_settings add column if not exists show_service_prices boolean not null default false;
alter table public.site_settings add column if not exists hero_stats jsonb not null default '[
  {"value": "6+", "label": "Marketplaces"},
  {"value": "100%", "label": "Dedicated Support"},
  {"value": "End-to-End", "label": "Growth"},
  {"value": "Live", "label": "Seller Workshops"}
]'::jsonb;
alter table public.site_settings add column if not exists hero_title text not null default 'Scale Your E-Commerce Brand Across India';
alter table public.site_settings add column if not exists hero_title_size_desktop integer not null default 56;
alter table public.site_settings add column if not exists hero_title_size_mobile integer not null default 34;
alter table public.site_settings add column if not exists hero_subtitle text not null default 'Marketplace management services & practical seller workshops.';
alter table public.site_settings add column if not exists hero_primary_cta_text text not null default 'Explore Services';
alter table public.site_settings add column if not exists hero_secondary_cta_text text not null default 'Browse Workshops';
alter table public.site_settings add column if not exists hero_tertiary_cta_text text not null default 'Our Results';
alter table public.site_settings add column if not exists hero_image_url text not null default 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1400&q=85';
alter table public.site_settings add column if not exists home_sections_content jsonb not null default '{}'::jsonb;
alter table public.site_settings add column if not exists operational_address text not null default '';
alter table public.site_settings add column if not exists about_us_content text not null default '';
alter table public.site_settings add column if not exists privacy_policy_content text not null default '';
alter table public.site_settings add column if not exists terms_content text not null default '';
alter table public.site_settings add column if not exists refund_policy_content text not null default '';

alter table public.site_settings enable row level security;

drop policy if exists "Public can read site_settings" on public.site_settings;
create policy "Public can read site_settings"
  on public.site_settings
  for select
  using (true);

insert into public.site_settings (
  brand_name,
  contact_email,
  contact_phone,
  instagram_url,
  youtube_url,
  facebook_url,
  whatsapp_number,
  show_service_prices
)
select
  'SellorSphere',
  'support@sellorsphere.in',
  '+91 85869 50386',
  'https://instagram.com/sellorsphere',
  'https://youtube.com/@sellorsphere',
  'https://facebook.com/sellorsphere',
  '918586950386',
  false
where not exists (select 1 from public.site_settings);

-- 2. Profiles (synced with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text,
  phone text,
  role text not null default 'user',
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists role text not null default 'user';

alter table public.profiles enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  using (auth.uid() = id);

drop policy if exists "Admins can manage site_settings" on public.site_settings;
create policy "Admins can manage site_settings"
  on public.site_settings
  for all
  using (public.is_admin())
  with check (public.is_admin());

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do update
    set full_name = excluded.full_name,
        email = excluded.email,
        phone = excluded.phone,
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. Services
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  platforms text[] not null default '{}',
  price_label text not null,
  image_url text,
  sub_services jsonb not null default '[]'::jsonb,
  is_highlight boolean not null default false,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.services add column if not exists image_url text;
alter table public.services add column if not exists sub_services jsonb not null default '[]'::jsonb;

alter table public.services enable row level security;

drop policy if exists "Public can read active services" on public.services;
create policy "Public can read active services"
  on public.services
  for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can manage services" on public.services;
create policy "Admins can manage services"
  on public.services
  for all
  using (public.is_admin())
  with check (public.is_admin());

insert into public.services (title, description, platforms, price_label, image_url, sub_services, is_highlight, is_active, display_order)
select * from (
  values
    (
      'Marketplace Onboarding & Launch',
      'End-to-end GST, brand approval, and catalog launch across India''s top marketplaces.',
      array['Amazon', 'Flipkart', 'Meesho', 'Shopsy'],
      'Starts at ₹4,999',
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80',
      '[
        {"title": "Seller Account Registration", "detail": "GSTIN verification, bank linkage, and pickup hub configuration."},
        {"title": "Brand Registry & GTIN Exemption", "detail": "Trademark linking and barcode exemption approvals without delays."},
        {"title": "Initial 25-SKU Launch Setup", "detail": "Keyword-indexed titles, category mapping, and shipping templates."},
        {"title": "Pre-Launch Quality Audit", "detail": "Pricing, margin, and return-policy verification before going live."}
      ]'::jsonb,
      true,
      true,
      1
    ),
    (
      'Full-Funnel Account Management',
      'Dedicated monthly growth covering SEO listings, Buy-Box health, and weekly reporting.',
      array['Amazon', 'Flipkart', 'Myntra', 'Nykaa'],
      '₹14,999 / month',
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
      '[
        {"title": "Daily Account Health Monitoring", "detail": "Proactive resolution of policy flags, defect rates, and late dispatches."},
        {"title": "Catalog SEO & Conversion Refresh", "detail": "Ongoing search-term updates and bullet-point optimization."},
        {"title": "Sale Event & Deal Nominations", "detail": "Big Billion Days, Great Indian Festival, and Myntra EORS planning."},
        {"title": "Weekly Executive Growth Calls", "detail": "Transparent GMV, net margin, and inventory replenishment reviews."}
      ]'::jsonb,
      true,
      true,
      2
    ),
    (
      'Performance Ads & ROAS Scaling',
      'Data-backed Sponsored Ads and PLA campaigns engineered for profitable daily orders.',
      array['Amazon', 'Flipkart', 'Meesho', 'Nykaa'],
      '₹7,999 / month',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
      '[
        {"title": "Campaign Architecture Setup", "detail": "Granular exact, phrase, and category-targeting ad structures."},
        {"title": "Negative Keyword Harvesting", "detail": "Weekly wasted-spend pruning to bring down blended ACOS."},
        {"title": "Competitor & Brand Defense", "detail": "Sponsored Display and Brand Store traffic capture."},
        {"title": "Festive Peak Bid Pacing", "detail": "Hourly budget scaling during high-intent Indian sale windows."}
      ]'::jsonb,
      true,
      true,
      3
    ),
    (
      'A+ Content & Brand Storefront Design',
      'High-converting product infographics, comparison modules, and mobile-first brand stores.',
      array['Amazon', 'Flipkart', 'Myntra', 'Nykaa'],
      '₹2,499 / ASIN',
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80',
      '[
        {"title": "7-Image Listing Gallery", "detail": "Hero lifestyle shots, feature callouts, and dimension infographics."},
        {"title": "Enhanced A+ Content Modules", "detail": "Rich visual storytelling and cross-sell comparison tables."},
        {"title": "Custom Marketplace Storefront", "detail": "Multi-page branded storefront tailored for mobile shoppers."},
        {"title": "Conversion-Focused Copywriting", "detail": "Clear value propositions written for Indian buyer intent."}
      ]'::jsonb,
      false,
      true,
      4
    ),
    (
      'Account Reconciliation & Claims Recovery',
      'Recover lost payouts from damaged returns, wrong weight slabs, and SPF disputes.',
      array['Amazon', 'Flipkart', 'Meesho', 'Shopsy'],
      '₹3,999 one-time',
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80',
      '[
        {"title": "SPF & SAFE-T Claim Filing", "detail": "End-to-end evidence submission for damaged or swapped returns."},
        {"title": "Commission & Weight Slab Audits", "detail": "Identify overcharged shipping fees and file retrospective disputes."},
        {"title": "Settlement Sheet Reconciliation", "detail": "Order-level payout matching against bank deposits and GST reports."},
        {"title": "RTO Reduction Playbook", "detail": "Packaging and pin-code insights to minimize courier returns."}
      ]'::jsonb,
      false,
      true,
      5
    ),
    (
      'Multi-Channel Expansion & Catalog Sync',
      'Scale seamlessly from a single marketplace onto Myntra, Nykaa, and Shopsy.',
      array['Amazon', 'Flipkart', 'Myntra', 'Nykaa', 'Shopsy'],
      'Starts at ₹9,999',
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80',
      '[
        {"title": "Category Eligibility & Onboarding", "detail": "Application prep, brand decks, and QC approvals for curated portals."},
        {"title": "Uniform SKU & Pricing Matrix", "detail": "Channel-wise net margin modeling accounting for platform fees."},
        {"title": "Warehouse & Dispatch Readiness", "detail": "FBA, FBF, and regional seller-flex inventory allocation setup."},
        {"title": "Cross-Platform Catalog Mapping", "detail": "Standardized attributes and size charts across every portal."}
      ]'::jsonb,
      false,
      true,
      6
    )
) as seed(title, description, platforms, price_label, image_url, sub_services, is_highlight, is_active, display_order)
where not exists (select 1 from public.services);

-- 4. Courses & Workshops
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  type text not null default 'workshop',
  price integer not null default 999,
  image_url text,
  access_link text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  countdown_enabled boolean not null default false,
  countdown_target timestamptz,
  countdown_show_days boolean not null default true,
  countdown_show_hours boolean not null default true,
  countdown_show_minutes boolean not null default true,
  countdown_show_seconds boolean not null default true,
  countdown_label text not null default 'left to start',
  created_at timestamptz not null default now()
);

alter table public.courses add column if not exists image_url text;
alter table public.courses add column if not exists display_order integer not null default 0;
alter table public.courses add column if not exists countdown_enabled boolean not null default false;
alter table public.courses add column if not exists countdown_target timestamptz;
alter table public.courses add column if not exists countdown_show_days boolean not null default true;
alter table public.courses add column if not exists countdown_show_hours boolean not null default true;
alter table public.courses add column if not exists countdown_show_minutes boolean not null default true;
alter table public.courses add column if not exists countdown_show_seconds boolean not null default true;
alter table public.courses add column if not exists countdown_label text not null default 'left to start';

alter table public.courses enable row level security;

drop policy if exists "Public can read active courses" on public.courses;
create policy "Public can read active courses"
  on public.courses
  for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can manage courses" on public.courses;
create policy "Admins can manage courses"
  on public.courses
  for all
  using (public.is_admin())
  with check (public.is_admin());

insert into public.courses (title, description, type, price, image_url, access_link, display_order, is_active)
select * from (
  values
    (
      'Amazon & Flipkart 0-to-100 Orders Bootcamp',
      'A practical 2-day live workshop covering product validation, catalog SEO, and profitable ad launch.',
      'workshop',
      999,
      'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
      'https://meet.google.com/sellorsphere-bootcamp',
      1,
      true
    ),
    (
      'Marketplace Ads & ACOS Mastery Lab',
      'Deep-dive recorded modules on bidding structures, negative keyword harvesting, and festive scaling.',
      'course',
      1499,
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80',
      'https://learn.sellorsphere.in/ads-lab',
      2,
      true
    ),
    (
      'Myntra & Nykaa Brand Scaling Cohort',
      'Master fashion & beauty cataloging, size-chart conversion, and marketplace lookbook optimization.',
      'workshop',
      2499,
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80',
      'https://learn.sellorsphere.in/brand-cohort',
      3,
      true
    ),
    (
      'Meesho & Shopsy Value-Commerce Playbook',
      'Zero-commission pricing math, catalog cloning defense, and RTO reduction workflows.',
      'course',
      1299,
      'https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1200&q=80',
      'https://learn.sellorsphere.in/value-commerce',
      4,
      true
    )
) as seed(title, description, type, price, image_url, access_link, display_order, is_active)
where not exists (select 1 from public.courses);

-- 5. Enrollments
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  amount_paid integer not null default 0,
  payment_status text not null default 'paid',
  payment_reference text,
  enrolled_at timestamptz not null default now(),
  unique (user_id, course_id)
);

alter table public.enrollments enable row level security;

drop policy if exists "Users can read own enrollments" on public.enrollments;
create policy "Users can read own enrollments"
  on public.enrollments
  for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users can create own enrollments" on public.enrollments;
create policy "Users can create own enrollments"
  on public.enrollments
  for insert
  with check (auth.uid() = user_id);

-- 6. Storage bucket `media` for Service & Course images
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view media" on storage.objects;
create policy "Public can view media"
  on storage.objects
  for select
  using (bucket_id = 'media');

drop policy if exists "Admins can upload media" on storage.objects;
create policy "Admins can upload media"
  on storage.objects
  for insert
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admins can update media" on storage.objects;
create policy "Admins can update media"
  on storage.objects
  for update
  using (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admins can delete media" on storage.objects;
create policy "Admins can delete media"
  on storage.objects
  for delete
  using (bucket_id = 'media' and public.is_admin());

-- 7. Our Results
create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  image_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.results enable row level security;

drop policy if exists "Public can read active results" on public.results;
create policy "Public can read active results"
  on public.results
  for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can manage results" on public.results;
create policy "Admins can manage results"
  on public.results
  for all
  using (public.is_admin())
  with check (public.is_admin());

insert into public.results (title, description, image_url, display_order, is_active)
select * from (
  values
    (
      '3.4x Revenue Growth in 90 Days',
      'Scaled a Jaipur home-decor brand from 15 to 110+ daily orders across Amazon and Flipkart.',
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=80',
      1,
      true
    ),
    (
      '42% Lower Ad ACOS Across Catalog',
      'Rebuilt Sponsored Product bids and negative keyword lists for a D2C skincare label.',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
      2,
      true
    ),
    (
      '₹2.8L Recovered in Claims & Payouts',
      'Completed SPF and weight-slab reconciliation across 6 months of marketplace settlements.',
      'https://images.unsplash.com/photo-1556742111-a301076d9d18?auto=format&fit=crop&w=1000&q=80',
      3,
      true
    )
) as seed(title, description, image_url, display_order, is_active)
where not exists (select 1 from public.results);

-- 8. Customer Reviews
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  reviewer_name text not null,
  business_name text,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null,
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

drop policy if exists "Public can read approved reviews" on public.reviews;
create policy "Public can read approved reviews"
  on public.reviews
  for select
  using (is_approved = true or public.is_admin());

drop policy if exists "Public can submit reviews" on public.reviews;
create policy "Public can submit reviews"
  on public.reviews
  for insert
  with check (
    rating >= 1
    and rating <= 5
    and char_length(trim(reviewer_name)) > 0
    and char_length(trim(comment)) > 0
  );

drop policy if exists "Admins can manage reviews" on public.reviews;
create policy "Admins can manage reviews"
  on public.reviews
  for all
  using (public.is_admin())
  with check (public.is_admin());

insert into public.reviews (reviewer_name, business_name, rating, comment, is_approved)
select * from (
  values
    (
      'Rohan Mehta',
      'KalaCraft Home Decor',
      5,
      'SellorSphere handled our Amazon Brand Registry and A+ listings seamlessly. Our conversion rate doubled within six weeks.',
      true
    ),
    (
      'Ananya Iyer',
      'VedaBotanics Skincare',
      5,
      'Their ads team cut our wasted ACOS in half before the festive sale. Weekly reporting is crisp and transparent.',
      true
    ),
    (
      'Vikramaditya Singh',
      'UrbanStep Footwear',
      5,
      'The Flipkart & Meesho onboarding bootcamp gave our in-house team an exact SOP we still use every day.',
      true
    ),
    (
      'Priya Nair',
      'NutriHarvest Foods',
      4,
      'Recovered over ₹85,000 in pending SPF and weight-slab claims we did not even know were stuck.',
      true
    )
) as seed(reviewer_name, business_name, rating, comment, is_approved)
where not exists (select 1 from public.reviews);

-- 9. FAQs
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.faqs enable row level security;

drop policy if exists "Public can read active faqs" on public.faqs;
create policy "Public can read active faqs"
  on public.faqs
  for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can manage faqs" on public.faqs;
create policy "Admins can manage faqs"
  on public.faqs
  for all
  using (public.is_admin())
  with check (public.is_admin());

insert into public.faqs (question, answer, display_order, is_active)
select * from (
  values
    (
      'Which Indian marketplaces does SellorSphere support?',
      'Amazon, Flipkart, Meesho, Shopsy, Myntra, and Nykaa—covering onboarding, catalog design, advertising, and claims reconciliation.',
      1,
      true
    ),
    (
      'Do I need an existing seller account before starting?',
      'No. Our onboarding service handles GST verification, brand approval, GTIN exemption, and your initial SKU launch.',
      2,
      true
    ),
    (
      'How do workshops work after I enroll?',
      'Once enrolled, you are redirected straight to your WhatsApp Class Group and can access the link anytime inside Enrolled Courses.',
      3,
      true
    ),
    (
      'Can I book a single service without a monthly retainer?',
      'Yes. Onboarding, A+ content, and claims recovery are available as fixed-scope packages.',
      4,
      true
    )
) as seed(question, answer, display_order, is_active)
where not exists (select 1 from public.faqs);
