# Andre Plotter · Agenda e gestão de serviços

Aplicativo web, pensado para o celular, que ajuda um profissional autônomo de plotagem a organizar serviços, horários e dinheiro.

## O problema

Os serviços eram combinados no boca a boca, sem anotação. Isso causava conflitos em agendamentos de clientes marcados no mesmo horário.

## Funcionalidades

- Cadastro rápido de serviços, com descrição e telefone opcionais
- Botão para chamar o cliente no WhatsApp
- Aviso de conflito de horário, considerando a duração de cada tipo de serviço
- Agenda do dia e calendário mensal
- Lista de entregas pendentes
- Edição, remarcação e conclusão de serviços
- Controle de sinal e valor que falta receber
- Registro de despesas e resumo mensal
- Login, com cada usuário vendo apenas os próprios dados
- Pode ser adicionado à tela inicial do celular

## Tecnologias

React, TypeScript, Vite, Tailwind CSS, Supabase (PostgreSQL e autenticação) e Cloudflare Workers.

## Como rodar

Você precisa do Node.js e de um projeto no [Supabase](https://supabase.com).

1. Clone e instale:

```bash
git clone https://github.com/Bruno-Martins071/app-gestao-andre-plotter.git
cd app-gestao-andre-plotter
npm install
```

2. No SQL Editor do Supabase, crie as tabelas:

```sql
create table servicos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users,
  tipo text not null,
  cliente text not null,
  descricao text not null default '',
  telefone text not null default '',
  data date not null,
  hora time,
  valor numeric(10,2) not null default 0,
  recebido numeric(10,2) not null default 0,
  feito boolean not null default false
);

create table despesas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users,
  categoria text not null,
  descricao text not null default '',
  valor numeric(10,2) not null,
  data date not null default current_date
);

alter table servicos enable row level security;
alter table despesas enable row level security;

create policy "dono" on servicos for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "dono" on despesas for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert, update, delete on servicos, despesas to authenticated;
```

3. Em **Authentication**, crie o usuário e desative o cadastro público.

4. Crie o arquivo `.env.local` na raiz:

```
VITE_SUPABASE_URL=sua_url
VITE_SUPABASE_PUBLISHABLE_KEY=sua_chave_publishable
```

5. Inicie:

```bash
npm run dev
```

## Publicação

Cada `push` na branch `main` publica automaticamente no Cloudflare. As duas variáveis acima precisam estar cadastradas nas variáveis de build.

## Próximos passos

- Exportar os dados como backup
- Configurar tipos de serviço e durações pela tela
- Testes automatizados

## Autor

[Bruno Martins](https://github.com/Bruno-Martins071) · [Portfólio](https://bruno-martins071.github.io)