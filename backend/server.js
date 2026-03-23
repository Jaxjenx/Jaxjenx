require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const { initSocket } = require('./src/config/socket');
const { setupSocketHandlers } = require('./src/services/socketService');
const { pool } = require('./src/config/database');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
const io = initSocket(server);
setupSocketHandlers(io);

const start = async () => {
  try {
    await pool.query('SELECT 1');
    console.log('Database connected successfully');

    server.listen(PORT, () => {
      console.log(`Oyunbul API server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  await pool.end();
  server.close(() => process.exit(0));
});

start();
