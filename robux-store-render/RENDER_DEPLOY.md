# Deploy Robux Store to Render

## Important
- The web service can use Render Free. A free Render PostgreSQL database is temporary (check Render's current retention terms); use a persistent PostgreSQL provider for real customer/order data.
- Keep Robux distribution disabled unless you have verified the required distribution authorization and platform/provider terms.
- Never commit API keys or webhook secrets.

## Deploy
1. Push the contents of this folder to a GitHub repository.
2. In https://render.com choose **New + -> Blueprint** and connect the repository containing `render.yaml`.
3. Set `DATABASE_URL` in the Render service Environment to a PostgreSQL connection string reachable from Render.
4. Set `SHOULDCARE_API_KEY` only if/when the provider integration is authorized. Rotate the webhook secret previously shared in chat before configuring it.
5. Keep `SHOULDCARE_WEBHOOK_ENABLED=false` and `ROBUX_SALES_ENABLED=false` until official webhook signature documentation and distribution authorization are confirmed.
6. Deploy and open `/api/health`; it should return `ok: true`.

## Manual Web Service settings
- Runtime: Node
- Build: `npm install && npx prisma generate && npm run build`
- Start: `npm run start:render`
- Health check: `/api/health`
- Instance: Free

The Render start command runs `prisma db push` before Next.js starts. This is a simple MVP bootstrap. For production with valuable data, switch to reviewed Prisma migrations and backups. Render free web services may sleep after inactivity.
