import React, { useEffect, useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { newsRepository } from '../repositories/newsRepository';
import { palette, shadow } from '../theme/palette';

// ─── HIVENEWS TOKENS ──────────────────────────────────────────────────────────
const HV = {
  bg:        '#050805',
  surface:   '#0C120C',
  surface2:  '#111A11',
  border:    '#1E3120',
  borderHi:  '#2B4A2F',
  amber:     '#22C55E',
  amberDim:  '#22C55E44',
  amberSoft: '#22C55E18',
  cream:     '#EAF7EE',
  dim:       '#6F9B79',
  dimmer:    '#3E5E46',
  red:       '#FF3B5C',
  redSoft:   '#FF3B5C18',
  redDim:    '#FF3B5C44',
};

// ─── HONEYCOMB BG ─────────────────────────────────────────────────────────────
function HexBg() {
  const SIZE  = 40;
  const COL_W = SIZE * 0.866;
  const ROW_H = SIZE * 0.75;
  const cells = [];
  for (let r = 0; r < 18; r++) {
    for (let c = 0; c < 12; c++) {
      const offset = r % 2 === 0 ? 0 : COL_W / 2;
      cells.push({ id: `${r}-${c}`, x: c * COL_W + offset - COL_W, y: r * ROW_H - ROW_H });
    }
  }
  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {cells.map(c => (
        <View key={c.id} style={[hb.cell, { left: c.x, top: c.y, width: SIZE, height: SIZE * 0.866 }]} />
      ))}
    </View>
  );
}
const hb = StyleSheet.create({
  cell: { position: 'absolute', borderWidth: 1, borderColor: HV.amber + '08', borderRadius: 3 },
});

// ─── PULSING DOTS ─────────────────────────────────────────────────────────────
function PulsingDots({ color = HV.amber }) {
  const dots = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];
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
      {dots.map((dot, i) => (
        <Animated.View key={i} style={[
          s.dot, { backgroundColor: color },
          {
            transform: [{ scale: dot.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.2] }) }],
            opacity:   dot.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] }),
          },
        ]} />
      ))}
    </View>
  );
}

// ─── PROGRESS BAR ─────────────────────────────────────────────────────────────
function ProgressBar() {
  const progress = useRef(new Animated.Value(0)).current;
  const glow     = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    Animated.timing(progress, { toValue: 1, duration: 2800, useNativeDriver: false }).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1,   duration: 900, useNativeDriver: false }),
        Animated.timing(glow, { toValue: 0.5, duration: 900, useNativeDriver: false }),
      ])
    ).start();
  }, []);
  const width   = progress.interpolate({ inputRange: [0, 1], outputRange: ['6%', '88%'] });
  const opacity = glow.interpolate({ inputRange: [0.5, 1], outputRange: [0.7, 1] });
  return (
    <View style={s.progressTrack}>
      <Animated.View style={[s.progressFill, { width }]}>
        <Animated.View style={[s.progressShine, { opacity }]} />
      </Animated.View>
    </View>
  );
}

