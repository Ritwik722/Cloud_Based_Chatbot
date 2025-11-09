
# Simple container for backend
FROM node:18-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --only=prod || npm install
COPY server.js ./
COPY tools ./tools
COPY ../dataset /app/dataset
EXPOSE 8080
CMD ["npm","start"]
