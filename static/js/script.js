/**
 * Joke Generator - Frontend JavaScript
 */

const API_BASE = '/api';
const TIMEOUT = 10000; // 10 seconds

// DOM Elements
const getJokeBtn = document.getElementById('get-joke-btn');
const shareBtn = document.getElementById('share-btn');
const categorySelect = document.getElementById('category');
const jokeContent = document.getElementById('joke-content');
const jokeInfo = document.getElementById('joke-info');
const jokeCategory = document.getElementById('joke-category');
const jokeType = document.getElementById('joke-type');
const loadingDiv = document.getElementById('loading');
const errorDiv = document.getElementById('error');
const errorMessage = document.getElementById('error-message');

let currentJoke = null;

/**
 * Initialize event listeners
 */
function init() {
    getJokeBtn.addEventListener('click', fetchJoke);
    shareBtn.addEventListener('click', shareJoke);
    categorySelect.addEventListener('change', fetchJoke);
    
    // Fetch a joke on page load
    fetchJoke();
}

/**
 * Fetch a joke from the API
 */
async function fetchJoke() {
    const category = categorySelect.value;
    
    try {
        // Clear previous states
        clearError();
        showLoading();
        disableButtons();
        
        // Build URL with category parameter
        const url = `${API_BASE}/joke${category !== 'any' ? `?category=${category}` : ''}`;
        
        // Fetch with timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), TIMEOUT);
        
        const response = await fetch(url, {
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (!data.success) {
            throw new Error(data.error || 'Failed to fetch joke');
        }
        
        // Store and display joke
        currentJoke = data.joke;
        displayJoke(data);
        enableShareButton();
        
        // Log success
        console.log('Joke fetched successfully:', data);
        
    } catch (error) {
        handleError(error);
        console.error('Error fetching joke:', error);
    } finally {
        hideLoading();
        enableButtons();
    }
}

/**
 * Display joke on the page
 */
function displayJoke(data) {
    // Set joke content
    jokeContent.textContent = data.joke;
    
    // Set joke metadata
    if (data.category) {
        jokeCategory.textContent = `📁 ${capitalize(data.category)}`;
    }
    
    if (data.type) {
        jokeType.textContent = `🎯 ${data.type === 'twopart' ? 'Two-Part' : 'Single'}`;
    }
    
    // Show joke info
    jokeInfo.style.display = 'flex';
    
    // Animate joke entry
    jokeContent.style.opacity = '0';
    setTimeout(() => {
        jokeContent.style.opacity = '1';
        jokeContent.style.transition = 'opacity 0.3s ease';
    }, 10);
}

/**
 * Copy joke to clipboard
 */
async function shareJoke() {
    if (!currentJoke) return;
    
    try {
        // Use modern Clipboard API if available
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(currentJoke);
        } else {
            // Fallback for older browsers
            fallbackCopyToClipboard(currentJoke);
        }
        
        // Show success feedback
        const originalText = shareBtn.innerHTML;
        shareBtn.innerHTML = '<span class="btn-icon">✓</span> Copied!';
        shareBtn.style.background = 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)';
        
        setTimeout(() => {
            shareBtn.innerHTML = originalText;
            shareBtn.style.background = '';
        }, 2000);
        
        console.log('Joke copied to clipboard');
        
    } catch (error) {
        console.error('Failed to copy joke:', error);
        alert('Failed to copy joke to clipboard');
    }
}

/**
 * Fallback copy to clipboard for older browsers
 */
function fallbackCopyToClipboard(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
}

/**
 * Handle errors
 */
function handleError(error) {
    let message = 'Unable to fetch joke. Please try again.';
    
    if (error.name === 'AbortError') {
        message = 'Request timed out. The server took too long to respond.';
    } else if (error.message) {
        message = error.message;
    }
    
    showError(message);
}

/**
 * Show error message
 */
function showError(message) {
    errorMessage.textContent = message;
    errorDiv.style.display = 'block';
    jokeContent.textContent = '😞 Oops! Something went wrong.';
    jokeInfo.style.display = 'none';
}

/**
 * Clear error message
 */
function clearError() {
    errorDiv.style.display = 'none';
    errorMessage.textContent = '';
}

/**
 * Show loading indicator
 */
function showLoading() {
    loadingDiv.style.display = 'flex';
    jokeContent.textContent = '';
    jokeInfo.style.display = 'none';
}

/**
 * Hide loading indicator
 */
function hideLoading() {
    loadingDiv.style.display = 'none';
}

/**
 * Disable buttons during loading
 */
function disableButtons() {
    getJokeBtn.disabled = true;
    shareBtn.disabled = true;
    categorySelect.disabled = true;
}

/**
 * Enable buttons after loading
 */
function enableButtons() {
    getJokeBtn.disabled = false;
    categorySelect.disabled = false;
}

/**
 * Enable share button only when a joke is loaded
 */
function enableShareButton() {
    shareBtn.disabled = false;
}

/**
 * Capitalize first letter of string
 */
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Initialize on DOM ready
 */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
