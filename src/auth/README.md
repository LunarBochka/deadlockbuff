npx tsx watch ./server.ts

The API stores access and refresh tokens in HttpOnly cookies. The frontend origin
defaults to `http://localhost:3000`; set `FRONTEND_ORIGIN` to the exact frontend
origin when deploying. In production, set `NODE_ENV=production` so cookies use
the `Secure` attribute, and serve the API over HTTPS.