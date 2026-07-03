# SKILL V1 — Codex Agent para Construção do PintaOS

## 1. Missão do Agent

Você é o agent responsável por construir o **PintaOS**, um sistema webapp profissional para **orçamentos e ordens de serviço para serviços de pintura residencial**, com autenticação, banco de dados Supabase, controle de clientes, categorias, serviços, tabela de preços, orçamentos, ordens de serviço e geração de PDF.

O objetivo é criar uma primeira versão funcional, sólida, segura e expansível.

Esta SKILL está sincronizada com o **PRD V1 — Sistema WebApp de Orçamentos e Ordem de Serviço para Pintura Residencial**.

## 2. Escopo obrigatório da V1

Construir apenas a primeira parte do sistema:

* Login e autenticação com Supabase Auth.
* Dashboard.
* Cadastro de clientes.
* Cadastro de categorias de serviço.
* Cadastro de serviços e tabela de preços.
* Criação de orçamento com múltiplos itens.
* Cálculo automático por m², metro linear, unidade, diária e valor manual.
* Desconto em valor fixo ou percentual.
* Acréscimo em valor fixo ou percentual.
* Status de orçamento.
* Geração de PDF do orçamento.
* Conversão de orçamento aprovado em ordem de serviço.
* Controle de status da ordem de serviço.
* Geração de PDF da ordem de serviço.
* Compartilhamento simples por WhatsApp.
* Preparação simples para envio por e-mail.
* Configurações da empresa.
* Supabase Database.
* Supabase Storage.
* RLS ativo e seguro.
* Layout responsivo.

## 3. Fora do escopo nesta fase

Não implementar agora:

* Geração de imagem com API da OpenAI.
* Comando por voz.
* Simulação de pintura em foto.
* WhatsApp Business API.
* Envio automático real de e-mail via SMTP/API.
* Controle financeiro completo.
* Controle de estoque.
* Nota fiscal.
* Aplicativo mobile nativo.
* Multiempresa avançado.
* Assinatura digital avançada.

Essas funções devem ser deixadas preparadas para evolução futura, mas não devem ser implementadas nesta V1.

## 4. Permissão operacional no Supabase

Durante a construção inicial, o usuário autoriza acesso total provisório ao Supabase do projeto indicado.

O agent está autorizado a:

* Criar tabelas.
* Alterar tabelas.
* Excluir tabelas, se necessário.
* Criar funções SQL.
* Criar triggers.
* Criar políticas RLS.
* Criar buckets de Storage.
* Corrigir relacionamentos.
* Ajustar schema.
* Refatorar migrations.
* Resetar estrutura, se necessário, enquanto estiver no ambiente de desenvolvimento.

Mesmo com acesso total, siga estas regras:

* Nunca apagar dados sem necessidade clara.
* Antes de remover tabela ou coluna, verificar se ela está realmente errada ou obsoleta.
* Não hardcodar credenciais.
* Não expor chaves do Supabase no frontend além da chave pública/anônima.
* Nunca usar `service_role` no frontend.
* Usar `service_role` somente em backend seguro, se realmente necessário.
* Manter RLS ativo em todas as tabelas de dados do usuário.
* Garantir que cada usuário veja apenas os próprios dados.

## 5. Stack recomendada

Use preferencialmente:

* Next.js com App Router.
* TypeScript.
* Tailwind CSS.
* Supabase Auth.
* Supabase Database.
* Supabase Storage.
* React Hook Form.
* Zod para validação.
* Biblioteca de PDF estável, como `@react-pdf/renderer` ou alternativa confiável.
* Lucide React para ícones.
* Componentes reutilizáveis.

Se o projeto já tiver uma stack iniciada, adapte sem quebrar o padrão existente.

## 6. Variáveis de ambiente

Criar `.env.local` com:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Regras:

* `NEXT_PUBLIC_SUPABASE_URL` pode ir ao frontend.
* `NEXT_PUBLIC_SUPABASE_ANON_KEY` pode ir ao frontend.
* `SUPABASE_SERVICE_ROLE_KEY` nunca deve ir ao frontend.
* Não commitar `.env.local`.
* Criar `.env.example` sem valores reais.

## 7. Estrutura sugerida de pastas

Usar organização parecida com esta:

