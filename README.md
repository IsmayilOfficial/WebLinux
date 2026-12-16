# WebLinux — Your Linux Environments, Anywhere

WebLinux is a hybrid Linux environment platform combining a desktop workspace (React, TypeScript, Tailwind CSS, Zustand, xterm.js, D3.js) with interchangeable runtime adapters for browser sandboxing and real OCI Linux containers powered by a Go backend agent.

## Quick start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Real Linux backend

See `backend/README.md`. The backend requires Go 1.22+ and Linux with rootless Podman (recommended) or Docker.

## Desktop packaging

The Tauri v2 desktop wrapper is in `src-tauri/`. Build the Go sidecar with `npm run tauri:sidecar` before packaging.

## Security

WebLinux distinguishes browser simulation from real container execution. It uses authenticated sessions, filesystem confinement, owner isolation, and hardened container settings. See `docs/ARCHITECTURE.md` and `docs/PROTOCOL.md` for details.
