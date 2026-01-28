# Clawdbot for Thunderbird

A Thunderbird extension that integrates your local **Clawd.bot** instance to help you compose, summarize, analyze, and translate emails with AI.

## Features

### 📧 Email Analysis
- **Summarize** - Get concise summaries of long emails
- **Analyze** - Understand sentiment, key topics, and action items
- **Generate Reply** - Create reply drafts with custom instructions
- **Translate** - Translate emails to 10+ languages

### ✍️ Compose Assistant
- **Improve Text** - Enhance your drafts with different styles (professional, formal, casual, concise, friendly, persuasive)
- **Generate Email** - Create emails from natural language prompts
- **Translate Draft** - Translate your email to another language

### 💬 Chat Interface
- AI assistant accessible from the toolbar
- Persistent conversation history
- Quick actions for common tasks

## Installation

### From Source (Development)

1. Clone or download this repository
2. Open Thunderbird
3. Go to **Add-ons and Themes** (Tools → Add-ons and Themes or `Ctrl+Shift+A`)
4. Click the gear icon ⚙️ and select **Debug Add-ons**
5. Click **Load Temporary Add-on**
6. Navigate to the extension folder and select `manifest.json`

### From XPI File

1. Download or build the XPI file (see Packaging below)
2. In Thunderbird, go to **Add-ons and Themes**
3. Click ⚙️ and select **Install Add-on From File**
4. Select the `.xpi` file

## Configuration

### Step 1: Enable the HTTP Endpoint in Clawd.bot

The chat completions endpoint is **disabled by default**. You must enable it in your Clawd.bot configuration.

Edit your config file (`~/.clawdbot/moltbot.json`) and add:

```json
{
  "gateway": {
    "http": {
      "endpoints": {
        "chatCompletions": {
          "enabled": true
        }
      }
    }
  }
}
```

Then restart Clawd.bot to apply the changes.

### Step 2: Configure the Extension

1. **Make sure Clawd.bot is running** on your local machine
2. After installing, click the Clawdbot icon in the toolbar
3. Click the settings icon ⚙️
4. Configure the connection:
   - **Host** - Default: `http://127.0.0.1`
   - **Port** - Default: `18789`
   - **Token** - Only if you have authentication configured in `gateway.auth.mode`
   - **Agent ID** - Default: `main`
5. Click **Test Connection** to verify
6. Click **Save**

## Usage

### Toolbar Button (Main Chat)
Click the Clawdbot icon to open the chat interface. Ask questions, get help composing emails, or use quick actions.

### When Reading an Email
Click the Clawdbot icon in the message area to:
- Summarize the email
- Analyze sentiment and content
- Generate a reply draft
- Translate to another language

### When Composing an Email
Click the Clawdbot icon in the compose window to:
- Improve your draft's style
- Generate a new email from a prompt
- Translate your draft

## Requirements

- Mozilla Thunderbird 128.0 or later
- **Clawd.bot installed and running locally** (port 18789 by default)

## Privacy & Security

- All communication is local between Thunderbird and your Clawd.bot instance
- No data is sent to external servers
- Your configuration is stored locally in the extension's storage

## Project Structure

```
clawdbot-thunderbird-integration/
├── manifest.json           # Extension manifest
├── background/
│   ├── background.js       # Background script & message handling
│   └── clawdbot-api.js     # Clawd.bot API client
├── popup/
│   ├── popup.html          # Main toolbar popup
│   ├── popup.css
│   └── popup.js
├── message-popup/
│   ├── message-popup.html  # Email analysis popup
│   ├── message-popup.css
│   └── message-popup.js
├── compose-popup/
│   ├── compose-popup.html  # Compose assistant popup
│   ├── compose-popup.css
│   └── compose-popup.js
├── options/
│   ├── options.html        # Settings page
│   ├── options.css
│   └── options.js
├── styles/
│   └── common.css          # Shared styles
└── icons/
    └── clawdbot-*.svg      # Extension icons
```

## Development

### Building
No build step required - the extension runs directly from source.

### Testing
1. Load as a temporary add-on (see Installation)
2. Use Thunderbird's Developer Tools (Tools → Developer Tools → Developer Toolbox)
3. Check the Browser Console for logs

### Packaging
```bash
zip -r clawdbot-thunderbird.xpi * -x ".*" -x "__MACOSX" -x "*.md"
```

## License

This project is licensed under the **GNU Lesser General Public License v3.0 (LGPL-3.0)**.

See the [LICENSE](LICENSE) file for details, or read the full license at:
https://www.gnu.org/licenses/lgpl-3.0.html

## Author

**Fernando Paz**
- Website: [fernandopaz.com](https://fernandopaz.com)
- Email: paz.fernando@gmail.com

## Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

## Support

- [Thunderbird Add-on Documentation](https://developer.thunderbird.net/add-ons/mailextensions)
- [Clawd.bot Documentation](https://docs.molt.bot/)
