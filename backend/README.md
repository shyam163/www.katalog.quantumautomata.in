# Contact Form Backend

A Python Flask backend for handling contact form submissions via Telegram bot.

## Features

- REST API endpoint for contact form submissions
- Telegram bot integration for instant notifications
- Form validation and error handling
- CORS enabled for frontend integration

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your Telegram bot credentials
```

3. Get your Telegram bot token:
   - Message @BotFather on Telegram
   - Create a new bot with `/newbot`
   - Copy the bot token

4. Get your Telegram chat ID:
   - Message your bot
   - Visit: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
   - Copy the chat ID from the response

5. Run the server:
```bash
python app.py
```

The server will run on `http://localhost:5002`

## API Endpoints

### POST /contact
Submit contact form data

**Request Body:**
```json
{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "company": "Example Corp",
    "service": "custom-consultation",
    "budget": "10000-25000",
    "timeline": "1-month",
    "subject": "Custom build inquiry",
    "message": "I need a custom workstation..."
}
```

**Response:**
```json
{
    "success": true,
    "message": "Your message has been sent successfully!"
}
```

### GET /health
Health check endpoint

## Environment Variables

- `TELEGRAM_BOT_TOKEN`: Your Telegram bot token
- `TELEGRAM_CHAT_ID`: Your Telegram chat ID for receiving messages