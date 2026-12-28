FROM node:22-alpine AS builder

WORKDIR /app
ENV NODE_OPTIONS=--openssl-legacy-provider

COPY package*.json .

RUN npm ci

COPY . .

RUN npm run build

FROM node:22-alpine AS runner

WORKDIR /app

RUN npm install --global serve@14.2.8

COPY --from=builder --chown=node:node /app/build ./build
USER node

EXPOSE 4000

CMD ["serve", "-s", "build", "-l", "4000"]
