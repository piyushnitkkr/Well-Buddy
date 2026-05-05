import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';
import { ChatMessage } from '../../services/chatService';

interface ChatBubbleProps {
  message: ChatMessage;
  showMood?: boolean;
}

const MOOD_EMOJI: Record<string, string> = {
  happy: '😊', sad: '😢', angry: '😤',
  anxious: '😰', overwhelmed: '😵', neutral: '😐',
  crisis: '🆘', positive: '✨', negative: '💭',
};

const SENTIMENT_COLOR: Record<string, string> = {
  positive: Colors.success,
  negative: Colors.danger,
  neutral: Colors.textMuted,
};

const ChatBubble: React.FC<ChatBubbleProps> = ({ message, showMood = true }) => {
  const isUser = message.role === 'user';
  const moodEmoji = message.mood ? (MOOD_EMOJI[message.mood] || '💬') : '💬';
  const sentimentColor = message.sentiment
    ? (SENTIMENT_COLOR[message.sentiment] || Colors.textMuted)
    : Colors.textMuted;

  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowBot]}>
      {!isUser && (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>🤖</Text>
        </View>
      )}

      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleBot]}>
        <Text style={[styles.text, isUser ? styles.textUser : styles.textBot]}>
          {message.text}
        </Text>

        <View style={styles.meta}>
          <Text style={styles.time}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
          {!isUser && showMood && message.mood && (
            <Text style={[styles.moodTag, { color: sentimentColor }]}>
              {moodEmoji} {message.mood}
            </Text>
          )}
        </View>
      </View>

      {isUser && (
        <View style={[styles.avatar, styles.avatarUser]}>
          <Text style={styles.avatarText}>👤</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
    paddingHorizontal: Spacing.base,
  },
  rowUser: { justifyContent: 'flex-end' },
  rowBot: { justifyContent: 'flex-start' },

  avatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border,
    flexShrink: 0,
  },
  avatarUser: { backgroundColor: Colors.bgCardElevated },
  avatarText: { fontSize: 16 },

  bubble: {
    maxWidth: '75%', borderRadius: Radius.lg,
    padding: Spacing.md, gap: 4,
  },
  bubbleUser: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleBot: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1, borderColor: Colors.border,
    borderBottomLeftRadius: 4,
  },

  text: { fontFamily: FontFamily.regular, fontSize: FontSize.base, lineHeight: 22 },
  textUser: { color: Colors.white },
  textBot: { color: Colors.textPrimary },

  meta: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', gap: Spacing.sm, marginTop: 2,
  },
  time: {
    fontFamily: FontFamily.regular, fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
  },
  moodTag: {
    fontFamily: FontFamily.medium, fontSize: 10,
    textTransform: 'capitalize',
  },
});

export default React.memo(ChatBubble);
