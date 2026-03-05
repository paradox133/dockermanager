# DockerManager 🐳

Container lifecycle dashboard — read-only view of all Docker containers, Compose projects, images, and live stats.

## Features

- **Container List**: Grid/list view, filter by state, search by name, sort by multiple fields
- **Container Detail**: Info tab (mounts, networks, env), Logs tab (live tail), Stats tab (CPU/mem/net)
- **Compose Projects**: Grouped by project, health status (all up / partial / down), expand to see containers
- **Images**: List all images with size, tags, creation date
- **Summary Bar**: Running/stopped/paused counts, total images, disk usage

## Deployment

- **Frontend**: http://192.168.1.166:8271
- **Backend API**: http://192.168.1.166:3086
- **Stack**: React + Vite + Tailwind (frontend), Express + Dockerode (backend)

## Docker Compose

```bash
cd app/
docker compose up -d
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/summary` | Container/image/disk summary |
| GET | `/api/containers` | List all containers |
| GET | `/api/containers/:id` | Container detail |
| GET | `/api/containers/:id/logs?tail=100` | Container logs |
| GET | `/api/containers/:id/stats` | Live CPU/mem/net stats |
| GET | `/api/images` | List all images |
| GET | `/api/compose` | Containers grouped by compose project |

> **Note**: This is a read-only dashboard. No restart/stop/remove operations.
