# LinguaFlow 🌐

App de aprendizado de idiomas com autenticação, progresso salvo na nuvem e sistema Anki.

---

## Como rodar localmente

### 1. Instale as dependências
```bash
npm install
```

### 2. Configure o Supabase

#### 2a. Crie o projeto Supabase
- Acesse [supabase.com](https://supabase.com) e crie uma conta gratuita
- Clique em **New project**, dê um nome e aguarde criar

#### 2b. Crie a tabela de progresso
No painel do Supabase, vá em **SQL Editor** e execute:

```sql
-- Tabela de progresso dos usuários
create table public.progress (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null unique,
  data jsonb default '{}'::jsonb not null,
  updated_at timestamptz default now() not null
);

-- Segurança: cada usuário só acessa o próprio progresso
alter table public.progress enable row level security;

create policy "Usuário acessa próprio progresso"
  on public.progress
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

#### 2c. Copie as credenciais
No painel do Supabase vá em **Settings → API** e copie:
- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

#### 2d. Crie o arquivo .env.local
```bash
cp .env.example .env.local
```
Edite `.env.local` e cole os valores:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

### 3. Rode o projeto
```bash
npm run dev
```
Acesse: **http://localhost:3000**

---

## Como hospedar na Vercel

1. Suba o projeto para o GitHub
2. Importe no [vercel.com](https://vercel.com)
3. Em **Settings → Environment Variables**, adicione:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Clique em **Deploy**

---

## Funcionalidades

- ✅ Login e cadastro com e-mail/senha
- ✅ Recuperação de senha por e-mail
- ✅ Progresso salvo na nuvem (Supabase) — persiste em qualquer dispositivo
- ✅ Cache local (localStorage) para uso offline
- ✅ Sync automático após cada cartão avaliado
- ✅ Sistema Anki SRS (repetição espaçada)
- ✅ 5 idiomas com vocabulário + frases + gramática
- ✅ Explicação antes de cada tópico de gramática

---

## Onde ficam os dados de vocabulário

```
src/lib/data/
├── espanhol.ts   ← espanholWords + espanholPhrases
├── ingles.ts     ← inglêsWords + inglêsPhrases
├── frances.ts    ← francêsWords + francêsPhrases
├── italiano.ts   ← italienoWords + italianoPhrases
└── mandarim.ts   ← mandarimWords + mandarimPhrases
```

Para adicionar palavras, siga o padrão:
```ts
{
  word: 'palavra',
  phonetic: '/fonética/',
  translation: 'tradução em português',
  example: 'Frase de exemplo no idioma.',
  example_pt: 'Tradução da frase.',
  category: 'substantivo',
}
```
