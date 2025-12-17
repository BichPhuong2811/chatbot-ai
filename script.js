// DOM Elements
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const typingIndicator = document.getElementById('typingIndicator');

// API Endpoint - Sẽ thay bằng URL Vercel sau khi deploy
// Đang dùng localhost cho development
const API_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3000/api/ai'
    : '/api/ai'; // Sẽ tự động dùng domain hiện tại trên Vercel

// Add message to chat
function addMessage(content, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = isUser ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    
    const messageText = document.createElement('p');
    messageText.textContent = content;
    
    messageContent.appendChild(messageText);
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(messageContent);
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    return messageDiv;
}

// Show/hide typing indicator
function showTyping() {
    typingIndicator.style.display = 'flex';
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function hideTyping() {
    typingIndicator.style.display = 'none';
}

// Send message to API
async function sendMessage() {
    const message = userInput.value.trim();
    
    if (!message) return;
    
    // Clear input
    userInput.value = '';
    
    // Add user message
    addMessage(message, true);
    
    // Show typing indicator
    showTyping();
    
    try {
        // Send to API
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message: message }),
        });
        
        hideTyping();
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.error) {
            addMessage(`Lỗi: ${data.error}`);
        } else if (data.reply) {
            addMessage(data.reply);
        } else {
            addMessage('Không nhận được phản hồi từ AI');
        }
    } catch (error) {
        hideTyping();
        console.error('Error:', error);
        addMessage(`Xin lỗi, có lỗi xảy ra: ${error.message}`);
    }
}

// Event Listeners
sendButton.addEventListener('click', sendMessage);

userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// Handle Shift+Enter for new line
userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.shiftKey) {
        // Allow default behavior (new line)
        return;
    }
});

// Auto-resize textarea (if using textarea instead of input)
// userInput.addEventListener('input', function() {
//     this.style.height = 'auto';
//     this.style.height = (this.scrollHeight) + 'px';
// });

// Focus input on load
window.addEventListener('load', () => {
    userInput.focus();
});