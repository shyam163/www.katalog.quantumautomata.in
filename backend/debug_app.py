#!/usr/bin/env python3
# -*- coding: utf-8 -*-
from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os
from datetime import datetime
import logging
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)
CORS(app)

logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

TELEGRAM_BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
TELEGRAM_CHAT_ID = os.getenv('TELEGRAM_CHAT_ID')

print("=== DEBUG INFO ===")
print(f"Bot Token loaded: {TELEGRAM_BOT_TOKEN is not None}")
print(f"Chat ID loaded: {TELEGRAM_CHAT_ID is not None}")
if TELEGRAM_BOT_TOKEN:
    print(f"Bot Token (first 10 chars): {TELEGRAM_BOT_TOKEN[:10]}...")
if TELEGRAM_CHAT_ID:
    print(f"Chat ID: {TELEGRAM_CHAT_ID}")
print("==================")

def send_telegram_message(message):
    print(f"DEBUG: Attempting to send message...")
    print(f"DEBUG: Token exists: {TELEGRAM_BOT_TOKEN is not None}")
    print(f"DEBUG: Chat ID exists: {TELEGRAM_CHAT_ID is not None}")
    
    if not TELEGRAM_BOT_TOKEN or not TELEGRAM_CHAT_ID:
        logger.error("Telegram bot token or chat ID not configured")
        return False
    
    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
    print(f"DEBUG: Sending to URL: {url}")
    
    payload = {
        'chat_id': TELEGRAM_CHAT_ID,
        'text': message,
        'parse_mode': 'HTML'
    }
    
    try:
        response = requests.post(url, json=payload)
        print(f"DEBUG: Response status: {response.status_code}")
        print(f"DEBUG: Response text: {response.text}")
        
        response.raise_for_status()
        logger.info("Message sent to Telegram successfully")
        return True
    except requests.exceptions.RequestException as e:
        logger.error(f"Failed to send Telegram message: {e}")
        print(f"DEBUG: Request exception: {e}")
        return False

def format_contact_message(data):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    message = f"""
New Contact Form Submission
Time: {timestamp}

Personal Information:
Name: {data.get('name', 'N/A')}
Email: {data.get('email', 'N/A')}
Phone: {data.get('phone', 'Not provided')}
Company: {data.get('company', 'Not provided')}

Service Details:
Service Interest: {data.get('service', 'N/A')}
Budget Range: {data.get('budget', 'Not specified')}
Timeline: {data.get('timeline', 'Not specified')}

Message:
Subject: {data.get('subject', 'N/A')}

Message:
{data.get('message', 'N/A')}
    """
    
    return message.strip()

@app.route('/contact', methods=['POST'])
def handle_contact_form():
    print("DEBUG: Contact form endpoint hit!")
    print(f"DEBUG: Request method: {request.method}")
    print(f"DEBUG: Request headers: {dict(request.headers)}")
    
    try:
        data = request.json
        print(f"DEBUG: Received data: {data}")
        
        required_fields = ['name', 'email', 'service', 'subject', 'message']
        missing_fields = [field for field in required_fields if not data.get(field)]
        
        if missing_fields:
            print(f"DEBUG: Missing fields: {missing_fields}")
            return jsonify({
                'success': False,
                'error': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400
        
        message = format_contact_message(data)
        print(f"DEBUG: Formatted message: {message}")
        
        if send_telegram_message(message):
            print("DEBUG: Telegram message sent successfully")
            return jsonify({
                'success': True,
                'message': 'Your message has been sent successfully! We will get back to you within 24 hours.'
            }), 200
        else:
            print("DEBUG: Failed to send Telegram message")
            return jsonify({
                'success': False,
                'error': 'Failed to send message. Please try again or contact us directly.'
            }), 500
            
    except Exception as e:
        print(f"DEBUG: Exception occurred: {e}")
        logger.error(f"Error processing contact form: {e}")
        return jsonify({
            'success': False,
            'error': 'Internal server error. Please try again later.'
        }), 500

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy', 
        'timestamp': datetime.now().isoformat(),
        'env_loaded': TELEGRAM_BOT_TOKEN is not None and TELEGRAM_CHAT_ID is not None
    })

if __name__ == '__main__':
    print("Starting debug Flask app...")
    app.run(debug=True, host='0.0.0.0', port=5002)