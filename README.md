<<<<<<< HEAD
# فحص التصيد - محاكاة الوعي الأمني

تطبيق ويب متكامل لقياس وعي الموظفين بالتصيد الإلكتروني (Phishing Awareness Simulation)

## المميزات

- 🔐 نظام مصادقة كامل (تسجيل دخول/خروج)
- 👥 صلاحيات متعددة (مدير / موظف)
- 📝 إدارة الأسئلة (CRUD كامل)
- ⏱️ اختبار تفاعلي مع مؤقت
- 📊 لوحة تحكم وإحصائيات
- 📈 تقارير مفصلة
- 📤 تصدير Excel و PDF
- 🎨 تصميم عصري واحترافي

## المتطلبات

- Node.js 18+
- npm أو yarn
- حساب Supabase

## التثبيت

1. قم بتثبيت الاعتماديات:

```bash
npm install
```

2. قم بإعداد متغيرات البيئة:

```bash
cp .env.example .env
```

ثم عدل ملف `.env` وأضف بيانات Supabase الخاصة بك.

3. قم بإعداد قاعدة البيانات في Supabase:

### الجداول المطلوبة:

#### profiles
```sql
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text not null,
  role text not null default 'user',
  department text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);
```

#### questions
```sql
create table questions (
  id uuid default gen_random_uuid() primary key,
  type text not null,
  title text not null,
  content text not null,
  sender text,
  sender_email text,
  options jsonb not null,
  correct_answer text not null,
  explanation text not null,
  hints jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  is_active boolean default true
);
```

#### quiz_sessions
```sql
create table quiz_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  started_at timestamp with time zone default timezone('utc'::text, now()) not null,
  ended_at timestamp with time zone,
  total_questions integer default 0,
  answered_questions integer default 0,
  correct_answers integer default 0,
  wrong_answers integer default 0,
  score integer default 0,
  status text default 'in_progress'
);
```

#### quiz_answers
```sql
create table quiz_answers (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references quiz_sessions(id) on delete cascade not null,
  question_id uuid references questions(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  selected_option text not null,
  is_correct boolean not null,
  answered_at timestamp with time zone default timezone('utc'::text, now()) not null,
  time_spent integer default 0
);
```

### السياسات (RLS):

```sql
-- Enable RLS
alter table profiles enable row level security;
alter table questions enable row level security;
alter table quiz_sessions enable row level security;
alter table quiz_answers enable row level security;

-- Profiles policies
create policy "Public profiles are viewable by everyone"
  on profiles for select
  using (true);

create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id);

-- Questions policies
create policy "Questions are viewable by authenticated users"
  on questions for select
  to authenticated
  using (true);

create policy "Only admins can manage questions"
  on questions for all
  to authenticated
  using (exists (
    select 1 from profiles where id = auth.uid() and role = 'admin'
  ));

-- Quiz sessions policies
create policy "Users can view own sessions"
  on quiz_sessions for select
  to authenticated
  using (user_id = auth.uid() or exists (
    select 1 from profiles where id = auth.uid() and role = 'admin'
  ));

create policy "Users can create own sessions"
  on quiz_sessions for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "Users can update own sessions"
  on quiz_sessions for update
  to authenticated
  using (user_id = auth.uid());

-- Quiz answers policies
create policy "Users can view own answers"
  on quiz_answers for select
  to authenticated
  using (user_id = auth.uid() or exists (
    select 1 from profiles where id = auth.uid() and role = 'admin'
  ));

create policy "Users can create own answers"
  on quiz_answers for insert
  to authenticated
  with check (user_id = auth.uid());
```

## التشغيل

### وضة التطوير:

```bash
npm run dev
```

### البناء للإنتاج:

```bash
npm run build
```

### معاينة الإنتاج:

```bash
npm run preview
```

## بيانات تجريبية

### حساب المدير:
- البريد: admin@example.com
- كلمة المرور: admin123

### حساب الموظف:
- البريد: user@example.com
- كلمة المرور: user123

## الهيكل التقني

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui
- **Backend**: Supabase (Auth + Database)
- **Charts**: Recharts
- **Export**: xlsx + jspdf

## الترخيص

جميع الحقوق محفوظة © 2025
=======
# phishing-awareness
>>>>>>> 31a21e1974500dd72f21344f11838b5e5a1d874d
