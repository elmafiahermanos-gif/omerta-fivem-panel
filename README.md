# Painel FiveM RP - OMERTA

Este é um painel inicial gratuito para Vercel + Supabase + GitHub.

## O que já vem pronto

- Tela de login
- Cadastro de primeiro usuário
- Ficha do membro no estilo da referência enviada
- Cadastro de membro
- Upload de foto de rosto, corpo inteiro e identidade
- Cadastro de veículo inicial
- Busca de membro
- Exportar PDF usando impressão do navegador
- Banco Supabase com tabelas de membros, veículos, casas, equipamentos e histórico

## Passo 1 - Criar o banco no Supabase

1. Entre no Supabase.
2. Abra seu projeto.
3. Vá em **SQL Editor**.
4. Clique em **New query**.
5. Copie o conteúdo do arquivo `supabase/schema.sql`.
6. Cole no SQL Editor.
7. Clique em **Run**.

## Passo 2 - Pegar as chaves do Supabase

1. No Supabase, vá em **Project Settings**.
2. Vá em **API**.
3. Copie:
   - Project URL
   - anon public key

## Passo 3 - Configurar no Vercel

No projeto da Vercel, entre em:

**Settings > Environment Variables**

Crie estas duas variáveis:

```txt
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
```

Cole os valores do Supabase nelas.

## Passo 4 - Rodar no computador, se quiser testar antes

Instale o Node.js, depois abra a pasta no terminal e rode:

```bash
npm install
npm run dev
```

Abra no navegador:

```txt
http://localhost:3000
```

## Passo 5 - Publicar gratuito

1. Envie esta pasta para um repositório no GitHub.
2. Na Vercel, clique em **Add New Project**.
3. Escolha o repositório.
4. Configure as variáveis do Supabase.
5. Clique em **Deploy**.

## Observação importante

Use este painel apenas para RP/ficção ou com autorização das pessoas envolvidas. Se for guardar fotos/documentos reais, o ideal é deixar o bucket privado e criar acesso mais restrito.
