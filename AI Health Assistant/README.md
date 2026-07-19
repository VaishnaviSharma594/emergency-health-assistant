# AI Health Assistant

A comprehensive health assistant web application with emergency SMS alerts and AI-powered doctor consultations using multiple AI services.

## Features

- **Health Profile Management**: Create and manage personal health profiles
- **Emergency SMS Alerts**: Send emergency alerts to contacts via Twilio
- **AI Doctor Chat**: Conversational AI doctor with multiple service fallback
- **Theme Toggle**: Light/dark mode support
- **Health Card Storage**: Save important medical information

## AI Services Support

The AI doctor supports multiple AI services with automatic fallback:

1. **OpenAI GPT-3.5-turbo** (Primary - requires billing)
2. **Grok by xAI** (Free tier available)
3. **Together AI** (Free models available)
4. **Anthropic Claude** (Free tier available)
5. **Local Fallback** (Intelligent keyword-based responses)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env` and configure your API keys:

```bash
cp .env.example .env
```

### 3. AI Service Setup

#### Option A: OpenAI (Requires Billing)
1. Sign up at [OpenAI Platform](https://platform.openai.com/)
2. Add billing/credits to your account
3. Get your API key from [API Keys](https://platform.openai.com/account/api-keys)
4. Set `OPENAI_API_KEY=your_key_here`

#### Option B: Grok by xAI (Free)
1. Sign up at [xAI](https://x.ai/)
2. Get your API key
3. Set `GROK_API_KEY=your_key_here`

#### Option C: Together AI (Free Models)
1. Sign up at [Together AI](https://together.ai/)
2. Get your API key
3. Set `TOGETHER_API_KEY=your_key_here`

#### Option D: Anthropic Claude (Free Tier)
1. Sign up at [Anthropic](https://console.anthropic.com/)
2. Get your API key
3. Set `ANTHROPIC_API_KEY=your_key_here`

### 4. SMS Setup (Optional)

For SMS emergency alerts:

1. Sign up for [Twilio](https://www.twilio.com/)
2. Get your Account SID, Auth Token, and phone number
3. Set the environment variables:
   ```
   TWILIO_ACCOUNT_SID=your_sid
   TWILIO_AUTH_TOKEN=your_token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

### 5. Start the Server

```bash
npm start
```

Or for development:

```bash
npm run dev
```

The server will run on `http://localhost:3000`

## Usage

1. Open `index1.html` in your browser
2. Create a health profile (password is optional)
3. Use the AI Doctor chat for health questions
4. Set up emergency contacts for SMS alerts
5. Toggle between light/dark themes

## API Endpoints

- `POST /api/doctor` - AI doctor consultation
- `POST /api/send-sms` - Send emergency SMS

## Architecture

- **Frontend**: HTML/CSS/JavaScript with theme variables
- **Backend**: Node.js/Express with multiple AI service integration
- **SMS**: Twilio integration for emergency alerts
- **Storage**: Local browser storage for user data

## Fallback System

The AI doctor tries services in this order:
1. OpenAI (if configured and has credits)
2. Grok (if configured)
3. Together AI (if configured)
4. Claude (if configured)
5. Local intelligent responses (always available)

This ensures the chat always works, even without API keys or billing.

## Contributing

Feel free to contribute improvements or additional AI service integrations!