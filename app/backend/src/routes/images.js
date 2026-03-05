const express = require('express');
const router = express.Router();
const docker = require('../docker');

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// GET /api/images
router.get('/', async (req, res, next) => {
  try {
    const images = await docker.listImages({ all: false });
    const formatted = images.map(img => ({
      id: img.Id,
      shortId: img.Id.replace('sha256:', '').substring(0, 12),
      tags: img.RepoTags || ['<none>:<none>'],
      size: img.Size,
      sizeHuman: formatBytes(img.Size),
      created: img.Created,
      labels: img.Labels || {},
    }));
    // Sort by size desc
    formatted.sort((a, b) => b.size - a.size);
    res.json(formatted);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
