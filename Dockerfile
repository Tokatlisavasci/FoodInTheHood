FROM node:20-alpine

WORKDIR /app

COPY shita-multivendor-backend/package*.json ./
RUN npm install

COPY shita-multivendor-backend/ .
RUN npm run build

ENV NODE_ENV=production
EXPOSE 10000

CMD ["npm", "start"]