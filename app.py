#!/usr/bin/env python3
"""Random Joke Generator - Flask Backend"""

import requests
import logging
from flask import Flask, render_template, jsonify, request
from datetime import datetime

# Configure Flask app
app = Flask(__name__)
app.config['JSON_SORT_KEYS'] = False

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Constants
JOKE_API_URL = "https://v2.jokeapi.dev/joke"
TIMEOUT = 10
AVAILABLE_CATEGORIES = ["general", "programming", "knock-knock"]
DEFAULT_CATEGORY = "any"

# Fallback jokes in case API is unavailable
FALLBACK_JOKES = [
    "Why did the programmer quit his job? Because he didn't get arrays.",
    "How many programmers does it take to change a light bulb? None, that's a hardware problem.",
    "Why do Java developers wear glasses? Because they don't C#.",
    "What's a programmer's favorite hangout place? Foo bar.",
    "Why did the developer go broke? Because he used up all his cache.",
    "What do you call a programmer from Finland? Nerdic.",
    "Why did the programmer refuse to take a break? He was stuck in an infinite loop.",
    "How do you comfort a JavaScript bug? You console it.",
]


@app.route('/')
def index():
    """Serve the main HTML page"""
    return render_template('index.html')


@app.route('/api/joke', methods=['GET'])
def get_joke():
    """Fetch a random joke from JokeAPI
    
    Query Parameters:
        category (str): Type of joke - 'general', 'programming', 'knock-knock', or 'any'
    
    Returns:
        JSON response with joke data or error message
    """
    try:
        # Get category from query parameters
        category = request.args.get('category', 'any').lower()
        
        # Validate category
        if category != 'any' and category not in AVAILABLE_CATEGORIES:
            logger.warning(f"Invalid category requested: {category}")
            return jsonify({
                'success': False,
                'error': f'Invalid category. Choose from: {', '.join(AVAILABLE_CATEGORIES)} or any',
                'available_categories': AVAILABLE_CATEGORIES
            }), 400
        
        # Build API URL
        if category == 'any':
            url = f"{JOKE_API_URL}/Any"
        else:
            url = f"{JOKE_API_URL}/{category}"
        
        logger.info(f"Fetching joke from category: {category}")
        
        # Make request to JokeAPI
        response = requests.get(url, timeout=TIMEOUT)
        response.raise_for_status()
        
        data = response.json()
        
        # Handle error response from API
        if data.get('error'):
            logger.error(f"API returned error: {data.get('message')}")
            return jsonify({
                'success': False,
                'error': 'Error fetching joke from API',
                'details': data.get('message', 'Unknown error')
            }), 500
        
        # Format response
        result = {
            'success': True,
            'type': data.get('type', 'single'),  # 'single' or 'twopart'
            'category': data.get('category', 'unknown'),
            'safe': data.get('safe', True),
            'timestamp': datetime.now().isoformat()
        }
        
        # Handle single vs two-part jokes
        if data.get('type') == 'twopart':
            result['setup'] = data.get('setup')
            result['delivery'] = data.get('delivery')
            result['joke'] = f"{data.get('setup')}\n\n{data.get('delivery')}"
        else:
            result['joke'] = data.get('joke')
        
        logger.info(f"Successfully fetched joke from {category}")
        return jsonify(result), 200
    
    except requests.exceptions.Timeout:
        logger.error("Request to JokeAPI timed out")
        return jsonify({
            'success': False,
            'error': 'Request timed out',
            'message': 'The joke API took too long to respond'
        }), 504
    
    except requests.exceptions.ConnectionError:
        logger.error("Connection error while fetching joke")
        return jsonify({
            'success': False,
            'error': 'Connection failed',
            'message': 'Could not connect to the joke API. Showing a fallback joke.',
            'fallback_joke': get_fallback_joke()
        }), 503
    
    except requests.exceptions.HTTPError as e:
        logger.error(f"HTTP error occurred: {e}")
        return jsonify({
            'success': False,
            'error': 'HTTP error',
            'status_code': e.response.status_code
        }), 500
    
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'An unexpected error occurred',
            'message': str(e)
        }), 500


@app.route('/api/categories', methods=['GET'])
def get_categories():
    """Return available joke categories"""
    return jsonify({
        'success': True,
        'categories': AVAILABLE_CATEGORIES + ['any']
    }), 200


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    try:
        response = requests.get(f"{JOKE_API_URL}/Any", timeout=5)
        api_status = 'healthy' if response.status_code == 200 else 'unhealthy'
    except:
        api_status = 'unreachable'
    
    return jsonify({
        'status': 'ok',
        'app': 'joke-generator',
        'api_status': api_status,
        'timestamp': datetime.now().isoformat()
    }), 200


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({
        'success': False,
        'error': 'Not found',
        'message': 'The requested endpoint does not exist'
    }), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    logger.error(f"Internal server error: {error}")
    return jsonify({
        'success': False,
        'error': 'Internal server error',
        'message': 'Something went wrong on the server'
    }), 500


def get_fallback_joke():
    """Return a random fallback joke"""
    import random
    return random.choice(FALLBACK_JOKES)


if __name__ == '__main__':
    logger.info("Starting Joke Generator application...")
    app.run(debug=True, host='0.0.0.0', port=5000)
