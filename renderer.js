const chatWindow = document.getElementById('chatWindow');
const promptInput = document.getElementById('promptInput');
const sendButton = document.getElementById('sendButton');
const modelSelect = document.getElementById('modelSelect');
const customModelInput = document.getElementById('customModelInput');

// Tabs
const navButtons = document.querySelectorAll('.nav-button');
const chatPanel = document.querySelector('.chat-panel');
const composerPanel = document.querySelector('.composer');
const pluginsPanel = document.getElementById('pluginsPanel');

// Plugins elements
const pluginsList = document.getElementById('pluginsList');
const pluginNameInput = document.getElementById('pluginNameInput');
const pluginCodeInput = document.getElementById('pluginCodeInput');
const addPluginButton = document.getElementById('addPluginButton');

function updateCustomModelState() {
  customModelInput.disabled = modelSelect.value !== 'custom';
}

modelSelect.addEventListener('change', updateCustomModelState);
updateCustomModelState();

// Tab navigation
navButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    navButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    if (tab === 'plugins') {
      chatPanel.style.display = 'none';
      composerPanel.style.display = 'none';
      pluginsPanel.style.display = 'block';
      loadPluginsList();
    } else {
      chatPanel.style.display = 'block';
      composerPanel.style.display = 'block';
      pluginsPanel.style.display = 'none';
    }
  });
});

// Load plugins
async function loadPluginsList() {
  try {
    const pluginNames = await window.darkGPT.loadPlugins();
    pluginsList.innerHTML = '';
    
    if (pluginNames.length === 0) {
      pluginsList.innerHTML = '<p style="color: #999;">Brak zainstalowanych wtyczek.</p>';
      return;
    }
    
    pluginNames.forEach(name => {
      const item = document.createElement('div');
      item.className = 'plugin-item';
      item.innerHTML = `
        <div class="plugin-item-header">
          <span>${name}</span>
          <div>
            <button class="plugin-run-btn" data-name="${name}">Uruchom</button>
            <button class="plugin-delete-btn" data-name="${name}">Usuń</button>
          </div>
        </div>
        <textarea class="plugin-input" data-name="${name}" placeholder="Dane wejściowe dla wtyczki..."></textarea>
        <div class="plugin-result" id="pluginResult-${name.replace(/[^a-zA-Z0-9_-]/g, '_')}">Wprowadź dane i kliknij Uruchom.</div>
      `;
      pluginsList.appendChild(item);
    });
    
    // Add execute handlers
    document.querySelectorAll('.plugin-run-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const name = btn.dataset.name;
        const parent = btn.closest('.plugin-item');
        const input = parent.querySelector('.plugin-input').value;
        const resultArea = parent.querySelector('.plugin-result');

        resultArea.textContent = 'Uruchamianie wtyczki...';
        btn.disabled = true;

        try {
          const response = await window.darkGPT.executePlugin(name, input);
          if (response.success) {
            resultArea.textContent = response.result ?? 'Brak wyniku.';
          } else {
            resultArea.textContent = `Błąd: ${response.error}`;
          }
        } catch (err) {
          resultArea.textContent = `Błąd: ${err.message}`;
        } finally {
          btn.disabled = false;
        }
      });
    });
    
    // Add delete handlers
    document.querySelectorAll('.plugin-delete-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const name = btn.dataset.name;
        const result = await window.darkGPT.deletePlugin(name);
        if (result.success) {
          loadPluginsList();
        }
      });
    });
  } catch (err) {
    pluginsList.innerHTML = `<p style="color: red;">Błąd: ${err.message}</p>`;
  }
}

// Add plugin
addPluginButton.addEventListener('click', async () => {
  const name = pluginNameInput.value.trim();
  const code = pluginCodeInput.value.trim();
  
  if (!name || !code) {
    alert('Wpisz nazwę i kod wtyczki!');
    return;
  }
  
  addPluginButton.disabled = true;
  addPluginButton.textContent = 'Dodawanie...';
  
  try {
    const result = await window.darkGPT.addPlugin(name, code);
    if (result.success) {
      pluginNameInput.value = '';
      pluginCodeInput.value = '';
      loadPluginsList();
      alert(`Wtyczka "${name}" dodana pomyślnie!`);
    } else {
      alert(`Błąd: ${result.error}`);
    }
  } catch (err) {
    alert(`Błąd: ${err.message}`);
  } finally {
    addPluginButton.disabled = false;
    addPluginButton.textContent = 'Dodaj wtyczkę';
  }
});

// Load plugins on startup
loadPluginsList();

function addMessage(role, text) {
  const wrapper = document.createElement('div');
  wrapper.className = `message ${role}`;

  const label = document.createElement('div');
  label.className = 'message-label';
  label.textContent = role === 'user' ? 'Ty' : 'DarkGPT';

  const content = document.createElement('div');
  content.className = 'message-text';
  content.textContent = text;

  wrapper.appendChild(label);
  wrapper.appendChild(content);
  chatWindow.appendChild(wrapper);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

async function sendPrompt() {
  const prompt = promptInput.value.trim();
  if (!prompt) {
    return;
  }

  addMessage('user', prompt);
  promptInput.value = '';
  sendButton.disabled = true;
  sendButton.textContent = 'Ładuję...';

  try {
    const model = modelSelect.value === 'custom' ? customModelInput.value.trim() : modelSelect.value;
    console.log(`[Renderer] Wysyłam prompt: "${prompt.substring(0, 50)}..." z modelem: ${model}`);
    
    const response = await window.darkGPT.sendPrompt(prompt, model);
    console.log(`[Renderer] Otrzymana odpowiedź: ${response.substring(0, 100)}...`);
    
    addMessage('assistant', response || 'Brak odpowiedzi od modelu.');
  } catch (error) {
    console.error(`[Renderer] Błąd:`, error);
    addMessage('assistant', `Wystąpił błąd: ${error.message}`);
  } finally {
    sendButton.disabled = false;
    sendButton.textContent = 'Wyślij';
  }
}

sendButton.addEventListener('click', sendPrompt);
promptInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendPrompt();
  }
});
