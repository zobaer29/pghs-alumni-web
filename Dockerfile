FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_API_URL=
ARG NEXT_PUBLIC_BKASH_NUMBER=
ARG NEXT_PUBLIC_NAGAD_NUMBER=
ARG NEXT_PUBLIC_BANK_DETAILS=
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL NEXT_PUBLIC_BKASH_NUMBER=$NEXT_PUBLIC_BKASH_NUMBER NEXT_PUBLIC_NAGAD_NUMBER=$NEXT_PUBLIC_NAGAD_NUMBER NEXT_PUBLIC_BANK_DETAILS=$NEXT_PUBLIC_BANK_DETAILS
RUN npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY --from=build /app/out /usr/share/nginx/html
COPY --from=build /app/out/security-headers.conf /etc/nginx/security-headers.conf
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
ENV TRUSTED_PROXY_CIDR=127.0.0.1/32
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/
