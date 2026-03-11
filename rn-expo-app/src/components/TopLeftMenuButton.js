import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

export default function TopLeftMenuButton({ onPress, isOpen = false, style }) {
  const middleWidth = useRef(new Animated.Value(isOpen ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(middleWidth, {
      toValue: isOpen ? 1 : 0,
      duration: 180,
      useNativeDriver: false
    }).start();
  }, [isOpen, middleWidth]);

  const middleLineWidth = middleWidth.interpolate({
    inputRange: [0, 1],
    outputRange: [14, 20]
  });

  return (
    <Pressable style={[styles.button, style]} onPress={onPress} hitSlop={8}>
      <View style={styles.line} />
      <Animated.View style={[styles.line, { width: middleLineWidth }]} />
      <View style={styles.line} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 46,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1C1C28',
    backgroundColor: '#111118',
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: 13,
    gap: 4
  },
  line: {
    width: 20,
    height: 2,
    borderRadius: 2,
    backgroundColor: '#C8FF57'
  }
});
