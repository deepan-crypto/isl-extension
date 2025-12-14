
console.log('ISL Converter: Extension Loaded');

class ISLOverlay {
    constructor() {
        this.backendUrl = "http://127.0.0.1:5000/api/translate-text";
        this.lastCaption = "";
        this.isPaused = false;
        
        // Initialize UI and Start Monitoring
        this.createOverlay();
        this.startCaptionMonitor();
    }

    createOverlay() {
        const existing = document.getElementById('isl-overlay-container');
        if (existing) existing.remove();

        this.container = document.createElement('div');
        this.container.id = 'isl-overlay-container';
        
        // CSS Styles
        this.container.style.cssText = `
            position: fixed;
            bottom: 30px;
            right: 30px;
            width: 320px;
            height: auto;
            background-color: #1a1a1a;
            border: 2px solid #00ff00;
            border-radius: 12px;
            box-shadow: 0 4px 20px rgba(0, 255, 0, 0.4);
            z-index: 2147483647; /* Max Z-Index to stay on top */
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            color: white;
            overflow: hidden;
            transition: all 0.3s ease;
        `;

        this.container.innerHTML = `
            <div style="background: #008000; padding: 10px; cursor: move; display: flex; justify-content: space-between; align-items: center;" id="isl-header">
                <span style="font-weight: bold; font-size: 14px;">🤟 ISL AI Assistant</span>
                <div>
                    <button id="isl-min-btn" style="background:none; border:none; color:white; cursor:pointer; font-size:16px; margin-right:5px;">_</button>
                    <button id="isl-close-btn" style="background:none; border:none; color:white; cursor:pointer; font-size:16px;">×</button>
                </div>
            </div>
            
            <div id="isl-body" style="padding: 15px; text-align: center;">
                <div style="margin-bottom: 10px; font-size: 12px; color: #aaa;">
                    Detected: <span id="isl-detected-text" style="color: white; font-style: italic;">Waiting for speech...</span>
                </div>

                <div id="isl-gloss-box" style="background: #333; padding: 5px; border-radius: 4px; margin-bottom: 10px; color: #00ff00; font-weight: bold; font-size: 14px; min-height: 20px;">
                    ...
                </div>

                <div style="background: black; width: 100%; height: 200px; display: flex; justify-content: center; align-items: center; border-radius: 8px; overflow: hidden;">
                    <img id="isl-main-image" src="" alt="ISL Animation" style="width: 100%; height: 100%; object-fit: contain; display: none;">
                    <div id="isl-loader" style="color: #00ff00; display: block;">Listening...</div>
                </div>
            </div>
        `;

        document.body.appendChild(this.container);

        document.getElementById('isl-close-btn').onclick = () => this.container.style.display = 'none';
        document.getElementById('isl-min-btn').onclick = () => {
            const body = document.getElementById('isl-body');
            body.style.display = body.style.display === 'none' ? 'block' : 'none';
        };

        this.makeDraggable(this.container);
    }

    startCaptionMonitor() {
        setInterval(() => {
            if (this.isPaused) return;
            
            let text = this.getCaptionText();
            
            // Clean text (remove music notes, brackets, etc.)
            text = text.replace(/\[.*?\]/g, '').replace(/\(.*?\)/g, '').trim();

            if (text && text.length > 1 && text !== this.lastCaption) {
                console.log("ISL Ext - New Caption:", text);
                this.lastCaption = text;
                
                // Update UI immediately
                document.getElementById('isl-detected-text').innerText = text.substring(0, 50) + "...";
                
                // Send to Backend
                this.fetchTranslation(text);
            }
        }, 1000); // Check every 1 second
    }

    getCaptionText() {
        // 1. YouTube
        const yt = document.querySelector('.ytp-caption-segment');
        if (yt) return yt.innerText;

        // 2. Udemy
        const udemy = document.querySelector('div[class*="transcript--cue-text"]'); 
        if (udemy) return udemy.innerText;
        // Udemy Alternate
        const udemyAlt = document.querySelector('.captions-display--captions-container--1-aQJ');
        if (udemyAlt) return udemyAlt.innerText;

        // 3. Coursera
        const coursera = document.querySelector('.rc-CML');
        if (coursera) return coursera.innerText;
        
        return "";
    }

    // --- 3. BACKEND COMMUNICATION (The "Brain") ---
    async fetchTranslation(text) {
        const loader = document.getElementById('isl-loader');
        const img = document.getElementById('isl-main-image');
        
        loader.style.display = 'block';
        loader.innerText = "Translating...";
        img.style.display = 'none';

        try {
            // Call your Python Server
            const response = await fetch(this.backendUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: text })
            });

            if (!response.ok) throw new Error("Server Error");

            const data = await response.json();
            this.updateDisplay(data);

        } catch (error) {
            console.error("ISL Fetch Error:", error);
            loader.innerText = "Backend Offline (Run server.py)";
        }
    }

    // --- 4. DISPLAY RESULT (The "Magic") ---
    updateDisplay(data) {
        const loader = document.getElementById('isl-loader');
        const img = document.getElementById('isl-main-image');
        const glossBox = document.getElementById('isl-gloss-box');

        // 1. Show Gloss (Text)
        // Handle format: { "isl_gloss": ["HELLO", "WORLD"] } OR { "isl_gloss": "HELLO WORLD" }
        let glossText = "";
        if (Array.isArray(data.isl_gloss)) {
            glossText = data.isl_gloss.join(" ");
        } else {
            glossText = data.isl_gloss || "";
        }
        glossBox.innerText = glossText;

        // 2. Show Animation
        // Priority: Single GIF/Video URL > List of Images
        let mediaUrl = "";
        
        if (data.animation_url) {
             // Case A: Backend returned a direct GIF/Video link
            mediaUrl = data.animation_url;
        } else if (data.images && data.images.length > 0) {
            // Case B: Backend returned a list of images (Legacy support)
            // Just show the first one or a generated GIF url if your backend supports it
            mediaUrl = data.images[0]; 
        }

        if (mediaUrl) {
            img.src = mediaUrl;
            img.style.display = 'block';
            loader.style.display = 'none';
        } else {
            loader.innerText = "No Sign Found";
            loader.style.display = 'block';
        }
    }

    // --- UTILS: Draggable Logic ---
    makeDraggable(elmnt) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
        const header = document.getElementById("isl-header");
        if (header) header.onmousedown = dragMouseDown;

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
            elmnt.style.top = (elmnt.offsetTop - pos2) + "px";
            elmnt.style.left = (elmnt.offsetLeft - pos1) + "px";
        }

        function closeDragElement() {
            document.onmouseup = null;
            document.onmousemove = null;
        }
    }
}

// Initialize on Load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new ISLOverlay());
} else {
    new ISLOverlay();
}