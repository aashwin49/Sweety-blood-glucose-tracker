require('dotenv').config();
const { validateEnv } = require('./config/env');

try {
  validateEnv();
} catch (err) {
  console.error(`Startup configuration error: ${err.message}`);
  process.exit(1);
}

const app = require('./app');

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});