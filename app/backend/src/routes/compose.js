const express = require('express');
const router = express.Router();
const docker = require('../docker');

// GET /api/compose - group containers by compose project
router.get('/', async (req, res, next) => {
  try {
    const containers = await docker.listContainers({ all: true });
    const projects = {};

    for (const c of containers) {
      const project = c.Labels?.['com.docker.compose.project'] || '__standalone__';
      const service = c.Labels?.['com.docker.compose.service'] || '';
      const name = c.Names?.[0]?.replace(/^\//, '') || c.Id.substring(0, 12);

      if (!projects[project]) {
        projects[project] = {
          name: project,
          isStandalone: project === '__standalone__',
          containers: [],
          runningCount: 0,
          stoppedCount: 0,
          health: 'unknown',
        };
      }

      const container = {
        id: c.Id,
        shortId: c.Id.substring(0, 12),
        name,
        service,
        image: c.Image,
        state: c.State,
        status: c.Status,
        created: c.Created,
        ports: c.Ports || [],
      };

      projects[project].containers.push(container);

      if (c.State === 'running') {
        projects[project].runningCount++;
      } else {
        projects[project].stoppedCount++;
      }
    }

    // Calculate project health
    for (const p of Object.values(projects)) {
      const total = p.containers.length;
      if (p.runningCount === total) {
        p.health = 'healthy';
      } else if (p.runningCount === 0) {
        p.health = 'down';
      } else {
        p.health = 'partial';
      }
    }

    // Sort: standalone last, then alphabetical
    const sorted = Object.values(projects).sort((a, b) => {
      if (a.isStandalone && !b.isStandalone) return 1;
      if (!a.isStandalone && b.isStandalone) return -1;
      return a.name.localeCompare(b.name);
    });

    res.json(sorted);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
