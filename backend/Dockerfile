FROM node:22-alpine

WORKDIR /app

COPY package*.json .

RUN npm ci

COPY . .

RUN adduser --disabled-password appuser

USER appuser

EXPOSE 3001

CMD ["npm", "start"]
