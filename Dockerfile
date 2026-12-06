# 1. Build stage
FROM node:22 AS build

WORKDIR /app

ENV NUXT_TELEMETRY_DISABLED=1

COPY package*.json yarn.lock* ./
COPY patches ./patches
RUN yarn install --frozen-lockfile --network-timeout 600000

COPY . .

ARG NUXT_ENV_BASE_URL=https://tornado.cp0x.com

# Optional RPC provider keys. Without them the UI uses keyless public RPCs
# (see rpcConfig.js). They are inlined into the client bundle by `yarn generate`.
ARG ANKR_KEY=
ARG INFURA_KEY=
ARG ALCHEMY_MAINNET_KEY=
ENV ANKR_KEY=$ANKR_KEY
ENV INFURA_KEY=$INFURA_KEY
ENV ALCHEMY_MAINNET_KEY=$ALCHEMY_MAINNET_KEY
ENV NUXT_ENV_BASE_URL=$NUXT_ENV_BASE_URL
ENV BASE_URL=$NUXT_ENV_BASE_URL
ENV NUXT_BASE_URL=$NUXT_ENV_BASE_URL
ENV NODE_ENV=production

RUN yarn build
RUN yarn generate

# 2. Runtime stage
FROM node:22 AS runtime

WORKDIR /app

# Ставим все зависимости (можно с --production, но лучше полностью)
COPY package*.json yarn.lock ./
COPY patches ./patches
RUN yarn install --frozen-lockfile --network-timeout 600000

# Копируем сборку
COPY --from=build /app/dist ./dist
COPY --from=build /app/.nuxt ./.nuxt
COPY --from=build /app/static ./static
COPY --from=build /app/nuxt.config.js ./

# Скрипты обновления кешей и их зависимости (нужны контейнеру cache-updater,
# который использует этот же образ — см. docker-compose.yml)
COPY --from=build /app/scripts ./scripts
COPY --from=build /app/abis ./abis
COPY --from=build /app/networkConfig.js /app/rpcConfig.js ./

ENV NODE_ENV=production
ENV NUXT_TELEMETRY_DISABLED=1
ENV HOST=0.0.0.0
ENV PORT=3000
ENV NUXT_ENV_BASE_URL=https://tornado.cp0x.com
ENV BASE_URL=https://tornado.cp0x.com
ENV NUXT_BASE_URL=https://tornado.cp0x.com

EXPOSE 3000

CMD ["yarn", "start"]
