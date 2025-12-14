import os
import spacy
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from youtube_transcript_api import YouTubeTranscriptApi
import webvtt

# --- CONFIGURATION ---
app = Flask(__name__, static_folder='static')
CORS(app)  # Allow Chrome Extension to talk to this server

# --- 1. NLP MODEL SETUP (The "Brain") ---
print("Loading NLP Model...")
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    print("⚠️  SpaCy model not found. Downloading it now...")
    from spacy.cli import download
    download("en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")
print("NLP Model Loaded!")

def text_to_isl_gloss(text):
    """
    Converts English text to ISL Gloss (Subject-Object-Verb, simplified)
    """
    doc = nlp(text.lower())
    
    # Simple Grammar Rules for Hackathon (Subject -> Object -> Verb)
    subjects = [t.lemma_.upper() for t in doc if t.dep_ in ['nsubj', 'nsubjpass', 'propn']]
    objects = [t.lemma_.upper() for t in doc if t.dep_ in ['dobj', 'pobj', 'attr']]
    verbs = [t.lemma_.upper() for t in doc if t.pos_ == 'VERB']
    others = [t.lemma_.upper() for t in doc if t.pos_ in ['ADJ', 'ADV', 'NUM'] and not t.is_stop]
    negations = [t.lemma_.upper() for t in doc if t.dep_ == 'neg' or t.lemma_ in ['no', 'not', 'never']]

    # ISL Order Construction
    isl_sequence = []
    isl_sequence.extend(subjects)
    isl_sequence.extend(others) # Adjectives usually near object
    isl_sequence.extend(objects)
    isl_sequence.extend(verbs)
    isl_sequence.extend(negations)

    # Fallback: If NLP fails to find structure, just use keywords
    if not isl_sequence:
        isl_sequence = [t.lemma_.upper() for t in doc if not t.is_stop and t.is_alpha]

    return isl_sequence

# --- 2. API ROUTES ---

@app.route('/api/translate-text', methods=['POST'])
def translate_text():
    """
    MAIN ENDPOINT: Receives text from Extension, returns Gloss + Animation URL
    """
    try:
        data = request.json
        text = data.get('text', '')
        
        if not text:
            return jsonify({"error": "No text provided"}), 400

        # A. Convert to Gloss
        gloss = text_to_isl_gloss(text) # e.g., ["HELLO", "WORLD"]
        
        # B. Find Animation (Hackathon Logic)
        # We try to find a GIF for the *first main word* in the gloss.
        # Real system would play a sequence, but for demo we show the main concept.
        main_sign = gloss[0] if gloss else "IDLE"
        
        # Check if we have a local GIF for this word
        gif_filename = f"{main_sign}.gif"
        local_path = os.path.join(app.static_folder, 'signs', gif_filename)
        
        if os.path.exists(local_path):
            # FOUND IT! Return local URL
            animation_url = f"http://127.0.0.1:5000/static/signs/{gif_filename}"
        else:
            # MISSING? Return a dummy or specific "Not Found" GIF
            # Tip: Make a 'placeholder.gif' in your static/signs folder
            animation_url = "http://127.0.0.1:5000/static/signs/placeholder.gif"

        print(f"🧏 Translated: '{text}' -> {gloss} | Serving: {main_sign}")

        return jsonify({
            "success": True,
            "isl_gloss": gloss,
            "animation_url": animation_url
        })

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/get-youtube', methods=['POST'])
def get_youtube():
    """
    Fetches full transcript for a YouTube URL (optional usage)
    """
    url = request.json.get('url')
    try:
        video_id = url.split("v=")[1].split("&")[0]
        transcript = YouTubeTranscriptApi.get_transcript(video_id)
        return jsonify({"success": True, "transcript": transcript})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route('/api/upload-subtitle', methods=['POST'])
def upload_subtitle():
    """
    Parses uploaded .vtt files from Udemy/Coursera
    """
    if 'file' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
    
    file = request.files['file']
    temp_path = "temp_sub.vtt"
    file.save(temp_path)
    
    parsed_data = []
    try:
        for caption in webvtt.read(temp_path):
            parsed_data.append({
                "start": caption.start_in_seconds,
                "text": caption.text.strip()
            })
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)
            
    return jsonify({"success": True, "transcript": parsed_data})

# --- 3. SERVER START ---
if __name__ == '__main__':
    # Create static folders if they don't exist
    os.makedirs(os.path.join(app.static_folder, 'signs'), exist_ok=True)
    
    print("\n🚀 Server is running on http://127.0.0.1:5000")
    print("👉 Make sure you put your GIFs in: /static/signs/")
    app.run(port=5000, debug=True)