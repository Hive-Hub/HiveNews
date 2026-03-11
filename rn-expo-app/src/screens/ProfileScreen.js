import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { palette, shadow } from '../theme/palette';

// ─── TOKENS ───────────────────────────────────────────────────────────────────
const HV = {
  bg:        '#050805',
  surface:   '#0C120C',
  surface2:  '#111A11',
  surface3:  '#142014',
  border:    '#1E3120',
  borderHi:  '#2B4A2F',
  amber:     '#22C55E',
  amberHi:   '#4ADE80',
  amberDim:  '#22C55E44',
  amberSoft: '#22C55E18',
  cream:     '#EAF7EE',
  muted:     '#93C5A0',
  dim:       '#6F9B79',
  dimmer:    '#3E5E46',
  red:       '#FF3B5C',
  green:     '#34D399',
};

// ─── HEX BG ───────────────────────────────────────────────────────────────────
function HexBg() {
  const SIZE  = 42;
  const COL_W = SIZE * 0.866;
  const ROW_H = SIZE * 0.75;
  const cells = [];
  for (let r = 0; r < 14; r++) {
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
  cell: { position: 'absolute', borderWidth: 1, borderColor: HV.amber + '07', borderRadius: 3 },
});

// ─── PROFILE AVATAR ───────────────────────────────────────────────────────────
function ProfileAvatar({ user, scaleAnim }) {
  const glowAnim = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1,   duration: 2200, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.5, duration: 2200, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const initials = user?.displayName
    ? user.displayName.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : 'U';

  return (
    <Animated.View style={[av.wrap, { transform: [{ scale: scaleAnim }] }]}>
      {/* Glow ring */}
      <Animated.View style={[av.glowRing, { opacity: glowAnim }]} />
      {/* Hex border */}
      <View style={av.hexBorder} />
      {/* Avatar */}
      <View style={av.avatarOuter}>
        {user?.photoURL ? (
          <Image source={{ uri: user.photoURL }} style={av.avatarImg} />
        ) : (
          <View style={av.avatarFallback}>
            <Text style={av.avatarInitials}>{initials}</Text>
          </View>
        )}
        {/* Online badge */}
        <View style={av.onlineBadge}>
          <View style={av.onlineDot} />
        </View>
      </View>
    </Animated.View>
  );
}

const av = StyleSheet.create({
  wrap: {
    width: 130, height: 130,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 6,
  },
  glowRing: {
    position: 'absolute',
    width: 150, height: 150, borderRadius: 75,
    backgroundColor: HV.amber + '12',
    shadowColor: HV.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7, shadowRadius: 40,
  },
  hexBorder: {
    position: 'absolute',
    width: 118, height: 118, borderRadius: 30,
    borderWidth: 1.5, borderColor: HV.amber + '44',
    transform: [{ rotate: '15deg' }],
  },
  avatarOuter: {
    width: 96, height: 96, borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 2, borderColor: HV.amber,
    shadowColor: HV.amber,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4, shadowRadius: 12,
  },
  avatarImg: { width: '100%', height: '100%' },
  avatarFallback: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    backgroundColor: HV.amberSoft,
  },
  avatarInitials: {
    color: HV.amber, fontSize: 30, fontWeight: '900', letterSpacing: -1,
  },
  onlineBadge: {
    position: 'absolute', bottom: 6, right: 6,
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: HV.bg,
    alignItems: 'center', justifyContent: 'center',
  },
  onlineDot: {
    width: 8, height: 8, borderRadius: 4, backgroundColor: HV.green,
  },
});

// ─── STAT CHIP ────────────────────────────────────────────────────────────────
function StatChip({ icon, label, value }) {
  return (
    <View style={st.chip}>
      <MaterialCommunityIcons name={icon} size={16} color={HV.amber} />
      <Text style={st.val}>{value}</Text>
      <Text style={st.lbl}>{label}</Text>
    </View>
  );
}
const st = StyleSheet.create({
  chip: {
    flex: 1, alignItems: 'center', gap: 4,
    paddingVertical: 14,
    backgroundColor: HV.surface2,
    borderWidth: 1, borderColor: HV.border,
    borderRadius: 16,
  },
  val: { color: HV.amber, fontSize: 16, fontWeight: '900' },
  lbl: { color: HV.dimmer, fontSize: 9, fontWeight: '700', letterSpacing: 0.8 },
});

