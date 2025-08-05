# ISL Converter Extension - Installation Instructions

## 🚀 Quick Installation Guide

### Step 1: Download Extension Files
1. Download all files from the `/app/browser-extension/` directory
2. Ensure you have all the following files:
   ```
   browser-extension/
   ├── manifest.json
   ├── background.js
   ├── content.js
   ├── content.css
   ├── popup.html
   ├── popup.css
   ├── popup.js
   ├── options.html
   ├── options.css
   ├── options.js
   ├── icons/
   │   ├── icon16.png
   │   ├── icon32.png
   │   ├── icon48.png
   │   └── icon128.png
   └── lib/
       └── three.min.js
   ```

### Step 2: Install in Chrome Browser

#### Method A: Developer Mode (Recommended for testing)

1. **Open Chrome Extensions Page**:
   - Type `chrome://extensions/` in address bar
   - Or: Menu → More Tools → Extensions

2. **Enable Developer Mode**:
   - Toggle "Developer mode" switch in top-right corner
   - This enables loading unpacked extensions

3. **Load Extension**:
   - Click "Load unpacked" button
   - Navigate to your `browser-extension` folder
   - Select the folder containing `manifest.json`
   - Click "Select Folder"

4. **Verify Installation**:
   - Extension appears in the list with 🤟 icon
   - "ISL Converter" should be visible and enabled
   - Extension icon appears in Chrome toolbar

#### Method B: Pack and Install (For regular use)

1. **Pack the Extension** (in Developer Mode):
   - Click "Pack extension" button
   - Select the `browser-extension` folder as "Extension root directory"
   - Leave "Private key file" blank (first time)
   - Click "Pack Extension"

2. **Install Packed Extension**:
   - A `.crx` file will be created
   - Drag the `.crx` file into Chrome extensions page
   - Click "Add Extension" when prompted

### Step 3: Required Files Setup

Since this extension uses Three.js for 3D avatar functionality, you need to include the Three.js library:

1. **Download Three.js**:
   - Go to https://threejs.org/build/three.min.js
   - Save the file as `/browser-extension/lib/three.min.js`

2. **Create Missing Icon Files** (if needed):
   ```bash
   # Create placeholder icons if you don't have actual icon files
   mkdir -p browser-extension/icons
   # Use any 16x16, 32x32, 48x48, and 128x128 PNG images
   # Name them icon16.png, icon32.png, icon48.png, icon128.png
   ```

### Step 4: Test Installation

1. **Visit a Test Page**:
   - Go to any Udemy course with video transcripts
   - Or visit any Coursera video lecture

2. **Check Extension Activity**:
   - Extension badge should show "ISL" on supported sites
   - Floating ISL panel should appear automatically
   - Click extension icon to open popup

3. **Test Manual Conversion**:
   - Click extension icon in toolbar
   - Enter text in the conversion box
   - Click "Convert to ISL"
   - Verify results appear

## 🔧 Configuration

### Initial Setup

1. **Open Extension Popup**:
   - Click the 🤟 icon in Chrome toolbar
   - Or right-click and select options

2. **Check Settings**:
   - Click "Settings" button in popup
   - Verify API URL is correct
   - Test connection to ensure API is reachable

3. **Configure Preferences**:
   - Enable/disable auto-conversion
   - Choose whether to show floating panel
   - Select supported platforms (Udemy/Coursera)

### API Configuration

The extension connects to your ISL Converter API. By default, it uses:
```
https://your-api-endpoint.com/api
```

To configure:
1. Open Settings → API Configuration
2. Enter your API endpoint URL
3. Click "Test Connection" to verify
4. Save settings

## 🎯 Usage Instructions

### Automatic Mode (Recommended)

1. **Visit Supported Platform**:
   - Open any Udemy course with video
   - Or visit Coursera video lecture

2. **Enable Transcripts/Subtitles**:
   - Turn on closed captions or transcripts
   - Ensure they're in English for best results

3. **Watch Automatic Conversion**:
   - Floating panel appears automatically
   - Live transcript text is captured
   - ISL conversion happens in real-time
   - View sign sequences and grammar notes

### Manual Mode

1. **Select Text Method**:
   - Highlight any text on any webpage
   - Right-click → "Convert to ISL"
   - View results in floating panel

2. **Extension Popup Method**:
   - Click extension icon
   - Type or paste text to convert
   - Click "Convert to ISL"
   - View detailed results

## ⚠️ Troubleshooting

### Installation Issues

**Problem**: "Manifest file is missing or unreadable"
- **Solution**: Ensure `manifest.json` is in the root of your extension folder
- **Check**: File permissions allow Chrome to read the file

**Problem**: "Extension failed to load"
- **Solution**: Check all required files are present
- **Check**: manifest.json syntax is valid JSON

**Problem**: Missing Three.js library
- **Solution**: Download three.min.js and place in `/lib/` folder
- **Alternative**: Update popup.html to use CDN version

### Runtime Issues

**Problem**: Extension not working on video pages
- **Solution**: Refresh the page after installing extension
- **Check**: Extension is enabled in chrome://extensions/
- **Verify**: Video has transcripts/subtitles available

**Problem**: API connection errors
- **Solution**: Check API endpoint in settings
- **Test**: Use "Test Connection" button in settings
- **Verify**: Internet connection is working

**Problem**: Floating panel not appearing
- **Check**: Settings → "Show floating ISL panel" is enabled
- **Try**: Disable and re-enable the extension
- **Clear**: Browser cache and reload page

### Performance Issues

**Problem**: Extension slowing down browser
- **Solution**: Increase conversion delay in settings
- **Disable**: 3D avatar if experiencing lag
- **Reduce**: History limit to save memory

**Problem**: Not detecting transcripts
- **Check**: Video actually has transcript/subtitle data
- **Try**: Different video on same platform
- **Enable**: Debug mode to see console logs

## 🔄 Updates and Maintenance

### Updating the Extension

**For Developer Mode Installation**:
1. Download new extension files
2. Replace old files with new ones
3. Go to chrome://extensions/
4. Click "Reload" button for ISL Converter

**For Packed Installation**:
1. Create new packed extension (.crx file)
2. Remove old extension
3. Install new .crx file

### Backing Up Data

**Export Settings and History**:
1. Open Extension Settings
2. Go to Data Management section
3. Click "Export History"
4. Save JSON file for backup

**Restore Data**:
1. Open Extension Settings
2. Click "Import History" 
3. Select your backup JSON file


### Getting Help

1. **Check Settings**: Verify configuration is correct
2. **Enable Debug Mode**: Check browser console for errors
3. **Test Components**: Use built-in connection tests
4. **Reset Data**: Clear all data and reconfigure if needed

### Reporting Issues

When reporting problems, include:
- Chrome browser version
- Extension version (from chrome://extensions/)
- Platform being used (Udemy/Coursera)
- Error messages from browser console (F12)
- Steps to reproduce the issue

### Community Resources

- **Documentation**: Full README.md in extension folder
- **API Reference**: ISL Converter API documentation
- **Updates**: Check for new versions regularly
