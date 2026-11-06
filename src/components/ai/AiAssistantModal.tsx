import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
  useWindowDimensions,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import {
  X,
  Mic,
  MicOff,
  Send,
  Sparkles,
  BookOpen,
  ArrowRight,
  KeyRound,
  Check,
  CheckCircle2,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Strands from './Strands';
import { useAppTheme } from '../../theme/ThemeContext';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { aiService, ReflectionResult } from '../../services/aiService';

interface AiAssistantModalProps {
  visible: boolean;
  onClose: () => void;
}

const SAMPLE_STUDY_PROMPTS = [
  'Explain Romans 8:28 in practical life',
  'What does Scripture say about overcoming worry?',
  'Verses on trusting God’s timing',
  'Meaning of "The Joy of the Lord is my strength"',
];

export function AiAssistantModal({ visible, onClose }: AiAssistantModalProps) {
  const { colors, isDark } = useAppTheme();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [isListening, setIsListening] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  // Key configuration state
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [keyInput, setKeyInput] = useState('');
  const [hasConfiguredKey, setHasConfiguredKey] = useState(false);

  // Study / Reflection State
  const [studyResponse, setStudyResponse] = useState<(ReflectionResult & { inquiry: string }) | null>(
    null
  );

  useEffect(() => {
    if (visible) {
      aiService.getApiKey().then((k) => {
        setHasConfiguredKey(!!k);
        if (k) setKeyInput(k);
      });
    }
  }, [visible]);

  const triggerHaptic = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  const handleSaveKey = async () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    await aiService.setApiKey(keyInput);
    setHasConfiguredKey(!!keyInput.trim());
    setShowKeyModal(false);
    Alert.alert(
      'API Key Saved',
      keyInput.trim()
        ? 'Your OpenRouter API Key is active. The AI will use your key with optimized token limits.'
        : 'API Key cleared. Ekklesia will use curated theological meditations.'
    );
  };

  const handleAskStudy = async (query: string) => {
    if (!query.trim()) return;
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    setIsThinking(true);
    setInputText('');
    try {
      const result = await aiService.generateSpiritualReflection(query);
      setStudyResponse({
        inquiry: query,
        thought: result.thought,
        scriptures: result.scriptures,
        reflectionPrompt: result.reflectionPrompt,
        source: result.source,
      });
      triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      triggerHaptic(Haptics.ImpactFeedbackStyle.Heavy);
    } finally {
      setIsThinking(false);
    }
  };

  const toggleVoiceInput = () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    if (!isListening) {
      setIsListening(true);
      setTimeout(() => {
        setIsListening(false);
        handleAskStudy('What does Scripture promise about inner peace?');
      }, 2500);
    } else {
      setIsListening(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.container, { backgroundColor: isDark ? '#140D10' : '#FAF8F4' }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Sparkles size={20} color={colors.accent} />
              <Text style={[styles.title, { color: colors.textPrimary }]}>Scripture Companion</Text>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={() => {
                  triggerHaptic();
                  setShowKeyModal(true);
                }}
                style={[
                  styles.keyButton,
                  {
                    backgroundColor: hasConfiguredKey ? colors.surface : colors.goldLight,
                    borderColor: colors.borderSubdued,
                  },
                ]}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <KeyRound size={14} color={hasConfiguredKey ? colors.accent : colors.goldDark} />
                <Text
                  style={[
                    styles.keyButtonText,
                    { color: hasConfiguredKey ? colors.accent : colors.goldDark },
                  ]}
                >
                  {hasConfiguredKey ? 'Key Active' : 'Set Key'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  triggerHaptic();
                  onClose();
                }}
                style={[styles.closeBtn, { backgroundColor: colors.surface }]}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <X size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Dynamic Strands Visualizer */}
          <View style={styles.strandsContainer}>
            <Strands
              listening={isListening || isThinking}
              energy={isListening ? 0.9 : 0.6}
              amplitude={isListening ? 1.4 : 0.9}
              colors={['#6A1324', '#C59B27', '#E06D53', '#FFA24C', '#3569FA']}
              speed={isListening ? 1.8 : 1.0}
              interactive
            />
            <View style={styles.statusBadge}>
              <Text style={[styles.statusText, { color: colors.textSecondary }]}>
                {isListening
                  ? 'Listening to inquiry...'
                  : isThinking
                  ? 'Reflecting on God’s Word...'
                  : 'Spiritual Companion • Biblical Meditation'}
              </Text>
            </View>
          </View>

          {/* Main Content Area */}
          <ScrollView
            style={styles.contentScroll}
            contentContainerStyle={[
              styles.scrollContent,
              { maxWidth: isTablet ? 720 : '100%', alignSelf: 'center', width: '100%' },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {isThinking && (
              <View style={styles.loadingContainer}>
                <LoadingSpinner size={36} color={colors.burgundy} />
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                  Gathering scripture references and pastoral insights...
                </Text>
              </View>
            )}

            {/* SCRIPTURE INQUIRY & STUDY */}
            {!isThinking && (
              <View style={styles.tabSection}>
                {studyResponse ? (
                  <View
                    style={[
                      styles.responseCard,
                      { backgroundColor: colors.card, borderColor: colors.borderSubdued },
                    ]}
                  >
                    <View style={styles.queryRow}>
                      <View style={styles.queryHeaderLine}>
                        <Text style={[styles.queryLabel, { color: colors.accent }]}>QUESTION</Text>
                        {studyResponse.source === 'live-ai' ? (
                          <View style={styles.liveAiBadge}>
                            <CheckCircle2 size={11} color="#2E7D32" />
                            <Text style={styles.liveAiBadgeText}>Live AI Active</Text>
                          </View>
                        ) : (
                          <Text style={[styles.offlineBadgeText, { color: colors.textTertiary }]}>
                            Theological Meditation
                          </Text>
                        )}
                      </View>
                      <Text style={[styles.queryText, { color: colors.textPrimary }]}>
                        "{studyResponse.inquiry}"
                      </Text>
                    </View>

                    <Text style={[styles.answerText, { color: colors.textPrimary }]}>
                      {studyResponse.thought}
                    </Text>

                    <View style={styles.versesContainer}>
                      <View style={styles.versesHeader}>
                        <BookOpen size={16} color={colors.burgundy} />
                        <Text style={[styles.versesTitle, { color: colors.burgundy }]}>
                          Rooted In Scripture
                        </Text>
                      </View>
                      <View style={styles.versesList}>
                        {studyResponse.scriptures.map((v, i) => (
                          <View
                            key={i}
                            style={[
                              styles.verseChip,
                              { backgroundColor: colors.surface, borderColor: colors.borderSubdued },
                            ]}
                          >
                            <Text style={[styles.verseText, { color: colors.textPrimary }]}>{v}</Text>
                          </View>
                        ))}
                      </View>
                    </View>

                    <View
                      style={[
                        styles.reflectionBox,
                        { backgroundColor: colors.surface, borderColor: colors.borderSubdued },
                      ]}
                    >
                      <Text style={[styles.reflectionLabel, { color: colors.goldDark }]}>
                        MEDITATION PROMPT
                      </Text>
                      <Text style={[styles.reflectionText, { color: colors.textSecondary }]}>
                        {studyResponse.reflectionPrompt}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={[styles.askAnotherBtn, { borderColor: colors.borderSubdued }]}
                      onPress={() => {
                        triggerHaptic();
                        setStudyResponse(null);
                      }}
                    >
                      <Text style={[styles.askAnotherText, { color: colors.burgundy }]}>
                        Ask another question
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.samplePromptsContainer}>
                    <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                      Explore Scripture & Biblical Understanding:
                    </Text>
                    {SAMPLE_STUDY_PROMPTS.map((prompt, idx) => (
                      <TouchableOpacity
                        key={idx}
                        style={[
                          styles.promptCard,
                          { backgroundColor: colors.card, borderColor: colors.borderSubdued },
                        ]}
                        onPress={() => handleAskStudy(prompt)}
                      >
                        <Text style={[styles.promptText, { color: colors.textPrimary }]}>
                          {prompt}
                        </Text>
                        <ArrowRight size={16} color={colors.textTertiary} />
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            )}
          </ScrollView>

          {/* Input Bar */}
          <View
            style={[
              styles.inputBar,
              { backgroundColor: colors.card, borderTopColor: colors.borderSubdued },
            ]}
          >
            <TouchableOpacity
              onPress={toggleVoiceInput}
              style={[
                styles.micBtn,
                { backgroundColor: isListening ? colors.burgundy : colors.surface },
              ]}
            >
              {isListening ? (
                <MicOff size={20} color="#FFFFFF" />
              ) : (
                <Mic size={20} color={colors.textSecondary} />
              )}
            </TouchableOpacity>

            <TextInput
              style={[
                styles.textInput,
                {
                  color: colors.textPrimary,
                  backgroundColor: colors.surface,
                  borderColor: colors.borderSubdued,
                },
              ]}
              placeholder="Ask a scripture question..."
              placeholderTextColor={colors.textTertiary}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={() => handleAskStudy(inputText)}
              returnKeyType="send"
            />

            <TouchableOpacity
              onPress={() => handleAskStudy(inputText)}
              disabled={!inputText.trim()}
              style={[
                styles.sendBtn,
                {
                  backgroundColor: inputText.trim() ? colors.burgundy : colors.surface,
                  opacity: inputText.trim() ? 1 : 0.5,
                },
              ]}
            >
              <Send size={18} color={inputText.trim() ? '#FFFFFF' : colors.textTertiary} />
            </TouchableOpacity>
          </View>

          {/* API Key Modal */}
          <Modal
            visible={showKeyModal}
            transparent
            animationType="fade"
            onRequestClose={() => setShowKeyModal(false)}
          >
            <View style={styles.modalBackdrop}>
              <View
                style={[
                  styles.keyModalCard,
                  { backgroundColor: colors.card, borderColor: colors.borderSubdued },
                ]}
              >
                <View style={styles.keyModalHeader}>
                  <KeyRound size={20} color={colors.burgundy} />
                  <Text style={[styles.keyModalTitle, { color: colors.textPrimary }]}>
                    OpenRouter API Key
                  </Text>
                  <TouchableOpacity
                    onPress={() => setShowKeyModal(false)}
                    style={{ marginLeft: 'auto' }}
                  >
                    <X size={20} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>

                <Text style={[styles.keyModalDesc, { color: colors.textSecondary }]}>
                  Enter your OpenRouter key (`sk-or-v1-...`). Requests are optimized with concise
                  token caps so your credits go further.
                </Text>

                <TextInput
                  style={[
                    styles.keyInput,
                    {
                      color: colors.textPrimary,
                      backgroundColor: colors.surface,
                      borderColor: colors.borderSubdued,
                    },
                  ]}
                  placeholder="sk-or-v1-..."
                  placeholderTextColor={colors.textTertiary}
                  value={keyInput}
                  onChangeText={setKeyInput}
                  autoCapitalize="none"
                  autoCorrect={false}
                  secureTextEntry
                />

                <View style={styles.keyModalActions}>
                  <TouchableOpacity
                    onPress={() => {
                      setKeyInput('');
                      aiService.clearApiKey();
                      setHasConfiguredKey(false);
                      setShowKeyModal(false);
                      triggerHaptic();
                    }}
                    style={[styles.keyActionBtn, { borderColor: colors.borderSubdued }]}
                  >
                    <Text style={[styles.keyActionText, { color: colors.textSecondary }]}>Clear</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={handleSaveKey}
                    style={[styles.keyActionBtnPrimary, { backgroundColor: colors.burgundy }]}
                  >
                    <Check size={16} color="#FFFFFF" />
                    <Text style={styles.keyActionTextPrimary}>Save Key</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 44 : 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  keyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  keyButtonText: {
    fontSize: 11,
    fontWeight: '700',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  strandsContainer: {
    height: 110,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadge: {
    position: 'absolute',
    bottom: 6,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  contentScroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  tabSection: {
    width: '100%',
  },
  sectionSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
  },
  samplePromptsContainer: {
    gap: 10,
  },
  promptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  promptText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  responseCard: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
  },
  queryRow: {
    gap: 4,
  },
  queryHeaderLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  queryLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  liveAiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: 'rgba(46,125,50,0.12)',
  },
  liveAiBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2E7D32',
  },
  offlineBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  queryText: {
    fontSize: 15,
    fontWeight: '700',
    fontStyle: 'italic',
  },
  answerText: {
    fontSize: 14,
    lineHeight: 22,
  },
  versesContainer: {
    gap: 8,
    marginTop: 4,
  },
  versesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  versesTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  versesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  verseChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
  },
  verseText: {
    fontSize: 11,
    fontWeight: '700',
  },
  reflectionBox: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  reflectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  reflectionText: {
    fontSize: 12,
    lineHeight: 18,
  },
  askAnotherBtn: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 6,
  },
  askAnotherText: {
    fontSize: 12,
    fontWeight: '700',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    fontWeight: '500',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    gap: 10,
  },
  micBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    height: 40,
    borderRadius: 20,
    paddingHorizontal: 16,
    fontSize: 13,
    borderWidth: 1,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  keyModalCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  keyModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  keyModalTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  keyModalDesc: {
    fontSize: 12,
    lineHeight: 18,
  },
  keyInput: {
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    fontSize: 13,
  },
  keyModalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
  keyActionBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  keyActionText: {
    fontSize: 13,
    fontWeight: '700',
  },
  keyActionBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  keyActionTextPrimary: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
