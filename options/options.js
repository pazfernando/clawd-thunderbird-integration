/**
 * Clawdbot for Thunderbird - Options Page Script
 * Handles extension settings and Clawd.bot connection configuration
 * 
 * Copyright (C) 2026 Fernando Paz <paz.fernando@gmail.com>
 * https://fernandopaz.com
 * 
 * This file is part of Clawdbot for Thunderbird.
 * 
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Lesser General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 * 
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Lesser General Public License for more details.
 * 
 * You should have received a copy of the GNU Lesser General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

const form = document.getElementById('settings-form');
const gatewayHostInput = document.getElementById('gateway-host');
const gatewayPortInput = document.getElementById('gateway-port');
const gatewayTokenInput = document.getElementById('gateway-token');
const agentIdInput = document.getElementById('agent-id');
const maxTokensInput = document.getElementById('max-tokens');
const toggleTokenBtn = document.getElementById('toggle-token');
const testBtn = document.getElementById('test-btn');
const statusEl = document.getElementById('status');

// Initialize
document.addEventListener('DOMContentLoaded', loadSettings);

// Event listeners
form.addEventListener('submit', saveSettings);
toggleTokenBtn.addEventListener('click', toggleTokenVisibility);
testBtn.addEventListener('click', testConnection);

// Load settings from storage
async function loadSettings() {
  try {
    const response = await browser.runtime.sendMessage({ action: 'getSettings' });
    
    if (response.gatewayHost) {
      gatewayHostInput.value = response.gatewayHost;
    }
    if (response.gatewayPort) {
      gatewayPortInput.value = response.gatewayPort;
    }
    if (response.gatewayToken) {
      gatewayTokenInput.value = response.gatewayToken;
    }
    if (response.agentId) {
      agentIdInput.value = response.agentId;
    }
    if (response.maxTokens) {
      maxTokensInput.value = response.maxTokens;
    }
  } catch (error) {
    showStatus('Error al cargar configuración: ' + error.message, 'error');
  }
}

// Save settings
async function saveSettings(e) {
  e.preventDefault();
  
  const settings = {
    gatewayHost: gatewayHostInput.value.trim() || 'http://127.0.0.1',
    gatewayPort: gatewayPortInput.value.trim() || '18789',
    gatewayToken: gatewayTokenInput.value.trim(),
    agentId: agentIdInput.value.trim() || 'main',
    maxTokens: parseInt(maxTokensInput.value) || 4096
  };

  try {
    await browser.runtime.sendMessage({
      action: 'saveSettings',
      settings: settings
    });
    showStatus('¡Configuración guardada!', 'success');
  } catch (error) {
    showStatus('Error al guardar: ' + error.message, 'error');
  }
}

// Toggle token visibility
function toggleTokenVisibility() {
  const isPassword = gatewayTokenInput.type === 'password';
  gatewayTokenInput.type = isPassword ? 'text' : 'password';
  
  toggleTokenBtn.innerHTML = isPassword ? `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
      <line x1="1" y1="1" x2="23" y2="23"></line>
    </svg>
  ` : `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
      <circle cx="12" cy="12" r="3"></circle>
    </svg>
  `;
}

// Test connection to local Clawd.bot
async function testConnection() {
  const host = gatewayHostInput.value.trim() || 'http://127.0.0.1';
  const port = gatewayPortInput.value.trim() || '18789';
  const token = gatewayTokenInput.value.trim();
  const agentId = agentIdInput.value.trim() || 'main';
  
  const endpoint = `${host}:${port}/v1/chat/completions`;

  showStatus('Probando conexión...', 'info');
  testBtn.disabled = true;

  const headers = {
    'Content-Type': 'application/json',
    'x-moltbot-agent-id': agentId
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        model: 'moltbot',
        max_tokens: 10,
        messages: [{ role: 'user', content: 'ping' }]
      })
    });

    if (response.ok) {
      showStatus('¡Conexión exitosa! Clawd.bot está respondiendo.', 'success');
    } else {
      const error = await response.json().catch(() => ({}));
      showStatus(`Error de conexión: ${error.error?.message || response.status}`, 'error');
    }
  } catch (error) {
    showStatus('No se pudo conectar a Clawd.bot. ¿Está corriendo en ' + endpoint + '?', 'error');
  } finally {
    testBtn.disabled = false;
  }
}

// Show status message
function showStatus(message, type) {
  statusEl.textContent = message;
  statusEl.className = `status ${type}`;
  statusEl.classList.remove('hidden');
  
  if (type === 'success') {
    setTimeout(() => {
      statusEl.classList.add('hidden');
    }, 3000);
  }
}
