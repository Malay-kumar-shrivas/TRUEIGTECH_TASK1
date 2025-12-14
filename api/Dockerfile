FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache openssl
COPY package.json ./
RUN npm install -omit=dev

COPY prisma ./prisma
COPY src ./src

EXPOSE 4000
CMD ["sh", "-c", "npx prisma generate && npx prisma db push && node src/index.js"]
