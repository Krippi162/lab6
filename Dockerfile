FROM node:22-alpine

WORKDIR /app

# Спочатку лише package*.json — шар із залежностями кешується
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY openapi.yaml ./

ENV NODE_ENV=production
EXPOSE 3000
USER node

CMD ["node", "src/server.js"]
