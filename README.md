# PintaOS

WebApp de orcamentos e ordens de servico para pintura residencial.

## Estado da V1

V1 funcional validada ate:

- autenticacao com Supabase;
- cadastros de clientes, categorias e servicos;
- configuracoes da empresa e logo;
- criacao de orcamentos com itens e calculo automatico;
- PDF de orcamento;
- conversao de orcamento aprovado em ordem de servico;
- atualizacao de status da OS;
- PDF da ordem de servico;
- compartilhamento simples por WhatsApp e e-mail via links preparados.

## Requisitos

- Node.js 20 ou superior;
- npm;
- projeto Supabase;
- conta Vercel para deploy.

## Variaveis de ambiente

Crie `.env.local` a partir de `.env.example` para rodar localmente.

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Variaveis:

- `NEXT_PUBLIC_SUPABASE_URL`: URL publica do projeto Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: chave anon/public do Supabase. Pode ir para o frontend desde que RLS esteja ativo.
- `SUPABASE_SERVICE_ROLE_KEY`: chave server-only para scripts locais de validacao. Nao usar em codigo client-side.
- `NEXT_PUBLIC_APP_URL`: URL base da aplicacao, usada nos redirects de e-mail do Supabase Auth.

Importante:

- `.env.local` esta no `.gitignore` e nao deve ser commitado.
- Nunca publique `SUPABASE_SERVICE_ROLE_KEY` em repositorio, log publico ou codigo do navegador.
- Na Vercel, configure as variaveis em Project Settings > Environment Variables.

## Configurar Supabase

1. Crie um projeto no Supabase.
2. Copie a Project URL para `NEXT_PUBLIC_SUPABASE_URL`.
3. Copie a anon public key para `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Copie a service role key apenas para ambiente seguro se for rodar scripts de validacao.
5. Execute a migration em `supabase/migrations/20260702160000_initial_pintaos_v1.sql`.
6. Confirme que RLS esta ativo nas tabelas criadas pela migration.
7. Confirme que o bucket `company-assets` existe e segue as politicas criadas pela migration.

### Supabase Auth

Em Authentication > URL Configuration:

- Site URL local: `http://localhost:3000`
- Site URL de producao: URL da Vercel ou dominio customizado

Adicione em Redirect URLs:

```txt
http://localhost:3000/dashboard
http://localhost:3000/login
https://SEU-DOMINIO/dashboard
https://SEU-DOMINIO/login
```

Substitua `https://SEU-DOMINIO` pela URL final da Vercel ou pelo dominio customizado.

O app usa:

- cadastro: redirect para `${NEXT_PUBLIC_APP_URL}/dashboard`;
- recuperacao de senha: redirect para `${NEXT_PUBLIC_APP_URL}/login`;
- middleware para proteger rotas internas e redirecionar usuarios autenticados para `/dashboard`.

## Rodar localmente

Instale dependencias:

```bash
npm install
```

Configure `.env.local`:

```bash
cp .env.example .env.local
```

No Windows PowerShell, se preferir:

```powershell
Copy-Item .env.example .env.local
```

Rode o servidor:

```bash
npm run dev
```

Acesse:

```txt
http://localhost:3000
```

## Validacao antes do deploy

```bash
npm run lint
npm run typecheck
npm run build
node scripts/test-quote-calculations.mjs
node scripts/test-phase2-backend.mjs
node scripts/test-phase3-company-settings.mjs
node scripts/test-phase4-clients.mjs
node scripts/test-phase5-services.mjs
node scripts/test-phase6-quotes.mjs
node scripts/test-phase8-work-orders.mjs
```

Os scripts com Supabase usam `.env.local` e criam dados temporarios de teste.

## Deploy na Vercel

1. Publique o projeto em um repositorio Git.
2. Na Vercel, escolha New Project e importe o repositorio.
3. Framework Preset: Next.js.
4. Build Command: `npm run build`.
5. Install Command: `npm install`.
6. Output Directory: deixe o padrao da Vercel para Next.js.
7. Configure as variaveis de ambiente:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`, somente se realmente necessario para scripts server-side privados
8. Defina `NEXT_PUBLIC_APP_URL` com a URL final de producao.
9. Atualize Supabase Auth com a URL de producao e redirects.
10. Rode o deploy.

## Checklist de deploy

- [ ] `npm run lint` passa sem prompt interativo.
- [ ] `npm run typecheck` passa.
- [ ] `npm run build` passa.
- [ ] `.env.example` contem todas as variaveis necessarias sem valores reais.
- [ ] `.env.local` esta ignorado pelo Git.
- [ ] Supabase migration foi aplicada.
- [ ] RLS esta ativo.
- [ ] Bucket `company-assets` existe.
- [ ] Supabase Auth Site URL aponta para a URL de producao.
- [ ] Supabase Auth Redirect URLs incluem `/dashboard` e `/login`.
- [ ] Vercel recebeu as variaveis de ambiente corretas.
- [ ] `NEXT_PUBLIC_APP_URL` em producao usa a URL final da Vercel ou dominio customizado.

## Observacoes de seguranca

- A chave anon/public depende das politicas RLS para limitar acesso por usuario.
- A chave service role ignora RLS e deve ficar apenas em ambiente server-side seguro.
- O projeto nao precisa de credenciais reais no repositorio.
