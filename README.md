# Alumni web

Static Next.js frontend. Use Node.js 24.15 or newer, `npm ci`, and copy `.env.example` to `.env.local` for development. Run `npm run dev` locally, `npm run check` for lint/types/security tests, and `npm run build` to emit `out/`.

The API must receive credentials through HttpOnly cookies; the shared fetch client sends cookies and the required CSRF header. Production should proxy `/api` on the web origin. Configure the canonical site URL before building. Fonts are local and the build generates CSP/static-host security headers.

`Dockerfile` and `nginx.conf.template` serve the exported site and proxy requests to an `api:5000` service. Set `TRUSTED_PROXY_CIDR` to the actual trusted HTTPS proxy address. Configure verified contribution details through the optional public environment variables; otherwise the UI shows no payment destinations.

The parent workspace README contains migration, deployment, administrator bootstrap, backup and monitoring instructions. This app also has its own GitHub Actions workflow.

School photography is served as local WebP files with responsive `srcset` sizes, so it works with the static export without an image server. Originals remain in `public/img`. After replacing an original, run `npm run images:prepare` to regenerate `public/img/optimized` and `src/lib/static-images.json`. The source mapping is in `scripts/prepare-images.cjs`. Avoid enlarging low-resolution originals; the generator caps variants at the source width.
