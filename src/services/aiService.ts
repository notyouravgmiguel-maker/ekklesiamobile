import { askAI } from './endpoints';

export interface DevotionalPromptOptions {
  theme?: string;
  scriptureReference?: string;
  tone?: 'encouraging' | 'reflective' | 'theological' | 'pastoral';
}

export interface DevotionalResult {
  title: string;
  scripturePassage: {
    reference: string;
    text: string;
  };
  reflection: string;
  actionStep: string;
  prayerFocus: string;
  source: 'live-ai' | 'curated-offline';
}

export interface ReflectionResult {
  thought: string;
  scriptures: string[];
  reflectionPrompt: string;
  source?: 'live-ai' | 'curated-offline';
}

class AIService {
  async hasApiKey(): Promise<boolean> {
    // Backend manages the key securely in api/config.php
    return true;
  }

  private cleanJsonString(raw: string): string {
    let clean = raw.trim();
    if (clean.startsWith('```json')) {
      clean = clean.replace(/^```json\s*/i, '').replace(/```\s*$/, '');
    } else if (clean.startsWith('```')) {
      clean = clean.replace(/^```\s*/, '').replace(/```\s*$/, '');
    }
    const firstBrace = clean.indexOf('{');
    const lastBrace = clean.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      clean = clean.slice(firstBrace, lastBrace + 1);
    }
    return clean.trim();
  }

  /**
   * Generates a spiritually grounded daily devotional using the secure server API (/api/ai.php)
   * or a curated theological fallback if offline.
   */
  async generateDevotional(options: DevotionalPromptOptions = {}): Promise<DevotionalResult> {
    const theme = options.theme || 'Abiding in God’s Peace';
    const ref = options.scriptureReference || 'Philippians 4:6-7';

    try {
      const systemPrompt = `You are the Spiritual Companion for the Ekklesia Church Mobile App.
Your calling is to craft orthodox, uplifting, scripture-rooted Christian devotionals and pastoral meditations.
IMPORTANT RULES:
- Never say "AI is listening to your prayers" or sound cold or robotic. Frame everything as biblical meditation and quiet contemplation before God.
- Return ONLY valid JSON with keys:
  "title": string,
  "scriptureReference": string,
  "scriptureText": string,
  "reflection": string (2-3 paragraphs of warm, inspiring pastoral commentary),
  "actionStep": string (one practical spiritual habit for today),
  "prayerFocus": string (a reverent prayer prompt)`;

      const userPrompt = `Please generate a daily devotional on the theme "${theme}" centered on the scripture passage ${ref}. Return JSON only.`;

      const responseText = await askAI(userPrompt, {
        system: systemPrompt,
        model: 'google/gemini-2.5-flash',
      });

      if (responseText) {
        const parsed = JSON.parse(this.cleanJsonString(responseText));
        return {
          title: parsed.title || theme,
          scripturePassage: {
            reference: parsed.scriptureReference || ref,
            text: parsed.scriptureText || 'The Lord is my shepherd; I shall not want.',
          },
          reflection: parsed.reflection || 'Take time today to rest in God’s boundless love.',
          actionStep:
            parsed.actionStep || 'Take 5 minutes of stillness to thank God for His presence.',
          prayerFocus:
            parsed.prayerFocus || 'May God’s peace guard your heart and mind today.',
          source: 'live-ai',
        };
      }
    } catch (err) {
      console.warn('[AIService] Live AI generation failed, switching to curated theological generator:', err);
    }

    // Curated Theological Fallback
    return this.getCuratedDevotional(theme, ref);
  }

  /**
   * Generates biblically grounded reflection answers for scripture questions or spiritual inquiries.
   */
  async generateSpiritualReflection(userInquiry: string): Promise<ReflectionResult> {
    try {
      const systemPrompt = `You are the Scripture & Devotional Companion in Ekklesia church app.
Answer queries with biblical grace, historical depth, and pastorally gentle encouragement.
Never say or imply that an AI is answering prayers or that the AI is listening to prayers.
Direct the user's devotion towards God and Christ Jesus.
Provide 2-3 scripture cross-references.
Return JSON with keys: "thought" (string), "scriptures" (array of strings e.g. ["Romans 8:28"]), "reflectionPrompt" (string).`;

      const responseText = await askAI(userInquiry, {
        system: systemPrompt,
        model: 'google/gemini-2.5-flash',
      });

      if (responseText) {
        try {
          const parsed = JSON.parse(this.cleanJsonString(responseText));
          if (parsed.thought) {
            return {
              thought: parsed.thought,
              scriptures: parsed.scriptures || ['John 14:27', 'Philippians 4:6-7'],
              reflectionPrompt:
                parsed.reflectionPrompt || 'How does this scripture inspire you today?',
              source: 'live-ai',
            };
          }
        } catch {
          return {
            thought: responseText.trim(),
            scriptures: ['Psalm 119:105', 'Proverbs 3:5-6'],
            reflectionPrompt: 'How does this truth guide your heart today?',
            source: 'live-ai',
          };
        }
      }
    } catch (err) {
      console.warn('[AIService] AI reflection fetch failed, using curated fallback:', err);
    }

    // Default curated fallback
    const lower = userInquiry.toLowerCase();
    if (lower.includes('peace') || lower.includes('anxiety') || lower.includes('fear')) {
      return {
        thought:
          'Scripture reminds us that God did not give us a spirit of fear, but of power, love, and self-discipline. Christ speaks peace over every internal storm, offering rest for the weary soul.',
        scriptures: ['Philippians 4:6-7', 'John 14:27', 'Isaiah 26:3'],
        reflectionPrompt: 'What burden can you surrender to God’s sovereign hands right now?',
        source: 'curated-offline',
      };
    }

    return {
      thought:
        'Walking with God is a journey of day-by-day faith. Trust that the steps of a righteous person are ordered by the Lord, and He delights in every detail of your path.',
      scriptures: ['Psalm 37:23-24', 'Proverbs 3:5-6'],
      reflectionPrompt: 'Where is God inviting you to step out in faithful obedience today?',
      source: 'curated-offline',
    };
  }

  private getCuratedDevotional(theme: string, ref: string): DevotionalResult {
    return {
      title: theme,
      scripturePassage: {
        reference: ref,
        text: 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God. And the peace of God, which transcends all understanding, will guard your hearts and your minds in Christ Jesus.',
      },
      reflection:
        'Peace is not merely the absence of trouble; it is the tangible presence of a Person—Jesus Christ. In seasons of uncertainty, our natural instinct is to take control, yet the Gospel invites us into the quiet surrender of prayer.\n\nWhen we lay down our worries at His altar, we exchange our finite strength for His limitless peace. Today, breathe deeply, know that the Lord is near, and permit His truth to silence every anxiety.',
      actionStep:
        'Set an alarm for 3:00 PM today. When it chimes, pause for 60 seconds and whisper: "Lord, I give You my worries, and I receive Your peace."',
      prayerFocus:
        'Heavenly Father, quiet my bustling thoughts. Fill every corner of my heart with Your surpassing serenity. Anchor my faith in Your faithful promises today. Amen.',
      source: 'curated-offline',
    };
  }
}

export const aiService = new AIService();
