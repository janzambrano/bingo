FROM node:20-alpine AS builder

WORKDIR /app

# Copiar dependencias de frontend y backend
COPY package.json package-lock.json ./
COPY backend/package.json backend/

# Instalar dependencias del frontend
RUN npm install --legacy-peer-deps

# Instalar dependencias del backend
WORKDIR /app/backend
RUN npm install --legacy-peer-deps

# Copiar todo el código fuente
WORKDIR /app
COPY . .

# Compilar frontend (Vite automáticamente copia la carpeta public/ dentro de dist/)
RUN npm run build

# Compilar backend
WORKDIR /app/backend
RUN npm run build

# --- Imagen final optimizada ---
FROM node:20-alpine

WORKDIR /app

# Copiar frontend compilado
COPY --from=builder /app/dist ./dist

# Copiar backend compilado y sus módulos
COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/backend/node_modules ./backend/node_modules
COPY --from=builder /app/backend/package.json ./backend/

WORKDIR /app/backend

# Variables de entorno por defecto
ENV PORT=3000
ENV NODE_ENV=production

EXPOSE 3000

# Iniciar el backend, el cual ahora sirve la API y el Frontend
CMD ["npm", "run", "start"]
