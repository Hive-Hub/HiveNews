import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { palette } from '../theme/palette';

export default function CategoryTabs({ items, active, onSelect }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {items.map((item) => {
        const isActive = active === item;
        return (
          <Pressable
            key={item}
            style={[styles.chip, isActive && styles.chipActive]}
            onPress={() => onSelect(item)}
          >
            <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{item}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 10,
    paddingVertical: 4
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
    paddingVertical: 9,
    paddingHorizontal: 15,
    backgroundColor: palette.surface
  },
  chipActive: {
    backgroundColor: palette.primarySoft,
    borderColor: palette.primary
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.textMuted
  },
  chipTextActive: {
    color: palette.primary
  }
});
