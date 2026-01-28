/**
 * Clawdbot for Thunderbird - Compose Popup Script
 * Handles email composition assistance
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

const tabs = document.querySelectorAll('.tab');
const panels = {
  improve: document.getElementById('improve-panel'),
  generate: document.getElementById('generate-panel'),
  translate: document.getElementById('translate-panel')
};

const improveBtn = document.getElementById('improve-btn');
const generateBtn = document.getElementById('generate-btn');
const translateBtn = document.getElementById('translate-btn');
const generatePrompt = document.getElementById('generate-prompt');
const translateLanguage = document.getElementById('translate-language');
const resultContainer = document.getElementById('result-container');
const resultContent = document.getElementById('result-content');
const copyBtn = document.getElementById('copy-btn');
const insertBtn = document.getElementById('insert-btn');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');

let currentComposeTab = null;
let currentDraft = '';
let currentResult = '';

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  await loadCurrentDraft();
});

// Tab switching
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    
    Object.values(panels).forEach(p => p.classList.add('hidden'));
    panels[tab.dataset.tab].classList.remove('hidden');
    
    hideResult();
    hideError();
  });
});

// Event listeners
improveBtn.addEventListener('click', handleImprove);
generateBtn.addEventListener('click', handleGenerate);
translateBtn.addEventListener('click', handleTranslate);
copyBtn.addEventListener('click', copyToClipboard);
insertBtn.addEventListener('click', insertIntoDraft);

// Load current draft from compose window
async function loadCurrentDraft() {
  try {
    const tabs = await browser.tabs.query({ active: true, currentWindow: true });
    currentComposeTab = tabs[0];
    
    if (currentComposeTab) {
      const details = await browser.compose.getComposeDetails(currentComposeTab.id);
      currentDraft = details.plainTextBody || stripHtml(details.body) || '';
    }
  } catch (error) {
    console.error('Error loading draft:', error);
  }
}

// Strip HTML tags
function stripHtml(html) {
  if (!html) return '';
  const temp = document.createElement('div');
  temp.innerHTML = html;
  return temp.textContent || temp.innerText || '';
}

// Handle improve action
async function handleImprove() {
  if (!currentDraft) {
    showError('No draft content to improve. Please write something first.');
    return;
  }

  const style = document.querySelector('input[name="style"]:checked').value;
  
  showLoading();
  hideError();
  hideResult();

  try {
    const response = await browser.runtime.sendMessage({
      action: 'improve',
      text: currentDraft,
      style: style
    });
    
    currentResult = response;
    resultContent.textContent = response;
    hideLoading();
    showResult();
  } catch (error) {
    hideLoading();
    showError(error.message);
  }
}

// Handle generate action
async function handleGenerate() {
  const prompt = generatePrompt.value.trim();
  
  if (!prompt) {
    showError('Please describe the email you want to generate.');
    return;
  }

  showLoading();
  hideError();
  hideResult();

  try {
    const response = await browser.runtime.sendMessage({
      action: 'compose',
      prompt: prompt,
      context: {}
    });
    
    currentResult = response;
    resultContent.textContent = response;
    hideLoading();
    showResult();
  } catch (error) {
    hideLoading();
    showError(error.message);
  }
}

// Handle translate action
async function handleTranslate() {
  if (!currentDraft) {
    showError('No draft content to translate. Please write something first.');
    return;
  }

  const language = translateLanguage.value;
  
  showLoading();
  hideError();
  hideResult();

  try {
    const response = await browser.runtime.sendMessage({
      action: 'translate',
      content: currentDraft,
      targetLanguage: language
    });
    
    currentResult = response;
    resultContent.textContent = response;
    hideLoading();
    showResult();
  } catch (error) {
    hideLoading();
    showError(error.message);
  }
}

// Copy result to clipboard
async function copyToClipboard() {
  try {
    await navigator.clipboard.writeText(currentResult);
    copyBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    `;
    setTimeout(() => {
      copyBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
        </svg>
      `;
    }, 2000);
  } catch (error) {
    showError('Failed to copy to clipboard');
  }
}

// Insert result into compose draft
async function insertIntoDraft() {
  try {
    if (currentComposeTab) {
      await browser.compose.setComposeDetails(currentComposeTab.id, {
        plainTextBody: currentResult
      });
      window.close();
    }
  } catch (error) {
    showError('Failed to insert into draft: ' + error.message);
  }
}

// UI helpers
function showLoading() {
  loadingEl.classList.remove('hidden');
}

function hideLoading() {
  loadingEl.classList.add('hidden');
}

function showResult() {
  resultContainer.classList.remove('hidden');
}

function hideResult() {
  resultContainer.classList.add('hidden');
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.remove('hidden');
}

function hideError() {
  errorEl.classList.add('hidden');
}
