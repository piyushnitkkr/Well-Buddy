import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';
import { FontFamily, FontSize } from '../../theme/typography';
import { Radius } from '../../theme/spacing';

type ReminderStatus = 'upcoming' | 'due' | 'taken' | 'skipped' | 'missed';

interface ReminderBadgeProps {
  time: string;
  status?: ReminderStatus;
  size?: 'sm' | 'md';
}

const STATUS_CONFIG: Record<ReminderStatus, { color: string; bg: string; icon: string }> = {
  upcoming: { color: Colors.primaryLight, bg: Colors.primarySurface, icon: '⏰' },
  due:      { color: Colors.warning,      bg: Colors.warningSurface,  icon: '🔔' },
  taken:    { color: Colors.success,      bg: Colors.successSurface,  icon: '✅' },
  skipped:  { color: Colors.warning,      bg: Colors.warningSurface,  icon: '⏭' },
  missed:   { color: Colors.danger,       bg: Colors.dangerSurface,   icon: '❌' },
};

const ReminderBadge: React.FC<ReminderBadgeProps> = ({
  time,
  status = 'upcoming',
  size = 'sm',
}) => {
  const config = STATUS_CONFIG[status];
  const isSmall = size === 'sm';

  return (
    <View style={[
      styles.badge,
      { backgroundColor: config.bg, borderColor: config.color + '40' },
      isSmall ? styles.badgeSm : styles.badgeMd,
    ]}>
      <Text style={isSmall ? styles.iconSm : styles.iconMd}>{config.icon}</Text>
      <Text style={[styles.time, { color: config.color }, isSmall ? styles.timeSm : styles.timeMd]}>
        {time}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.full,
    borderWidth: 1,
    gap: 4,
  },
  badgeSm: { paddingHorizontal: 8, paddingVertical: 3 },
  badgeMd: { paddingHorizontal: 12, paddingVertical: 6 },
  iconSm: { fontSize: 11 },
  iconMd: { fontSize: 14 },
  time: { fontFamily: FontFamily.medium },
  timeSm: { fontSize: FontSize.xs },
  timeMd: { fontSize: FontSize.sm },
});

export default ReminderBadge;
