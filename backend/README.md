# WebLinux 2.0 Go Runtime Agent (`weblinux-agent`)

The `weblinux-agent` backend orchestrates genuine isolated Linux containers (preferring rootless **Podman**, with **Docker** and **Windows WSL2** support) over WebLinux Protocol `v1`/`v2` WebSockets and companion REST endpoints.

## Prerequisites

- **Go 1.22+** to build from source (`go build ./cmd/weblinux-agent`)
- **Container Engine**:
  - **Linux**: Rootless `podman` (`sudo apt install podman` or `sudo dnf install podman`) or `docker`
  - **Windows**: WSL2 (`wsl --install`) + Podman Desktop / `podman machine` or Docker Engine inside WSL2
  - **macOS**: `podman machine init && podman machine start` or Docker Desktop

## Running Locally

```bash
cd backend
cp .env.example .env
# Optional: set WEBLINUX_BOOTSTRAP_TOKEN for automated local login
WEBLINUX_BOOTSTRAP_TOKEN="dev-local-token" go run ./cmd/weblinux-agent
```

If `WEBLINUX_BOOTSTRAP_TOKEN` and `WEBLINUX_ADMIN_PASSWORD` are unset, complete first-run setup once via:

```bash
curl -X POST http://127.0.0.1:8080/api/v1/auth/bootstrap \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"your-strong-password"}'
```

## Running Go Tests

```bash
cd backend
go test ./...
```
