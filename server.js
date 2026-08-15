const express = require('express');
const multer = require('multer');
const cors = require('cors');
const { processLogFile } = require('./fileProcessor');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.use(cors());

app.get('/', (req, res) => {
  res.send('Hello, LogLens is alive!');
});

app.get('/api/demo', async (req, res) => {
  console.log('Demo log requested');

  const { entries, summary } = await processLogFile('demo.log');

  res.json({
    message: 'Demo file processed!',
    summary,
    sampleAttacks: entries.filter(e => e.isAttack).slice(0, 5)
  });
});

app.post('/api/upload', upload.single('logfile'), async (req, res) => {
  console.log('File received:', req.file.filename);

  const { entries, summary } = await processLogFile(req.file.path);

  console.log(`Parsed ${entries.length} lines, found ${summary.totalAttacks} attacks`);

  res.json({
    message: 'File processed!',
    summary,
    sampleAttacks: entries.filter(e => e.isAttack).slice(0, 5)
  });
});

app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});