// ─── INFO ROW ─────────────────────────────────────────────────────────────────
function InfoRow({ icon, label, value, accent = HV.amber }) {
  return (
    <View style={ir.row}>
      <View style={[ir.iconBox, { backgroundColor: accent + '18', borderColor: accent + '44' }]}>
        <MaterialCommunityIcons name={icon} size={16} color={accent} />
      </View>
      <View style={ir.textCol}>
        <Text style={ir.label}>{label}</Text>
        <Text style={ir.value} numberOfLines={1}>{value}</Text>
      </View>
    </View>
  );
}
const ir = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: HV.border,
  },
  iconBox: {
    width: 38, height: 38, borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  textCol: { flex: 1 },
  label: { color: HV.dimmer, fontSize: 10, fontWeight: '700', letterSpacing: 0.8, marginBottom: 2 },
  value: { color: HV.cream, fontSize: 14, fontWeight: '700' },
});

// ─── SECTION HEADER ───────────────────────────────────────────────────────────
function SectionHeader({ title }) {
  return (
    <View style={sh.row}>
      <View style={sh.bar} />
      <Text style={sh.title}>{title}</Text>
    </View>
  );
}
const sh = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14, marginTop: 6 },
  bar: { width: 4, height: 18, borderRadius: 2, backgroundColor: HV.amber },
  title: { color: HV.cream, fontSize: 14, fontWeight: '900', letterSpacing: 0.2 },
});

