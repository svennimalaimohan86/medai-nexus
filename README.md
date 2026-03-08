# 🏥 MedAI Nexus — VS Code Setup Guide

## ✅ Prerequisites
- Node.js v18+ → https://nodejs.org
- VS Code     → https://code.visualstudio.com
- Anthropic API Key → https://console.anthropic.com

---

## 📁 Project Folder Structure

```
medai-nexus/
│
├── public/
│   └── index.html          ← HTML shell (DO NOT EDIT)
│
├── src/
│   ├── index.js            ← React entry point (DO NOT EDIT)
│   └── App.jsx             ← Main app (all logic here)
│
├── .env                    ← Your API key goes here
├── package.json            ← Dependencies
└── README.md               ← This file
```

---

## 🚀 Run Steps (VS Code Terminal)

### 1. Open the folder in VS Code
```
File → Open Folder → select medai-nexus folder
```

### 2. Open Terminal in VS Code
```
Terminal → New Terminal   (or press Ctrl + `)
```

### 3. Install dependencies
```bash
npm install
```
Wait for it to finish. This creates a `node_modules/` folder.

### 4. Add your API key
Open `.env` file and replace:
```
REACT_APP_ANTHROPIC_API_KEY=your_api_key_here
```
with your real key:
```
REACT_APP_ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxxxxxxxx
```

### 5. Start the app
```bash
npm start
```

### 6. Open in browser
Browser opens automatically at:
```
http://localhost:3000
```

---

## 🛑 How to Stop
Press `Ctrl + C` in the terminal.

## 🔄 How to Restart
```bash
npm start
```

---

## ❗ Common Errors & Fixes

| Error | Fix |
|-------|-----|
| `node: command not found` | Install Node.js from nodejs.org |
| `npm: command not found` | Restart VS Code after installing Node |
| `Cannot find module react-scripts` | Run `npm install` again |
| `Port 3000 already in use` | Type `Y` when asked to use another port |
| Black screen / EOF showing | Check `public/index.html` has `<div id="root">` |
| AI not responding | Check API key in `.env` file |

---

## 🧩 VS Code Recommended Extensions
Install these from the Extensions panel (Ctrl+Shift+X):
- **ES7+ React/Redux/React-Native snippets**
- **Prettier - Code formatter**
- **Auto Rename Tag**
- **Bracket Pair Colorizer**
# medai-nexus
