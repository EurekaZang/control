import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

const dataDir = path.resolve(__dirname, '..', '..', '..', 'data');
const frontendDist = path.resolve(__dirname, '..', '..', 'frontend', 'dist');

app.use('/en', express.static(path.join(dataDir, 'en')));
app.use('/ch', express.static(path.join(dataDir, 'ch')));
app.use('/assets', express.static(path.join(dataDir, 'assets')));
app.use('/notebooks', express.static(path.join(dataDir, 'notebooks')));

app.use(express.static(frontendDist));

app.get('*', (_req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Serving data from: ${dataDir}`);
  console.log(`Serving frontend from: ${frontendDist}`);
});
