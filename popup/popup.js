/**
 * Clawdbot for Thunderbird - Main Popup Script
 * Handles the chat interface and quick actions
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

const messagesContainer = document.getElementById('messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const settingsBtn = document.getElementById('settings-btn');
const actionButtons = document.querySelectorAll('.action-btn');

let conversationHistory = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  userInput.focus();
  loadConversationHistory();
});

// Event listeners
sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

settingsBtn.addEventListener('click', () => {
  browser.runtime.openOptionsPage();
});

actionButtons.forEach(btn => {
  btn.addEventListener('click', () => handleQuickAction(btn.dataset.action));
});

// Send message to Clawdbot
async function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  userInput.value = '';
  addMessage(text, 'user');
  
  conversationHistory.push({ role: 'user', content: text });
  
  const loadingEl = showLoading();
  
  try {
    const response = await browser.runtime.sendMessage({
      action: 'chat',
      messages: conversationHistory
    });
    
    loadingEl.remove();
    addMessage(response, 'assistant');
    conversationHistory.push({ role: 'assistant', content: response });
    saveConversationHistory();
  } catch (error) {
    loadingEl.remove();
    addMessage(`Error: ${error.message}`, 'error');
  }
}

// Add message to chat
function addMessage(text, type) {
  const messageEl = document.createElement('div');
  messageEl.className = `message ${type}`;
  messageEl.textContent = text;
  messagesContainer.appendChild(messageEl);
  scrollToBottom();
}

// Show loading indicator
function showLoading() {
  const loadingEl = document.createElement('div');
  loadingEl.className = 'message loading';
  loadingEl.innerHTML = '<div class="loading-dots"><span></span><span></span><span></span></div>';
  messagesContainer.appendChild(loadingEl);
  scrollToBottom();
  return loadingEl;
}

// Scroll chat to bottom
function scrollToBottom() {
  const chatContainer = document.getElementById('chat-container');
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Handle quick actions
function handleQuickAction(action) {
  switch (action) {
    case 'compose':
      userInput.value = 'Help me compose an email about ';
      userInput.focus();
      userInput.setSelectionRange(userInput.value.length, userInput.value.length);
      break;
    case 'help':
      addMessage('What can you help me with?', 'user');
      conversationHistory.push({ role: 'user', content: 'What can you help me with?' });
      respondWithHelp();
      break;
  }
}

// Respond with help information
async function respondWithHelp() {
  const helpText = `I can help you with:

📝 **Composing emails** - Tell me what you want to write about
📋 **Summarizing emails** - Open an email and click my icon to summarize it
✍️ **Improving text** - Paste text and ask me to make it more professional, concise, etc.
🌐 **Translating emails** - I can translate emails to different languages
💬 **General questions** - Ask me anything!

Just type your request or use the buttons when viewing/composing emails.`;

  addMessage(helpText, 'assistant');
  conversationHistory.push({ role: 'assistant', content: helpText });
  saveConversationHistory();
}

// Save conversation history to storage
function saveConversationHistory() {
  browser.storage.local.set({ conversationHistory: conversationHistory.slice(-20) });
}

// Load conversation history from storage
async function loadConversationHistory() {
  const result = await browser.storage.local.get('conversationHistory');
  if (result.conversationHistory) {
    conversationHistory = result.conversationHistory;
    conversationHistory.forEach(msg => {
      addMessage(msg.content, msg.role === 'user' ? 'user' : 'assistant');
    });
  }
}