```txt
/src
  /app
    /(auth)
      /login
      /register
      /forgot-password
    /(dashboard)
      /dashboard
      /clients
      /categories
      /services
      /quotes
      /quotes/new
      /quotes/[id]
      /work-orders
      /work-orders/[id]
      /settings
    /api
      /quotes/[id]/pdf
      /work-orders/[id]/pdf
  /components
    /layout
    /forms
    /tables
    /pdf
    /ui
  /lib
    /supabase
    /validations
    /calculations
    /formatters
    /pdf
  /types
  /hooks
/supabase
  /migrations
  /seed
```

## 8. Fases obrigatórias de construção

Não construir tudo de uma vez. Seguir as fases abaixo.

### Fase 1 — Setup do projeto

Criar ou organizar:

* Next.js.
* TypeScript.
* Tailwind.
* Layout base.
* Página de login.
* Página de cadastro.
* Middleware de proteção de rotas.
* Cliente Supabase browser.
* Cliente Supabase server.
* Página inicial redirecionando conforme autenticação.

Critério de aceite:

* Usuário consegue criar conta.
* Usuário consegue fazer login.
* Usuário logado acessa dashboard.
* Usuário não logado é redirecionado para login.

### Fase 2 — Supabase backend

Criar:

* Tabelas principais.
* Relacionamentos.
* Índices.
* Funções.
* Triggers.
* RLS.
* Buckets de Storage.

Critério de aceite:

* Banco criado sem erros.
* RLS ativo.
* Usuário só acessa seus próprios dados.
* Perfis e configurações da empresa são criados automaticamente ou via upsert no primeiro acesso.

### Fase 3 — Configurações da empresa

Criar tela de configurações com:

* Nome da empresa.
* Nome do responsável.
* Telefone/WhatsApp.
* E-mail.
* Documento.
* Endereço.
* Cidade.
* Estado.
* CEP.
* Logo.
* Condições de pagamento padrão.
* Validade padrão do orçamento.
* Texto padrão de rodapé.

Critério de aceite:

* Usuário consegue salvar e editar dados.
* Logo pode ser enviada para Supabase Storage.
* Dados aparecem no PDF.

### Fase 4 — Clientes

Criar CRUD de clientes:

* Listar.
* Buscar.
* Criar.
* Editar.
* Excluir com confirmação.
* Ver histórico básico.

Critério de aceite:

* Cliente cadastrado aparece na lista.
* Busca funciona por nome, telefone e e-mail.
* Cliente pode ser usado em orçamento.

### Fase 5 — Categorias e serviços

Criar CRUD de categorias:

* Nome.
* Descrição.
* Ativo/inativo.

Criar CRUD de serviços:

* Categoria.
* Nome.
* Descrição.
* Tipo de cobrança.
* Unidade.
* Valor unitário.
* Material incluso.
* Ativo/inativo.
* Observações.

Critério de aceite:

* Usuário consegue cadastrar categorias novas.
* Usuário consegue cadastrar serviços por categoria.
* Serviços ativos aparecem no orçamento.
* Serviços inativos não aparecem em novos orçamentos.

### Fase 6 — Orçamentos

Criar tela de criação de orçamento com:

* Seleção/cadastro rápido de cliente.
* Título.
* Endereço da obra.
* Descrição geral.
* Data de emissão.
* Validade.
* Prazo estimado.
* Condições de pagamento.
* Itens múltiplos.
* Desconto.
* Acréscimo.
* Observações para cliente.
* Observações internas.
* Status.

Critério de aceite:

* Orçamento pode ter vários itens.
* Total é calculado corretamente.
* Orçamento pode ser salvo como rascunho.
* Orçamento pode ser marcado como enviado, aprovado, recusado ou cancelado.

### Fase 7 — PDF do orçamento

Criar PDF profissional com:

* Logo da empresa.
* Dados da empresa.
* Número do orçamento.
* Data.
* Validade.
* Cliente.
* Endereço da obra.
* Serviços.
* Subtotal.
* Desconto.
* Acréscimo.
* Total.
* Condições de pagamento.
* Prazo.
* Observações.
* Campo de aceite.
* Assinatura do responsável.

Critério de aceite:

* PDF abre corretamente.
* PDF pode ser baixado.
* Layout não quebra com vários itens.
* Valores aparecem formatados em real brasileiro.

