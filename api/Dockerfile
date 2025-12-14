FROM node:20-alpine
WORKDIR /app

COPY package.json ./
RUN npm install --production=false

COPY prisma ./prisma
COPY src ./src

EXPOSE 4000
CMD ["sh", "-c", "npx prisma generate && npx prisma db push && node src/index.js"]
