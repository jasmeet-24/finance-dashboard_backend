require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/config/database');

const PORT = process.env.PORT || 3000;

async function start() {
  await connectDB();

  const server = app.listen(PORT, () =>
    console.log('Server running on port', PORT)
  );

  const shutdown = (signal) => {
    console.log(signal + ' received. Shutting down...');
    server.close(() => process.exit(0));
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start();

process.on('unhandledRejection', (err) => {
  console.error(err);
  process.exit(1);
});
