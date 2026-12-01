# Mazen Ahmed Omar — Portfolio

A bilingual futuristic engineering portfolio built with Next.js, TypeScript, and Framer Motion.

## Requirements
- Node.js 20.9+ (Node 24 is fine)
- npm

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Enable the live multilingual AI assistant
The assistant UI and server endpoint are included. To make it answer with a live AI model:

1. Create an API key in the OpenAI developer platform.
2. Copy `.env.example` to `.env.local` in the project root.
3. Put your key in `.env.local` as `OPENAI_API_KEY=...`.
4. Keep the key private. Never put it in a `NEXT_PUBLIC_` variable or browser code.
5. Restart the dev server (`Ctrl+C`, then `npm run dev`).

The default model is `gpt-4o-mini`; change `OPENAI_MODEL` in `.env.local` if desired. API usage may incur charges according to the provider's pricing. The assistant supports English, Arabic Egyptian, Modern Standard Arabic, Gulf Arabic, Levantine Arabic, French, Spanish, German, and Turkish. It is instructed to answer only from verified portfolio facts and not invent credentials or achievements.

## Portfolio facts
The university is written as **Zagazig University** / **جامعة الزقازيق** only. Do not append “National” or “الأهلية”.

## Production
```bash
npm run build
npm run start
```
