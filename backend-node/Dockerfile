FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

# In production we would normally run `npm run build` and run against dist/
# but since this uses ts-node for simplicity:
RUN npm install -g typescript ts-node

EXPOSE 3001

CMD ["ts-node", "server.ts"]
