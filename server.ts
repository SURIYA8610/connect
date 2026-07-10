import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

import { LocalDb } from './server/db/localDb';
import authRouter from './server/routes/auth';
import jobsRouter from './server/routes/jobs';
import applicationsRouter from './server/routes/applications';
import aiRouter from './server/routes/ai';
import miscRouter from './server/routes/misc';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // 1. Initialize and Seed database
  LocalDb.seed();

  // 2. Middlewares
  app.use(express.json());

  // 3. API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/jobs', jobsRouter);
  app.use('/api/applications', applicationsRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api', miscRouter); // Mount misc routes at '/api' directly (companies, messages, notifications, etc.)

  // 4. Vite Dev Server Integration / Production Static Assets
  if (process.env.NODE_ENV !== 'production') {
    console.log('Mounting Vite dev middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('Serving production static build assets...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // 5. Ingress binding
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`=========================================`);
    console.log(`CareerConnect full-stack server running!`);
    console.log(`Internal port: ${PORT}`);
    console.log(`URL: http://localhost:${PORT}`);
    console.log(`=========================================`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup crash:', err);
});
