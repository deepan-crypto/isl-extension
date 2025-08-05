// ISL Converter Extension Popup Script

class ISLPopup {
  constructor() {
    this.settings = {};
    this.currentTab = null;
    this.init();
  }

  async init() {
    // Load settings
    await this.loadSettings();
    
    // Get current tab info
    await this.getCurrentTab();
    
    // Setup UI
    this.setupUI();
    
    // Load conversion history
    this.loadHistory();
    
    // Update status
    this.updateStatus();
  }

  async loadSettings() {
    return new Promise((resolve) => {
      chrome.storage.sync.get([
        'autoConvert',
        'showAvatar'
      ], (syncResult) => {
        chrome.storage.local.get(['conversionHistory'], (localResult) => {
          this.settings = {
            autoConvert: syncResult.autoConvert !== false,
            showAvatar: syncResult.showAvatar !== false,
            conversionHistory: localResult.conversionHistory || []
          };
          resolve();
        });
      });
    });
  }

  async getCurrentTab() {
    return new Promise((resolve) => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        this.currentTab = tabs[0];
        resolve();
      });
    });
  }

  setupUI() {
    // Convert button
    document.getElementById('convert-btn').addEventListener('click', () => {
      this.convertText();
    });

    // Listen for transcript text from content script
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'sendTranscriptText' && request.text) {
        document.getElementById('text-input').value = request.text;
        this.convertText(request.text);
      }
    });

    // Settings toggles
    document.getElementById('auto-convert-toggle').checked = this.settings.autoConvert;
    document.getElementById('show-avatar-toggle').checked = this.settings.showAvatar;

    document.getElementById('auto-convert-toggle').addEventListener('change', (e) => {
      this.updateSetting('autoConvert', e.target.checked);
    });

    document.getElementById('show-avatar-toggle').addEventListener('change', (e) => {
      this.updateSetting('showAvatar', e.target.checked);
    });

    // Clear history button
    document.getElementById('clear-history-btn').addEventListener('click', () => {
      this.clearHistory();
    });

    // Footer buttons
    document.getElementById('options-btn').addEventListener('click', () => {
      chrome.runtime.openOptionsPage();
    });

    document.getElementById('help-btn').addEventListener('click', () => {
      chrome.tabs.create({ url: 'https://github.com/your-repo/isl-converter#help' });
    });

    // Text input enter key
    document.getElementById('text-input').addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && e.ctrlKey) {
        this.convertText();
      }
    });
  }

  updateStatus() {
    const statusDot = document.getElementById('status-dot');
    const statusText = document.getElementById('status-text');
    const platformInfo = document.getElementById('platform-info');

    if (!this.currentTab) {
      statusDot.className = 'status-dot error';
      statusText.textContent = 'Unable to access tab';
      return;
    }

    const url = this.currentTab.url;
    const isUdemy = url.includes('udemy.com');
    const isCoursera = url.includes('coursera.org');

    if (isUdemy || isCoursera) {
      statusDot.className = 'status-dot';
      const platform = isUdemy ? 'Udemy' : 'Coursera';
      statusText.textContent = `Active on ${platform}`;
      platformInfo.textContent = `Auto-converting ${platform} transcripts`;
      
      if (this.settings.autoConvert) {
        platformInfo.textContent += ' (Auto-convert enabled)';
      } else {
        platformInfo.textContent += ' (Auto-convert disabled)';
      }
    } else {
      statusDot.className = 'status-dot inactive';
      statusText.textContent = 'Not on supported platform';
      platformInfo.textContent = 'Visit Udemy or Coursera to auto-convert transcripts';
    }
  }

  async convertText() {
    const textInput = document.getElementById('text-input');
    const convertBtn = document.getElementById('convert-btn');
    const text = (typeof arguments[0] === 'string') ? arguments[0] : textInput.value.trim();

    if (!text) {
      alert('Please enter text to convert');
      return;
    }

    // Show loading state
    convertBtn.innerHTML = '<div class="loading"></div>Converting...';
    convertBtn.disabled = true;

    try {
      // Simulate conversion: each word becomes a 3D box (placeholder for ISL sign)
      const words = text.split(/\s+/);
      const result = {
        isl_structure: { gloss: words.join(' ') },
        animation_sequence: words.map(word => ({ word, type: 'sign' })),
        grammar_notes: [],
      };
      this.displayResult(result);
      this.renderISLSigns(words);
      // Add to history
      this.addToHistory({
        originalText: text,
        result: result,
        platform: 'manual',
        url: 'popup'
      });
      // Clear input
      textInput.value = '';
    } catch (error) {
      console.error('Conversion error:', error);
      alert('Failed to convert text.');
    } finally {
      // Reset button
      convertBtn.innerHTML = '<span>Convert to ISL</span>';
      convertBtn.disabled = false;
    }
  }

  async callISLAPI(text) {
    // No longer used. Conversion is now local.
  }

  displayResult(result) {
    const resultsSection = document.getElementById('results-section');
    const resultContent = document.getElementById('result-content');
    const grammarNotes = result.grammar_notes.length > 0 
      ? result.grammar_notes.join(', ') 
      : 'Standard conversion';
    resultContent.innerHTML = `
      <div class="result-gloss">
        ISL Gloss: ${result.isl_structure.gloss}
      </div>
      <div class="result-signs">
        ${result.animation_sequence.map(sign => 
          `<span class="sign-badge ${sign.type}">${sign.word}</span>`
        ).join('')}
      </div>
      <div id="threejs-canvas" style="width:100%;height:200px;"></div>
      <div class="result-grammar">
        Grammar: ${grammarNotes}
      </div>
      <div class="result-stats">
        Signs: ${result.animation_sequence.length} | 
        Duration: ~${result.animation_sequence.length}s
      </div>
    `;
    resultsSection.style.display = 'block';
  }

  loadHistory() {
    const historyList = document.getElementById('history-list');
    const history = this.settings.conversionHistory || [];

    if (history.length === 0) {
      historyList.innerHTML = '<div class="history-empty">No conversions yet</div>';
      return;
    }

    historyList.innerHTML = history.slice(0, 10).map(item => {
      const date = new Date(item.timestamp).toLocaleDateString();
      const time = new Date(item.timestamp).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
      
      return `
        <div class="history-item" data-text="${this.escapeHtml(item.originalText)}">
          <div class="history-item-text">
            ${this.truncateText(item.originalText, 50)}
          </div>
          <div class="history-item-meta">
            <span>${item.platform}</span>
            <span>${date} ${time}</span>
          </div>
        </div>
      `;
    }).join('');

    // Add click listeners to history items
    historyList.querySelectorAll('.history-item').forEach(item => {
      item.addEventListener('click', () => {
        const text = item.getAttribute('data-text');
        document.getElementById('text-input').value = text;
      });
    });
  }

  addToHistory(conversion) {
    const history = this.settings.conversionHistory || [];
    
    // Create lightweight history item
    const newItem = {
      originalText: conversion.originalText.substring(0, 200),
      platform: conversion.platform,
      url: conversion.url,
      timestamp: new Date().toISOString(),
      id: Date.now().toString(),
      gloss: conversion.result?.isl_structure?.gloss?.substring(0, 100) || '',
      signCount: conversion.result?.animation_sequence?.length || 0
    };

    history.unshift(newItem);

    // Keep only last 20 items to manage storage
    if (history.length > 20) {
      history.splice(20);
    }

    this.settings.conversionHistory = history;
    
    // Save to local storage with error handling
    chrome.storage.local.set({ conversionHistory: history }, () => {
      if (chrome.runtime.lastError) {
        console.error('Error saving to history:', chrome.runtime.lastError);
        // Clear history if quota exceeded
        if (chrome.runtime.lastError.message.includes('quota')) {
          chrome.storage.local.set({ conversionHistory: [] });
          this.settings.conversionHistory = [];
        }
      }
    });
    
    // Reload history display
    this.loadHistory();
  }

  clearHistory() {
    if (confirm('Clear all conversion history?')) {
      this.settings.conversionHistory = [];
      chrome.storage.local.set({ conversionHistory: [] });
      this.loadHistory();
    }
  }

  updateSetting(key, value) {
    this.settings[key] = value;
    chrome.storage.sync.set({ [key]: value });
    
    // Update status if needed
    if (key === 'autoConvert') {
      this.updateStatus();
    }
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  renderISLSigns(words) {
    // Render a simple 3D hand for each word
    const container = document.getElementById('threejs-canvas');
    if (!container) return;
    container.innerHTML = '';
    // Setup three.js scene
    const width = container.offsetWidth || 300;
    const height = container.offsetHeight || 200;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    // Add a hand for each word
    words.forEach((word, i) => {
      // Palm (sphere)
      const palmGeometry = new THREE.SphereGeometry(0.4, 16, 16);
      const palmMaterial = new THREE.MeshBasicMaterial({ color: 0xffcc99 });
      const palm = new THREE.Mesh(palmGeometry, palmMaterial);
      palm.position.x = i * 2 - (words.length - 1);
      palm.position.y = 0;
      scene.add(palm);
      // Fingers (cylinders)
      for (let f = 0; f < 5; f++) {
        const fingerGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.7, 8);
        const fingerMaterial = new THREE.MeshBasicMaterial({ color: 0xffcc99 });
        const finger = new THREE.Mesh(fingerGeometry, fingerMaterial);
        finger.position.x = palm.position.x + Math.cos((f-2)*0.3) * 0.5;
        finger.position.y = palm.position.y + 0.5;
        finger.position.z = palm.position.z + Math.sin((f-2)*0.3) * 0.2;
        finger.rotation.z = (f-2)*0.3;
        scene.add(finger);
      }
    });
    camera.position.z = 5;
    renderer.render(scene, camera);
  }

  truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new ISLPopup();
});

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new ISLPopup();
});
