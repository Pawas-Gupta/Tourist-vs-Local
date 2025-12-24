import express from 'express';
import path from 'path';
import { WebController } from './components/WebController';

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Initialize the web controller
const webController = new WebController();

// Initialize the system
async function initializeSystem() {
  try {
    await webController.initialize();
    console.log('Tourist vs Local Reality Checker initialized successfully');
  } catch (error) {
    console.warn('System initialized with limited functionality:', error);
  }
}

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.post('/api/query', async (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query || typeof query !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Query is required and must be a string'
      });
    }

    const queryRequest = {
      query: query.trim(),
      timestamp: new Date()
    };

    const response = await webController.handleQuery(queryRequest);
    res.json(response);
    
  } catch (error) {
    console.error('Error processing query:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

app.get('/api/status', (req, res) => {
  const status = webController.getStatus();
  res.json({
    success: true,
    status: {
      ready: webController.isReady(),
      ...status
    }
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
async function startServer() {
  await initializeSystem();
  
  app.listen(port, () => {
    console.log(`Tourist vs Local Reality Checker running on port ${port}`);
    console.log(`Visit http://localhost:${port} to use the application`);
  });
}

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('Received SIGTERM, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('Received SIGINT, shutting down gracefully');
  process.exit(0);
});

if (require.main === module) {
  startServer().catch(error => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
}

export { app, webController };