
self.addEventListener('error', (event) => {
  console.error('Service worker error:', event.error);
});

self.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});

// Initialize extension
chrome.runtime.onInstalled.addListener(() => {
  console.log('ISL Converter Extension installed');
  
  // Set default settings (use local storage for larger data)
  chrome.storage.sync.set({
    islConverterAPI: 'local', // No backend, conversion is local
    autoConvert: true,
    showAvatar: true
  });
  
  // Initialize history in local storage
  chrome.storage.local.set({
    conversionHistory: []
  });
  
  // Create context menu for manual conversion
  try {
    // Remove existing context menu if it exists
    chrome.contextMenus.removeAll(() => {
      chrome.contextMenus.create({
        id: 'convertToISL',
        title: 'Convert to ISL',
        contexts: ['selection']
      });
    });
  } catch (error) {
    console.error('Failed to create context menu:', error);
  }
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // convertText action is now handled offline in content script
  // No API calls needed
  
  if (request.action === 'getSettings') {
    chrome.storage.sync.get(['islConverterAPI', 'autoConvert', 'showAvatar'], (result) => {
      if (chrome.runtime.lastError) {
        console.error('Error getting settings:', chrome.runtime.lastError);
        sendResponse({ autoConvert: true, showAvatar: true });
      } else {
        sendResponse(result);
      }
    });
    return true;
  }
  
  if (request.action === 'saveConversion') {
    saveConversionToHistory(request.conversion);
    sendResponse({ success: true });
  }
});

// ISL conversion is now handled offline in content script

// Save conversion to history with quota management
async function saveConversionToHistory(conversion) {
  try {
    const result = await new Promise(resolve => {
      chrome.storage.local.get(['conversionHistory'], resolve);
    });
    
    const history = result.conversionHistory || [];
    
    // Create a lightweight conversion record to save space
    const newConversion = {
      originalText: conversion.originalText.substring(0, 200), // Limit text length
      platform: conversion.platform,
      url: conversion.url,
      timestamp: new Date().toISOString(),
      id: Date.now().toString(),
      // Store only essential result data
      gloss: conversion.result?.isl_structure?.gloss?.substring(0, 100) || '',
      signCount: conversion.result?.animation_sequence?.length || 0
    };
    
    history.unshift(newConversion);
    
    // Keep only last 20 conversions to manage storage
    if (history.length > 20) {
      history.splice(20);
    }
    
    // Calculate approximate size and clean up if needed
    const historySize = JSON.stringify(history).length;
    if (historySize > 1000000) { // ~1MB limit
      history.splice(10); // Keep only 10 most recent
    }
    
    await new Promise((resolve, reject) => {
      chrome.storage.local.set({ conversionHistory: history }, () => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve();
        }
      });
    });
    
  } catch (error) {
    console.error('Error saving conversion:', error);
    if (error.message.includes('quota')) {
      // Clear old history if quota exceeded
      await clearOldHistory();
    }
  }
}

// Clear old history when quota is exceeded
async function clearOldHistory() {
  try {
    await new Promise(resolve => {
      chrome.storage.local.set({ conversionHistory: [] }, resolve);
    });
    console.log('Cleared conversion history due to storage quota');
  } catch (error) {
    console.error('Error clearing history:', error);
  }
}

// Periodic storage cleanup (run every hour)
setInterval(async () => {
  try {
    const result = await new Promise(resolve => {
      chrome.storage.local.get(['conversionHistory'], resolve);
    });
    
    const history = result.conversionHistory || [];
    if (history.length > 15) {
      // Keep only 15 most recent items
      const trimmedHistory = history.slice(0, 15);
      await new Promise(resolve => {
        chrome.storage.local.set({ conversionHistory: trimmedHistory }, resolve);
      });
      console.log('Trimmed conversion history to 15 items');
    }
  } catch (error) {
    console.error('Error during periodic cleanup:', error);
  }
}, 3600000); // Run every hour

// Handle tab updates to inject content script if needed
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    const isUdemy = tab.url.includes('udemy.com');
    const isCoursera = tab.url.includes('coursera.org');
    
    if (isUdemy || isCoursera) {
      // Set badge to indicate extension is active
      chrome.action.setBadgeText({
        text: 'ISL',
        tabId: tabId
      });
      
      chrome.action.setBadgeBackgroundColor({
        color: '#4285f4',
        tabId: tabId
      });
    }
  }
});

// Clear badge when tab is closed or navigated away
chrome.tabs.onRemoved.addListener((tabId) => {
  chrome.action.setBadgeText({
    text: '',
    tabId: tabId
  });
});


// Context menu click handler
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'convertToISL' && info.selectionText) {
    // Send selected text to content script for offline conversion
    chrome.tabs.sendMessage(tab.id, {
      action: 'convertSelectedText',
      text: info.selectionText
    });
  }
});