// ─── LOADING VIEW ─────────────────────────────────────────────────────────────
function LoadingView() {
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;
  const spinAnim  = useRef(new Animated.Value(0)).current;
  const glowAnim  = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 7, tension: 80, useNativeDriver: true }),
    ]).start();
    Animated.loop(
      Animated.timing(spinAnim, { toValue: 1, duration: 2200, useNativeDriver: true })
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1,   duration: 1600, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.6, duration: 1600, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const spin = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View style={[s.stateCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <View style={s.cardTopBar} />

      {/* Spinner */}
      <View style={s.spinnerOuter}>
        <Animated.View style={[s.spinnerRing, { transform: [{ rotate: spin }] }]} />
        <Animated.View style={[s.spinnerGlow, { opacity: glowAnim }]} />
        <View style={s.spinnerInner}>
          <Text style={s.spinnerBee}>🐝</Text>
        </View>
      </View>

      <PulsingDots color={HV.amber} />

      <Text style={s.loadingTitle}>Fetching Story</Text>
      <Text style={s.loadingSubtitle}>Pulling the latest from the hive…</Text>

      <ProgressBar />

      <View style={s.loadingTip}>
        <MaterialCommunityIcons name="information-outline" size={12} color={HV.dimmer} />
        <Text style={s.loadingTipTxt}>Usually takes under 2 seconds</Text>
      </View>
    </Animated.View>
  );
}

// ─── ERROR VIEW ───────────────────────────────────────────────────────────────
function ErrorView({ error, navigation }) {
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.88)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 90, useNativeDriver: true }),
    ]).start();
    Animated.sequence([
      Animated.delay(300),
      Animated.timing(shakeAnim, { toValue: 9,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -7, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 4,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,  duration: 60, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[
      s.stateCard,
      { opacity: fadeAnim, transform: [{ scale: scaleAnim }, { translateX: shakeAnim }] },
    ]}>
      {/* Red top bar */}
      <View style={[s.cardTopBar, { backgroundColor: HV.red }]} />

      {/* Error icon */}
      <View style={s.errorRingOuter}>
        <View style={[s.errorArc, s.errorArcTL]} />
        <View style={[s.errorArc, s.errorArcBR]} />
        <View style={s.errorRingInner}>
          <MaterialCommunityIcons name="alert-circle-outline" size={30} color={HV.red} />
        </View>
      </View>

      <PulsingDots color={HV.red} />

      <Text style={s.errorTitle}>Story Unavailable</Text>

      <View style={s.errorPill}>
        <View style={s.errorPillDot} />
        <Text style={s.errorPillTxt} numberOfLines={3}>{error}</Text>
      </View>

      <View style={s.divider} />

      <Text style={s.errorHint}>
        The article may have been removed or the link is invalid.
      </Text>

      <TouchableOpacity
        style={s.backBtn}
        activeOpacity={0.85}
        onPress={() => navigation.replace('MainWrapper')}
      >
        <MaterialCommunityIcons name="arrow-left" size={16} color={HV.bg} />
        <Text style={s.backBtnTxt}>Back to Feed</Text>
      </TouchableOpacity>

      <TouchableOpacity style={s.retryBtn} activeOpacity={0.7}>
        <MaterialCommunityIcons name="refresh" size={14} color={HV.dim} />
        <Text style={s.retryBtnTxt}>Try again</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── MAIN SCREEN ──────────────────────────────────────────────────────────────
export default function DetailLoaderScreen({ route, navigation }) {
  const postId = route?.params?.postId || '';
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadPost() {
      if (!postId) { setError('Missing post ID — no article was specified.'); return; }
      try {
        const post = await newsRepository.getNewsById(postId);
        if (!active) return;
        if (!post) { setError('News post not found.'); return; }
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
    <SafeAreaView style={s.safe}>
      <HexBg />
      <View style={s.glowTop} pointerEvents="none" />

      {/* Top bar */}
      <View style={s.topBar}>
        <View style={s.logoMark}>
          <Text style={s.logoBee}>🐝</Text>
        </View>
        <View>
          <View style={s.logoNameRow}>
            <Text style={s.logoHive}>Hive</Text>
            <Text style={s.logoNews}>News</Text>
          </View>
          <View style={s.logoRule} />
        </View>
        <View style={s.topBarRight}>
          <View style={[s.statusPill, error && s.statusPillError]}>
            <View style={[s.statusDot, { backgroundColor: error ? HV.red : HV.amber }]} />
            <Text style={[s.statusTxt, error && s.statusTxtError]}>
              {error ? 'Error' : 'Loading'}
            </Text>
          </View>
        </View>
      </View>

      {/* Center content */}
      <View style={s.centered}>
        {!error ? <LoadingView /> : <ErrorView error={error} navigation={navigation} />}
      </View>

      {/* Bottom bar */}
      <View style={s.bottomBar}>
        <Text style={s.bottomLeft}>🐝 HiveNews</Text>
        <Text style={s.bottomRight}>© 2026 · Student First</Text>
      </View>
    </SafeAreaView>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: HV.bg },

  glowTop: {
    position: 'absolute', top: -80, left: '50%', marginLeft: -140,
    width: 280, height: 280, borderRadius: 140,
    backgroundColor: HV.amber + '0C',
    shadowColor: HV.amber, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4, shadowRadius: 80,
  },

  // ── Top bar ────────────────────────────────────────────────────────────────
  topBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: HV.border,
    backgroundColor: HV.surface,
  },
  logoMark: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: HV.amberSoft, borderWidth: 1.5, borderColor: HV.amber + '55',
    alignItems: 'center', justifyContent: 'center',
  },
  logoBee: { fontSize: 20 },
  logoNameRow: { flexDirection: 'row', alignItems: 'baseline' },
  logoHive: { fontSize: 16, fontWeight: '900', color: HV.amber, letterSpacing: -0.3 },
  logoNews: { fontSize: 16, fontWeight: '300', color: HV.cream, letterSpacing: -0.3 },
  logoRule: { height: 1.5, width: 32, borderRadius: 1, backgroundColor: HV.amber, marginTop: 2 },
  topBarRight: { marginLeft: 'auto' },
  statusPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: HV.amberSoft, borderWidth: 1, borderColor: HV.amberDim,
    borderRadius: 20, paddingHorizontal: 11, paddingVertical: 5,
  },
  statusPillError: { backgroundColor: HV.redSoft, borderColor: HV.redDim },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusTxt: { color: HV.amber, fontSize: 11, fontWeight: '800', letterSpacing: 0.3 },
  statusTxtError: { color: HV.red },

  // ── Center ─────────────────────────────────────────────────────────────────
  centered: {
    flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24,
  },

  // ── State card ─────────────────────────────────────────────────────────────
  stateCard: {
    width: '100%', alignItems: 'center',
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.border,
    borderTopWidth: 2, borderTopColor: HV.amber + '66',
    borderRadius: 26, overflow: 'hidden',
    padding: 28,
  },
  cardTopBar: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: 2, backgroundColor: HV.amber,
  },

  // ── Spinner ────────────────────────────────────────────────────────────────
  spinnerOuter: {
    width: 88, height: 88,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 20, position: 'relative',
  },
  spinnerRing: {
    position: 'absolute', width: 88, height: 88, borderRadius: 44,
    borderWidth: 2.5, borderColor: HV.amber,
    borderTopColor: 'transparent', borderLeftColor: 'transparent',
  },
  spinnerGlow: {
    position: 'absolute', width: 72, height: 72, borderRadius: 36,
    backgroundColor: HV.amber + '0D',
  },
  spinnerInner: {
    width: 56, height: 56, borderRadius: 16,
    backgroundColor: HV.surface2, borderWidth: 1.5, borderColor: HV.borderHi,
    alignItems: 'center', justifyContent: 'center',
  },
  spinnerBee: { fontSize: 28 },

  // ── Dots ───────────────────────────────────────────────────────────────────
  dotsRow: { flexDirection: 'row', gap: 7, marginBottom: 16 },
  dot: { width: 7, height: 7, borderRadius: 4 },

  // ── Loading text ───────────────────────────────────────────────────────────
  loadingTitle: {
    color: HV.cream, fontSize: 20, fontWeight: '900', letterSpacing: -0.3, marginBottom: 6,
  },
  loadingSubtitle: { color: HV.dim, fontSize: 13, fontWeight: '500', marginBottom: 22 },
  progressTrack: {
    width: '100%', height: 3, borderRadius: 2,
    backgroundColor: HV.border, overflow: 'hidden', marginBottom: 14,
  },
  progressFill: {
    height: 3, borderRadius: 2, backgroundColor: HV.amber, overflow: 'hidden',
  },
  progressShine: {
    position: 'absolute', right: 0, top: 0, bottom: 0,
    width: 20, backgroundColor: HV.cream + 'AA', borderRadius: 2,
  },
  loadingTip: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  loadingTipTxt: { color: HV.dimmer, fontSize: 11, fontWeight: '500' },

  // ── Error ring ─────────────────────────────────────────────────────────────
  errorRingOuter: {
    width: 88, height: 88,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 20, position: 'relative',
  },
  errorArc: {
    position: 'absolute', width: 84, height: 84, borderRadius: 42,
    borderWidth: 1, borderColor: 'transparent',
  },
  errorArcTL: { borderTopColor: HV.redDim, borderLeftColor: HV.redDim },
  errorArcBR: { borderBottomColor: HV.red + '22', borderRightColor: HV.red + '22' },
  errorRingInner: {
    width: 60, height: 60, borderRadius: 18,
    backgroundColor: HV.redSoft, borderWidth: 1.5, borderColor: HV.redDim,
    alignItems: 'center', justifyContent: 'center',
  },

  // ── Error content ──────────────────────────────────────────────────────────
  errorTitle: {
    color: HV.cream, fontSize: 20, fontWeight: '900', letterSpacing: -0.3, marginBottom: 14,
  },
  errorPill: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 9,
    backgroundColor: HV.redSoft, borderWidth: 1, borderColor: HV.redDim,
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11,
    width: '100%', marginBottom: 18,
  },
  errorPillDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: HV.red, marginTop: 4, flexShrink: 0,
  },
  errorPillTxt: { color: '#FF8099', fontSize: 13, fontWeight: '500', flex: 1, lineHeight: 19 },
  divider: { width: '100%', height: 1, backgroundColor: HV.border, marginBottom: 16 },
  errorHint: {
    color: HV.dimmer, fontSize: 12, textAlign: 'center', marginBottom: 22, lineHeight: 18,
  },

  // ── Buttons ────────────────────────────────────────────────────────────────
  backBtn: {
    width: '100%', flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
    backgroundColor: HV.amber, borderRadius: 14,
    paddingVertical: 14, marginBottom: 10,
    shadowColor: HV.amber, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 6,
  },
  backBtnTxt: { color: HV.bg, fontSize: 14, fontWeight: '900', letterSpacing: 0.2 },
  retryBtn: {
    width: '100%', flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 6,
    paddingVertical: 12, borderRadius: 14,
    borderWidth: 1, borderColor: HV.borderHi,
    backgroundColor: HV.surface2,
  },
  retryBtnTxt: { color: HV.dim, fontSize: 13, fontWeight: '700' },

  // ── Bottom bar ─────────────────────────────────────────────────────────────
  bottomBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 22, paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: HV.border,
    backgroundColor: HV.surface,
  },
  bottomLeft:  { color: HV.amber, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  bottomRight: { color: HV.dimmer, fontSize: 11, letterSpacing: 0.3 },
});