import os
import time
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from pyngrok import ngrok, conf
import sign_language_translator as slt


NGROK_AUTH_TOKEN = "YOUR_NGROK_AUTH_TOKEN_HERE"

# 1. Setup Ngrok
if NGROK_AUTH_TOKEN == "YOUR_NGROK_AUTH_TOKEN_HERE":
    print("⚠️  WARNING: You didn't set your NGROK token in server.py!")
    print("    The public URL might not work or will expire quickly.")
else:
    conf.get_default().auth_token = NGROK_AUTH_TOKEN

# 2. Initialize Flask
app = Flask(__name__)
CORS(app) # Allow Chrome Extension to talk to this server

# 3. Create 'static' folder for saving videos
if not os.path.exists("static"):
    os.makedirs("static")

# 4. Load the Sign Language Model
print("\n🧠 Loading AI Model... (This runs only once)")
try:
    # Ensure assets are downloaded
    print("⬇️  Checking for assets...")
    slt.Assets.download("pk-sl/dictionary.json")
    slt.Assets.download("pk-sl/videos.zip")
    
    # Initialize Engine
    model = slt.models.ConcatenativeSynthesis(
        text_language="eng", 
        sign_language="pk-sl", 
        sign_format="video"
    )
    print("✅ Model Loaded Successfully!")
except Exception as e:
    print(f"❌ Model Failed to Load: {e}")
    print("   (Make sure you have FFmpeg installed! See instructions below.)")

@app.route('/api/translate-text', methods=['POST'])
def translate_text():
    try:
        data = request.json
        text = data.get('text', '')
        
        if not text:
            return jsonify({"error": "No text provided"}), 400

        print(f"🎥 Generating Video for: '{text}'")
        
        # A. GENERATE VIDEO
        sign = model.translate(text)
        
        # B. SAVE VIDEO LOCALLY
        filename = f"isl_{int(time.time())}.mp4"
        filepath = os.path.join("static", filename)
        sign.save(filepath, overwrite=True)
        
        # C. GENERATE PUBLIC URL
        public_url = ngrok_tunnel.public_url
        video_url = f"{public_url}/static/{filename}"
        
        print(f"✨ Sent to Extension: {video_url}")
        
        return jsonify({
            "success": True,
            "videos": [video_url]
        })

    except Exception as e:
        print(f"❌ Error generating video: {e}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/static/<path:filename>')
def serve_static(filename):
    return send_from_directory('static', filename)

if __name__ == '__main__':
    # Start Ngrok Tunnel
    ngrok.kill() # Clear old tunnels
    ngrok_tunnel = ngrok.connect(5000)
    print(f"\n🚀 SERVER RUNNING! Copy this URL into your content.js:")
    print(f"👉 {ngrok_tunnel.public_url}/api/translate-text\n")
    
    app.run(port=5000)
    
    