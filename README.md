# Lexio

Conjugador de verbos em espanhol com comparação lado a lado em português, italiano, francês e inglês. Cada verbo vira uma ficha A4 paisagem, pronta para imprimir ou salvar em PDF.

O monorepo já separa o shell da aplicação (`apps/web`), a API (`apps/api`) e o contrato Zod (`packages/shared`), para receber outras ferramentas de texto depois.

## Requisitos

- Docker e Docker Compose
- Uma chave do Gemini só é necessária para verbos que ainda não estão no banco. `hacer`, `tener` e `ir` entram pelo seed.

## Subir o ambiente

```bash
cp .env.example .env
# Edite .env e preencha GEMINI_API_KEY se quiser gerar verbos novos.

docker compose up --build
```

- Web: http://localhost:5173
- API: http://localhost:3001
- Saúde: http://localhost:3001/health

Na subida, a API aplica o schema (`prisma db push`) e roda o seed. O seed regrava `hacer`, `tener` e `ir` com as fichas do repositório. Os demais verbos gerados pela IA permanecem no Postgres.

## Variáveis

| Variável | Uso |
| --- | --- |
| `DATABASE_URL` | Postgres. No Compose, o serviço `api` aponta para `postgres`. No host, use `localhost`. |
| `REDIS_URL` | Redis. No Compose, `redis://redis:6379`. |
| `GEMINI_API_KEY` | Chave da API Gemini. Vazia: só os verbos já salvos funcionam. |
| `GEMINI_MODEL` | Padrão `gemini-3.5-flash-lite`. |
| `PORT` | Porta da API. Padrão `3001`. |
| `REDIS_TTL_SECONDS` | TTL do cache. Padrão 30 dias. |
| `WEB_ORIGIN` | Origem liberada no CORS. |
| `VITE_API_URL` | URL da API vista pelo navegador. Padrão `http://localhost:3001`. |

## Comandos úteis

```bash
docker compose exec api npx prisma db push
docker compose exec api npx tsx prisma/seed.ts
npm test
npm run typecheck
```

Fora do Docker, suba só `postgres` e `redis` (`docker compose up postgres redis`) e rode `npm run dev:api` e `npm run dev:web` com o `.env` apontando para `localhost`.

## API

- `GET /health` — Postgres e Redis
- `GET /api/verbs` — infinitivo e traduções já salvos
- `GET /api/verbs/:infinitive` — ficha completa e `source`: `redis`, `postgres` ou `ai`
- `DELETE /api/verbs/:infinitive` — apaga banco e cache para gerar de novo

A leitura segue cache-aside: Redis, depois Postgres, depois Gemini com JSON validado por Zod. Termo que não é verbo em espanhol volta `422`.

## Ficha

A folha na tela mede 297×210 mm. Imprimir usa `window.print()` com `@page { size: A4 landscape; margin: 8mm; }`. A barra e os controles somem na impressão; o modo estudo tira o desfoque automaticamente.

## Testes

Vitest cobre a normalização do infinitivo, o schema Zod (incluindo o seed) e o fallback Redis → Postgres → IA mockada.
