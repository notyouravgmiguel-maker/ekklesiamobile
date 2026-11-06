import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const OPENROUTER_STORAGE_KEY = '@ekklesia_openrouter_api_key';
const DEFAULT_MODEL = 'google/gemini-2.5-flash';
const FALLBACK_MODEL = 'meta-llama/llama-3.3-70b-instruct:free';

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
  private cachedApiKey: string | null = null;

  async getApiKey(): Promise<string | null> {
    if (this.cachedApiKey) return this.cachedApiKey;
    try {
      // 1. Check AsyncStorage for user-entered key
      const storedKey = await AsyncStorage.getItem(OPENROUTER_STORAGE_KEY);
      if (storedKey && storedKey.trim()) {
        this.cachedApiKey = storedKey.trim();
        return this.cachedApiKey;
      }

      // 2. Check app.json extra config
      const configKey = Constants.expoConfig?.extra?.OPENROUTER_API_KEY;
      if (configKey && typeof configKey === 'string' && configKey.trim()) {
        this.cachedApiKey = configKey.trim();
        return this.cachedApiKey;
      }

      // 3. Check environment variables
      const envKey = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY;
      if (envKey && typeof envKey === 'string' && envKey.trim()) {
        this.cachedApiKey = envKey.trim();
        return this.cachedApiKey;
      }

      return null;
    } catch {
      return null;
    }
  }

  async setApiKey(key: string): Promise<void> {
    const trimmed = key.trim();
    this.cachedApiKey = trimmed;
    if (trimmed) {
      await AsyncStorage.setItem(OPENROUTER_STORAGE_KEY, trimmed);
    } else {
      await AsyncStorage.removeItem(OPENROUTER_STORAGE_KEY);
    }
  }

  async clearApiKey(): Promise<void> {
    this.cachedApiKey = null;
    await AsyncStorage.removeItem(OPENROUTER_STORAGE_KEY);
  }

  async hasApiKey(): Promise<boolean> {
    const stored = await this.getApiKey();
    return !!stored;
  }

  private cleanJsonString(raw: string): string {
    let clean = raw.trim();
    if (clean.startsWith('```json')) {
      clean = clean.replace(/^```json\s*/i, '').replace(/```\s*$/, '');
    } else if (clean.startsWith('```')) {
      clean = clean.replace(/^```\s*/, '').replace(/```\s*$/, '');
    }
    return clean.trim();
  }

  /**
   * Generates a spiritually grounded daily devotional using OpenRouter if a key is provided,
   * or a curated theological fallback if offline or no key is configured yet.
   */
  async generateDevotional(options: DevotionalPromptOptions = {}): Promise<DevotionalResult> {
    const apiKey = await this.getApiKey();
    const theme = options.theme || 'Abiding in God’s Peace';
    const ref = options.scriptureReference || 'Philippians 4:6-7';

    if (apiKey) {
      try {
        const models = [DEFAULT_MODEL, FALLBACK_MODEL];
        for (const model of models) {
          try {
            const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
                'HTTP-Referer': 'https://ekklesia.church',
                'X-Title': 'Ekklesia Church App',
              },
              body: JSON.stringify({
                model,
                max_tokens: 1000,
                temperature: 0.7,
                messages: [
                  {
                    role: 'system',
                    content: `You are the Spiritual Companion for the Ekklesia Church Mobile App.
Your calling is to craft orthodox, uplifting, scripture-rooted Christian devotionals and pastoral meditations.
IMPORTANT RULES:
- Never say "AI is listening to your prayers" or sound cold or robotic. Frame everything as biblical meditation and quiet contemplation before God.
- Return ONLY valid JSON with keys:
  "title": string,
  "scriptureReference": string,
  "scriptureText": string,
  "reflection": string (2-3 paragraphs of warm, inspiring pastoral commentary),
  "actionStep": string (one practical spiritual habit for today),
  "prayerFocus": string (a reverent prayer prompt)`,
                  },
                  {
                    role: 'user',
                    content: `Please generate a daily devotional on the theme "${theme}" centered on the scripture passage ${ref}. Return JSON only.`,
                  },
                ],
                response_format: { type: 'json_object' },
              }),
            });

            if (response.ok) {
              const data = await response.json();
              const content = data.choices?.[0]?.message?.content;
              if (content) {
                const parsed = JSON.parse(this.cleanJsonString(content));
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
            } else {
              const errBody = await response.text();
              console.warn(`OpenRouter (${model}) returned status ${response.status}:`, errBody);
            }
          } catch (modelErr) {
            console.warn(`Error trying model ${model}:`, modelErr);
          }
        }
      } catch (err) {
        console.warn('OpenRouter request failed, switching to curated theological generator', err);
      }
    }

    // Curated Theological Fallback
    return this.getCuratedDevotional(theme, ref);
  }

  /**
   * Generates biblically grounded reflection answers for scripture questions or spiritual inquiries.
   */
  async generateSpiritualReflection(userInquiry: string): Promise<ReflectionResult> {
    const apiKey = await this.getApiKey();

    if (apiKey) {
      try {
        const models = [DEFAULT_MODEL, FALLBACK_MODEL];
        for (const model of models) {
          try {
            const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
                'HTTP-Referer': 'https://ekklesia.church',
                'X-Title': 'Ekklesia Church App',
              },
              body: JSON.stringify({
                model,
                max_tokens: 1000,
                temperature: 0.6,
                messages: [
                  {
                    role: 'system',
                    content: `You are the Scripture & Devotional Companion in Ekklesia church app.
Answer queries with biblical grace, historical depth, and pastorally gentle encouragement.
Never say or imply that an AI is answering prayers or that the AI is listening to prayers.
Direct the user's devotion towards God and Christ Jesus.
Provide 2-3 scripture cross-references.
Return JSON with keys: "thought" (string), "scriptures" (array of strings e.g. ["Romans 8:28"]), "reflectionPrompt" (string).`,
                  },
                  {
                    role: 'user',
                    content: userInquiry,
                  },
                ],
                response_format: { type: 'json_object' },
              }),
            });

            if (response.ok) {
              const data = await response.json();
              const raw = data.choices?.[0]?.message?.content;
              if (raw) {
                const parsed = JSON.parse(this.cleanJsonString(raw));
                if (parsed.thought) {
                  return {
                    thought: parsed.thought,
                    scriptures: parsed.scriptures || ['John 14:27', 'Philippians 4:6-7'],
                    reflectionPrompt:
                      parsed.reflectionPrompt || 'How does this scripture inspire you today?',
                    source: 'live-ai',
                  };
                }
              }
            } else {
              const errBody = await response.text();
              console.warn(`OpenRouter (${model}) error ${response.status}:`, errBody);
            }
          } catch (modelErr) {
            console.warn(`Model ${model} inquiry failed:`, modelErr);
          }
        }
      } catch (err) {
        console.warn('AI reflection fetch failed', err);
      }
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

    if (lower.includes('guidance') || lower.includes('decision') || lower.includes('wisdom')) {
      return {
        thought:
          'When we ask for wisdom, God promises to give generously without finding fault. Trusting the Lord with all your heart often means stepping forward in obedience while letting Him direct your footsteps.',
        scriptures: ['Proverbs 3:5-6', 'James 1:5', 'Psalm 119:105'],
        reflectionPrompt: 'Where is God inviting you to walk by faith rather than sight?',
        source: 'curated-offline',
      };
    }

    return {
      thought:
        'God’s lovingkindness is new every morning; great is His faithfulness. In every season—whether valley or mountain—His grace is sufficient, and His joy is our steadfast strength.',
      scriptures: ['Lamentations 3:22-23', '2 Corinthians 12:9', 'Nehemiah 8:10'],
      reflectionPrompt: 'What blessing from this past week are you most grateful for?',
      source: 'curated-offline',
    };
  }

  private getCuratedDevotional(theme: string, reference: string): DevotionalResult {
    return {
      title: theme.includes('Peace')
        ? 'The Peace of Christ in Every Storm'
        : 'Walking in Kingdom Purpose',
      scripturePassage: {
        reference: reference,
        text: 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God. And the peace of God, which transcends all understanding, will guard your hearts and your minds in Christ Jesus.',
      },
      reflection:
        'Peace is not the absence of external trouble, but the presence of Christ within the storm. When anxiety knocks, scripture invites us into intimate dialogue with the Father. Notice that thanksgiving is intertwined with petition—we remember God’s past faithfulness as we lay our present burdens at His feet.\n\nAs you walk through today, remember that you are shielded by divine grace. The peace of God is not an abstract concept; it is an active fortress guarding your emotions, mind, and spirit.',
      actionStep:
        'Whenever you feel tension rising today, pause for 30 seconds and whisper: "The Lord is my peace."',
      prayerFocus:
        'Pray for clarity of mind, steadfast trust, and strength to extend grace to those around you today.',
      source: 'curated-offline',
    };
  }
}

export const aiService = new AIService();
