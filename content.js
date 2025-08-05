// Content script for ISL Converter Extension
console.log('ISL Converter: Content script loaded');

class ISLTranscriptCapture {
  constructor() {
    this.isActive = false;
    this.lastTranscript = '';
    this.transcriptObserver = null;
    this.currentPlatform = this.detectPlatform();
    this.settings = { autoConvert: true, showAvatar: true };
    this.islFloatingPanel = null;
    this.avatar = null;
    
    this.init();
  }
  
  async init() {
    // Get settings
    this.settings = await this.getSettings();
    
    // Start monitoring transcripts
    this.startTranscriptMonitoring();
    
    // Create floating ISL panel
    this.createFloatingPanel();
    
    // Listen for messages from background script
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'showISLResult') {
        this.displayISLResult(request.data);
      }
    });
    
    console.log(`ISL Converter: Initialized for ${this.currentPlatform}`);
  }
  
  detectPlatform() {
    const hostname = window.location.hostname;
    if (hostname.includes('udemy.com')) return 'udemy';
    if (hostname.includes('coursera.org')) return 'coursera';
    return 'unknown';
  }
  
  async getSettings() {
    return new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage({ action: 'getSettings' }, (response) => {
          if (chrome.runtime.lastError) {
            console.error('Error getting settings:', chrome.runtime.lastError);
            resolve({ autoConvert: true, showAvatar: true });
            return;
          }
          resolve(response || { autoConvert: true, showAvatar: true });
        });
      } catch (error) {
        console.error('Error sending message:', error);
        resolve({ autoConvert: true, showAvatar: true });
      }
    });
  }
  
  startTranscriptMonitoring() {
    if (this.currentPlatform === 'udemy') {
      this.monitorUdemyTranscripts();
    } else if (this.currentPlatform === 'coursera') {
      this.monitorCourseraTranscripts();
    }
  }
  
  monitorUdemyTranscripts() {
    // Udemy transcript selectors
    const transcriptSelectors = [
      '[data-purpose="transcript-cue"]',
      '.transcript--cue--3yJhF',
      '.cc-text',
      '.vjs-text-track-display',
      '[aria-live="assertive"]'
    ];
    
    const checkTranscripts = () => {
      for (const selector of transcriptSelectors) {
        const transcriptElements = document.querySelectorAll(selector);
        if (transcriptElements.length > 0) {
          this.processTranscriptElements(transcriptElements);
          break;
        }
      }
    };
    
    // Check every 2 seconds
    setInterval(checkTranscripts, 2000);
    
    // Also observe DOM changes
    this.observeTranscriptChanges(transcriptSelectors);
  }
  
  monitorCourseraTranscripts() {
    // Coursera transcript selectors
    const transcriptSelectors = [
      '[data-testid="transcript-line"]',
      '.rc-CML',
      '.transcript-line',
      '.video-transcript-line',
      '[aria-describedby*="transcript"]'
    ];
    
    const checkTranscripts = () => {
      for (const selector of transcriptSelectors) {
        const transcriptElements = document.querySelectorAll(selector);
        if (transcriptElements.length > 0) {
          this.processTranscriptElements(transcriptElements);
          break;
        }
      }
    };
    
    // Check every 2 seconds
    setInterval(checkTranscripts, 2000);
    
    // Also observe DOM changes
    this.observeTranscriptChanges(transcriptSelectors);
  }
  
  observeTranscriptChanges(selectors) {
    const targetNode = document.body;
    const config = { childList: true, subtree: true };
    
    this.transcriptObserver = new MutationObserver((mutationsList) => {
      for (const mutation of mutationsList) {
        if (mutation.type === 'childList') {
          for (const selector of selectors) {
            const newTranscripts = document.querySelectorAll(selector);
            if (newTranscripts.length > 0) {
              this.processTranscriptElements(newTranscripts);
              break;
            }
          }
        }
      }
    });
    
    this.transcriptObserver.observe(targetNode, config);
  }
  
  processTranscriptElements(elements) {
    let currentTranscript = '';
    
    // Get the most recent or active transcript
    if (elements.length > 0) {
      // Try to find the currently active transcript
      const activeElement = Array.from(elements).find(el => 
        el.classList.contains('active') || 
        el.classList.contains('current') ||
        el.getAttribute('aria-current') === 'true'
      );
      
      if (activeElement) {
        currentTranscript = activeElement.textContent.trim();
      } else {
        // Get the last transcript element
        const lastElement = elements[elements.length - 1];
        currentTranscript = lastElement.textContent.trim();
      }
    }
    
    if (currentTranscript && currentTranscript !== this.lastTranscript) {
      this.lastTranscript = currentTranscript;
      
      if (this.settings.autoConvert) {
        // Send transcript text directly to popup
        chrome.runtime.sendMessage({
          action: 'sendTranscriptText',
          text: currentTranscript,
          platform: this.currentPlatform
        });
      }
      
      // Update floating panel with new transcript
      this.updateFloatingPanel(currentTranscript);
    }
  }
  
  async convertTranscriptToISL(text) {
    try {
      // Use offline ISL converter - no API needed
      if (!this.islConverter) {
        this.islConverter = new ISLConverter();
      }
      
      const result = this.islConverter.convertToISL(text);
      
      if (!result.success) {
        throw new Error(result.error || 'Conversion failed');
      }
      
      this.displayISLResult(result);
      
      // Save to history
      try {
        chrome.runtime.sendMessage({
          action: 'saveConversion',
          conversion: {
            originalText: text,
            platform: this.currentPlatform,
            url: window.location.href,
            result: result
          }
        });
      } catch (error) {
        console.error('Error saving conversion:', error);
      }
      
    } catch (error) {
      console.error('ISL Conversion error:', error);
      this.showError('Failed to convert transcript to ISL');
    }
  }
  
  createFloatingPanel() {
    // Create floating panel for ISL display
    this.islFloatingPanel = document.createElement('div');
    this.islFloatingPanel.id = 'isl-floating-panel';
    this.islFloatingPanel.innerHTML = `
      <div class="isl-panel-header">
        <span class="isl-panel-title">🤟 ISL Converter</span>
        <div class="isl-panel-controls">
          <button id="isl-toggle-btn" title="Toggle ISL Panel">_</button>
          <button id="isl-close-btn" title="Close ISL Panel">×</button>
        </div>
      </div>
      <div class="isl-panel-content">
        <div class="isl-transcript-section">
          <h4>Current Transcript:</h4>
          <div id="isl-current-transcript">Waiting for transcript...</div>
        </div>
        <div class="isl-conversion-section">
          <h4>ISL Conversion:</h4>
          <div id="isl-conversion-result">No conversion yet</div>
          <div id="isl-avatar-container" style="display: none;">
            <h4>3D Avatar:</h4>
            <div id="isl-avatar-viewport"></div>
            <div class="avatar-controls">
              <button id="isl-play-avatar-btn">Play Animation</button>
              <button id="isl-stop-avatar-btn">Stop</button>
            </div>
          </div>
          <button id="isl-convert-btn">Convert to ISL</button>
        </div>
      </div>
    `;
    
    // Add event listeners
    document.body.appendChild(this.islFloatingPanel);
    
    document.getElementById('isl-close-btn').addEventListener('click', () => {
      this.islFloatingPanel.style.display = 'none';
    });
    
    document.getElementById('isl-toggle-btn').addEventListener('click', () => {
      const content = this.islFloatingPanel.querySelector('.isl-panel-content');
      content.style.display = content.style.display === 'none' ? 'block' : 'none';
    });
    
    document.getElementById('isl-convert-btn').addEventListener('click', () => {
      if (this.lastTranscript) {
        this.convertTranscriptToISL(this.lastTranscript);
      }
    });
    
    // Avatar control event listeners
    const playAvatarBtn = document.getElementById('isl-play-avatar-btn');
    const stopAvatarBtn = document.getElementById('isl-stop-avatar-btn');
    
    if (playAvatarBtn) {
      playAvatarBtn.addEventListener('click', () => {
        this.playAvatarAnimation();
      });
    }
    
    if (stopAvatarBtn) {
      stopAvatarBtn.addEventListener('click', () => {
        this.stopAvatarAnimation();
      });
    }
    
    // Make panel draggable
    this.makeDraggable(this.islFloatingPanel);
    
    // Initialize 3D avatar if enabled
    this.initializeAvatar();
  }
  
  updateFloatingPanel(transcript) {
    const transcriptDiv = document.getElementById('isl-current-transcript');
    if (transcriptDiv) {
      transcriptDiv.textContent = transcript;
    }
  }
  
  displayISLResult(result) {
    const resultDiv = document.getElementById('isl-conversion-result');
    if (!resultDiv) return;
    
    try {
      if (!result || typeof result !== 'object') {
        throw new Error('Invalid result data');
      }
      
      const gloss = result.isl_structure?.gloss || 'No gloss available';
      const animationSequence = result.animation_sequence || [];
      const grammarNotes = result.grammar_notes || [];
      const signML = result.signml || '';
      const hamnosys = result.hamnosys || '';
      
      resultDiv.innerHTML = `
        <div class="isl-result">
          <p><strong>ISL Gloss:</strong> ${gloss}</p>
          <p><strong>Signs:</strong> ${animationSequence.length} | <strong>Word Order:</strong> SOV</p>
          
          <div class="isl-sign-sequence">
            <strong>Sign Sequence:</strong><br>
            ${animationSequence.map(sign => 
              `<span class="sign-badge ${sign.type || 'default'}" title="Location: ${sign.location}, Movement: ${sign.movement}">${sign.sign || 'Unknown'}</span>`
            ).join(' ') || '<span class="sign-badge">No signs available</span>'}
          </div>
          
          <div class="isl-notation">
            <details>
              <summary><strong>HamNoSys Notation</strong></summary>
              <div class="hamnosys-display">${hamnosys || 'No HamNoSys notation available'}</div>
            </details>
          </div>
          
          <div class="isl-signml">
            <details>
              <summary><strong>SignML</strong></summary>
              <pre class="signml-display">${signML || 'No SignML available'}</pre>
            </details>
          </div>
          
          <div class="isl-grammar-notes">
            <details>
              <summary><strong>Grammar Notes</strong></summary>
              <ul>
                ${grammarNotes.map(note => `<li>${note}</li>`).join('') || '<li>No grammar notes</li>'}
              </ul>
            </details>
          </div>
        </div>
      `;
      
      // Store animation sequence for avatar
      this.currentAnimationSequence = animationSequence;
      
      // Show avatar container if enabled and has animation data
      if (this.settings.showAvatar && animationSequence.length > 0) {
        const avatarContainer = document.getElementById('isl-avatar-container');
        if (avatarContainer) {
          avatarContainer.style.display = 'block';
        }
      }
      
      // Show panel if hidden
      if (this.islFloatingPanel) {
        this.islFloatingPanel.style.display = 'block';
      }
    } catch (error) {
      console.error('Error displaying ISL result:', error);
      resultDiv.innerHTML = '<div class="isl-error">❌ Error displaying conversion result</div>';
    }
  }
  
  makeDraggable(element) {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    const header = element.querySelector('.isl-panel-header');
    
    header.onmousedown = dragMouseDown;
    
    function dragMouseDown(e) {
      e = e || window.event;
      e.preventDefault();
      pos3 = e.clientX;
      pos4 = e.clientY;
      document.onmouseup = closeDragElement;
      document.onmousemove = elementDrag;
    }
    
    function elementDrag(e) {
      e = e || window.event;
      e.preventDefault();
      pos1 = pos3 - e.clientX;
      pos2 = pos4 - e.clientY;
      pos3 = e.clientX;
      pos4 = e.clientY;
      element.style.top = (element.offsetTop - pos2) + "px";
      element.style.left = (element.offsetLeft - pos1) + "px";
    }
    
    function closeDragElement() {
      document.onmouseup = null;
      document.onmousemove = null;
    }
  }
  
  showError(message) {
    const resultDiv = document.getElementById('isl-conversion-result');
    if (resultDiv) {
      resultDiv.innerHTML = `<div class="isl-error">❌ ${message}</div>`;
    }
  }
  
  initializeAvatar() {
    if (!this.settings.showAvatar || !window.THREE) {
      return;
    }
    
    const avatarViewport = document.getElementById('isl-avatar-viewport');
    if (!avatarViewport) {
      return;
    }
    
    try {
      // Load avatar script if not already loaded
      if (!window.ISLAvatar) {
        this.loadAvatarScript().then(() => {
          this.createAvatar(avatarViewport);
        });
      } else {
        this.createAvatar(avatarViewport);
      }
    } catch (error) {
      console.error('Error initializing avatar:', error);
    }
  }
  
  loadAvatarScript() {
    return new Promise((resolve, reject) => {
      if (window.ISLAvatar) {
        resolve();
        return;
      }
      
      const script = document.createElement('script');
      script.src = chrome.runtime.getURL('avatar.js');
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
  
  createAvatar(container) {
    try {
      if (this.avatar) {
        this.avatar.dispose();
      }
      this.avatar = new ISLAvatar(container);
    } catch (error) {
      console.error('Error creating avatar:', error);
    }
  }
  
  playAvatarAnimation() {
    if (this.avatar && this.currentAnimationSequence) {
      this.avatar.playAnimation(this.currentAnimationSequence);
    }
  }
  
  stopAvatarAnimation() {
    if (this.avatar) {
      this.avatar.stopAnimation();
    }
  }
}

// Listen for messages from background script (context menu)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'convertSelectedText') {
    // Create or get existing extension instance
    if (!window.islTranscriptCapture) {
      window.islTranscriptCapture = new ISLTranscriptCapture();
    }
    
    // Convert the selected text
    window.islTranscriptCapture.convertTranscriptToISL(request.text);
    sendResponse({ success: true });
  }
});

// Initialize ISL transcript capture when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.islTranscriptCapture = new ISLTranscriptCapture();
  });
} else {
  window.islTranscriptCapture = new ISLTranscriptCapture();
}