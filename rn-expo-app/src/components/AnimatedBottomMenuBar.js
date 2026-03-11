import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const DEFAULT_TAB_META = {
  Home: { label: 'Home', emoji: '🏠' },
  News: { label: 'News', emoji: '📰' },
  'AI Tools': { label: 'AI', emoji: '🤖' },
  Repos: { label: 'Repos', emoji: '💻' }
};

function getLabel(routeName, options) {
  if (typeof options.tabBarLabel === 'string') return options.tabBarLabel;
  if (typeof options.title === 'string') return options.title;
  return DEFAULT_TAB_META[routeName]?.label || routeName;
}

function getEmoji(routeName, options) {
  if (typeof options.tabBarEmoji === 'string') return options.tabBarEmoji;
  return DEFAULT_TAB_META[routeName]?.emoji || '•';
}

function getBadgeValue(options) {
  const badge = options.tabBarBadge;
  if (typeof badge === 'number') return badge > 0 ? String(badge) : '';
  if (typeof badge === 'string') return badge;
  return '';
}

function MenuBarItem({ label, emoji, badgeText, isActive, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;
  const pillOpacity = useRef(new Animated.Value(isActive ? 1 : 0)).current;
  const dotScale = useRef(new Animated.Value(isActive ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(pillOpacity, {
        toValue: isActive ? 1 : 0,
        duration: 220,
        useNativeDriver: true
      }),
      Animated.spring(dotScale, {
        toValue: isActive ? 1 : 0,
        friction: 5,
        useNativeDriver: true
      })
    ]).start();
  }, [isActive, pillOpacity, dotScale]);

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.8, duration: 90, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 200, useNativeDriver: true })
    ]).start();

    onPress();
  };

  return (
    <TouchableOpacity activeOpacity={1} onPress={handlePress} style={styles.itemTouch}>
      <Animated.View style={[styles.itemInner, { transform: [{ scale }] }]}> 
        <Animated.View style={[styles.pill, { opacity: pillOpacity }]} />

        <View style={styles.iconRow}>
          <Text style={[styles.icon, isActive && styles.iconActive]}>{emoji}</Text>
          {badgeText ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badgeText}</Text>
            </View>
          ) : null}
        </View>

        <Text style={[styles.label, isActive && styles.labelActive]} numberOfLines={1}>
          {label}
        </Text>

        <Animated.View style={[styles.dot, { transform: [{ scale: dotScale }] }]} />
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function AnimatedBottomMenuBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  const bottomPadding = useMemo(() => Math.max(insets.bottom, 8), [insets.bottom]);

  return (
    <View style={[styles.safeArea, { paddingBottom: bottomPadding }]}> 
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const options = descriptors[route.key]?.options || {};
          const label = getLabel(route.name, options);
          const emoji = getEmoji(route.name, options);
          const badgeText = getBadgeValue(options);

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <MenuBarItem
              key={route.key}
              label={label}
              emoji={emoji}
              badgeText={badgeText}
              isActive={isFocused}
              onPress={onPress}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#111114'
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#111114',
    borderTopWidth: 1,
    borderTopColor: '#1E1E28',
    paddingTop: 8,
    paddingBottom: 10,
    paddingHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 20
  },
  itemTouch: {
    flex: 1,
    alignItems: 'center'
  },
  itemInner: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 10,
    minWidth: 52,
    position: 'relative'
  },
  pill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1E1E28',
    borderRadius: 14
  },
  iconRow: {
    position: 'relative',
    marginBottom: 3
  },
  icon: {
    fontSize: 20,
    opacity: 0.4
  },
  iconActive: {
    opacity: 1
  },
  label: {
    fontSize: 10,
    color: '#44444F',
    fontWeight: '500',
    letterSpacing: 0.5,
    textTransform: 'uppercase'
  },
  labelActive: {
    color: '#C8FF57',
    fontWeight: '700'
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#C8FF57',
    marginTop: 4
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -10,
    backgroundColor: '#FF4757',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#111114'
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 12
  }
});
