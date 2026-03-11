import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { palette, shadow } from '../theme/palette';

export default function ShimmerCard() {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 700,
          useNativeDriver: true
        })
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View style={[styles.card, { opacity }]}> 
      <View style={styles.hero} />
      <View style={styles.metaChip} />
      <View style={styles.lineWide} />
      <View style={styles.lineMedium} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 14,
    ...shadow.card
  },
  hero: {
    width: '100%',
    height: 182,
    borderRadius: 13,
    backgroundColor: '#E5E7EB'
  },
  metaChip: {
    marginTop: 12,
    width: 98,
    height: 13,
    borderRadius: 6,
    backgroundColor: '#E5E7EB'
  },
  lineWide: {
    marginTop: 10,
    width: '100%',
    height: 19,
    borderRadius: 8,
    backgroundColor: '#E5E7EB'
  },
  lineMedium: {
    marginTop: 9,
    width: '70%',
    height: 17,
    borderRadius: 8,
    backgroundColor: '#E5E7EB'
  }
});
