# Usar una imagen base de Node.js LTS Alpine (más ligera)
FROM node:18-alpine

# Establecer el directorio de trabajo
WORKDIR /app

# Copiar package.json
COPY package.json ./

# Instalar dependencias
RUN npm install --omit=dev && npm cache clean --force

# Crear un usuario no-root por seguridad
RUN addgroup -g 1001 -S nodejs
RUN adduser -S appuser -u 1001

# Copiar el código de la aplicación
COPY server.js ./

# Cambiar ownership de los archivos
RUN chown -R appuser:nodejs /app
USER appuser

# Exponer el puerto
EXPOSE 3000

# Comando de salud para Docker
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) }).on('error', () => process.exit(1))"

# Comando para ejecutar la aplicación
CMD ["node", "server.js"]