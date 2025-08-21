#!/usr/bin/env python3
# -*- coding: utf-8 -*-
from flask import Flask, request, jsonify
from flask_cors import CORS, cross_origin
import requests
import os
from datetime import datetime
import logging
from dotenv import load_dotenv
import pathlib

# Load environment variables from .env file
env_path = pathlib.Path(__file__).parent / '.env'
load_dotenv(dotenv_path=env_path)

app = Flask(__name__)

# Enhanced CORS configuration with debugging
CORS(app, 
     origins=['*'],  # Allow all origins for now
     methods=['GET', 'POST', 'OPTIONS'],
     allow_headers=['Content-Type', 'Authorization', 'Accept'],
     supports_credentials=False)

# Enable CORS debugging
logging.getLogger('flask_cors').level = logging.DEBUG

# Enhanced logging configuration
logging.basicConfig(
    level=logging.DEBUG,
    format='%(asctime)s %(levelname)s %(name)s: %(message)s'
)
logger = logging.getLogger(__name__)

TELEGRAM_BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
TELEGRAM_CHAT_ID = os.getenv('TELEGRAM_CHAT_ID')

print("=== STARTUP DEBUG INFO ===")
print(f"Bot Token loaded: {TELEGRAM_BOT_TOKEN is not None}")
print(f"Chat ID loaded: {TELEGRAM_CHAT_ID is not None}")
if TELEGRAM_BOT_TOKEN:
    print(f"Bot Token (first 10 chars): {TELEGRAM_BOT_TOKEN[:10]}...")
if TELEGRAM_CHAT_ID:
    print(f"Chat ID: {TELEGRAM_CHAT_ID}")
print("==========================")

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
    print(f"DEBUG: Payload prepared")
    
    try:
        print("DEBUG: Making POST request to Telegram...")
        response = requests.post(url, json=payload, timeout=30)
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
= New Contact Form Submission
=Å Time: {timestamp}

=d Personal Information:
" Name: {data.get('name', 'N/A')}
" Email: {data.get('email', 'N/A')}
" Phone: {data.get('phone', 'Not provided')}
" Company: {data.get('company', 'Not provided')}

<¯ Service Details:
" Service Interest: {data.get('service', 'N/A')}
" Budget Range: {data.get('budget', 'Not specified')}
" Timeline: {data.get('timeline', 'Not specified')}

=¬ Message:
Subject: {data.get('subject', 'N/A')}

Message:
{data.get('message', 'N/A')}
    """
    
    return message.strip()

@app.before_request
def log_request_info():
    print(f"DEBUG: {request.method} request to {request.url}")
    print(f"DEBUG: Headers: {dict(request.headers)}")
    if request.method == 'POST':
        print(f"DEBUG: Content-Type: {request.content_type}")
        if request.is_json:
            print(f"DEBUG: JSON data: {request.json}")
        else:
            print(f"DEBUG: Raw data: {request.data}")

@app.route('/contact', methods=['POST', 'OPTIONS'])
@cross_origin()
def handle_contact_form():
    print("DEBUG: /contact endpoint hit!")
    
    # Handle preflight OPTIONS request
    if request.method == 'OPTIONS':
        print("DEBUG: Handling OPTIONS preflight request")
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
        response.headers.add('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
        return response
    
    try:
        # Check if request has JSON data
        if not request.is_json:
            print("DEBUG: Request is not JSON")
            return jsonify({
                'success': False,
                'error': 'Request must be JSON'
            }), 400
            
        data = request.json
        print(f"DEBUG: Received data: {data}")
        
        if not data:
            print("DEBUG: No data received")
            return jsonify({
                'success': False,
                'error': 'No data received'
            }), 400
        
        required_fields = ['name', 'email', 'service', 'subject', 'message']
        missing_fields = [field for field in required_fields if not data.get(field)]
        
        if missing_fields:
            print(f"DEBUG: Missing fields: {missing_fields}")
            return jsonify({
                'success': False,
                'error': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400
        
        print("DEBUG: Formatting message...")
        message = format_contact_message(data)
        print(f"DEBUG: Formatted message (first 100 chars): {message[:100]}...")
        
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
            'error': 'Internal server error. Please try again later.',
            'debug_error': str(e)
        }), 500

@app.route('/test', methods=['GET', 'POST'])
@cross_origin()
def test_endpoint():
    print("DEBUG: /test endpoint hit!")
    
    if request.method == 'POST':
        data = request.json if request.is_json else {}
        return jsonify({
            'status': 'success',
            'method': 'POST',
            'received_data': data,
            'timestamp': datetime.now().isoformat()
        })
    else:
        return jsonify({
            'status': 'success',
            'method': 'GET',
            'message': 'Test endpoint is working!',
            'timestamp': datetime.now().isoformat()
        })

@app.route('/health', methods=['GET'])
@cross_origin()
def health_check():
    return jsonify({
        'status': 'healthy', 
        'timestamp': datetime.now().isoformat(),
        'env_loaded': TELEGRAM_BOT_TOKEN is not None and TELEGRAM_CHAT_ID is not None,
        'cors_enabled': True
    })

# Add CORS headers to all responses
@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization,Accept')
    response.headers.add('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
    print(f"DEBUG: Response headers: {dict(response.headers)}")
    return response

if __name__ == '__main__':
    print("Starting enhanced Flask app with debugging...")
    app.run(debug=True, host='0.0.0.0', port=5002)