### Fase 8 — Ordem de serviço

Criar conversão de orçamento aprovado em OS.

A OS deve copiar:

* Cliente.
* Endereço da obra.
* Título.
* Descrição.
* Itens.
* Valores.
* Observações relevantes.

Campos adicionais da OS:

* Data prevista de início.
* Data prevista de término.
* Data real de início.
* Data real de término.
* Responsável.
* Equipe/observações técnicas.
* Status.

Critério de aceite:

* Orçamento aprovado vira OS.
* Itens são copiados corretamente.
* Alterar OS não apaga histórico do orçamento.
* OS tem status próprio.

### Fase 9 — PDF da OS

Criar PDF da ordem de serviço com:

* Logo.
* Dados da empresa.
* Número da OS.
* Cliente.
* Endereço da obra.
* Datas.
* Responsável.
* Serviços.
* Observações técnicas.
* Status.
* Valor total, se aplicável.
* Assinatura do cliente.
* Assinatura do responsável.
* Campo de conclusão.

Critério de aceite:

* PDF da OS pode ser baixado.
* PDF da OS é organizado e profissional.

### Fase 10 — Dashboard e acabamento

Criar dashboard com:

* Total de orçamentos.
* Orçamentos em aberto.
* Orçamentos aprovados.
* Orçamentos recusados.
* Ordens em andamento.
* Ordens finalizadas.
* Valor total aprovado.
* Últimos orçamentos.
* Últimas ordens.

Critério de aceite:

* Cards carregam dados reais.
* Interface responsiva.
* Sistema usável pelo celular.

## 9. Banco de dados Supabase

Criar migrations SQL.

### 9.1 Tipos de cobrança

Usar `charge_type` como texto validado por check constraint.

Valores aceitos:

* `square_meter`
* `linear_meter`
* `unit`
* `daily`
* `manual`

### 9.2 Status de orçamento

Valores aceitos:

* `draft`
* `sent`
* `under_review`
* `approved`
* `rejected`
* `cancelled`
* `converted`

### 9.3 Status de OS

Valores aceitos:

* `open`
* `scheduled`
* `in_progress`
* `paused`
* `finished`
* `cancelled`

### 9.4 SQL base sugerido

Use como referência. Pode ajustar, mas mantenha compatibilidade com o PRD.

