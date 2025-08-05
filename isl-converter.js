

class ISLConverter {
  constructor() {
    this.initializeSignDatabase();
    this.initializeGrammarRules();
  }

  /**
   * Initialize ISL sign database with HamNoSys notation
   */
  initializeSignDatabase() {
    this.signDatabase = {
      // Common words with HamNoSys notation
      'hello': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'HELLO',
        location: 'forehead',
        movement: 'wave',
        handshape: 'open_palm',
        signml: '<sign id="hello"><location>forehead</location><handshape>open_palm</handshape><movement>wave</movement></sign>'
      },
      'hi': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'HI',
        location: 'forehead',
        movement: 'wave',
        handshape: 'open_palm',
        signml: '<sign id="hi"><location>forehead</location><handshape>open_palm</handshape><movement>wave</movement></sign>'
      },
      'thank': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'THANK',
        location: 'chest',
        movement: 'forward',
        handshape: 'flat_hand',
        signml: '<sign id="thank"><location>chest</location><handshape>flat_hand</handshape><movement>forward</movement></sign>'
      },
      'you': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'YOU',
        location: 'neutral_space',
        movement: 'point',
        handshape: 'index_finger',
        signml: '<sign id="you"><location>neutral_space</location><handshape>index_finger</handshape><movement>point</movement></sign>'
      },
      'learn': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'LEARN',
        location: 'forehead',
        movement: 'grasp_to_head',
        handshape: 'claw_hand',
        signml: '<sign id="learn"><location>forehead</location><handshape>claw_hand</handshape><movement>grasp_to_head</movement></sign>'
      },
      'study': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'STUDY',
        location: 'forehead',
        movement: 'tap',
        handshape: 'flat_hand',
        signml: '<sign id="study"><location>forehead</location><handshape>flat_hand</handshape><movement>tap</movement></sign>'
      },
      'good': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'GOOD',
        location: 'chest',
        movement: 'forward',
        handshape: 'thumbs_up',
        signml: '<sign id="good"><location>chest</location><handshape>thumbs_up</handshape><movement>forward</movement></sign>'
      },
      'bad': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'BAD',
        location: 'chin',
        movement: 'downward',
        handshape: 'flat_hand',
        signml: '<sign id="bad"><location>chin</location><handshape>flat_hand</handshape><movement>downward</movement></sign>'
      },
      'yes': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'YES',
        location: 'neutral_space',
        movement: 'nod',
        handshape: 'fist',
        signml: '<sign id="yes"><location>neutral_space</location><handshape>fist</handshape><movement>nod</movement></sign>'
      },
      'no': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'NO',
        location: 'neutral_space',
        movement: 'shake',
        handshape: 'index_middle',
        signml: '<sign id="no"><location>neutral_space</location><handshape>index_middle</handshape><movement>shake</movement></sign>'
      },
      'please': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'PLEASE',
        location: 'chest',
        movement: 'circular',
        handshape: 'flat_hand',
        signml: '<sign id="please"><location>chest</location><handshape>flat_hand</handshape><movement>circular</movement></sign>'
      },
      'sorry': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'SORRY',
        location: 'chest',
        movement: 'circular',
        handshape: 'fist',
        signml: '<sign id="sorry"><location>chest</location><handshape>fist</handshape><movement>circular</movement></sign>'
      },
      'help': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'HELP',
        location: 'neutral_space',
        movement: 'lift',
        handshape: 'flat_hand',
        signml: '<sign id="help"><location>neutral_space</location><handshape>flat_hand</handshape><movement>lift</movement></sign>'
      },
      'understand': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'UNDERSTAND',
        location: 'forehead',
        movement: 'flick',
        handshape: 'index_finger',
        signml: '<sign id="understand"><location>forehead</location><handshape>index_finger</handshape><movement>flick</movement></sign>'
      },
      'know': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'KNOW',
        location: 'forehead',
        movement: 'tap',
        handshape: 'flat_hand',
        signml: '<sign id="know"><location>forehead</location><handshape>flat_hand</handshape><movement>tap</movement></sign>'
      },
      'think': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'THINK',
        location: 'forehead',
        movement: 'circular',
        handshape: 'index_finger',
        signml: '<sign id="think"><location>forehead</location><handshape>index_finger</handshape><movement>circular</movement></sign>'
      },
      'want': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'WANT',
        location: 'chest',
        movement: 'pull',
        handshape: 'claw_hand',
        signml: '<sign id="want"><location>chest</location><handshape>claw_hand</handshape><movement>pull</movement></sign>'
      },
      'need': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'NEED',
        location: 'neutral_space',
        movement: 'downward',
        handshape: 'index_finger',
        signml: '<sign id="need"><location>neutral_space</location><handshape>index_finger</handshape><movement>downward</movement></sign>'
      },
      'like': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'LIKE',
        location: 'chest',
        movement: 'pull',
        handshape: 'thumb_index',
        signml: '<sign id="like"><location>chest</location><handshape>thumb_index</handshape><movement>pull</movement></sign>'
      },
      'love': {
        hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
        gloss: 'LOVE',
        location: 'chest',
        movement: 'cross_arms',
        handshape: 'fist',
        signml: '<sign id="love"><location>chest</location><handshape>fist</handshape><movement>cross_arms</movement></sign>'
      }
    };
  }

  /**
   * Initialize ISL grammar rules
   */
  initializeGrammarRules() {
    this.grammarRules = {
      // ISL follows SOV (Subject-Object-Verb) order
      wordOrder: 'SOV',
      
      // Common sentence patterns
      patterns: {
        greeting: ['HELLO', 'HI'],
        politeness: ['PLEASE', 'THANK', 'SORRY'],
        questions: ['WHAT', 'WHERE', 'WHEN', 'WHO', 'WHY', 'HOW'],
        emotions: ['HAPPY', 'SAD', 'ANGRY', 'EXCITED'],
        actions: ['LEARN', 'STUDY', 'HELP', 'UNDERSTAND', 'KNOW', 'THINK']
      },
      
      // Grammar notes
      notes: [
        'ISL uses Subject-Object-Verb (SOV) word order',
        'Facial expressions convey grammatical information',
        'Non-manual markers are crucial for meaning',
        'Classifiers represent objects and their movements',
        'Time markers usually appear at the beginning',
        'Questions use raised eyebrows and forward head tilt'
      ]
    };
  }

  /**
   * Convert English text to ISL structure
   */
  convertToISL(text) {
    try {
      if (!text || typeof text !== 'string') {
        throw new Error('Invalid input text');
      }

      // Clean and tokenize text
      const words = this.tokenizeText(text);
      
      // Convert to ISL signs
      const signs = this.convertWordsToSigns(words);
      
      // Apply ISL grammar rules
      const reorderedSigns = this.applyGrammarRules(signs);
      
      // Generate SignML
      const signML = this.generateSignML(reorderedSigns);
      
      // Generate HamNoSys notation
      const hamnosys = this.generateHamNoSys(reorderedSigns);
      
      // Create ISL gloss
      const gloss = reorderedSigns.map(sign => sign.gloss).join(' ');
      
      return {
        success: true,
        isl_structure: {
          gloss: gloss,
          word_count: words.length,
          sign_count: reorderedSigns.length,
          word_order: 'SOV'
        },
        animation_sequence: reorderedSigns.map(sign => ({
          sign: sign.gloss,
          location: sign.location,
          movement: sign.movement,
          handshape: sign.handshape,
          type: this.getSignType(sign.gloss)
        })),
        signml: signML,
        hamnosys: hamnosys,
        grammar_notes: this.grammarRules.notes,
        original_text: text,
        processed_words: words
      };
      
    } catch (error) {
      console.error('ISL Conversion Error:', error);
      return {
        success: false,
        error: error.message,
        isl_structure: {
          gloss: 'CONVERSION ERROR',
          word_count: 0,
          sign_count: 0
        },
        animation_sequence: [],
        grammar_notes: ['Error occurred during conversion']
      };
    }
  }

  /**
   * Tokenize and clean input text
   */
  tokenizeText(text) {
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, '') // Remove punctuation
      .split(/\s+/)
      .filter(word => word.length > 0);
  }

  /**
   * Convert words to ISL signs
   */
  convertWordsToSigns(words) {
    const signs = [];
    
    for (const word of words) {
      if (this.signDatabase[word]) {
        signs.push(this.signDatabase[word]);
      } else {
        // Create a default sign for unknown words
        signs.push({
          gloss: word.toUpperCase(),
          location: 'neutral_space',
          movement: 'static',
          handshape: 'flat_hand',
          hamnosys: '⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐⌐',
          signml: `<sign id="${word}"><location>neutral_space</location><handshape>flat_hand</handshape><movement>static</movement></sign>`
        });
      }
    }
    
    return signs;
  }

  /**
   * Apply ISL grammar rules (SOV order)
   */
  applyGrammarRules(signs) {
    // For now, return signs as-is
    // In a more advanced implementation, this would reorder based on SOV grammar
    return signs;
  }

  /**
   * Generate SignML document
   */
  generateSignML(signs) {
    const signElements = signs.map(sign => sign.signml).join('\n  ');
    
    return `<?xml version="1.0" encoding="UTF-8"?>
<signml>
  <header>
    <language>ISL</language>
    <notation>HamNoSys</notation>
    <timestamp>${new Date().toISOString()}</timestamp>
  </header>
  <body>
    ${signElements}
  </body>
</signml>`;
  }

  /**
   * Generate HamNoSys notation string
   */
  generateHamNoSys(signs) {
    return signs.map(sign => sign.hamnosys).join(' ');
  }

  /**
   * Determine sign type for animation
   */
  getSignType(gloss) {
    const word = gloss.toLowerCase();
    
    if (this.grammarRules.patterns.greeting.includes(gloss)) return 'greeting';
    if (this.grammarRules.patterns.politeness.includes(gloss)) return 'politeness';
    if (this.grammarRules.patterns.questions.includes(gloss)) return 'question';
    if (this.grammarRules.patterns.emotions.includes(gloss)) return 'emotion';
    if (this.grammarRules.patterns.actions.includes(gloss)) return 'action';
    
    return 'word';
  }

  /**
   * Get sign database for debugging
   */
  getSignDatabase() {
    return this.signDatabase;
  }

  /**
   * Add new sign to database
   */
  addSign(word, signData) {
    this.signDatabase[word.toLowerCase()] = signData;
  }
}

// Export for use in extension
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ISLConverter;
} else if (typeof window !== 'undefined') {
  window.ISLConverter = ISLConverter;
}