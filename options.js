// ISL Converter Extension Options Page Script

class ISLOptions {
  constructor() {
    this.settings = {};
    this.init();
  }

  async init() {
    await this.loadSettings();
    this.setupUI();
    this.bindEvents();
  }

  async loadSettings() {
    return new Promise((resolve) => {
      chrome.storage.sync.get([
        'autoConvert',
        'showFloatingPanel',
        'showAvatar',
        'enableUdemy',
        'enableCoursera',
        'conversionDelay',
        'maxHistory',
        'debugMode',
        'saveSignML'
      ], (result) => {
        this.settings = {
          autoConvert: result.autoConvert !== false,
          showFloatingPanel: result.showFloatingPanel !== false,
          showAvatar: result.showAvatar !== false,
          enableUdemy: result.enableUdemy !== false,
          enableCoursera: result.enableCoursera !== false,
          conversionDelay: result.conversionDelay || 2,
          maxHistory: result.maxHistory || 50,
          debugMode: result.debugMode || false,
          saveSignML: result.saveSignML || false
        };
        resolve();
      });
    });
  }

  setupUI() {
    // Populate form fields with current settings
    document.getElementById('auto-convert').checked = this.settings.autoConvert;
    document.getElementById('show-floating-panel').checked = this.settings.showFloatingPanel;
    document.getElementById('show-avatar').checked = this.settings.showAvatar;
    document.getElementById('enable-udemy').checked = this.settings.enableUdemy;
    document.getElementById('enable-coursera').checked = this.settings.enableCoursera;
    document.getElementById('conversion-delay').value = this.settings.conversionDelay;
    document.getElementById('delay-value').textContent = this.settings.conversionDelay;
    document.getElementById('max-history').value = this.settings.maxHistory;
    document.getElementById('debug-mode').checked = this.settings.debugMode;
    document.getElementById('save-signml').checked = this.settings.saveSignML;
  }

  bindEvents() {
    // ...existing code...

    // Range slider for delay
    document.getElementById('conversion-delay').addEventListener('input', (e) => {
      document.getElementById('delay-value').textContent = e.target.value;
    });

    // Action buttons
    document.getElementById('export-history').addEventListener('click', () => {
      this.exportHistory();
    });

    document.getElementById('import-history').addEventListener('click', () => {
      document.getElementById('import-file').click();
    });

    document.getElementById('import-file').addEventListener('change', (e) => {
      this.importHistory(e.target.files[0]);
    });

    document.getElementById('clear-all-data').addEventListener('click', () => {
      this.clearAllData();
    });

    // Footer buttons
    document.getElementById('reset-defaults').addEventListener('click', () => {
      this.resetDefaults();
    });

    document.getElementById('save-settings').addEventListener('click', () => {
      this.saveSettings();
    });

    // Auto-save on changes
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
      input.addEventListener('change', () => {
        this.autoSave();
      });
    });
  }

  async testConnection() {
    // This function is now obsolete since no backend API is used.
  }

  async exportHistory() {
    try {
      const result = await new Promise(resolve => {
        chrome.storage.sync.get(['conversionHistory'], resolve);
      });

      const history = result.conversionHistory || [];
      const dataStr = JSON.stringify(history, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });

      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `isl-converter-history-${new Date().toISOString().split('T')[0]}.json`;
      link.click();

      URL.revokeObjectURL(url);
      this.showMessage('History exported successfully!', 'success');
    } catch (error) {
      console.error('Export failed:', error);
      this.showMessage('Failed to export history', 'error');
    }
  }

  async importHistory(file) {
    if (!file) return;

    try {
      const text = await file.text();
      const history = JSON.parse(text);

      if (!Array.isArray(history)) {
        throw new Error('Invalid file format');
      }

      await new Promise(resolve => {
        chrome.storage.sync.set({ conversionHistory: history }, resolve);
      });

      this.showMessage(`Imported ${history.length} history items!`, 'success');
    } catch (error) {
      console.error('Import failed:', error);
      this.showMessage('Failed to import history. Please check file format.', 'error');
    }
  }

  async clearAllData() {
    if (!confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      return;
    }

    try {
      await new Promise(resolve => {
        chrome.storage.sync.clear(resolve);
      });

      this.showMessage('All data cleared successfully!', 'success');
      
      // Reset form to defaults
      setTimeout(() => {
        this.resetDefaults();
      }, 1000);
    } catch (error) {
      console.error('Clear data failed:', error);
      this.showMessage('Failed to clear data', 'error');
    }
  }

  resetDefaults() {
    // Reset to default values
    document.getElementById('auto-convert').checked = true;
    document.getElementById('show-floating-panel').checked = true;
    document.getElementById('show-avatar').checked = true;
    document.getElementById('enable-udemy').checked = true;
    document.getElementById('enable-coursera').checked = true;
    document.getElementById('conversion-delay').value = 2;
    document.getElementById('delay-value').textContent = '2';
    document.getElementById('max-history').value = 50;
    document.getElementById('debug-mode').checked = false;
    document.getElementById('save-signml').checked = false;

    this.showMessage('Settings reset to defaults', 'info');
  }

  async saveSettings() {
    const button = document.getElementById('save-settings');
    
    // Show loading state
    button.innerHTML = '<div class="loading"></div>Saving...';
    button.disabled = true;

    try {
      const newSettings = {
        autoConvert: document.getElementById('auto-convert').checked,
        showFloatingPanel: document.getElementById('show-floating-panel').checked,
        showAvatar: document.getElementById('show-avatar').checked,
        enableUdemy: document.getElementById('enable-udemy').checked,
        enableCoursera: document.getElementById('enable-coursera').checked,
        conversionDelay: parseInt(document.getElementById('conversion-delay').value),
        maxHistory: parseInt(document.getElementById('max-history').value),
        debugMode: document.getElementById('debug-mode').checked,
        saveSignML: document.getElementById('save-signml').checked
      };

      await new Promise(resolve => {
        chrome.storage.sync.set(newSettings, resolve);
      });

      this.settings = newSettings;
      this.showMessage('Settings saved successfully!', 'success');
    } catch (error) {
      console.error('Save failed:', error);
      this.showMessage('Failed to save settings', 'error');
    } finally {
      // Reset button
      button.innerHTML = 'Save Settings';
      button.disabled = false;
    }
  }

  autoSave() {
    // Debounced auto-save
    clearTimeout(this.autoSaveTimeout);
    this.autoSaveTimeout = setTimeout(() => {
      this.saveSettings();
    }, 1000);
  }

  showMessage(text, type) {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());

    // Create new message
    const message = document.createElement('div');
    message.className = `message ${type}`;
    message.textContent = text;

    // Insert after header
    const header = document.querySelector('.options-header');
    header.insertAdjacentElement('afterend', message);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      message.remove();
    }, 5000);
  }
}

// Initialize options page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new ISLOptions();
});