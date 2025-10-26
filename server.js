const express = require('express');
const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configurar cliente S3 para IDrive E2
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
  forcePathStyle: true, // Importante para S3-compatible services como IDrive E2
});

const BUCKET_NAME = process.env.S3_BUCKET_NAME;

// Middleware para logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Endpoint principal para servir archivos por ID
app.get('/file/:fileId', async (req, res) => {
  const { fileId } = req.params;
  
  if (!fileId) {
    return res.status(400).json({ error: 'File ID is required' });
  }

  if (!BUCKET_NAME) {
    return res.status(500).json({ error: 'S3_BUCKET_NAME not configured' });
  }

  try {
    console.log(`Requesting file: ${fileId} from bucket: ${BUCKET_NAME}`);
    
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileId,
    });

    const response = await s3Client.send(command);
    
    // Configurar headers de respuesta
    res.setHeader('Content-Type', response.ContentType || 'application/octet-stream');
    res.setHeader('Content-Length', response.ContentLength);
    res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache por 1 hora
    
    // Si el archivo tiene un nombre específico, añadirlo como Content-Disposition
    if (response.Metadata && response.Metadata.filename) {
      res.setHeader('Content-Disposition', `inline; filename="${response.Metadata.filename}"`);
    }

    // Pipe el stream del objeto S3 directamente a la respuesta
    response.Body.pipe(res);

  } catch (error) {
    console.error('Error fetching file from S3:', error);
    
    if (error.name === 'NoSuchKey') {
      return res.status(404).json({ error: 'File not found' });
    }
    
    if (error.name === 'AccessDenied') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    return res.status(500).json({ 
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Endpoint alternativo que acepta el fileId como query parameter
app.get('/download', async (req, res) => {
  const { id } = req.query;
  
  if (!id) {
    return res.status(400).json({ error: 'File ID is required as query parameter "id"' });
  }
  
  // Redirigir al endpoint principal
  req.params.fileId = id;
  return app._router.handle(req, res);
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Not found',
    usage: {
      'GET /file/:fileId': 'Download file by ID from path',
      'GET /download?id=:fileId': 'Download file by ID from query parameter',
      'GET /health': 'Health check'
    }
  });
});

// Manejo global de errores
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`S3 Endpoint: ${process.env.S3_ENDPOINT}`);
  console.log(`Bucket: ${BUCKET_NAME}`);
  console.log('Available endpoints:');
  console.log(`  GET /file/:fileId - Download file by ID`);
  console.log(`  GET /download?id=:fileId - Download file by query param`);
  console.log(`  GET /health - Health check`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});