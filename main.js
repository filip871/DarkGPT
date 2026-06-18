const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');

const DEFAULT_MODEL = process.env.OLLAMA_MODEL || 'mistral-nemo:latest';
const OLLAMA_PATH = 'C:\\Users\\DELL\\AppData\\Local\\Programs\\Ollama\\ollama.exe';
const PLUGINS_DIR = path.join(os.homedir(), 'DarkGPT', 'plugins');
const SYSTEM_INSTRUCTION = `You are DarkGPT, a Windows desktop programming assistant. You help with code, debugging, and developer workflows. Answer precisely, give examples, and keep the output suitable for programmers.`;

// Plugins system
const loadedPlugins = {};

function ensurePluginsDir() {
  if (!fs.existsSync(PLUGINS_DIR)) {
    fs.mkdirSync(PLUGINS_DIR, { recursive: true });
  }
}

function loadPlugins() {
  ensurePluginsDir();
  const plugins = [];
  const files = fs.readdirSync(PLUGINS_DIR).filter(f => f.endsWith('.js'));
  
  files.forEach(file => {
    try {
      const pluginPath = path.join(PLUGINS_DIR, file);
      const pluginCode = fs.readFileSync(pluginPath, 'utf8');
      const pluginName = file.replace('.js', '');
      loadedPlugins[pluginName] = { code: pluginCode, file };
      console.log(`[Plugins] Wczytano: ${pluginName}`);
    } catch (err) {
      console.error(`[Plugins] Błąd wczytywania ${file}:`, err.message);
    }
  });
  
  return plugins;
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1180,
    height: 800,
    minWidth: 980,
    minHeight: 680,
    backgroundColor: '#090b10',
    icon: path.join(__dirname, 'assets', 'app-icon.svg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.loadFile('renderer.html');
}

async function runOllamaPrompt(prompt, model) {
  return new Promise((resolve, reject) => {
    const effectiveModel = typeof model === 'string' && model.trim() ? model.trim() : DEFAULT_MODEL;
    const fullPrompt = `${SYSTEM_INSTRUCTION}\n\nUser: ${prompt}`;
    
    console.log(`[Ollama] Uruchamianie modelu: ${effectiveModel}`);
    console.log(`[Ollama] Ścieżka: ${OLLAMA_PATH}`);
    console.log(`[Ollama] Prompt: ${prompt.substring(0, 50)}...`);
    
    const child = spawn(OLLAMA_PATH, ['run', effectiveModel, fullPrompt, '--nowordwrap']);
    let output = '';
    let errorOutput = '';
    let timeout;

    // Ustaw timeout na 180 sekund (3 minuty)
    timeout = setTimeout(() => {
      child.kill();
      reject(new Error('Timeout: Ollama nie odpowiedział w ciągu 180 sekund'));
    }, 180000);

    child.stdout.on('data', (data) => {
      output += data.toString();
      console.log(`[Ollama] Data received: ${data.toString().length} bytes`);
    });

    child.stderr.on('data', (data) => {
      errorOutput += data.toString();
      console.log(`[Ollama] Error: ${data.toString()}`);
    });

    child.on('close', (code) => {
      clearTimeout(timeout);
      console.log(`[Ollama] Process closed with code: ${code}`);
      console.log(`[Ollama] Output length: ${output.length}`);
      
      if (code === 0) {
        resolve(output.trim());
      } else {
        reject(new Error(errorOutput.trim() || `Ollama exited with code ${code}`));
      }
    });

    child.on('error', (err) => {
      clearTimeout(timeout);
      console.error(`[Ollama] Error:`, err.message);
      reject(err);
    });
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('send-prompt', async (_, prompt, model) => {
  console.log(`[IPC] Otrzymano zapytanie od renderer: prompt="${prompt.substring(0, 50)}...", model="${model}"`);
  
  if (!prompt || !prompt.trim()) {
    return 'Proszę wpisać pytanie lub problem do rozwiązania.';
  }
  try {
    const response = await runOllamaPrompt(prompt, model);
    console.log(`[IPC] Wysyłam odpowiedź o długości: ${response.length}`);
    return response;
  } catch (error) {
    console.error(`[IPC] Błąd:`, error.message);
    return `Błąd Ollama: ${error.message}`;
  }
});

// Plugin IPC handlers
ipcMain.handle('load-plugins', async () => {
  loadPlugins();
  return Object.keys(loadedPlugins);
});

ipcMain.handle('get-plugin-code', async (_, pluginName) => {
  return loadedPlugins[pluginName]?.code || null;
});

ipcMain.handle('add-plugin', async (_, pluginName, pluginCode) => {
  try {
    ensurePluginsDir();
    const filePath = path.join(PLUGINS_DIR, `${pluginName}.js`);
    fs.writeFileSync(filePath, pluginCode, 'utf8');
    loadedPlugins[pluginName] = { code: pluginCode, file: `${pluginName}.js` };
    console.log(`[Plugins] Dodano wtyczkę: ${pluginName}`);
    return { success: true, path: filePath };
  } catch (err) {
    console.error(`[Plugins] Błąd dodawania wtyczki:`, err.message);
    return { success: false, error: err.message };
  }
});

ipcMain.handle('execute-plugin', async (_, pluginName, input) => {
  try {
    const plugin = loadedPlugins[pluginName];
    if (!plugin) {
      return { error: `Wtyczka ${pluginName} nie znaleziona` };
    }
    
    // Evaluar plugin code in sandbox
    const executeFunc = new Function('input', `${plugin.code}\nreturn execute(input);`);
    const result = await executeFunc(input);
    return { success: true, result };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('delete-plugin', async (_, pluginName) => {
  try {
    const filePath = path.join(PLUGINS_DIR, `${pluginName}.js`);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      delete loadedPlugins[pluginName];
      return { success: true };
    }
    return { success: false, error: 'Plugin nie znaleziony' };
  } catch (err) {
    return { success: false, error: err.message };
  }
});
