# WebLinux 3.0 — Upgrade Notes

## Delivered in this source update

- Added **Environment Control Center** to the desktop app registry and default pinned apps. It summarizes the active runtime, displays live CPU/memory/storage metrics while running, lists saved environments, and exposes start/stop/restart/snapshot actions through the existing OS store.
- Added **Linux Assistant** with a reviewed, fixed catalog of read-only diagnostics for disk, memory, network, processes, logs, and distro/package-manager identification. Commands are shown before execution and only the selected built-in recipe can run; free-form text is never interpolated into shell commands.
- Added unit coverage for the diagnostic catalog shape and destructive-command exclusions.
- Kept the existing Developer Studio, Application Store, Distro Manager snapshot workflows, runtime adapters, security boundaries, and desktop customization in place.
- Updated project identity to `WebLinux` and frontend package version to `3.0.0` (including the Bun lockfile workspace name).

## Important capability boundary

The new assistant is a local guided diagnostics tool, not a connected generative AI model. No API key, AI backend, or remote model call has been added. This avoids exposing provider credentials in the browser and avoids presenting deterministic command recipes as generative AI.

The dashboard delegates snapshot and runtime operations to existing store/runtime methods. Actual snapshot availability still depends on the selected runtime adapter. The VM adapter remains a documented hypervisor scaffold, not a QEMU/KVM implementation.

## Validation

- TypeScript/TSX syntax transpilation passed for all changed TypeScript modules.
- Full frontend typecheck/build/Vitest could not be run in this environment because dependencies were not installed; `npm install` timed out.
- Go backend tests could not start because the archive does not include required `go.sum` entries for `github.com/gorilla/websocket` and `github.com/creack/pty`.

Run locally after dependencies are available:

```bash
npm install
npm run lint
npm run test
npm run build

cd backend
go mod tidy
go test ./...
```
