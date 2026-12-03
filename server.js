import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use((req, res, next) => {
  if (/^\/(server\.js|package(-lock)?\.json|metadata\.json|\.env)/i.test(req.path)) {
    return res.status(404).end();
  }
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

app.get('/vendor/xlsx.full.min.js', (_req, res) => {
  res.sendFile(path.join(__dirname, 'node_modules/xlsx/dist/xlsx.full.min.js'));
});

app.get('/coach', (_req, res) => {
  res.sendFile(path.join(__dirname, 'coach.html'));
});

app.use(express.static(__dirname, {
  dotfiles: 'ignore',
  index: 'index.html',
  etag: false,
  lastModified: false,
  maxAge: 0,
}));

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
