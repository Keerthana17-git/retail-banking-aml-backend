const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 3000;
const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aml_backend';

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);

    console.log('MongoDB connected');

    app.listen(PORT, () => {
      console.log(`AML Backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

startServer();