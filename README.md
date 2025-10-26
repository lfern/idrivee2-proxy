# IDrive E2 File Proxy Server

Un servidor proxy ultra sencillo para servir archivos almacenados en un bucket de IDrive E2 (compatible con S3).

## Características

- ✅ Servidor web minimalista con Express.js
- ✅ Compatible con IDrive E2 (protocolo S3)
- ✅ Containerizado con Docker
- ✅ Fácil configuración con variables de entorno
- ✅ Health check incluido
- ✅ Logging de requests
- ✅ Manejo de errores robusto
- ✅ Caching headers configurados

## Instalación y Uso

### 1. Configuración

Copia el archivo de ejemplo de variables de entorno:

```bash
cp .env.example .env
```

Edita el archivo `.env` con tus credenciales de IDrive E2:

```env
S3_ENDPOINT=https://cloudstorage.idrivee2.com
AWS_ACCESS_KEY_ID=tu_access_key
AWS_SECRET_ACCESS_KEY=tu_secret_key
S3_BUCKET_NAME=tu_bucket
AWS_REGION=us-east-1
```

### 2. Ejecutar con Docker Compose

```bash
docker-compose up -d
```

El servidor estará disponible en `http://localhost:3000`

### 3. Endpoints Disponibles

#### Descargar archivo por ID (path parameter)
```
GET /file/{fileId}
```

Ejemplo:
```bash
curl http://localhost:3000/file/mi-archivo.pdf
```

#### Descargar archivo por ID (query parameter)
```
GET /download?id={fileId}
```

Ejemplo:
```bash
curl http://localhost:3000/download?id=mi-archivo.pdf
```

#### Health Check
```
GET /health
```

Ejemplo:
```bash
curl http://localhost:3000/health
```

## Desarrollo Local (sin Docker)

Si prefieres ejecutar sin Docker:

1. Instalar dependencias:
```bash
npm install
```

2. Ejecutar en modo desarrollo:
```bash
npm run dev
```

3. O ejecutar en producción:
```bash
npm start
```

## Configuración de IDrive E2

### Endpoints por Región

- **Norteamérica**: `https://cloudstorage.idrivee2.com`
- **Europa**: `https://eu.cloudstorage.idrivee2.com`
- **Asia**: `https://asia.cloudstorage.idrivee2.com`

### Obtener Credenciales

1. Accede a tu panel de IDrive E2
2. Ve a "Access Keys"
3. Crea un nuevo Access Key
4. Usa el Access Key ID y Secret Access Key en tu archivo `.env`

## Estructura del Proyecto

```
idrivee2-proxy/
├── server.js              # Servidor principal
├── package.json           # Dependencias de Node.js
├── Dockerfile            # Imagen de Docker
├── docker-compose.yml    # Configuración de Docker Compose
├── .env.example          # Plantilla de variables de entorno
└── README.md            # Esta documentación
```

## Variables de Entorno

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `S3_ENDPOINT` | URL del endpoint de IDrive E2 | `https://cloudstorage.idrivee2.com` |
| `AWS_ACCESS_KEY_ID` | Tu Access Key ID | `AKIAI...` |
| `AWS_SECRET_ACCESS_KEY` | Tu Secret Access Key | `wJal...` |
| `S3_BUCKET_NAME` | Nombre de tu bucket | `mi-bucket` |
| `AWS_REGION` | Región AWS (opcional) | `us-east-1` |
| `PORT` | Puerto del servidor | `3000` |
| `NODE_ENV` | Entorno de ejecución | `production` |

## Comandos Docker Útiles

### Ver logs
```bash
docker-compose logs -f
```

### Reiniciar el servicio
```bash
docker-compose restart
```

### Parar el servicio
```bash
docker-compose down
```

### Reconstruir la imagen
```bash
docker-compose up -d --build
```

## Manejo de Errores

El servidor maneja varios tipos de errores automáticamente:

- **404**: Archivo no encontrado en el bucket
- **403**: Sin permisos para acceder al archivo
- **400**: ID de archivo no proporcionado
- **500**: Error interno del servidor

## Seguridad

- El container ejecuta como usuario no-root
- Las credenciales se manejan através de variables de entorno
- El servidor incluye manejo robusto de errores
- Headers de cache configurados para optimizar el rendimiento

## Limitaciones de Recursos

Por defecto, el container está limitado a:
- CPU: 0.5 cores máximo
- Memoria: 512MB máximo
- Reserva mínima: 0.1 cores y 128MB

Puedes ajustar estos límites en el `docker-compose.yml`.

## Troubleshooting

### Error de conexión a IDrive E2
- Verifica que el endpoint sea correcto para tu región
- Confirma que las credenciales sean válidas
- Asegúrate de que el bucket exista y sea accesible

### Error 404 en archivos existentes
- Verifica que el nombre del archivo (fileId) sea exacto
- Confirma que el archivo esté en el bucket correcto
- Revisa los permisos del bucket y archivo

### Performance
- Los archivos se sirven con streaming directo (no se cargan en memoria)
- Headers de cache configurados para reducir requests repetidos
- Usa un reverse proxy (nginx) para mejor performance en producción