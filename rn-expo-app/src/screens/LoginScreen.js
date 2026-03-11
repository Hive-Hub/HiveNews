import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { palette } from '../theme/palette';

// ─── HIVENEWS TOKENS ──────────────────────────────────────────────────────────
const HV = {
  bg:        '#0A0800',
  surface:   '#110E00',
  surface2:  '#181200',
  border:    '#2A2000',
  borderHi:  '#3D2E00',
  amber:     '#F5A623',
  amberDim:  '#F5A62344',
  amberSoft: '#F5A62318',
  cream:     '#FFF8EE',
  dim:       '#8A7040',
  dimmer:    '#4A3A1A',
  red:       '#FF3B5C',
  white:     '#FFF8EE',
};

// ─── HONEYCOMB CELL ───────────────────────────────────────────────────────────
function HexCell({ x, y, size, delay }) {
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, {
      toValue: 0.06 + Math.random() * 0.08,
      duration: 700 + Math.random() * 600,
      delay,
      useNativeDriver: true,
    }).start();
  }, []);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x, top: y,
        width: size, height: size * 0.866,
        borderWidth: 1, borderColor: HV.amber,
        borderRadius: 3, opacity: fade,
      }}
    />
  );
}

// ─── BACKGROUND GRID ─────────────────────────────────────────────────────────
function HexGrid({ width, height }) {
  const SIZE   = 46;
  const COL_W  = SIZE * 0.866;
  const ROW_H  = SIZE * 0.75;
  const cells  = [];
  const cols   = Math.ceil(width  / COL_W) + 2;
  const rows   = Math.ceil(height / ROW_H) + 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const offset = r % 2 === 0 ? 0 : COL_W / 2;
      cells.push({ id: `${r}-${c}`, x: c * COL_W + offset - COL_W, y: r * ROW_H - ROW_H, delay: (r + c) * 35 });
    }
  }
  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {cells.map(c => <HexCell key={c.id} x={c.x} y={c.y} size={SIZE} delay={c.delay} />)}
    </View>
  );
}

// ─── FLOATING PARTICLE ────────────────────────────────────────────────────────
function Particle({ x, screenH, delay }) {
  const y    = useRef(new Animated.Value(screenH * 0.9)).current;
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const run = () => {
      y.setValue(screenH * 0.9);
      fade.setValue(0);
      Animated.parallel([
        Animated.timing(y,    { toValue: screenH * 0.05, duration: 4000 + Math.random() * 2000, delay, useNativeDriver: true }),
        Animated.sequence([
          Animated.timing(fade, { toValue: 0.6, duration: 600, delay, useNativeDriver: true }),
          Animated.timing(fade, { toValue: 0,   duration: 3000 + Math.random() * 1500, useNativeDriver: true }),
        ]),
      ]).start(() => run());
    };
    run();
  }, []);
  return (
    <Animated.View style={{
      position: 'absolute', left: x, width: 4, height: 4, borderRadius: 2,
      backgroundColor: HV.amber, opacity: fade, transform: [{ translateY: y }],
    }} />
  );
}

// ─── AUTH ACTION BUTTON ───────────────────────────────────────────────────────
function AuthActionButton({ title, subtitle, icon, onPress, loading = false, variant = 'primary' }) {
  const isPrimary = variant === 'primary';
  const scale     = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.96, duration: 80,  useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1,    friction: 4,    useNativeDriver: true }),
    ]).start();
    onPress?.();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        style={[s.actionBtn, isPrimary ? s.actionPrimary : s.actionGhost]}
        onPress={handlePress}
        disabled={loading}
      >
        {/* Icon box */}
        <View style={[s.iconBox, isPrimary ? s.iconBoxPrimary : s.iconBoxGhost]}>
          {loading
            ? <ActivityIndicator size="small" color={isPrimary ? HV.bg : HV.amber} />
            : <MaterialCommunityIcons name={icon} size={20} color={isPrimary ? HV.bg : HV.amber} />
          }
        </View>

        {/* Text */}
        <View style={s.actionTextWrap}>
          <Text style={[s.actionTitle, isPrimary ? s.titlePrimary : s.titleGhost]}>{title}</Text>
          <Text style={[s.actionSub,   isPrimary ? s.subPrimary   : s.subGhost  ]}>{subtitle}</Text>
        </View>

        {/* Arrow */}
        <MaterialCommunityIcons
          name="chevron-right"
          size={22}
          color={isPrimary ? HV.bg : HV.dimmer}
        />
      </Pressable>
    </Animated.View>
  );
}

