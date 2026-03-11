import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { palette } from '../theme/palette';

export default function EmptyState({ title, description }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons name="newspaper-variant-outline" size={26} color={palette.primary} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 40,
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    alignItems: 'center',
    gap: 4
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.primarySoft,
    marginBottom: 8
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: palette.text
  },
  description: {
    marginTop: 8,
    color: palette.textMuted,
    textAlign: 'center',
    lineHeight: 21,
    fontSize: 14
  }
});
