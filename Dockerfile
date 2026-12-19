FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json .
RUN npm install --no-audit --no-fund
COPY apps ./apps
COPY server.ts vite.config.mjs ./
RUN npm run build
USER node
CMD ["node","server.ts"]
