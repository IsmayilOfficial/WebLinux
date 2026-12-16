# WebLinux

WebLinux is a browser-hosted workspace with a real Linux virtual machine powered by [v86](https://github.com/copy/v86).

## Real Linux in your browser

Open **Linux VM** in the desktop to boot the Buildroot Linux profile provided by the v86 project. The x86 CPU and Linux kernel are emulated in the browser using WebAssembly; shell commands run inside the guest Linux system, not on your Mac or other host operating system.

- Real Linux kernel and userspace (Buildroot, 32-bit x86).
- No separate WebLinux server is required for the static desktop.
- The emulator and guest OS image are currently loaded from the v86 project at `copy.sh`.
- Use **Open in new tab** if the embedded emulator is blocked by browser or hosting frame policies.

## Important limitations

- v86 currently supports 32-bit x86 guests; this is not a 64-bit Ubuntu/Fedora desktop.
- Buildroot is a small embedded Linux environment, not a full graphical desktop distribution.
- The guest runs in an emulator and cannot directly execute commands on, or access files from, the host computer.
- Networking, persistence, package availability, and performance depend on the selected guest profile and browser. Do not assume guest changes are saved across sessions.
- The VM depends on the availability of the external v86 hosting service and its assets.

## Run WebLinux locally

No build step is required for the static desktop:

```bash
git clone https://github.com/IsmayilOfficial/WebLinux.git
cd WebLinux
python3 -m http.server 8080
```

Open http://localhost:8080.

## Deploy on GitHub Pages

The included GitHub Actions workflow deploys the static site when the workflow is enabled in repository settings and a commit is pushed to `main`.

Published site: https://ismayilofficial.github.io/WebLinux/

## v86

WebLinux uses the v86 project and its Buildroot profile. See the [v86 repository](https://github.com/copy/v86) for emulator documentation, supported guest systems, and licensing. The v86 emulator and Linux guest assets are served by the v86 project, not bundled in this repository.