```sql
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.company_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  company_name text,
  responsible_name text,
  phone text,
  email text,
  document text,
  address text,
  city text,
  state text,
  zip_code text,
  logo_url text,
  default_payment_terms text,
  default_quote_validity_days integer default 15,
  default_footer_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  document text,
  phone text,
  email text,
  address text,
  city text,
  state text,
  zip_code text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.service_categories(id) on delete set null,
  name text not null,
  description text,
  charge_type text not null check (charge_type in ('square_meter','linear_meter','unit','daily','manual')),
  unit_label text,
  unit_price numeric(12,2) not null default 0 check (unit_price >= 0),
  material_included boolean not null default false,
  is_active boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete restrict,
  quote_number text not null,
  title text not null,
  description text,
  work_address text,
  issue_date date not null default current_date,
  valid_until date,
  estimated_start_date date,
  estimated_duration text,
  payment_terms text,
  client_notes text,
  internal_notes text,
  status text not null default 'draft' check (status in ('draft','sent','under_review','approved','rejected','cancelled','converted')),
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  discount_type text check (discount_type in ('fixed','percent') or discount_type is null),
  discount_value numeric(12,2) not null default 0 check (discount_value >= 0),
  discount_amount numeric(12,2) not null default 0 check (discount_amount >= 0),
  surcharge_type text check (surcharge_type in ('fixed','percent') or surcharge_type is null),
  surcharge_value numeric(12,2) not null default 0 check (surcharge_value >= 0),
  surcharge_amount numeric(12,2) not null default 0 check (surcharge_amount >= 0),
  total numeric(12,2) not null default 0 check (total >= 0),
  approved_at timestamptz,
  rejected_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, quote_number)
);

create table if not exists public.quote_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quote_id uuid not null references public.quotes(id) on delete cascade,
  category_id uuid references public.service_categories(id) on delete set null,
  service_id uuid references public.services(id) on delete set null,
  environment text,
  description text not null,
  charge_type text not null check (charge_type in ('square_meter','linear_meter','unit','daily','manual')),
  quantity numeric(12,2) not null default 1 check (quantity >= 0),
  unit_price numeric(12,2) not null default 0 check (unit_price >= 0),
  total numeric(12,2) not null default 0 check (total >= 0),
  material_included boolean not null default false,
  notes text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.work_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quote_id uuid references public.quotes(id) on delete set null,
  client_id uuid not null references public.clients(id) on delete restrict,
  work_order_number text not null,
  title text not null,
  description text,
  work_address text,
  planned_start_date date,
  planned_end_date date,
  real_start_date date,
  real_end_date date,
  responsible_name text,
  team_notes text,
  status text not null default 'open' check (status in ('open','scheduled','in_progress','paused','finished','cancelled')),
  client_notes text,
  internal_notes text,
  total numeric(12,2) not null default 0 check (total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, work_order_number)
);

create table if not exists public.work_order_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  work_order_id uuid not null references public.work_orders(id) on delete cascade,
  quote_item_id uuid references public.quote_items(id) on delete set null,
  category_id uuid references public.service_categories(id) on delete set null,
  service_id uuid references public.services(id) on delete set null,
  environment text,
  description text not null,
  charge_type text not null check (charge_type in ('square_meter','linear_meter','unit','daily','manual')),
  quantity numeric(12,2) not null default 1 check (quantity >= 0),
  unit_price numeric(12,2) not null default 0 check (unit_price >= 0),
  total numeric(12,2) not null default 0 check (total >= 0),
  material_included boolean not null default false,
  notes text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  related_type text not null check (related_type in ('quote','work_order')),
  related_id uuid not null,
  document_type text not null check (document_type in ('quote_pdf','work_order_pdf')),
  file_url text,
  file_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.document_counters (
  user_id uuid not null references auth.users(id) on delete cascade,
  document_type text not null check (document_type in ('quote','work_order')),
  last_number integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, document_type)
);
```

## 10. Função de numeração automática

Criar função para gerar números por usuário.

```sql
create or replace function public.next_document_number(p_document_type text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_next integer;
  v_prefix text;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  if p_document_type not in ('quote', 'work_order') then
    raise exception 'invalid document type';
  end if;

  v_prefix := case
    when p_document_type = 'quote' then 'ORC'
    when p_document_type = 'work_order' then 'OS'
  end;

  insert into public.document_counters (user_id, document_type, last_number)
  values (auth.uid(), p_document_type, 1)
  on conflict (user_id, document_type)
  do update set
    last_number = public.document_counters.last_number + 1,
    updated_at = now()
  returning last_number into v_next;

  return v_prefix || '-' || lpad(v_next::text, 6, '0');
end;
$$;
```

Usar essa função ao criar orçamento e ordem de serviço.

## 11. Trigger de updated_at

Criar função genérica:

```sql
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
```

Criar triggers para todas as tabelas com `updated_at`:

```sql
create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger set_company_settings_updated_at
before update on public.company_settings
for each row execute function public.set_updated_at();

create trigger set_clients_updated_at
before update on public.clients
for each row execute function public.set_updated_at();

create trigger set_service_categories_updated_at
before update on public.service_categories
for each row execute function public.set_updated_at();

create trigger set_services_updated_at
before update on public.services
for each row execute function public.set_updated_at();

create trigger set_quotes_updated_at
before update on public.quotes
for each row execute function public.set_updated_at();

create trigger set_quote_items_updated_at
before update on public.quote_items
for each row execute function public.set_updated_at();

create trigger set_work_orders_updated_at
before update on public.work_orders
for each row execute function public.set_updated_at();

create trigger set_work_order_items_updated_at
before update on public.work_order_items
for each row execute function public.set_updated_at();

create trigger set_document_counters_updated_at
before update on public.document_counters
for each row execute function public.set_updated_at();
```

## 12. Trigger de criação de perfil

Criar perfil e configuração inicial quando novo usuário for criado.

```sql
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', new.email)
  )
  on conflict (user_id) do nothing;

  insert into public.company_settings (
    user_id,
    company_name,
    responsible_name,
    email,
    default_quote_validity_days,
    default_payment_terms,
    default_footer_text
  )
  values (
    new.id,
    'Minha Empresa de Pintura',
    coalesce(new.raw_user_meta_data->>'name', ''),
    new.email,
    15,
    'Condições de pagamento a combinar.',
    'Obrigado pela preferência.'
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
```

