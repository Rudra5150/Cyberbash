(function initTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanels  = document.querySelectorAll('.tab-panel');

  tabButtons.forEach(function(btn) {
    btn.addEventListener('click', function() {
      tabButtons.forEach(function(b) {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false'); 
      });

      tabPanels.forEach(function(panel) {
        panel.classList.remove('active');
      });

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const targetId = btn.getAttribute('data-tab');
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }
    });
  });
})();

(function initSmoothScroll() {
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach(function(link) {
    link.addEventListener('click', function(e) {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    });
  });
})();

(function initScrollReveal() {
  if (!('IntersectionObserver' in window)) return;

  const sections = document.querySelectorAll('.section');
  sections.forEach(function(sec) {
    sec.style.opacity    = '0';
    sec.style.transform  = 'translateY(20px)';
    sec.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
  });

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.style.opacity   = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  sections.forEach(function(sec) { observer.observe(sec); });
})();

async function sendGroqMessage(terminalNum) {
  const apiKeyField = document.getElementById(`groq-key-${terminalNum}`);
  const inputField = document.getElementById(`chat-input-${terminalNum}`);
  const messagesContainer = document.getElementById(`chat-messages-${terminalNum}`);
  
  const userText = inputField.value.trim();
  const uiApiKey = apiKeyField ? apiKeyField.value.trim() : "";

  if (!userText) return;

  if (!uiApiKey) {
    alert("Please enter your Groq API key in the 'API KEY' field at the top of the chat panel.");
    return;
  }

  const userBubble = document.createElement('div');
  userBubble.className = 'chat-bubble user';
  userBubble.innerHTML = `<span class="chat-meta">User</span><p></p>`;
  userBubble.querySelector('p').textContent = userText;
  messagesContainer.appendChild(userBubble);
  
  inputField.value = '';
  messagesContainer.scrollTop = messagesContainer.scrollHeight;

  const botBubble = document.createElement('div');
  botBubble.className = 'chat-bubble bot';
  botBubble.innerHTML = `<span class="chat-meta">Groq AI</span><p class="bot-text">Processing inference...</p>`;
  messagesContainer.appendChild(botBubble);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
  
  const botTextElement = botBubble.querySelector('.bot-text');

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${uiApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        messages: [{ role: 'user', content: userText }],
        temperature: 0.6
      })
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    let reply = data.choices[0].message.content;

    reply = reply.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

    botTextElement.textContent = reply;

  } catch (error) {
    botTextElement.textContent = `Error connecting to engine: ${error.message}`;
    botTextElement.style.color = '#ff6b6b';
  }
  
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

window.addEventListener('keydown', function(e) {
  if (e.key === 'Enter') {
    const activeElement = document.activeElement;
    if (activeElement && activeElement.classList.contains('chat-input')) {
      const idMatch = activeElement.id.match(/\d+$/);
      if (idMatch) {
        sendGroqMessage(idMatch[0]);
      }
    }
  }
});