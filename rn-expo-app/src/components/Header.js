import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { palette } from '../theme/palette';

export default function Header({ title, subtitle }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.pill}>
        <Text style={styles.pillText}>HIveNews</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 12,
    gap: 6
  },
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: palette.primarySoft
  },
  pillText: {
    color: palette.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    color: palette.text
  },
  subtitle: {
    color: palette.textMuted,
    fontSize: 14,
    lineHeight: 20
  }
});