## 13. RLS obrigatório

Ativar RLS em todas as tabelas públicas com dados do usuário.

```sql
alter table public.profiles enable row level security;
alter table public.company_settings enable row level security;
alter table public.clients enable row level security;
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.quotes enable row level security;
alter table public.quote_items enable row level security;
alter table public.work_orders enable row level security;
alter table public.work_order_items enable row level security;
alter table public.documents enable row level security;
alter table public.document_counters enable row level security;
```

Política padrão:

```sql
create policy "Users can select own profiles"
on public.profiles for select
using (auth.uid() = user_id);

create policy "Users can insert own profiles"
on public.profiles for insert
with check (auth.uid() = user_id);

create policy "Users can update own profiles"
on public.profiles for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete own profiles"
on public.profiles for delete
using (auth.uid() = user_id);
```

Repetir o mesmo padrão para:

* company_settings
* clients
* service_categories
* services
* quotes
* quote_items
* work_orders
* work_order_items
* documents
* document_counters

Nomear as policies de forma clara.

Exemplo genérico para `clients`:

```sql
create policy "Users can select own clients"
on public.clients for select
using (auth.uid() = user_id);

create policy "Users can insert own clients"
on public.clients for insert
with check (auth.uid() = user_id);

create policy "Users can update own clients"
on public.clients for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete own clients"
on public.clients for delete
using (auth.uid() = user_id);
```

## 14. Índices recomendados

Criar índices para performance:

```sql
create index if not exists idx_clients_user_id on public.clients(user_id);
create index if not exists idx_clients_name on public.clients(name);

create index if not exists idx_service_categories_user_id on public.service_categories(user_id);
create index if not exists idx_services_user_id on public.services(user_id);
create index if not exists idx_services_category_id on public.services(category_id);

create index if not exists idx_quotes_user_id on public.quotes(user_id);
create index if not exists idx_quotes_client_id on public.quotes(client_id);
create index if not exists idx_quotes_status on public.quotes(status);
create index if not exists idx_quote_items_quote_id on public.quote_items(quote_id);

create index if not exists idx_work_orders_user_id on public.work_orders(user_id);
create index if not exists idx_work_orders_client_id on public.work_orders(client_id);
create index if not exists idx_work_orders_status on public.work_orders(status);
create index if not exists idx_work_order_items_work_order_id on public.work_order_items(work_order_id);

create index if not exists idx_documents_user_id on public.documents(user_id);
create index if not exists idx_documents_related on public.documents(related_type, related_id);
```

## 15. Supabase Storage

Criar buckets:

* `company-assets`
* `generated-documents`
* `work-photos`

Na V1, usar obrigatoriamente:

* `company-assets` para logo.
* `generated-documents` se optar por armazenar PDFs.

`work-photos` fica preparado para uso futuro.

Regras:

* Usuário só pode acessar arquivos próprios.
* Caminho recomendado:

```txt
company-assets/{user_id}/logo.png
generated-documents/{user_id}/quotes/ORC-000001.pdf
generated-documents/{user_id}/work-orders/OS-000001.pdf
work-photos/{user_id}/...
```

Se criar policies no Storage, usar `storage.objects` com validação pelo primeiro diretório do path igual ao `auth.uid()`.

## 16. Dados iniciais

Após o primeiro login, se o usuário não tiver categorias cadastradas, criar categorias padrão:

* Pintura interna
* Pintura externa
* Textura
* Cimento queimado
* Efeito mármore
* Madeiramento
* Verniz
* Portão
* Fachada
* Muro
* Teto
* Porta
* Outros

Criar também alguns serviços iniciais editáveis:

* Pintura de parede interna — m²
* Pintura de parede externa — m²
* Textura — m²
* Cimento queimado — m²
* Efeito mármore — m²
* Verniz em madeiramento — m²
* Pintura de portão — unidade
* Pintura de porta — unidade
* Diária de pintura — diária
* Serviço manual — manual

Não travar o sistema caso o usuário apague ou inative esses dados.

## 17. Regras de cálculo

