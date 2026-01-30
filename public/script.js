const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Initialize conversation history to maintain context
let conversationHistory = [];

function appendMessage(sender, text) {
  const messageDiv = document.createElement('div');
  messageDiv.classList.add('message', sender);
  messageDiv.textContent = text;
  chatBox.appendChild(messageDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
  return messageDiv;
}

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const message = userInput.value.trim();
  if (!message) return;

  // 1. Add user's message to chat box
  appendMessage('user', message);

  // Clear input and disable
  userInput.value = '';
  userInput.disabled = true;

  // Add to history
  conversationHistory.push({ role: 'user', content: message });

  // 2. Show a temporary "Thinking..." message
  // We keep a reference to this div to update it later
  const botMessageDiv = appendMessage('bot', 'Thinking...');

  try {
    // 3. Send POST request to backend with full history
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation: conversationHistory })
    });

    const data = await response.json();

    if (response.ok && data.result) {
      // 4. Replace "Thinking..." with the AI's reply
      botMessageDiv.textContent = data.result;

      // Add AI response to history
      conversationHistory.push({ role: 'model', content: data.result });
    } else {
      throw new Error(data.error || 'Failed to get response from server.');
    }

  } catch (error) {
    console.error('Error:', error);
    botMessageDiv.textContent = 'Sorry, no response received.';
    // Optional: style the error
    botMessageDiv.style.color = 'red';
  } finally {
    userInput.disabled = false;
    userInput.focus();
    // Ensure scroll to bottom after text update
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});
