import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, StatusBar, KeyboardAvoidingView,
  Platform, Alert, Keyboard,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';
import { sendChatMessage, getRecentChat, ChatMessage } from '../../services/chatService';
import ChatBubble from '../../components/chatbot/ChatBubble';
import TypingIndicator from '../../components/chatbot/TypingIndicator';
import { haptic } from '../../utils/haptic';

const DAILY_PROMPT = "How are you feeling today? I'm here to listen — share anything on your mind 💙";

let _sessionId: string | undefined = undefined;

const ChatScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'bot',
      text: DAILY_PROMPT,
      mood: 'neutral',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const listRef = useRef<FlatList>(null);

  // Load last 24-hour conversation history on mount
  useEffect(() => {
    let mounted = true;
    const fetchHistory = async () => {
      try {
        const { sessionId, messages: history } = await getRecentChat();
        if (!mounted) return;
        if (sessionId) {
          _sessionId = sessionId;
        }
        if (history && history.length > 0) {
          setMessages([
            {
              id: 'welcome',
              role: 'bot',
              text: DAILY_PROMPT,
              mood: 'neutral',
              timestamp: new Date(history[0].timestamp.getTime() - 60000),
            },
            ...history,
          ]);
        }
      } catch (err) {
        console.warn('Could not load chat history:', err);
      }
    };
    fetchHistory();
    return () => { mounted = false; };
  }, []);

  const scrollToBottom = () => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || isTyping) return;

    setInput('');
    Keyboard.dismiss();

    // Optimistically add user message
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);
    haptic.light(); // feedback on send
    scrollToBottom();

    try {
      const { sessionId, botMessage } = await sendChatMessage(text, _sessionId);
      _sessionId = sessionId;

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        text: botMessage.response,
        sentiment: botMessage.sentiment,
        mood: botMessage.mood,
        suggestProfessional: botMessage.suggestProfessional,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMsg]);

      // Crisis alert
      if (botMessage.mood === 'crisis') {
        haptic.warning();
        setTimeout(() => {
          Alert.alert(
            '🆘 You\'re Not Alone',
            'If you\'re in immediate danger, please call 112 (India) or reach iCall: 9152987821.\n\nWould you like me to connect you with professional support?',
            [{ text: 'OK', style: 'default' }]
          );
        }, 500);
      }
    } catch (err: any) {
      const errMsg: ChatMessage = {
        id: (Date.now() + 2).toString(),
        role: 'bot',
        text: "I'm having trouble connecting right now. Please try again in a moment 🙏",
        mood: 'neutral',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsTyping(false);
      scrollToBottom();
    }
  }, [input, isTyping]);

  const renderItem = ({ item }: { item: ChatMessage }) => (
    <ChatBubble message={item} />
  );

  const QUICK_PROMPTS = [
    "I'm feeling anxious 😰",
    "I had a bad day 😔",
    "I can't sleep 😴",
    "I feel great today! 🎉",
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <LinearGradient colors={Colors.gradientHero} style={[styles.header, { paddingTop: 52 + insets.top }]}>
        <View style={styles.headerRow}>
          <View style={styles.botInfo}>
            <View style={styles.botAvatar}>
              <Text style={styles.botAvatarText}>🤖</Text>
            </View>
            <View>
              <Text style={styles.botName}>WellBuddy AI</Text>
              <View style={styles.onlineRow}>
                <View style={styles.onlineDot} />
                <Text style={styles.onlineText}>Online · NLP Powered</Text>
              </View>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        onContentSizeChange={scrollToBottom}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={isTyping ? <TypingIndicator /> : null}
      />

      {/* Quick Prompts — shown when only welcome message exists */}
      {messages.length === 1 && (
        <View style={styles.quickPrompts}>
          <Text style={styles.quickTitle}>Quick start:</Text>
          <View style={styles.quickRow}>
            {QUICK_PROMPTS.map((prompt) => (
              <TouchableOpacity
                key={prompt}
                style={styles.quickChip}
                onPress={() => { haptic.light(); setInput(prompt); }}
              >
                <Text style={styles.quickChipText}>{prompt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Input bar */}
      <View style={[styles.inputBar, { paddingBottom: insets.bottom + Spacing.sm }]}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Share how you're feeling..."
          placeholderTextColor={Colors.textMuted}
          multiline
          maxLength={500}
          onSubmitEditing={handleSend}
          blurOnSubmit={false}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!input.trim() || isTyping) && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!input.trim() || isTyping}
        >
          <Text style={styles.sendIcon}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },

  // Header
  header: { paddingBottom: Spacing.base, paddingHorizontal: Spacing.base },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  botInfo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  botAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.primary,
  },
  botAvatarText: {
    fontSize: 22,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  botName: { fontFamily: FontFamily.bold, fontSize: FontSize.base, color: Colors.textPrimary },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  onlineDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: Colors.success },
  onlineText: { fontFamily: FontFamily.regular, fontSize: FontSize.xs, color: Colors.textSecondary },

  // Messages
  list: { paddingTop: Spacing.base, paddingBottom: Spacing.sm },

  // Quick prompts
  quickPrompts: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.md },
  quickTitle: { fontFamily: FontFamily.medium, fontSize: FontSize.xs, color: Colors.textMuted, marginBottom: Spacing.sm },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  quickChip: {
    paddingHorizontal: 12, paddingVertical: 7,
    backgroundColor: Colors.primarySurface, borderRadius: Radius.full,
    borderWidth: 1, borderColor: Colors.primary + '40',
  },
  quickChipText: { fontFamily: FontFamily.medium, fontSize: FontSize.xs, color: Colors.primaryLight },

  // Input
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm,
    paddingHorizontal: Spacing.base, paddingTop: Spacing.sm,
    borderTopWidth: 1, borderTopColor: Colors.border,
    backgroundColor: Colors.bgCard,
  },
  input: {
    flex: 1, minHeight: 44, maxHeight: 120,
    backgroundColor: Colors.bgCardElevated,
    borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: Spacing.md, paddingVertical: 10,
    fontFamily: FontFamily.regular, fontSize: FontSize.base, color: Colors.textPrimary,
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 0,
  },
  sendBtnDisabled: { backgroundColor: Colors.bgCardElevated },
  sendIcon: {
    fontSize: 18,
    color: Colors.white,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
    marginLeft: 2,
  },
});

export default ChatScreen;
