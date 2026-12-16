import express from 'express';
import { createRouter } from './routes.js';

export function createApp() {
  const app = express();
  app.use(express.json());
  app.use(createRouter());
  return app;
}
