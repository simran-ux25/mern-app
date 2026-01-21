# FROM node:22-alpine


# WORKDIR /app

# COPY package*.json ./
# RUN npm install

# COPY . .
# ENV HOST=0.0.0.0
# EXPOSE 5173
# CMD ["sh", "-c", "npm run dev -- --host 0.0.0.0"]

# -------- Stage 1: Build the React (Vite) app --------
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build


# -------- Stage 2: Serve with Nginx --------
FROM nginx:stable-alpine

# 👇 REMOVE default nginx config (important)
RUN rm /etc/nginx/conf.d/default.conf

# 👇 COPY your custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 👇 COPY Vite build output
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
