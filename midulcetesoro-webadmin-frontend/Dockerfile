# Build stage
FROM node:20-alpine AS build

WORKDIR /app

ARG VITE_API_URL=
ARG VITE_ENV=production

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_ENV=$VITE_ENV

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build:prod

# Serve stage
FROM nginx:alpine

COPY nginx.conf /etc/nginx/templates/default.conf.template
ENV NGINX_ENVSUBST_FILTER=MDT_BACKEND_URL MDT_BACKEND_URL=http://host.docker.internal:3001
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