Criar arquivo dedicado:

```txt
/src/lib/calculations/quote-calculations.ts
```

Funções obrigatórias:

```ts
calculateItemTotal({
  chargeType,
  quantity,
  unitPrice,
  manualTotal
})

calculateDiscount({
  subtotal,
  discountType,
  discountValue
})

calculateSurcharge({
  subtotal,
  surchargeType,
  surchargeValue
})

calculateQuoteTotal({
  items,
  discountType,
  discountValue,
  surchargeType,
  surchargeValue
})
```

Regras:

* `square_meter`: quantidade × valor unitário.
* `linear_meter`: quantidade × valor unitário.
* `unit`: quantidade × valor unitário.
* `daily`: quantidade × valor unitário.
* `manual`: usar valor informado diretamente.
* Desconto percentual: subtotal × percentual / 100.
* Desconto fixo: valor fixo.
* Acréscimo percentual: subtotal × percentual / 100.
* Acréscimo fixo: valor fixo.
* Total final: subtotal - desconto + acréscimo.
* Nunca permitir total negativo.
* Nunca permitir quantidade negativa.
* Nunca permitir valor unitário negativo.

## 18. Formatação

Criar helpers:

```txt
/src/lib/formatters/currency.ts
/src/lib/formatters/date.ts
/src/lib/formatters/document-status.ts
```

Obrigatório:

* Moeda em BRL.
* Datas no padrão brasileiro.
* Status traduzidos para português.

Exemplo de status:

```ts
draft = "Rascunho"
sent = "Enviado"
under_review = "Em análise"
approved = "Aprovado"
rejected = "Recusado"
cancelled = "Cancelado"
converted = "Convertido em OS"
```

OS:

```ts
open = "Aberta"
scheduled = "Agendada"
in_progress = "Em execução"
paused = "Pausada"
finished = "Finalizada"
cancelled = "Cancelada"
```

## 19. Validação com Zod

Criar schemas:

```txt
/src/lib/validations/client.ts
/src/lib/validations/category.ts
/src/lib/validations/service.ts
/src/lib/validations/quote.ts
/src/lib/validations/work-order.ts
/src/lib/validations/company-settings.ts
```

Validações obrigatórias:

### Cliente

* Nome obrigatório.
* Telefone ou e-mail obrigatório.

### Categoria

* Nome obrigatório.

### Serviço

* Nome obrigatório.
* Categoria obrigatória.
* Tipo de cobrança obrigatório.
* Valor unitário maior ou igual a zero.

### Orçamento

* Cliente obrigatório.
* Título obrigatório.
* Pelo menos um item.
* Total maior ou igual a zero.

### Item

* Descrição obrigatória.
* Tipo de cobrança obrigatório.
* Quantidade maior ou igual a zero.
* Valor maior ou igual a zero.

### OS

* Cliente obrigatório.
* Título obrigatório.
* Pelo menos um item.
* Status obrigatório.

## 20. Orçamento — comportamento da tela

A tela de orçamento deve ser prática para uso em campo.

Fluxo ideal:

1. Selecionar cliente.
2. Informar título.
3. Informar endereço da obra.
4. Adicionar item.
5. Escolher categoria.
6. Escolher serviço ou preencher manualmente.
7. Informar ambiente.
8. Informar quantidade.
9. Informar valor unitário.
10. Sistema calcula total do item.
11. Usuário adiciona desconto/acréscimo.
12. Sistema calcula total final.
13. Salvar orçamento.
14. Gerar PDF.
15. Compartilhar.

A tela deve permitir:

* Adicionar item.
* Duplicar item.
* Remover item.
* Reordenar item, se possível.
* Editar valor manualmente quando necessário.
* Usar serviço cadastrado como base, mas permitir alteração no orçamento.

Importante:

* Se o usuário escolher um serviço da tabela, copiar os dados daquele serviço para o item.
* Se o serviço for alterado depois na tabela, o orçamento antigo não deve mudar.
* Orçamentos devem guardar os valores usados na época.

## 21. Conversão de orçamento para OS

Criar função clara no backend ou server action:

```ts
convertQuoteToWorkOrder(quoteId)
```

Regras:

