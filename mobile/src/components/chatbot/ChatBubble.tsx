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

  const formattedTime = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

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

        <View style={[styles.meta, isUser ? styles.metaUser : styles.metaBot]}>
          {!isUser && showMood && message.mood && (
            <Text style={[styles.moodTag, { color: sentimentColor }]}>
              {moodEmoji} {message.mood}
            </Text>
          )}
          <Text style={[styles.time, isUser ? styles.timeUser : styles.timeBot]}>
            {formattedTime}
          </Text>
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
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border,
    flexShrink: 0,
    marginBottom: 2,
  },
  avatarUser: { backgroundColor: Colors.bgCardElevated },
  avatarText: {
    fontSize: 16,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },

  bubble: {
    maxWidth: '75%', borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md, paddingVertical: 10,
    gap: 4,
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
    marginTop: 2, gap: Spacing.sm,
  },
  metaUser: { justifyContent: 'flex-end' },
  metaBot: { justifyContent: 'space-between' },

  time: {
    fontFamily: FontFamily.regular, fontSize: 10,
    includeFontPadding: false,
  },
  timeUser: { color: 'rgba(255,255,255,0.7)' },
  timeBot: { color: Colors.textMuted },

  moodTag: {
    fontFamily: FontFamily.medium, fontSize: 10,
    textTransform: 'capitalize',
    includeFontPadding: false,
  },
});

export default React.memo(ChatBubble);
