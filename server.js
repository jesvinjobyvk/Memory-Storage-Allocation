const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

function firstFit(blocks, processes) {
  const b = [...blocks];
  const result = processes.map((proc, i) => {
    for (let j = 0; j < b.length; j++) {
      if (b[j] >= proc) {
        const allocated = { process: i + 1, size: proc, block: j + 1, remaining: b[j] - proc };
        b[j] -= proc;
        return { ...allocated, allocated: true };
      }
    }
    return { process: i + 1, size: proc, block: null, allocated: false };
  });
  return { allocations: result, finalBlocks: b };
}

function bestFit(blocks, processes) {
  const b = [...blocks];
  const result = processes.map((proc, i) => {
    let best = -1;
    for (let j = 0; j < b.length; j++) {
      if (b[j] >= proc) {
        if (best === -1 || b[j] < b[best]) best = j;
      }
    }
    if (best !== -1) {
      const allocated = { process: i + 1, size: proc, block: best + 1, remaining: b[best] - proc, allocated: true };
      b[best] -= proc;
      return allocated;
    }
    return { process: i + 1, size: proc, block: null, allocated: false };
  });
  return { allocations: result, finalBlocks: b };
}

function worstFit(blocks, processes) {
  const b = [...blocks];
  const result = processes.map((proc, i) => {
    let worst = -1;
    for (let j = 0; j < b.length; j++) {
      if (b[j] >= proc) {
        if (worst === -1 || b[j] > b[worst]) worst = j;
      }
    }
    if (worst !== -1) {
      const allocated = { process: i + 1, size: proc, block: worst + 1, remaining: b[worst] - proc, allocated: true };
      b[worst] -= proc;
      return allocated;
    }
    return { process: i + 1, size: proc, block: null, allocated: false };
  });
  return { allocations: result, finalBlocks: b };
}

app.post('/api/allocate', (req, res) => {
  const { blocks, processes } = req.body;
  if (!blocks || !processes || !Array.isArray(blocks) || !Array.isArray(processes)) {
    return res.status(400).json({ error: 'Invalid input' });
  }
  res.json({
    firstFit: firstFit(blocks, processes),
    bestFit: bestFit(blocks, processes),
    worstFit: worstFit(blocks, processes),
  });
});

app.listen(3001, () => console.log('Server running on http://localhost:3001'));
