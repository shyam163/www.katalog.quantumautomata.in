#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import requests
import json

# Test data for the contact form
test_data = {
    "name": "John Test",
    "email": "john@test.com",
    "phone": "+1234567890",
    "company": "Test Company",
    "service": "custom-consultation",
    "budget": "10000-25000",
    "timeline": "1-month",
    "subject": "Test Subject",
    "message": "This is a test message from the test script to verify the contact form backend is working properly."
}

def test_contact_endpoint():
    url = "http://localhost:5002/contact"
    
    try:
        print("Testing contact form endpoint...")
        print(f"Sending POST request to: {url}")
        print(f"Data: {json.dumps(test_data, indent=2)}")
        print("-" * 50)
        
        response = requests.post(url, json=test_data, timeout=10)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response Headers: {dict(response.headers)}")
        
        try:
            result = response.json()
            print(f"Response JSON: {json.dumps(result, indent=2)}")
        except:
            print(f"Response Text: {response.text}")
            
        if response.status_code == 200:
            print("SUCCESS: Contact form endpoint is working!")
            return True
        else:
            print(f"ERROR: Contact form endpoint returned {response.status_code}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("ERROR: Could not connect to the server. Is the Flask app running on port 5002?")
        return False
    except requests.exceptions.RequestException as e:
        print(f"ERROR: Request failed: {e}")
        return False
    except Exception as e:
        print(f"ERROR: Unexpected error: {e}")
        return False

def test_health_endpoint():
    url = "http://localhost:5002/health"
    
    try:
        print("Testing health endpoint...")
        response = requests.get(url, timeout=5)
        
        if response.status_code == 200:
            result = response.json()
            print(f"Health check: {result}")
            return True
        else:
            print(f"Health check failed: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"Health check error: {e}")
        return False

if __name__ == "__main__":
    print("Testing Contact Form Backend")
    print("=" * 50)
    
    # Test health endpoint first
    if test_health_endpoint():
        print("\n" + "=" * 50)
        # Test contact endpoint
        test_contact_endpoint()
    
    print("\n" + "=" * 50)
    print("Test completed!")