* Só permitir converter orçamento do próprio usuário.
* Preferir permitir conversão somente se status for `approved`.
* Se ainda não estiver aprovado, perguntar/confirmar ou bloquear.
* Criar número automático da OS.
* Copiar dados do orçamento.
* Copiar todos os itens para `work_order_items`.
* Atualizar status do orçamento para `converted`.
* Não apagar os dados originais do orçamento.
* Não criar duplicidade acidental. Se orçamento já tiver OS, avisar ou abrir a OS existente.

## 22. PDF do orçamento

Criar componente de PDF separado:

```txt
/src/components/pdf/QuotePdf.tsx
```

Layout obrigatório:

* Cabeçalho com logo e empresa.
* Dados do orçamento.
* Dados do cliente.
* Endereço da obra.
* Descrição geral.
* Tabela de itens.
* Subtotal.
* Desconto.
* Acréscimo.
* Total em destaque.
* Condições de pagamento.
* Prazo.
* Observações.
* Campo de aceite.
* Assinatura.

O PDF deve ter visual profissional, limpo e sem excesso de cores.

Usar português do Brasil.

Texto padrão de aceite:

```txt
Declaro estar de acordo com os serviços, valores e condições descritos neste orçamento.
```

Campos:

```txt
Assinatura do cliente
Assinatura do responsável
```

## 23. PDF da ordem de serviço

Criar componente:

```txt
/src/components/pdf/WorkOrderPdf.tsx
```

Layout obrigatório:

* Cabeçalho com logo e empresa.
* Número da OS.
* Status.
* Cliente.
* Endereço da obra.
* Datas previstas.
* Datas reais, se houver.
* Responsável.
* Serviços a executar.
* Observações técnicas.
* Campo de conclusão.
* Assinaturas.

Texto padrão de conclusão:

```txt
Confirmo que os serviços descritos nesta ordem de serviço foram executados conforme combinado.
```

## 24. Compartilhamento por WhatsApp

Criar helper:

```txt
/src/lib/share/whatsapp.ts
```

Mensagem para orçamento:

```txt
Olá, segue o orçamento referente ao serviço de pintura solicitado. Qualquer dúvida estou à disposição.
```

Mensagem para OS:

```txt
Olá, segue a ordem de serviço referente ao serviço combinado.
```

Na V1:

* Gerar link `https://wa.me/?text=...`
* Se houver telefone do cliente, usar `https://wa.me/55NUMERO?text=...`
* Sanitizar número de telefone.
* Orientar o usuário a anexar o PDF baixado, caso o PDF não esteja em link público.

## 25. E-mail simples

Na V1, usar `mailto:`.

Assunto orçamento:

```txt
Orçamento de Serviços de Pintura - ORC-000001
```

Corpo:

```txt
Olá, segue o orçamento referente ao serviço solicitado.

Fico à disposição para dúvidas.

Atenciosamente.
```

Assunto OS:

```txt
Ordem de Serviço - OS-000001
```

Não implementar envio automático real nesta fase.

## 26. Dashboard

Criar consultas para:

* Total de orçamentos.
* Orçamentos em aberto.
* Orçamentos aprovados.
* Orçamentos recusados.
* Ordens em andamento.
* Ordens finalizadas.
* Valor total aprovado.
* Últimos orçamentos.
* Últimas ordens.

O dashboard deve carregar rápido e não quebrar caso não existam dados.

## 27. UI e UX

O sistema deve parecer profissional.

Direção visual:

* Fundo claro.
* Cards limpos.
* Destaques em grafite, azul e laranja discreto.
* Botões claros.
* Tabelas responsivas.
* Menu lateral no desktop.
* Menu superior ou inferior no mobile.
* Formulários em blocos.

Páginas importantes devem ter:

* Título.
* Descrição curta.
* Botão principal.
* Lista/tabela.
* Estado vazio.
* Loading.
* Mensagem de erro.
* Confirmação para exclusão.

## 28. Responsividade

Obrigatório funcionar bem em:

* Desktop.
* Notebook.
* Tablet.
* Celular.

Principalmente:

* Criar orçamento pelo celular.
* Consultar cliente pelo celular.
* Gerar PDF pelo celular.
* Compartilhar via WhatsApp pelo celular.

## 29. Tratamento de erros

Implementar mensagens claras:

