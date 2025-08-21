#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import requests
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

TELEGRAM_BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
TELEGRAM_CHAT_ID = os.getenv('TELEGRAM_CHAT_ID')

print(f"Bot Token: {TELEGRAM_BOT_TOKEN}")
print(f"Chat ID: {TELEGRAM_CHAT_ID}")

def send_test_message():
    if not TELEGRAM_BOT_TOKEN or not TELEGRAM_CHAT_ID:
        print("Error: Telegram bot token or chat ID not configured")
        return False
    
    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
    
    payload = {
        'chat_id': TELEGRAM_CHAT_ID,
        'text': "Hello World! This is a test message from your contact form backend.",
        'parse_mode': 'HTML'
    }
    
    try:
        print("Sending test message...")
        response = requests.post(url, json=payload, timeout=10)
        response.raise_for_status()
        
        result = response.json()
        if result.get('ok'):
            print("Success! Message sent to Telegram")
            print(f"Message ID: {result['result']['message_id']}")
            return True
        else:
            print(f"Telegram API error: {result}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"Network error: {e}")
        return False
    except Exception as e:
        print(f"Unexpected error: {e}")
        return False

def test_bot_info():
    """Test if the bot token is valid by getting bot info"""
    if not TELEGRAM_BOT_TOKEN:
        print("No bot token found")
        return False
        
    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/getMe"
    
    try:
        print("Testing bot token...")
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        
        result = response.json()
        if result.get('ok'):
            bot_info = result['result']
            print("Bot token is valid!")
            print(f"Bot name: {bot_info['first_name']}")
            print(f"Bot username: @{bot_info['username']}")
            return True
        else:
            print(f"Invalid bot token: {result}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"Network error: {e}")
        return False

if __name__ == "__main__":
    print("Testing Telegram Bot Connection")
    print("=" * 40)
    
    # Test bot token
    if test_bot_info():
        print()
        # Test sending message
        send_test_message()
    
    print("\n" + "=" * 40)
    print("Test completed!")