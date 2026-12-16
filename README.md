# WebLinux

WebLinux is a dark, Linux-inspired browser workspace. The GitHub Pages edition is a **working, zero-build demo**: Overview, app launcher, safe terminal command simulator, sample file explorer, system dashboard, Linux command guide, and settings.

> **Important:** GitHub Pages runs static websites. This edition does not boot a Linux kernel, execute shell commands on your computer, provide a real VM/container, or inspect your host files. The terminal and system metrics are explicitly simulated. The original advanced React/Tauri/backend source is being retained separately while its full dependency/runtime integration is completed.

## Run it locally

No Node.js or package installation is required.

```bash
git clone https://github.com/IsmayilOfficial/WebLinux.git
cd WebLinux
python3 -m http.server 8080
```

Open http://localhost:8080.

Alternatively, open `index.html` directly in a modern browser.

## Deploy on GitHub Pages

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then save.
4. Wait for the Pages deployment. Your site will be published at `https://ismayilofficial.github.io/WebLinux/`.

A GitHub Actions workflow is also included to deploy the static workspace automatically when enabled in repository settings.

## Included apps

- **Overview** — workspace landing page and launch shortcuts.
- **Terminal** — allowlisted, simulated commands: `help`, `ls`, `pwd`, `whoami`, `date`, `uname`, `neofetch`, `clear`.
- **File Explorer** — sample files and folders, not host filesystem access.
- **System Monitor** — illustrative session metrics, not device telemetry.
- **Linux Assistant** — concise Linux command explanations.
- **Settings** — demo configuration and privacy notes.

## Project layout

- `index.html` — application shell.
- `style.css` — responsive dark desktop styling.
- `app.js` — app navigation and safe demo interactions.
- `.github/workflows/pages.yml` — GitHub Pages deployment workflow.
- `src/`, `backend/`, `src-tauri/` — retained advanced project source; not required to run the static Pages edition.

## Development

The static edition uses plain HTML, CSS, and JavaScript. No API keys, server, database, or third-party runtime dependency is required. Google Fonts are optional; system fonts are used as fallback.

## License

See the original project license and notices before redistributing third-party assets.
