FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5000

# Using Node process manager or directly node server.js.
# For dev, we might use nodemon
CMD ["npm", "run", "dev"]
