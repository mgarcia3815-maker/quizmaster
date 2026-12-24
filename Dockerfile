FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json .npmrc ./
RUN npm ci --omit=dev
COPY . .
RUN mkdir datos && chown node datos
ENV DB_RUTA=/app/datos/quizmaster.db
USER node
EXPOSE 3000
CMD ["node", "server.js"]
