# -*- coding: utf-8 -*-
from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os
from datetime import datetime
import logging
from dotenv import load_dotenv

# Load environment variables from .env file
import pathlib
env_path = pathlib.Path(__file__).parent / '.env'
load_dotenv(dotenv_path=env_path)

app = Flask(__name__)
CORS(app)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

TELEGRAM_BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
TELEGRAM_CHAT_ID = os.getenv('TELEGRAM_CHAT_ID')

print(f"DEBUG: Bot token loaded: {TELEGRAM_BOT_TOKEN is not None}")
print(f"DEBUG: Chat ID loaded: {TELEGRAM_CHAT_ID is not None}")
if TELEGRAM_BOT_TOKEN:
    print(f"DEBUG: Bot token starts with: {TELEGRAM_BOT_TOKEN[:10]}...")
if TELEGRAM_CHAT_ID:
    print(f"DEBUG: Chat ID: {TELEGRAM_CHAT_ID}")

def send_telegram_message(message):
    print("DEBUG: send_telegram_message called")
    print(f"DEBUG: Message length: {len(message)}")
    
    if not TELEGRAM_BOT_TOKEN or not TELEGRAM_CHAT_ID:
        print("DEBUG: Missing credentials")
        logger.error("Telegram bot token or chat ID not configured")
        return False
    
    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
    print(f"DEBUG: Sending to URL: {url}")
    
    payload = {
        'chat_id': TELEGRAM_CHAT_ID,
        'text': message,
        'parse_mode': 'HTML'
    }
    print(f"DEBUG: Payload: {payload}")
    
    try:
        print("DEBUG: Making POST request...")
        response = requests.post(url, json=payload)
        print(f"DEBUG: Response status: {response.status_code}")
        print(f"DEBUG: Response text: {response.text}")
        
        response.raise_for_status()
        logger.info("Message sent to Telegram successfully")
        return True
    except requests.exceptions.RequestException as e:
        print(f"DEBUG: Request exception: {e}")
        logger.error(f"Failed to send Telegram message: {e}")
        return False

def format_contact_message(data):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    message = f"""
<b>🔔 New Contact Form Submission</b>
<b>📅 Time:</b> {timestamp}

<b>👤 Personal Information:</b>
• <b>Name:</b> {data.get('name', 'N/A')}
• <b>Email:</b> {data.get('email', 'N/A')}
• <b>Phone:</b> {data.get('phone', 'Not provided')}
• <b>Company:</b> {data.get('company', 'Not provided')}

<b>🎯 Service Details:</b>
• <b>Service Interest:</b> {data.get('service', 'N/A')}
• <b>Budget Range:</b> {data.get('budget', 'Not specified')}
• <b>Timeline:</b> {data.get('timeline', 'Not specified')}

<b>💬 Message:</b>
{data.get('message', 'No message provided')}
    """
    
    return message.strip()

@app.route('/contact', methods=['POST'])
def handle_contact_form():
    print("DEBUG: /contact endpoint hit!")
    try:
        data = request.json
        print(f"DEBUG: Received data: {data}")
        
        # Check required fields
        if not data.get('name'):
            return jsonify({
                'success': False,
                'error': 'Name is required'
            }), 400
            
        if not data.get('service'):
            return jsonify({
                'success': False,
                'error': 'Service selection is required'
            }), 400
            
        # Check that either email OR phone is provided
        if not data.get('email') and not data.get('phone'):
            return jsonify({
                'success': False,
                'error': 'Either email or phone number is required'
            }), 400
        
        print("DEBUG: Formatting message...")
        message = format_contact_message(data)
        print(f"DEBUG: Formatted message: {message[:100]}...")
        
        print("DEBUG: Calling send_telegram_message...")
        if send_telegram_message(message):
            print("DEBUG: Message sent successfully!")
            return jsonify({
                'success': True,
                'message': 'Your message has been sent successfully! We will get back to you within 24 hours.'
            }), 200
        else:
            print("DEBUG: Failed to send message!")
            return jsonify({
                'success': False,
                'error': 'Failed to send message. Please try again or contact us directly.'
            }), 500
            
    except Exception as e:
        print(f"DEBUG: Exception: {e}")
        logger.error(f"Error processing contact form: {e}")
        return jsonify({
            'success': False,
            'error': 'Internal server error. Please try again later.'
        }), 500

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

@app.route('/test-form', methods=['GET'])
def test_form():
    return open('/var/www/www.katalog.quantumautomata.in/backend/test_form.html').read()

@app.route('/simple-test', methods=['GET'])
def simple_test():
    return open('/var/www/www.katalog.quantumautomata.in/backend/simple_test.html').read()

if __name__ == '__main__':
    if not TELEGRAM_BOT_TOKEN:
        logger.warning("TELEGRAM_BOT_TOKEN environment variable not set")
    if not TELEGRAM_CHAT_ID:
        logger.warning("TELEGRAM_CHAT_ID environment variable not set")
    
    app.run(debug=True, host='127.0.0.1', port=5002)