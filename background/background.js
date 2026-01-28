/**
 * Clawdbot for Thunderbird - Background Script
 * Handles API communication and message processing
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

import { ClawdbotAPI } from './clawdbot-api.js';

const clawdbotAPI = new ClawdbotAPI();

// Message listener for communication with popups and content scripts
browser.runtime.onMessage.addListener(async (message, sender) => {
  switch (message.action) {
    case 'summarize':
      return await clawdbotAPI.summarizeEmail(message.content);
    
    case 'compose':
      return await clawdbotAPI.composeEmail(message.prompt, message.context);
    
    case 'reply':
      return await clawdbotAPI.generateReply(message.originalEmail, message.instructions);
    
    case 'improve':
      return await clawdbotAPI.improveText(message.text, message.style);
    
    case 'analyze':
      return await clawdbotAPI.analyzeEmail(message.content);
    
    case 'translate':
      return await clawdbotAPI.translateEmail(message.content, message.targetLanguage);
    
    case 'chat':
      return await clawdbotAPI.chat(message.messages);
    
    case 'getSettings':
      return await getSettings();
    
    case 'saveSettings':
      return await saveSettings(message.settings);
    
    default:
      throw new Error(`Unknown action: ${message.action}`);
  }
});

// Get settings from storage
async function getSettings() {
  const result = await browser.storage.local.get('clawdbotSettings');
  return result.clawdbotSettings || {
    gatewayHost: 'http://127.0.0.1',
    gatewayPort: '18789',
    gatewayToken: '',
    agentId: 'main',
    maxTokens: 4096
  };
}

// Save settings to storage
async function saveSettings(settings) {
  await browser.storage.local.set({ clawdbotSettings: settings });
  clawdbotAPI.updateSettings(settings);
  return { success: true };
}

// Initialize settings on startup
async function init() {
  const settings = await getSettings();
  clawdbotAPI.updateSettings(settings);
  console.log('Clawdbot for Thunderbird initialized');
}

init();
