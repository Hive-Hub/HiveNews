import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { palette } from '../theme/palette';

export default function CustomButton({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  icon
}) {
  const isGhost = variant === 'ghost';
  const isNeutral = variant === 'neutral';

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        isGhost ? styles.buttonGhost : isNeutral ? styles.buttonNeutral : styles.buttonPrimary,
        pressed && styles.buttonPressed
      ]}
      onPress={onPress}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={isGhost || isNeutral ? palette.primary : '#FFFFFF'}
        />
      ) : (
        <View style={styles.contentWrap}>
          {icon ? (
            <MaterialCommunityIcons
              name={icon}
              size={16}
              color={isGhost || isNeutral ? palette.primary : '#FFFFFF'}
            />
          ) : null}
          <Text
            style={[
              styles.text,
              isGhost || isNeutral ? styles.textGhost : styles.textPrimary
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 46,
    paddingHorizontal: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  buttonPrimary: {
    backgroundColor: palette.primary,
    borderWidth: 1,
    borderColor: '#0B5E58'
  },
  buttonGhost: {
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: '#FFFFFF'
  },
  buttonNeutral: {
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.primarySoft
  },
  buttonPressed: {
    opacity: 0.92
  },
  contentWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  text: {
    fontSize: 14,
    fontWeight: '700'
  },
  textPrimary: {
    color: '#FFFFFF'
  },
  textGhost: {
    color: palette.text
  }
});
