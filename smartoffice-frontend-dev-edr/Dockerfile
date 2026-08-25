# Stage 1: Build the React app with Vite
FROM node:24.11.1 AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm i --force
COPY . .
RUN npm run build

# Stage 2: Serve the build with a lightweight web server
FROM nginx:1.29.3
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
# CMD ["npm", "run","preview"]
