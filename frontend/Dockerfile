# ==========================================
# Base stage: Install dependencies
# ==========================================
FROM node:18-alpine AS base

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --legacy-peer-deps || npm install --legacy-peer-deps

# ==========================================
# Development stage
# ==========================================
FROM base AS development

EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

# ==========================================
# Production build stage
# ==========================================
FROM base AS builder

COPY . .
RUN npm run build

# ==========================================
# Production runtime stage: Nginx
# ==========================================
FROM nginx:alpine AS production

COPY --from=builder /app/dist /usr/share/nginx/html
# Custom Nginx configuration could be copied here to support SPA routing (React Router) if needed

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