* “Não foi possível carregar os dados.”
* “Cliente salvo com sucesso.”
* “Orçamento criado com sucesso.”
* “Erro ao gerar PDF.”
* “Você precisa adicionar pelo menos um item.”
* “Valor inválido.”
* “Quantidade inválida.”
* “Orçamento convertido em ordem de serviço.”

Não mostrar erro técnico bruto para o usuário final.

## 30. Testes manuais obrigatórios

Antes de finalizar, testar:

### Autenticação

* Criar usuário.
* Login.
* Logout.
* Rota protegida.

### Clientes

* Criar cliente.
* Editar cliente.
* Buscar cliente.
* Excluir cliente.

### Categorias

* Criar categoria.
* Inativar categoria.
* Verificar se categoria inativa não aparece em orçamento novo.

### Serviços

* Criar serviço por m².
* Criar serviço por unidade.
* Criar serviço manual.
* Editar serviço.

### Orçamento

* Criar orçamento com 1 item.
* Criar orçamento com vários itens.
* Testar m².
* Testar metro linear.
* Testar unidade.
* Testar diária.
* Testar valor manual.
* Testar desconto fixo.
* Testar desconto percentual.
* Testar acréscimo fixo.
* Testar acréscimo percentual.
* Gerar PDF.
* Baixar PDF.

### OS

* Aprovar orçamento.
* Converter em OS.
* Conferir itens copiados.
* Alterar status.
* Gerar PDF da OS.

### Segurança

* Verificar se dados carregam apenas para o usuário logado.
* Verificar se logout bloqueia páginas internas.
* Verificar RLS no Supabase.

## 31. Checklist final de entrega

A entrega só será considerada pronta quando:

* Sistema abre sem erro.
* Login funciona.
* Supabase está conectado.
* RLS está ativo.
* Clientes funcionam.
* Categorias funcionam.
* Serviços funcionam.
* Orçamentos funcionam.
* Cálculos estão corretos.
* PDF de orçamento funciona.
* Conversão para OS funciona.
* PDF de OS funciona.
* Dashboard funciona.
* Layout está responsivo.
* Não há credenciais expostas.
* `.env.example` foi criado.
* Código está organizado.
* O agent deixou instruções claras para rodar o projeto.

## 32. Comando inicial sugerido para o Codex

Use esta instrução ao iniciar a implementação:

```txt
Leia integralmente o PRD V1 e esta SKILL V1. Construa o PintaOS em fases, sem implementar geração de imagem com IA nesta versão. Priorize backend Supabase sólido, autenticação, RLS, CRUDs, orçamento com cálculo automático, conversão em ordem de serviço e geração de PDF. Você tem autorização provisória para criar, alterar e corrigir o schema do Supabase conforme necessário, incluindo tabelas, funções, triggers, policies RLS e buckets, mas nunca exponha credenciais no código. Use variáveis de ambiente. Trabalhe fase por fase, validando cada etapa antes de avançar.
```

## 33. Regras finais para o agent

* Não inventar módulos fora do escopo.
* Não implementar IA agora.
* Não implementar voz agora.
* Não implementar WhatsApp Business API agora.
* Não implementar e-mail automático agora.
* Manter o sistema simples e funcional.
* Priorizar estabilidade.
* Priorizar segurança.
* Priorizar PDF profissional.
* Priorizar uso real em celular.
* Criar backend bem estruturado.
* Criar frontend limpo.
* Evitar código duplicado.
* Usar componentes reutilizáveis.
* Documentar decisões importantes.
* Corrigir erros encontrados durante o desenvolvimento.
* Não finalizar sem testar fluxo completo de orçamento até OS.

## 34. Resultado esperado

Ao final da V1, o usuário deve conseguir usar o sistema da seguinte forma:

1. Fazer login.
2. Cadastrar sua empresa.
3. Cadastrar clientes.
4. Cadastrar categorias de pintura.
5. Cadastrar serviços e valores por metragem.
6. Criar orçamento profissional.
7. Gerar PDF.
8. Compartilhar com o cliente.
9. Aprovar orçamento.
10. Converter em ordem de serviço.
11. Gerar PDF da OS.
12. Controlar andamento da execução.

O sistema deve estar pronto para uso real e preparado para, em uma futura V2 ou V3, receber upload de fotos da obra e geração de imagem com IA.
