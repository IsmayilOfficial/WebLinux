(() => {
  const $ = (selector) => document.querySelector(selector);
  const content = $('#content');
  const menu = $('#appMenu');
  const toast = $('#toast');
  const started = Date.now();
  const history = [];
  let toastTimer;
  const showToast = (message) => { toast.textContent = message; toast.classList.remove('hidden'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.add('hidden'), 2600); };
  const updateClock = () => {
    const now = new Date();
    $('#clock').textContent = now.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
    $('#dateLabel').textContent = now.toLocaleDateString([], {weekday:'long', month:'short', day:'numeric'});
    const elapsed = Math.floor((Date.now() - started) / 1000);
    $('#sessionTime').textContent = String(Math.floor(elapsed / 60)).padStart(2,'0') + ':' + String(elapsed % 60).padStart(2,'0');
  };
  updateClock(); setInterval(updateClock, 1000);
  const homeMarkup = content.innerHTML;
  const apps = {
    overview: () => { content.innerHTML = homeMarkup; },
    terminal: () => {
      content.innerHTML = `<div class="window-panel"><div class="window-head"><div><h2>Terminal</h2><span class="muted">Safe simulated shell · no host commands are executed</span></div><button data-open="overview">← Home</button></div><div class="window-body"><div class="terminal-output" id="terminalOutput">WebLinux Terminal v1.0\nThis is a safe command simulator, not a real Linux shell.\nType "help" to see available commands.\n\nisi@weblinux:~$ <span style="color:#fff">_</span></div><form class="terminal-form" id="terminalForm"><input id="terminalInput" autocomplete="off" spellcheck="false" placeholder="Type help, ls, pwd, date…"><button>Run</button></form><div class="quick-commands"><button data-command="help">help</button><button data-command="ls">ls</button><button data-command="whoami">whoami</button><button data-command="neofetch">neofetch</button><button data-command="clear">clear</button></div></div></div>`;
      $('#terminalForm').addEventListener('submit', (event) => { event.preventDefault(); runCommand($('#terminalInput').value); });
      $('#terminalInput').focus();
      content.querySelectorAll('[data-command]').forEach(button => button.addEventListener('click', () => runCommand(button.dataset.command)));
    },
    files: () => {
      content.innerHTML = `<div class="window-panel"><div class="window-head"><div><h2>File Explorer</h2><span class="muted">/home/isi · demo workspace</span></div><button data-open="overview">← Home</button></div><div class="window-body"><div class="file-list"><div class="file-row"><span>📁 &nbsp; Documents</span><small>Folder</small></div><div class="file-row"><span>📁 &nbsp; Downloads</span><small>Folder</small></div><div class="file-row"><span>📁 &nbsp; Projects</span><small>Folder</small></div><div class="file-row"><span>📁 &nbsp; Pictures</span><small>Folder</small></div><div class="file-row"><span>📄 &nbsp; README.md</span><small>1.2 KB</small></div><div class="file-row"><span>📄 &nbsp; notes.txt</span><small>640 B</small></div><div class="file-row"><span>⚙ &nbsp; .bashrc</span><small>2.1 KB</small></div></div><p class="muted" style="margin-top:14px">These are example entries for the interface. Your computer's files are not accessed.</p></div></div>`;
    },
    monitor: () => {
      const cpu = 18 + Math.floor(Math.random()*16), mem = 42 + Math.floor(Math.random()*9), disk = 27;
      content.innerHTML = `<div class="window-panel"><div class="window-head"><div><h2>System Monitor</h2><span class="muted">Browser session overview</span></div><button data-open="overview">← Home</button></div><div class="window-body"><div class="metric-bars"><div><div class="metric-top"><span>CPU activity (simulated)</span><b>${cpu}%</b></div><div class="bar"><i style="width:${cpu}%"></i></div></div><div><div class="metric-top"><span>Memory (simulated)</span><b>${mem}%</b></div><div class="bar"><i style="width:${mem}%"></i></div></div><div><div class="metric-top"><span>Workspace storage (demo)</span><b>${disk}%</b></div><div class="bar"><i style="width:${disk}%"></i></div></div></div><p class="muted" style="margin-top:20px">Values are illustrative and are not measurements of your device or a Linux virtual machine.</p></div></div>`;
    },
    assistant: () => {
      content.innerHTML = `<div class="window-panel"><div class="window-head"><div><h2>Linux Assistant</h2><span class="muted">Guided command reference</span></div><button data-open="overview">← Home</button></div><div class="window-body"><div class="assistant-tip">✧ Welcome! I can explain common Linux commands and show safe examples. This demo does not connect to an AI service or execute commands on your device.</div><div class="file-list"><div class="file-row"><span><b>pwd</b><small>Print the current directory</small></span><small>Navigation</small></div><div class="file-row"><span><b>ls -la</b><small>List files, including hidden entries</small></span><small>Files</small></div><div class="file-row"><span><b>df -h</b><small>Show filesystem disk usage</small></span><small>Storage</small></div><div class="file-row"><span><b>free -h</b><small>Show memory usage</small></span><small>Memory</small></div><div class="file-row"><span><b>top</b><small>Display running processes</small></span><small>Processes</small></div></div><button class="primary-button" data-open="terminal">Try commands in Terminal →</button></div></div>`;
    },
    settings: () => {
      content.innerHTML = `<div class="window-panel"><div class="window-head"><div><h2>Settings</h2><span class="muted">WebLinux preferences</span></div><button data-open="overview">← Home</button></div><div class="window-body"><div class="settings-list"><div class="setting-row"><div><b>Appearance</b><small>Dark desktop theme</small></div><span>Dark</span></div><div class="setting-row"><div><b>Workspace mode</b><small>Browser-only demonstration</small></div><span>Sandbox</span></div><div class="setting-row"><div><b>Version</b><small>GitHub Pages edition</small></div><span>1.0.0</span></div><div class="setting-row"><div><b>Privacy</b><small>No account, telemetry, or host file access</small></div><span>Local</span></div></div></div></div>`;
    }
  };
  function runCommand(raw) {
    const input = raw.trim(); if (!input) return;
    const out = $('#terminalOutput');
    const safe = {
      help: 'Available commands:\n  help       Show this help\n  ls         List demo files\n  pwd        Print demo path\n  whoami     Show demo user\n  date       Show current date\n  uname      Show simulated system information\n  neofetch   Show WebLinux summary\n  clear      Clear terminal',
      ls: 'Documents  Downloads  Pictures  Projects  README.md  notes.txt',
      pwd: '/home/isi',
      whoami: 'isi (demo user)',
      uname: 'WebLinux 1.0.0 browser-sandbox x86_64 (simulated)',
      neofetch: '       .---.       isi@weblinux\n      /     \\      ----------------\n      |     |      OS: WebLinux Browser Edition\n      |     |      Kernel: simulated\n      \\_____/       Shell: safe-demo\n                    Runtime: browser',
      date: new Date().toString(),
      clear: ''
    };
    const result = Object.prototype.hasOwnProperty.call(safe, input) ? safe[input] : `Command not found: ${input}\nThis terminal only supports the commands listed by "help".`;
    if (input === 'clear') { out.textContent = ''; $('#terminalInput').value = ''; return; }
    history.push(input);
    out.textContent += `\nisi@weblinux:~$ ${input}\n${result}\n\nisi@weblinux:~$ `;
    out.scrollTop = out.scrollHeight; $('#terminalInput').value = '';
  }
  function openApp(name) {
    if (!apps[name]) return;
    apps[name](); menu.classList.add('hidden');
    document.querySelectorAll('.dock-item').forEach(item => item.classList.toggle('active', item.dataset.app === name));
    $('#topStatus').textContent = name === 'overview' ? 'Browser workspace ready' : name[0].toUpperCase() + name.slice(1) + ' open';
  }
  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-open]');
    if (target) { openApp(target.dataset.open); return; }
    const dock = event.target.closest('[data-app]');
    if (dock) { openApp(dock.dataset.app); return; }
    if (!event.target.closest('#appMenu') && !event.target.closest('#menuButton')) menu.classList.add('hidden');
  });
  $('#menuButton').addEventListener('click', () => menu.classList.toggle('hidden'));
  $('#aboutButton').addEventListener('click', () => showToast('WebLinux is a browser-based Linux workspace demo.'));
  menu.addEventListener('click', event => { const item = event.target.closest('[data-open]'); if (item) openApp(item.dataset.open); });
})();
