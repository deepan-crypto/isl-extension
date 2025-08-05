from PIL import Image, ImageDraw, ImageFont
import os

def create_icon(size, filename):
    # Create a new image with a gradient background
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Draw a circular background
    margin = size // 8
    draw.ellipse([margin, margin, size-margin, size-margin], fill=(102, 126, 234, 255))
    
    # Add the hand sign emoji as text (simplified representation)
    try:
        # Try to use a font that supports emojis
        font_size = size // 2
        text = "🤟"
        font_paths = [
            "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf",  # Linux
            "/usr/share/fonts/emoji/NotoColorEmoji.ttf",         # Linux alt
            "/System/Library/Fonts/Apple Color Emoji.ttc",       # macOS
            "C:/Windows/Fonts/seguiemj.ttf"                      # Windows
        ]
        font = None
        for path in font_paths:
            if os.path.exists(path):
                font = ImageFont.truetype(path, font_size)
                break
        if font is None:
            font = ImageFont.load_default()
        # Get text bounding box (use textbbox if available, else textsize)
        if hasattr(draw, 'textbbox'):
            bbox = draw.textbbox((0, 0), text, font=font)
            text_width = bbox[2] - bbox[0]
            text_height = bbox[3] - bbox[1]
        else:
            text_width, text_height = draw.textsize(text, font=font)
        # Center the text
        x = (size - text_width) // 2
        y = (size - text_height) // 2
        # Draw white text
        draw.text((x, y), text, fill=(255, 255, 255, 255), font=font)
    except Exception as e:
        print(f"Emoji rendering failed: {e}. Using fallback hand shape.")
        # Fallback: draw a simple hand shape
        hand_color = (255, 255, 255, 255)
        center_x, center_y = size // 2, size // 2
        
        # Draw simplified hand shape
        # Palm
        palm_size = size // 3
        draw.ellipse([center_x - palm_size//2, center_y - palm_size//4, 
                     center_x + palm_size//2, center_y + palm_size//2], 
                     fill=hand_color)
        
        # Fingers (simplified)
        finger_width = size // 12
        finger_height = size // 4
        for i in range(3):
            x_offset = (i - 1) * finger_width
            draw.rectangle([center_x + x_offset - finger_width//2, 
                           center_y - finger_height,
                           center_x + x_offset + finger_width//2, 
                           center_y], 
                          fill=hand_color)
    
    img.save(filename, 'PNG')
    print(f"Created {filename} ({size}x{size})")

# Create all required icon sizes
icon_sizes = [16, 32, 48, 128]
for size in icon_sizes:
    create_icon(size, f'icon{size}.png')

print("All icon files created successfully!")
