FROM node:alpine

WORKDIR /app

COPY package.json .
RUN npm install

COPY . .

# This container runs once, seeds the DB, then exits.
CMD ["node", "seed.js"]
