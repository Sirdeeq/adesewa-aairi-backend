const express = require('express');
const helmet = require('helmet');
const env = require('./setup/env');
const { connectDB } = require('./setup/db');
const requestIdMiddleware = require('./middleware/requestId');
const corsMiddleware = require('./middleware/cors');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const apiRoutes = require('./routes');

const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(requestIdMiddleware);
app.use(corsMiddleware);
app.use(express.json({ limit: '1mb' }));

app.use('/api/v1', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`ACL & AAIRI Backend listening on http://localhost:${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
