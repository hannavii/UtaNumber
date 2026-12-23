FROM node:24-bookworm-slim AS build
WORKDIR /project
COPY package*.json ./
RUN --mount=type=secret,id=ca if [ -s /run/secrets/ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca; fi && npm ci --no-audit
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build && npm prune --offline --omit=dev --no-audit

FROM node:24-bookworm-slim
WORKDIR /project
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /project/ ./
USER node
CMD ["node","node_modules/next/dist/bin/next","start","-H","0.0.0.0"]
