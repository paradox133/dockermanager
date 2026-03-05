const express = require('express');
const router = express.Router();
const docker = require('../docker');

// Redact sensitive env var values
function redactEnv(envArray) {
  if (!envArray) return [];
  return envArray.map(e => {
    const [key, ...rest] = e.split('=');
    const value = rest.join('=');
    const sensitiveKeys = /password|secret|key|token|api|auth|credentials|private/i;
    if (sensitiveKeys.test(key)) {
      return `${key}=***REDACTED***`;
    }
    return e;
  });
}

function formatContainer(c) {
  const name = c.Names?.[0]?.replace(/^\//, '') || c.Id.substring(0, 12);
  const composeProject = c.Labels?.['com.docker.compose.project'] || null;
  const composeService = c.Labels?.['com.docker.compose.service'] || null;
  
  return {
    id: c.Id,
    shortId: c.Id.substring(0, 12),
    name,
    image: c.Image,
    status: c.Status,
    state: c.State,
    created: c.Created,
    ports: c.Ports || [],
    labels: c.Labels || {},
    composeProject,
    composeService,
  };
}

// GET /api/containers
router.get('/', async (req, res, next) => {
  try {
    const all = req.query.all !== 'false';
    const containers = await docker.listContainers({ all });
    res.json(containers.map(formatContainer));
  } catch (err) {
    next(err);
  }
});

// GET /api/containers/:id
router.get('/:id', async (req, res, next) => {
  try {
    const container = docker.getContainer(req.params.id);
    const info = await container.inspect();
    
    res.json({
      id: info.Id,
      shortId: info.Id.substring(0, 12),
      name: info.Name.replace(/^\//, ''),
      image: info.Config?.Image,
      created: info.Created,
      state: info.State,
      status: info.State?.Status,
      restartPolicy: info.HostConfig?.RestartPolicy,
      command: [info.Config?.Entrypoint, info.Config?.Cmd].flat().filter(Boolean).join(' '),
      mounts: info.Mounts || [],
      networks: Object.keys(info.NetworkSettings?.Networks || {}),
      networkDetails: info.NetworkSettings?.Networks || {},
      ports: info.NetworkSettings?.Ports || {},
      env: redactEnv(info.Config?.Env),
      composeProject: info.Config?.Labels?.['com.docker.compose.project'] || null,
      composeService: info.Config?.Labels?.['com.docker.compose.service'] || null,
      labels: info.Config?.Labels || {},
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/containers/:id/logs
router.get('/:id/logs', async (req, res, next) => {
  try {
    const tail = parseInt(req.query.tail) || 100;
    const container = docker.getContainer(req.params.id);
    
    const logBuffer = await container.logs({
      stdout: true,
      stderr: true,
      tail,
      timestamps: true,
    });
    
    // Docker multiplexes stdout/stderr with 8-byte header
    const lines = [];
    let offset = 0;
    const buf = Buffer.isBuffer(logBuffer) ? logBuffer : Buffer.from(logBuffer);
    
    while (offset < buf.length) {
      if (offset + 8 > buf.length) break;
      const streamType = buf[offset]; // 1=stdout, 2=stderr
      const size = buf.readUInt32BE(offset + 4);
      offset += 8;
      if (offset + size > buf.length) break;
      const line = buf.slice(offset, offset + size).toString('utf8');
      lines.push({ stream: streamType === 2 ? 'stderr' : 'stdout', line: line.trimEnd() });
      offset += size;
    }
    
    res.json({ logs: lines });
  } catch (err) {
    next(err);
  }
});

// GET /api/containers/:id/stats
router.get('/:id/stats', async (req, res, next) => {
  try {
    const container = docker.getContainer(req.params.id);
    const stats = await container.stats({ stream: false });
    
    // CPU calculation
    const cpuDelta = stats.cpu_stats.cpu_usage.total_usage - (stats.precpu_stats.cpu_usage?.total_usage || 0);
    const systemDelta = stats.cpu_stats.system_cpu_usage - (stats.precpu_stats.system_cpu_usage || 0);
    const numCpus = stats.cpu_stats.online_cpus || stats.cpu_stats.cpu_usage.percpu_usage?.length || 1;
    const cpuPercent = systemDelta > 0 ? (cpuDelta / systemDelta) * numCpus * 100 : 0;
    
    // Memory
    const memUsage = stats.memory_stats.usage || 0;
    const memCache = stats.memory_stats.stats?.cache || 0;
    const memActual = memUsage - memCache;
    const memLimit = stats.memory_stats.limit || 1;
    const memPercent = (memActual / memLimit) * 100;
    
    // Network I/O
    const netStats = stats.networks || {};
    let netRx = 0, netTx = 0;
    for (const iface of Object.values(netStats)) {
      netRx += iface.rx_bytes || 0;
      netTx += iface.tx_bytes || 0;
    }
    
    // Block I/O
    const blkStats = stats.blkio_stats?.io_service_bytes_recursive || [];
    let blkRead = 0, blkWrite = 0;
    for (const stat of blkStats) {
      if (stat.op === 'Read') blkRead += stat.value;
      if (stat.op === 'Write') blkWrite += stat.value;
    }
    
    res.json({
      cpuPercent: Math.round(cpuPercent * 100) / 100,
      memUsage: memActual,
      memLimit,
      memPercent: Math.round(memPercent * 100) / 100,
      netRx,
      netTx,
      blkRead,
      blkWrite,
      pids: stats.pids_stats?.current || 0,
      timestamp: stats.read,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
