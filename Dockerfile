# Stage 1: Build
FROM node:16-alpine AS builder
WORKDIR /app
COPY src/ .
# No build steps needed for static files, just copying

# Stage 2: Serve with Nginx
FROM nginx:alpine
COPY --from=builder /app /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]