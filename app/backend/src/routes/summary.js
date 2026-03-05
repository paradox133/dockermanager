const express = require('express');
const router = express.Router();
const docker = require('../docker');

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// GET /api/summary
router.get('/', async (req, res, next) => {
  try {
    const [containers, images, info] = await Promise.all([
      docker.listContainers({ all: true }),
      docker.listImages({ all: false }),
      docker.info(),
    ]);

    const running = containers.filter(c => c.State === 'running').length;
    const stopped = containers.filter(c => c.State === 'exited' || c.State === 'dead').length;
    const paused = containers.filter(c => c.State === 'paused').length;
    const created = containers.filter(c => c.State === 'created').length;

    // Disk usage from df
    let diskUsage = null;
    try {
      const df = await docker.df();
      const totalImages = df.Images?.reduce((sum, img) => sum + (img.Size || 0), 0) || 0;
      const totalContainers = df.Containers?.reduce((sum, c) => sum + (c.SizeRootFs || 0), 0) || 0;
      const totalVolumes = df.Volumes?.reduce((sum, v) => sum + (v.UsageData?.Size || 0), 0) || 0;
      diskUsage = {
        images: totalImages,
        imagesHuman: formatBytes(totalImages),
        containers: totalContainers,
        containersHuman: formatBytes(totalContainers),
        volumes: totalVolumes,
        volumesHuman: formatBytes(totalVolumes),
        total: totalImages + totalContainers + totalVolumes,
        totalHuman: formatBytes(totalImages + totalContainers + totalVolumes),
      };
    } catch (e) {
      // df may fail; continue without it
    }

    res.json({
      containers: {
        total: containers.length,
        running,
        stopped,
        paused,
        created,
      },
      images: {
        total: images.length,
        totalSize: images.reduce((sum, img) => sum + (img.Size || 0), 0),
        totalSizeHuman: formatBytes(images.reduce((sum, img) => sum + (img.Size || 0), 0)),
      },
      diskUsage,
      dockerVersion: info.ServerVersion,
      dockerRoot: info.DockerRootDir,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
