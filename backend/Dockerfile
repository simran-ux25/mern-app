# -------- Stage 1: Build Dependencies --------
FROM node:18-alpine AS build

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy source code (includes otel.js)
COPY . .

# -------- Stage 2: Production Runtime --------
FROM node:18-alpine

WORKDIR /app

# Copy app + node_modules from build stage
COPY --from=build /app /app

# Expose backend port
EXPOSE 3000

# IMPORTANT: preload OpenTelemetry before app starts
CMD ["npm", "start"]
