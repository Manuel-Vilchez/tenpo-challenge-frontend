# -------- Etapa de build --------
FROM node:20-alpine AS build
WORKDIR /app

# Instalar dependencias
COPY package*.json ./
RUN npm ci

# Copiar código fuente
COPY . .

# Vite leerá VITE_API_BASE_URL desde .env
RUN npm run build

# -------- Etapa de runtime (Nginx) --------
FROM nginx:stable-alpine
WORKDIR /usr/share/nginx/html

# Copiamos el build de Vite
COPY --from=build /app/dist ./

# Creamos una config mínima de Nginx para que cualquier ruta sirva index.html
RUN printf 'server {\n\
    listen 80;\n\
    server_name _;\n\
    root /usr/share/nginx/html;\n\
    index index.html;\n\
\n\
    location / {\n\
        try_files $uri /index.html;\n\
    }\n\
}\n' > /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
