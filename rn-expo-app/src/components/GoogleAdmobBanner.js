import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

// Fallback for non-Android platforms.
export default function GoogleAdmobBanner() {
  if (!__DEV__) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.text}>AdMob banner is available on native build (Android/iOS), not web/Expo Go.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginVertical: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#2B4A2F',
    borderRadius: 10,
    backgroundColor: '#0C120C'
  },
  text: {
    color: '#8FB59A',
    fontSize: 11,
    lineHeight: 16
  }
});
