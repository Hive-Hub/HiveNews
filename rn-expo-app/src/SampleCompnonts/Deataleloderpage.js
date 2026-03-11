import React, { useEffect, useState, useRef } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import CustomButton from '../components/CustomButton';
import { newsRepository } from '../repositories/newsRepository';
import { palette, shadow } from '../theme/palette';

// ─── ANIMATED DOTS ────────────────────────────────────────────────────────────
function PulsingDots() {
  const dots = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];

  useEffect(() => {
    const anims = dots.map((dot, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 160),
          Animated.timing(dot, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 400, useNativeDriver: true }),
        ])
      )
    );
    anims.forEach(a => a.start());
    return () => anims.forEach(a => a.stop());
  }, []);

  return (
    <View style={s.dotsRow}>
      {dots.map((dot, i) => {
        const scale = dot.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.1] });
        const opacity = dot.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] });
        return (
          <Animated.View key={i} style={[s.dot, { transform: [{ scale }], opacity }]} />
        );
      })}
    </View>
  );
}

// ─── LOADING STATE ────────────────────────────────────────────────────────────
function LoadingView() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 7, tension: 80, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.timing(spinAnim, { toValue: 1, duration: 2400, useNativeDriver: true })
    ).start();
  }, []);

  const spin = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View style={[s.stateWrap, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      {/* Outer ring */}
      <View style={s.spinnerOuter}>
        <Animated.View style={[s.spinnerRing, { transform: [{ rotate: spin }] }]}>
          <View style={s.spinnerGap} />
        </Animated.View>
        {/* Inner icon */}
        <View style={s.spinnerInner}>
          <MaterialCommunityIcons name="newspaper-variant-outline" size={22} color="#C6F135" />
        </View>
      </View>

      <PulsingDots />

      <Text style={s.loadingTitle}>Fetching Story</Text>
      <Text style={s.loadingSubtitle}>Pulling the latest from the feed…</Text>

      {/* Progress bar */}
      <ProgressBar />
    </Animated.View>
  );
}

function ProgressBar() {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 2800,
      useNativeDriver: false,
    }).start();
  }, []);
  const width = progress.interpolate({ inputRange: [0, 1], outputRange: ['8%', '88%'] });
  return (
    <View style={s.progressTrack}>
      <Animated.View style={[s.progressFill, { width }]} />
    </View>
  );
}

