const express = require('express');
const cors = require('cors');
const containersRouter = require('./routes/containers');
const imagesRouter = require('./routes/images');
const composeRouter = require('./routes/compose');
const summaryRouter = require('./routes/summary');

const app = express();
const PORT = process.env.PORT || 3086;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/containers', containersRouter);
app.use('/api/images', imagesRouter);
app.use('/api/compose', composeRouter);
app.use('/api/summary', summaryRouter);

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`DockerManager backend running on port ${PORT}`);
});
