/**
 * Clawdbot for Thunderbird - Message Display Popup Script
 * Handles email analysis, summarization, and reply generation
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

const summarizeBtn = document.getElementById('summarize-btn');
const analyzeBtn = document.getElementById('analyze-btn');
const replyBtn = document.getElementById('reply-btn');
const translateBtn = document.getElementById('translate-btn');
const replyOptions = document.getElementById('reply-options');
const translateOptions = document.getElementById('translate-options');
const generateReplyBtn = document.getElementById('generate-reply-btn');
const doTranslateBtn = document.getElementById('do-translate-btn');
const replyInstructions = document.getElementById('reply-instructions');
const targetLanguage = document.getElementById('target-language');
const resultContainer = document.getElementById('result-container');
const resultTitle = document.getElementById('result-title');
const resultContent = document.getElementById('result-content');
const copyBtn = document.getElementById('copy-btn');
const useReplyBtn = document.getElementById('use-reply-btn');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');

let currentEmailContent = '';
let currentResult = '';
let currentAction = '';

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  await loadCurrentEmail();
});

// Event listeners
summarizeBtn.addEventListener('click', () => handleAction('summarize'));
analyzeBtn.addEventListener('click', () => handleAction('analyze'));
replyBtn.addEventListener('click', () => toggleReplyOptions());
translateBtn.addEventListener('click', () => toggleTranslateOptions());
generateReplyBtn.addEventListener('click', () => handleAction('reply'));
doTranslateBtn.addEventListener('click', () => handleAction('translate'));
copyBtn.addEventListener('click', copyToClipboard);
useReplyBtn.addEventListener('click', useAsReply);

// Load current email content
async function loadCurrentEmail() {
  try {
    const tabs = await browser.tabs.query({ active: true, currentWindow: true });
    const tab = tabs[0];
    
    if (tab) {
      const message = await browser.messageDisplay.getDisplayedMessage(tab.id);
      if (message) {
        const fullMessage = await browser.messages.getFull(message.id);
        currentEmailContent = extractEmailContent(fullMessage, message);
      }
    }
  } catch (error) {
    console.error('Error loading email:', error);
    showError('Could not load email content. Please try again.');
  }
}

// Extract email content from message
function extractEmailContent(fullMessage, messageHeader) {
  let content = '';
  
  // Add header info
  content += `From: ${messageHeader.author}\n`;
  content += `Subject: ${messageHeader.subject}\n`;
  content += `Date: ${new Date(messageHeader.date).toLocaleString()}\n\n`;
  
  // Extract body
  if (fullMessage.parts) {
    content += extractTextFromParts(fullMessage.parts);
  } else if (fullMessage.body) {
    content += fullMessage.body;
  }
  
  return content;
}

// Recursively extract text from message parts
function extractTextFromParts(parts) {
  let text = '';
  
  for (const part of parts) {
    if (part.contentType === 'text/plain' && part.body) {
      text += part.body;
    } else if (part.contentType === 'text/html' && part.body && !text) {
      // Fallback to HTML if no plain text, strip tags
      text += part.body.replace(/<[^>]*>/g, '');
    } else if (part.parts) {
      text += extractTextFromParts(part.parts);
    }
  }
  
  return text;
}

// Handle action buttons
async function handleAction(action) {
  if (!currentEmailContent) {
    showError('No email content available.');
    return;
  }

  currentAction = action;
  hideAllOptions();
  showLoading();
  hideError();
  hideResult();

  try {
    let response;
    
    switch (action) {
      case 'summarize':
        response = await browser.runtime.sendMessage({
          action: 'summarize',
          content: currentEmailContent
        });
        resultTitle.textContent = 'Summary';
        useReplyBtn.classList.add('hidden');
        break;
        
      case 'analyze':
        response = await browser.runtime.sendMessage({
          action: 'analyze',
          content: currentEmailContent
        });
        resultTitle.textContent = 'Analysis';
        useReplyBtn.classList.add('hidden');
        break;
        
      case 'reply':
        const instructions = replyInstructions.value.trim() || 'Write a professional reply';
        response = await browser.runtime.sendMessage({
          action: 'reply',
          originalEmail: currentEmailContent,
          instructions: instructions
        });
        resultTitle.textContent = 'Draft Reply';
        useReplyBtn.classList.remove('hidden');
        break;
        
      case 'translate':
        const language = targetLanguage.value;
        response = await browser.runtime.sendMessage({
          action: 'translate',
          content: currentEmailContent,
          targetLanguage: language
        });
        resultTitle.textContent = `Translation (${language})`;
        useReplyBtn.classList.add('hidden');
        break;
    }
    
    currentResult = response;
    resultContent.textContent = response;
    hideLoading();
    showResult();
    
  } catch (error) {
    hideLoading();
    showError(error.message);
  }
}

// Toggle reply options
function toggleReplyOptions() {
  const isHidden = replyOptions.classList.contains('hidden');
  hideAllOptions();
  if (isHidden) {
    replyOptions.classList.remove('hidden');
    replyBtn.classList.add('active');
  }
}

// Toggle translate options
function toggleTranslateOptions() {
  const isHidden = translateOptions.classList.contains('hidden');
  hideAllOptions();
  if (isHidden) {
    translateOptions.classList.remove('hidden');
    translateBtn.classList.add('active');
  }
}

// Hide all option panels
function hideAllOptions() {
  replyOptions.classList.add('hidden');
  translateOptions.classList.add('hidden');
  document.querySelectorAll('.action-card').forEach(btn => btn.classList.remove('active'));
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

// Use generated reply in compose window
async function useAsReply() {
  try {
    const tabs = await browser.tabs.query({ active: true, currentWindow: true });
    const tab = tabs[0];
    const message = await browser.messageDisplay.getDisplayedMessage(tab.id);
    
    if (message) {
      await browser.compose.beginReply(message.id, 'replyToSender', {
        body: currentResult
      });
      window.close();
    }
  } catch (error) {
    showError('Failed to create reply: ' + error.message);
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
