# bash-assistant

**bash-assistant** is a Node.js CLI tool that generates Bash scripts for you using AI, based on your input.

## Features

- Interactive CLI: Enter your request or description, and get a Bash script generated for you.
- Real-time streaming: See the OpenAI response as it arrives in your terminal.
- Logging: All responses are saved in `logs/session-YYYYMMDD.log`.
- Modular codebase for easy maintenance and extension.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer recommended)
- An OpenAI API key

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/vicebas/bash-assistant.git
   cd bash-assistant
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure your OpenAI API key:**
   - Create a `.env` file in the project root:
     ```
     OPENAI_API_KEY=your-openai-api-key-here
     ```

4. **(Optional) Make the CLI globally available:**
   ```bash
   npm install -g .
   ```

## Usage

### Run from project directory

```bash
./bin/codex-terminal.js
```

### Or, if installed globally

```bash
bash-assistant
```
