# ── Frontend (Vite + React) ──
# Multi-stage: build estático → servido por Nginx.

FROM node:20-alpine AS build
WORKDIR /app
# Las VITE_* se inyectan en build (se hornean en el bundle).
ARG VITE_BACKEND_URL=http://localhost:2024
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
