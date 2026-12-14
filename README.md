# v0-todo-app-design

This is a [Next.js](https://nextjs.org) project bootstrapped with [v0](https://v0.app).

## Built with v0

This repository is linked to a [v0](https://v0.app) project. You can continue developing by visiting the link below -- start new chats to make changes, and v0 will push commits directly to this repo. Every merge to `main` will automatically deploy.

[Continue working on v0 →](https://v0.app/chat/projects/prj_nNHgaB0NOECRw9LEgpksqDg9FN7R)

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Learn More

To learn more, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [v0 Documentation](https://v0.app/docs) - learn about v0 and how to use it.

<a href="https://v0.app/chat/api/kiro/clone/XafizadinovUsnatdin/v0-todo-app-design" alt="Open in Kiro"><img src="https://pdgvvgmkdvyeydso.public.blob.vercel-storage.com/open%20in%20kiro.svg?sanitize=true" /></a>

## Vercel va Supabase

1. Yangi Supabase bazasida `supabase/migrations/20261210000100_create_todos.sql` faylini SQL Editor orqali bajaring. Mavjud `todos` jadvali bo‘lsa, avval sxema, grant va RLS qoidalarini migratsiya bilan solishtiring.
2. Lokal ish uchun `.env.example` faylini `.env.local` nomi bilan nusxalang va Supabase URL hamda public anon key qiymatlarini kiriting. Vercel loyihasida ham shu ikki qiymatni Environment Variables bo‘limiga kiriting.
3. Next.js preset bilan deploy qiling. Supabase Auth URL Configuration bo‘limida Site URL sifatida Vercel bergan `https://<loyiha>.vercel.app` domenini, Redirect URLs ro‘yxatiga shu domenning `/auth/callback` manzilini kiriting. Lokal sinov uchun `http://localhost:3000/auth/callback` manzilini qo‘shing.

## Telegram tasks

The bot is linked from Profile using a one-time link. In a private chat, use
`/add Task title` or `/add YYYY-MM-DD Task title`. An omitted date uses today in
Asia/Tashkent. Use Profile to disconnect the Telegram account.

Deploy the Telegram migration first. Give the database role `todo_telegram` a
login password and store its TLS connection URL in the server environment as
`TELEGRAM_DATABASE_URL`. Store the webhook verification secret as
`TELEGRAM_WEBHOOK_SECRET`. Keep both values out of source control.

After BotFather rotates the bot token, call Telegram's `setWebhook` with the
new token, the existing webhook URL and the same verification secret.
The production webhook is
`https://mycalendartodo.vercel.app/api/integrations/telegram/webhook`.
The website does not need the bot token to answer webhook requests.