// ─── LOGIN SCREEN ─────────────────────────────────────────────────────────────
export default function LoginScreen({ navigation }) {
  const { user, signInWithGoogle, signInAsGuest, isLoginLoading, authError } = useAuth();
  const [activeFlow, setActiveFlow] = useState(null);

  // Entrance animations
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(32)).current;
  const glowAnim  = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    // Entrance
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 7, tension: 80, useNativeDriver: true }),
    ]).start();

    // Logo glow pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1,   duration: 2200, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.6, duration: 2200, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    if (user) navigation.replace('MainWrapper');
  }, [user, navigation]);

  const handleGoogleLogin = async () => {
    setActiveFlow('google');
    await signInWithGoogle();
    setActiveFlow(null);
  };
  const handleGuestLogin = async () => {
    setActiveFlow('guest');
    await signInAsGuest();
    setActiveFlow(null);
  };

  const particles = [0.1, 0.25, 0.42, 0.58, 0.74, 0.88];

  return (
    <SafeAreaView style={s.safe}>
      {/* Dark BG */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: HV.bg }]} />

      {/* Radial amber glow — top */}
      <View style={s.glowTop}    pointerEvents="none" />
      <View style={s.glowBottom} pointerEvents="none" />

      {/* Honeycomb grid */}
      <HexGrid width={400} height={900} />

      {/* Floating amber particles */}
      {particles.map((p, i) => (
        <Particle key={i} x={400 * p} screenH={850} delay={i * 400} />
      ))}

      {/* Content */}
      <Animated.View
        style={[s.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
      >
        {/* ── Hero card ── */}
        <View style={s.heroCard}>
          {/* Amber top bar */}
          <View style={s.heroTopBar} />

          {/* Brand row */}
          <View style={s.brandRow}>
            <Animated.View style={[s.logoMark, { opacity: glowAnim }]}>
              <Text style={s.logoBee}>🐝</Text>
            </Animated.View>
            <View>
              <View style={s.logoNameRow}>
                <Text style={s.logoHive}>Hive</Text>
                <Text style={s.logoNews}>News</Text>
              </View>
              <View style={s.logoRule} />
            </View>
          </View>

          {/* Tag */}
          <View style={s.tagPill}>
            <View style={s.tagDot} />
            <Text style={s.tagTxt}>Voice of the Students</Text>
          </View>

          {/* Headline */}
          <Text style={s.headline}>Your campus.{'\n'}Always informed.</Text>
          <Text style={s.subtitle}>
            Sign in with Google for full features, or jump straight in as a guest.
          </Text>

          {/* Stat row */}
          <View style={s.statsRow}>
            {[['🗞️', 'Live Feed'], ['📍', 'On Campus'], ['🔔', 'Alerts']].map(([emoji, label]) => (
              <View key={label} style={s.statItem}>
                <Text style={s.statEmoji}>{emoji}</Text>
                <Text style={s.statLabel}>{label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Google sign in ── */}
        <AuthActionButton
          title="Continue with Google"
          subtitle="Sync likes, comments & history"
          icon="google"
          variant="primary"
          loading={isLoginLoading && activeFlow === 'google'}
          onPress={handleGoogleLogin}
        />

        {/* ── Divider ── */}
        <View style={s.dividerRow}>
          <View style={s.dividerLine} />
          <Text style={s.dividerTxt}>or</Text>
          <View style={s.dividerLine} />
        </View>

        {/* ── Guest login ── */}
        <AuthActionButton
          title="Browse as Guest"
          subtitle="Read-only · No account needed"
          icon="account-outline"
          variant="ghost"
          loading={isLoginLoading && activeFlow === 'guest'}
          onPress={handleGuestLogin}
        />

        {/* ── Trust note ── */}
        <View style={s.trustRow}>
          <MaterialCommunityIcons name="shield-check-outline" size={14} color={HV.dimmer} />
          <Text style={s.trustTxt}>Secure · Student-first privacy · No spam</Text>
        </View>

        {/* ── Error ── */}
        {authError ? (
          <View style={s.errorBox}>
            <MaterialCommunityIcons name="alert-circle-outline" size={16} color={HV.red} />
            <Text style={s.errorTxt}>{authError}</Text>
          </View>
        ) : null}
      </Animated.View>

      {/* Bottom brand stamp */}
      <View style={s.bottomStamp} pointerEvents="none">
        <Text style={s.bottomStampTxt}>© 2026 HiveNews  ·  Powered by the community</Text>
      </View>
    </SafeAreaView>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: HV.bg },

  // Glows
  glowTop: {
    position: 'absolute', top: -100, left: '50%', marginLeft: -160,
    width: 320, height: 320, borderRadius: 160,
    backgroundColor: HV.amber + '10',
    shadowColor: HV.amber, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5, shadowRadius: 80,
  },
  glowBottom: {
    position: 'absolute', bottom: -80, left: '50%', marginLeft: -120,
    width: 240, height: 240, borderRadius: 120,
    backgroundColor: HV.amber + '08',
  },

  // Container
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 14,
    paddingBottom: 40,
  },

  // ── Hero card ──────────────────────────────────────────────────────────────
  heroCard: {
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.border,
    borderRadius: 24, overflow: 'hidden',
    padding: 20, gap: 12,
    borderTopWidth: 2, borderTopColor: HV.amber + '88',
  },
  heroTopBar: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: 2, backgroundColor: HV.amber,
  },
  brandRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4,
  },
  logoMark: {
    width: 50, height: 50, borderRadius: 15,
    backgroundColor: HV.amberSoft,
    borderWidth: 1.5, borderColor: HV.amber + '55',
    alignItems: 'center', justifyContent: 'center',
  },
  logoBee: { fontSize: 28 },
  logoNameRow: { flexDirection: 'row', alignItems: 'baseline' },
  logoHive: {
    fontSize: 24, fontWeight: '900', color: HV.amber, letterSpacing: -0.5,
    textShadowColor: HV.amber, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 12,
  },
  logoNews: { fontSize: 24, fontWeight: '300', color: HV.cream, letterSpacing: -0.5 },
  logoRule: { height: 2, width: 44, borderRadius: 1, backgroundColor: HV.amber, marginTop: 4 },

  tagPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
    backgroundColor: HV.amberSoft, borderWidth: 1, borderColor: HV.amberDim,
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5,
  },
  tagDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: HV.amber },
  tagTxt: { color: HV.amber, fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },

  headline: {
    color: HV.cream, fontSize: 26, fontWeight: '900',
    lineHeight: 33, letterSpacing: -0.5,
  },
  subtitle: {
    color: HV.dim, fontSize: 13, lineHeight: 20, fontWeight: '400',
  },

  // Stats
  statsRow: {
    flexDirection: 'row', gap: 0,
    marginTop: 4, paddingTop: 14,
    borderTopWidth: 1, borderTopColor: HV.border,
  },
  statItem: {
    flex: 1, alignItems: 'center', gap: 4,
  },
  statEmoji: { fontSize: 20 },
  statLabel: { color: HV.dimmer, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },

  // ── Action buttons ─────────────────────────────────────────────────────────
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderRadius: 18, paddingHorizontal: 16, paddingVertical: 14,
  },
  actionPrimary: {
    backgroundColor: HV.amber,
    shadowColor: HV.amber, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 14, elevation: 8,
  },
  actionGhost: {
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.borderHi,
  },
  iconBox: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  iconBoxPrimary: { backgroundColor: 'rgba(0,0,0,0.15)' },
  iconBoxGhost:   { backgroundColor: HV.amberSoft, borderWidth: 1, borderColor: HV.amberDim },
  actionTextWrap: { flex: 1 },
  actionTitle: { fontSize: 15, fontWeight: '800' },
  titlePrimary: { color: HV.bg },
  titleGhost:   { color: HV.cream },
  actionSub: { marginTop: 2, fontSize: 12 },
  subPrimary: { color: 'rgba(10,8,0,0.55)' },
  subGhost:   { color: HV.dim },

  // ── Divider ────────────────────────────────────────────────────────────────
  dividerRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 4,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: HV.border },
  dividerTxt: { color: HV.dimmer, fontSize: 12, fontWeight: '600' },

  // ── Trust note ─────────────────────────────────────────────────────────────
  trustRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
  },
  trustTxt: { color: HV.dimmer, fontSize: 11, fontWeight: '500' },

  // ── Error ──────────────────────────────────────────────────────────────────
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(255,59,92,0.10)',
    borderWidth: 1, borderColor: 'rgba(255,59,92,0.30)',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
  },
  errorTxt: {
    flex: 1, color: HV.red, fontSize: 13, lineHeight: 18,
  },

  // ── Bottom stamp ───────────────────────────────────────────────────────────
  bottomStamp: {
    position: 'absolute', bottom: 16, left: 0, right: 0,
    alignItems: 'center',
  },
  bottomStampTxt: { color: HV.dimmer, fontSize: 10, letterSpacing: 0.3 },
});