// ─── MAIN SCREEN ─────────────────────────────────────────────────────────────
export default function ProfileScreen({ navigation }) {
  const { user, isAuthenticated, logout } = useAuth();

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 7, tension: 80, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 5, tension: 100, useNativeDriver: true }),
    ]).start();
  }, []);

  const joinDate = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Unknown';

  return (
    <SafeAreaView style={s.safe}>
      <HexBg />

      {/* Top amber glow */}
      <View style={s.glowTop} pointerEvents="none" />

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Top bar ── */}
        <View style={s.topBar}>
          <TouchableOpacity
            style={s.backBtn}
            onPress={() => navigation?.goBack?.()}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="arrow-left" size={18} color={HV.amber} />
          </TouchableOpacity>
          <View>
            <View style={s.topBarTitleRow}>
              <Text style={s.topBarHive}>Hive</Text>
              <Text style={s.topBarNews}>News</Text>
            </View>
            <View style={s.topBarRule} />
          </View>
          <View style={s.topBarBadge}>
            <View style={s.topBarDot} />
            <Text style={s.topBarBadgeTxt}>Profile</Text>
          </View>
        </View>

        {/* ── Hero card ── */}
        <Animated.View style={[
          s.heroCard,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}>
          <View style={s.heroTopRule} />

          {/* Avatar */}
          <ProfileAvatar user={user} scaleAnim={scaleAnim} />

          {/* Name + email */}
          <Text style={s.displayName}>
            {user?.displayName || 'Guest User'}
          </Text>
          <Text style={s.email}>
            {user?.email || 'Not signed in'}
          </Text>

          {/* Auth badge */}
          <View style={[s.authBadge, !isAuthenticated && s.authBadgeGuest]}>
            <MaterialCommunityIcons
              name={isAuthenticated ? 'check-decagram' : 'account-outline'}
              size={13}
              color={isAuthenticated ? HV.green : HV.dim}
            />
            <Text style={[s.authBadgeTxt, !isAuthenticated && s.authBadgeTxtGuest]}>
              {isAuthenticated ? 'Authenticated' : 'Guest mode'}
            </Text>
          </View>

          {/* Stats row */}
          <View style={s.statsRow}>
            <StatChip icon="newspaper-variant-outline" label="ARTICLES"  value="—" />
            <StatChip icon="bookmark-outline"          label="SAVED"     value="—" />
            <StatChip icon="fire"                      label="STREAK"    value="1" />
          </View>
        </Animated.View>

        {/* ── Account info ── */}
        <Animated.View style={[s.card, { opacity: fadeAnim }]}>
          <SectionHeader title="Account Details" />
          <InfoRow icon="account-outline"       label="DISPLAY NAME"  value={user?.displayName || 'Not set'} />
          <InfoRow icon="email-outline"         label="EMAIL"         value={user?.email       || 'Not signed in'} />
          <InfoRow icon="calendar-outline"      label="JOINED"        value={joinDate} />
          <InfoRow
            icon={user?.emailVerified ? 'shield-check-outline' : 'shield-alert-outline'}
            label="EMAIL STATUS"
            value={user?.emailVerified ? 'Verified' : 'Not verified'}
            accent={user?.emailVerified ? HV.green : HV.amber}
          />
        </Animated.View>

        {/* ── Preferences placeholder ── */}
        <Animated.View style={[s.card, { opacity: fadeAnim }]}>
          <SectionHeader title="Preferences" />
          <InfoRow icon="bell-outline"          label="NOTIFICATIONS"  value="Enabled" accent={HV.amber} />
          <InfoRow icon="translate"             label="LANGUAGE"       value="English" />
          <InfoRow icon="theme-light-dark"      label="APPEARANCE"     value="Dark (Hive)" />
        </Animated.View>

        {/* ── Actions ── */}
        <Animated.View style={[s.actionsWrap, { opacity: fadeAnim }]}>
          {isAuthenticated && (
            <TouchableOpacity style={s.signOutBtn} onPress={logout} activeOpacity={0.85}>
              <MaterialCommunityIcons name="logout" size={16} color={HV.bg} />
              <Text style={s.signOutBtnTxt}>Sign Out</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={s.feedbackBtn} activeOpacity={0.75}>
            <MaterialCommunityIcons name="lifebuoy" size={15} color={HV.dim} />
            <Text style={s.feedbackBtnTxt}>Help & Feedback</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Footer */}
        <View style={s.footer}>
          <Text style={s.footerTxt}>🐝 HiveNews · Student Edition</Text>
          <Text style={s.footerVersion}>v1.0.0 · © 2026</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: HV.bg },
  scroll: { padding: 16, paddingBottom: 48, gap: 16 },

  glowTop: {
    position: 'absolute', top: -100, left: '20%',
    width: 300, height: 300, borderRadius: 150,
    backgroundColor: HV.amber + '0B',
    shadowColor: HV.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3, shadowRadius: 80,
  },

  // ── Top bar ──────────────────────────────────────────────────────────────
  topBar: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 6, paddingHorizontal: 2,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.border,
    alignItems: 'center', justifyContent: 'center',
  },
  topBarTitleRow: { flexDirection: 'row', alignItems: 'baseline' },
  topBarHive: { fontSize: 18, fontWeight: '900', color: HV.amber, letterSpacing: -0.3 },
  topBarNews: { fontSize: 18, fontWeight: '200', color: HV.cream, letterSpacing: -0.3 },
  topBarRule: { height: 1.5, width: 36, backgroundColor: HV.amber, borderRadius: 1, marginTop: 2 },
  topBarBadge: {
    marginLeft: 'auto',
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: HV.amberSoft, borderWidth: 1, borderColor: HV.amberDim,
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5,
  },
  topBarDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: HV.amber },
  topBarBadgeTxt: { color: HV.amber, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },

  // ── Hero card ──────────────────────────────────────────────────────────────
  heroCard: {
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.border,
    borderTopWidth: 2, borderTopColor: HV.amber,
    borderRadius: 24, overflow: 'hidden',
    padding: 24, alignItems: 'center', gap: 8,
  },
  heroTopRule: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: 2, backgroundColor: HV.amber,
  },
  displayName: {
    color: HV.cream, fontSize: 22, fontWeight: '900', letterSpacing: -0.5,
  },
  email: { color: HV.dim, fontSize: 13, fontWeight: '500' },

  authBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: HV.green + '14', borderWidth: 1, borderColor: HV.green + '44',
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, marginTop: 2,
  },
  authBadgeGuest: {
    backgroundColor: HV.amberSoft, borderColor: HV.amberDim,
  },
  authBadgeTxt: { color: HV.green, fontSize: 12, fontWeight: '800' },
  authBadgeTxtGuest: { color: HV.dim },

  statsRow: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 10 },

  // ── Info card ──────────────────────────────────────────────────────────────
  card: {
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.border,
    borderRadius: 20,
    paddingHorizontal: 18, paddingTop: 18, paddingBottom: 6,
  },

  // ── Actions ────────────────────────────────────────────────────────────────
  actionsWrap: { gap: 10 },
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: HV.amber, borderRadius: 16, paddingVertical: 15,
    shadowColor: HV.amber, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28, shadowRadius: 12, elevation: 6,
  },
  signOutBtnTxt: { color: HV.bg, fontSize: 14, fontWeight: '900', letterSpacing: 0.2 },
  feedbackBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: HV.surface, borderWidth: 1, borderColor: HV.borderHi,
    borderRadius: 16, paddingVertical: 13,
  },
  feedbackBtnTxt: { color: HV.dim, fontSize: 13, fontWeight: '700' },

  // ── Footer ─────────────────────────────────────────────────────────────────
  footer: { alignItems: 'center', gap: 4, marginTop: 8 },
  footerTxt: { color: HV.amber, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  footerVersion: { color: HV.dimmer, fontSize: 10 },
});