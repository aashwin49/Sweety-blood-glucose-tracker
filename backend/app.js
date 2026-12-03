const express = require('express');
const cors = require('cors');
const { validateEnv } = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const readingRoutes = require('./routes/readingRoutes');
const reportRoutes = require('./routes/reportRoutes');

validateEnv();

const app = express();

//Middleware
app.use(cors());
app.use(express.json());

// Health check route
app.get('/api/health', (req,res) => {
    res.status(200).json({status: 'ok', message: 'Sweety API is running'});
})

app.use('/api/auth', authRoutes);
app.use('/api/readings', readingRoutes);
app.use('/api/reports', reportRoutes);

//404 not found middleware
app.use((req,res)=>{
   res.status(404).json({error:'Route not found'});
});

//Global error handler middleware
app.use((err,req,res,next) => {
   if (err.type === 'entity.parse.failed') {
     return res.status(400).json({ error: 'Invalid JSON payload.' });
   }

   console.error(err.stack);
   const status = err.status || 500;
   return res.status(status).json({
    error: status < 500 ? err.message : 'Internal server error',
  });
});

module.exports = app;