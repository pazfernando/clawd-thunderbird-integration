/**
 * Clawdbot for Thunderbird - API Client
 * Connects to local Clawd.bot instance (OpenAI-compatible API)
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

export class ClawdbotAPI {
  constructor() {
    this.settings = {
      gatewayHost: 'http://127.0.0.1',
      gatewayPort: '18789',
      gatewayToken: '',
      agentId: 'main',
      maxTokens: 4096
    };
  }

  updateSettings(settings) {
    this.settings = { ...this.settings, ...settings };
  }

  getEndpoint() {
    return `${this.settings.gatewayHost}:${this.settings.gatewayPort}/v1/chat/completions`;
  }

  async makeRequest(messages, systemPrompt = '') {
    // Prepend system message if provided
    const allMessages = systemPrompt 
      ? [{ role: 'system', content: systemPrompt }, ...messages]
      : messages;

    const requestBody = {
      model: 'moltbot',
      messages: allMessages,
      max_tokens: this.settings.maxTokens
    };

    const headers = {
      'Content-Type': 'application/json',
      'x-moltbot-agent-id': this.settings.agentId
    };

    // Add auth token if configured
    if (this.settings.gatewayToken) {
      headers['Authorization'] = `Bearer ${this.settings.gatewayToken}`;
    }

    const response = await fetch(this.getEndpoint(), {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || `Clawd.bot request failed: ${response.status}`);
    }

    const data = await response.json();
    // OpenAI-compatible response format
    return data.choices[0].message.content;
  }

  async summarizeEmail(emailContent) {
    const systemPrompt = `You are an expert email assistant. Summarize emails concisely, highlighting:
- Main purpose/request
- Key points and action items
- Important dates or deadlines
- Sender's tone and urgency level

Keep summaries brief but comprehensive.`;

    const messages = [
      {
        role: 'user',
        content: `Please summarize this email:\n\n${emailContent}`
      }
    ];

    return await this.makeRequest(messages, systemPrompt);
  }

  async composeEmail(prompt, context = {}) {
    const systemPrompt = `You are an expert email composer. Write professional, clear, and effective emails based on user instructions.
Consider:
- Appropriate tone and formality
- Clear structure with greeting, body, and closing
- Concise but complete information
- Professional language

${context.senderName ? `The sender's name is: ${context.senderName}` : ''}
${context.recipientName ? `The recipient's name is: ${context.recipientName}` : ''}`;

    const messages = [
      {
        role: 'user',
        content: prompt
      }
    ];

    return await this.makeRequest(messages, systemPrompt);
  }

  async generateReply(originalEmail, instructions) {
    const systemPrompt = `You are an expert email assistant helping to compose reply emails.
Write a professional and appropriate reply based on the original email and user instructions.
Maintain appropriate tone matching the context and relationship implied in the original email.`;

    const messages = [
      {
        role: 'user',
        content: `Original email:\n${originalEmail}\n\nInstructions for reply:\n${instructions}\n\nPlease write a reply email.`
      }
    ];

    return await this.makeRequest(messages, systemPrompt);
  }

  async improveText(text, style = 'professional') {
    const styleGuides = {
      professional: 'Make it more professional and polished while maintaining clarity.',
      casual: 'Make it more casual and friendly while keeping the message clear.',
      formal: 'Make it more formal and business-appropriate.',
      concise: 'Make it more concise and to the point without losing important information.',
      friendly: 'Make it warmer and more personable.',
      persuasive: 'Make it more persuasive and compelling.'
    };

    const systemPrompt = `You are an expert editor. Improve the given text according to the specified style.
${styleGuides[style] || styleGuides.professional}
Return only the improved text without explanations.`;

    const messages = [
      {
        role: 'user',
        content: `Please improve this text:\n\n${text}`
      }
    ];

    return await this.makeRequest(messages, systemPrompt);
  }

  async analyzeEmail(emailContent) {
    const systemPrompt = `You are an expert email analyst. Analyze emails and provide insights about:
- Sentiment and tone
- Key topics and themes
- Action items or requests
- Priority level assessment
- Suggested response approach
- Any potential concerns or red flags

Provide a structured analysis.`;

    const messages = [
      {
        role: 'user',
        content: `Please analyze this email:\n\n${emailContent}`
      }
    ];

    return await this.makeRequest(messages, systemPrompt);
  }

  async translateEmail(emailContent, targetLanguage) {
    const systemPrompt = `You are an expert translator. Translate emails accurately while:
- Preserving the original tone and intent
- Adapting cultural nuances appropriately
- Maintaining professional email formatting
- Keeping names and proper nouns as appropriate

Return only the translated email.`;

    const messages = [
      {
        role: 'user',
        content: `Please translate this email to ${targetLanguage}:\n\n${emailContent}`
      }
    ];

    return await this.makeRequest(messages, systemPrompt);
  }

  async chat(conversationMessages) {
    const systemPrompt = `You are Clawdbot, a helpful AI assistant integrated into Thunderbird email client.
You help users with:
- Email composition and replies
- Understanding and summarizing emails
- Professional communication advice
- General questions and tasks

Be helpful, concise, and professional.`;

    return await this.makeRequest(conversationMessages, systemPrompt);
  }
}