// ─── ERROR STATE ──────────────────────────────────────────────────────────────
function ErrorView({ error, navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.88)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 90, useNativeDriver: true }),
    ]).start();

    // Subtle shake on mount
    Animated.sequence([
      Animated.delay(300),
      Animated.timing(shakeAnim, { toValue: 8,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 4,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,  duration: 60, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        s.stateWrap,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }, { translateX: shakeAnim }],
        },
      ]}
    >
      {/* Error icon ring */}
      <View style={s.errorRingOuter}>
        <View style={s.errorRingInner}>
          <MaterialCommunityIcons name="alert-circle-outline" size={28} color="#FF3B5C" />
        </View>
        {/* Decorative arcs */}
        <View style={[s.errorArc, s.errorArcTL]} />
        <View style={[s.errorArc, s.errorArcBR]} />
      </View>

      <Text style={s.errorTitle}>Story Unavailable</Text>

      {/* Error pill */}
      <View style={s.errorPill}>
        <View style={s.errorPillDot} />
        <Text style={s.errorPillText} numberOfLines={2}>{error}</Text>
      </View>

      {/* Divider */}
      <View style={s.errorDivider} />

      <Text style={s.errorHint}>The article may have been removed or the link is invalid.</Text>

      {/* Back button */}
      <TouchableOpacity
        style={s.backBtn}
        activeOpacity={0.85}
        onPress={() => navigation.replace('MainWrapper')}
      >
        <MaterialCommunityIcons name="arrow-left" size={16} color="#0B0B0F" />
        <Text style={s.backBtnText}>Back to Feed</Text>
      </TouchableOpacity>

      {/* Retry ghost button */}
      <TouchableOpacity style={s.retryBtn} activeOpacity={0.7}>
        <Text style={s.retryBtnText}>Try again</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function DetailLoaderScreen({ route, navigation }) {
  const postId = route?.params?.postId || '';
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadPost() {
      if (!postId) {
        setError('Missing post ID — no article was specified.');
        return;
      }
      try {
        const post = await newsRepository.getNewsById(postId);
        if (!active) return;
        if (!post) {
          setError('News post not found.');
          return;
        }
        navigation.replace('Article', { article: post });
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Failed to load news post.');
      }
    }

    loadPost();
    return () => { active = false; };
  }, [postId, navigation]);

  return (
    <SafeAreaView style={s.safeArea}>
      {/* Background grid pattern */}
      <View style={s.bgGrid} pointerEvents="none">
        {Array.from({ length: 8 }).map((_, i) => (
          <View key={i} style={[s.bgGridLine, { top: `${i * 14 + 5}%` }]} />
        ))}
      </View>

      {/* Top bar */}
      <View style={s.topBar}>
        <View style={s.logoMark}><Text style={s.logoMarkText}>N</Text></View>
        <Text style={s.logoName}>NEXUS</Text>
        <View style={s.topBarRight}>
          <View style={[s.statusDot, { backgroundColor: error ? '#FF3B5C' : '#C6F135' }]} />
          <Text style={s.statusText}>{error ? 'Error' : 'Loading'}</Text>
        </View>
      </View>

      {/* Content */}
      <View style={s.centered}>
        {!error
          ? <LoadingView />
          : <ErrorView error={error} navigation={navigation} />
        }
      </View>

      {/* Bottom label */}
      <View style={s.bottomBar}>
        <Text style={s.bottomBarText}>© 2026 Nexus News</Text>
      </View>
    </SafeAreaView>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0B0B0F',
  },

  // Background
  bgGrid: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.03,
  },
  bgGridLine: {
    position: 'absolute', left: 0, right: 0,
    height: 1, backgroundColor: '#FFFFFF',
  },

  // Top bar
  topBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 22, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: '#1C1C26',
  },
  logoMark: {
    width: 26, height: 26, borderRadius: 7,
    backgroundColor: '#C6F135', alignItems: 'center', justifyContent: 'center',
  },
  logoMarkText: { color: '#0B0B0F', fontSize: 14, fontWeight: '900' },
  logoName: { color: '#F2F0E8', fontSize: 15, fontWeight: '900', letterSpacing: 3 },
  topBarRight: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 7 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { color: '#6B6B80', fontSize: 12, fontWeight: '600', letterSpacing: 0.3 },

  // Centered container
  centered: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 28,
  },

  // Shared state wrapper
  stateWrap: {
    width: '100%', alignItems: 'center',
    backgroundColor: '#111117',
    borderRadius: 24, borderWidth: 1, borderColor: '#1C1C26',
    padding: 30,
  },

  // ── LOADING ──
  spinnerOuter: {
    width: 80, height: 80, borderRadius: 40,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#0B0B0F',
    borderWidth: 1, borderColor: '#1C1C26',
    marginBottom: 22, position: 'relative',
  },
  spinnerRing: {
    position: 'absolute', width: 80, height: 80, borderRadius: 40,
    borderWidth: 2.5, borderColor: '#C6F135',
    borderTopColor: 'transparent',
  },
  spinnerGap: {
    position: 'absolute', top: -3, right: 14,
    width: 6, height: 6, borderRadius: 3, backgroundColor: '#C6F135',
  },
  spinnerInner: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: '#161620', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#2A2A3A',
  },
  dotsRow: { flexDirection: 'row', gap: 7, marginBottom: 18 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#C6F135' },
  loadingTitle: {
    color: '#F2F0E8', fontSize: 20, fontWeight: '900',
    letterSpacing: -0.3, marginBottom: 6,
  },
  loadingSubtitle: { color: '#6B6B80', fontSize: 13, fontWeight: '500', marginBottom: 24 },
  progressTrack: {
    width: '100%', height: 3, borderRadius: 2,
    backgroundColor: '#1C1C26', overflow: 'hidden',
  },
  progressFill: {
    height: 3, borderRadius: 2, backgroundColor: '#C6F135',
  },

  // ── ERROR ──
  errorRingOuter: {
    width: 80, height: 80, alignItems: 'center',
    justifyContent: 'center', marginBottom: 22, position: 'relative',
  },
  errorRingInner: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: '#1A0A0E', borderWidth: 1.5, borderColor: '#FF3B5C44',
    alignItems: 'center', justifyContent: 'center',
  },
  errorArc: {
    position: 'absolute', width: 76, height: 76, borderRadius: 38,
    borderWidth: 1, borderColor: 'transparent',
  },
  errorArcTL: { borderTopColor: '#FF3B5C33', borderLeftColor: '#FF3B5C33', top: 2 },
  errorArcBR: { borderBottomColor: '#FF3B5C22', borderRightColor: '#FF3B5C22', top: 2 },
  errorTitle: {
    color: '#F2F0E8', fontSize: 20, fontWeight: '900',
    letterSpacing: -0.3, marginBottom: 14,
  },
  errorPill: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 9,
    backgroundColor: '#1A0A0E', borderWidth: 1, borderColor: '#FF3B5C33',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
    width: '100%', marginBottom: 18,
  },
  errorPillDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: '#FF3B5C', marginTop: 4, flexShrink: 0,
  },
  errorPillText: { color: '#FF8099', fontSize: 13, fontWeight: '500', flex: 1, lineHeight: 19 },
  errorDivider: { width: '100%', height: 1, backgroundColor: '#1C1C26', marginBottom: 16 },
  errorHint: { color: '#36364A', fontSize: 12, textAlign: 'center', marginBottom: 24, lineHeight: 18 },
  backBtn: {
    width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: '#C6F135', borderRadius: 14,
    paddingVertical: 14, marginBottom: 10,
  },
  backBtnText: { color: '#0B0B0F', fontSize: 14, fontWeight: '900', letterSpacing: 0.2 },
  retryBtn: {
    width: '100%', alignItems: 'center', paddingVertical: 12,
    borderRadius: 14, borderWidth: 1, borderColor: '#2A2A3A',
  },
  retryBtnText: { color: '#6B6B80', fontSize: 13, fontWeight: '700' },

  // Bottom bar
  bottomBar: {
    alignItems: 'center', paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: '#1C1C26',
  },
  bottomBarText: { color: '#36364A', fontSize: 11, letterSpacing: 0.3 },
});