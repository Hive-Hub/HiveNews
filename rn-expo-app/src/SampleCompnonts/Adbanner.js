import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, Animated, TouchableOpacity,
  ScrollView, SafeAreaView, StatusBar, Dimensions,
  Modal, FlatList, Platform,
} from 'react-native';

const { width: W, height: H } = Dimensions.get('window');

// ─────────────────────────────────────────────────────────────────────────────
//  AD DATA — Mock creatives (replace internals with AdMob SDK when going live)
// ─────────────────────────────────────────────────────────────────────────────

const APP_OPEN_AD = {
  brand: 'Adobe Creative Cloud',
  tagline: 'Create without limits.',
  body: 'Get Photoshop, Illustrator & 20+ apps in one plan. Students save 60%.',
  cta: 'Try Free for 30 Days',
  icon: '🎨',
  bg1: '#0A0814',
  bg2: '#14082A',
  accent: '#FF4500',
  logo: 'ADOBE',
};

const INTERSTITIAL_ADS = [
  {
    brand: 'Spotify Premium',
    tagline: 'Music without interruption.',
    body: 'Unlimited skips, offline listening, no ads — all for free for 3 months.',
    cta: 'Claim Offer',
    icon: '🎵',
    bg1: '#071A0D',
    bg2: '#0A2010',
    accent: '#1DB954',
    logo: 'SPOTIFY',
  },
  {
    brand: 'Amazon Prime',
    tagline: 'Everything. Delivered fast.',
    body: 'Free same-day delivery, Prime Video, exclusive deals. Cancel anytime.',
    cta: 'Start 30-Day Trial',
    icon: '📦',
    bg1: '#140D02',
    bg2: '#1E1404',
    accent: '#FF9900',
    logo: 'AMAZON',
  },
  {
    brand: 'Coursera Plus',
    tagline: 'Learn from the best.',
    body: 'Unlimited access to 7,000+ courses from Stanford, Google & MIT.',
    cta: 'Explore Now',
    icon: '🎓',
    bg1: '#020B18',
    bg2: '#041222',
    accent: '#0073E6',
    logo: 'COURSERA',
  },
];

const BANNER_ADS = [
  { brand: 'Duolingo Plus', tagline: 'Learn a language in 10 min/day', cta: 'Start Free', icon: '🦉', bg: '#0A130A', accent: '#58CC02' },
  { brand: 'Netflix',       tagline: 'Watch anywhere, cancel anytime',  cta: 'Join Now',   icon: '🎬', bg: '#140404', accent: '#E50914' },
  { brand: 'Notion AI',     tagline: 'Your AI-powered workspace',       cta: 'Try Free',   icon: '🧠', bg: '#0A0A14', accent: '#FFFFFF' },
];

// ─────────────────────────────────────────────────────────────────────────────
//  PRODUCTION GUIDE (replace mocks with these):
//
//  App Open Ad:
//    import { AppOpenAd, TestIds } from 'react-native-google-mobile-ads';
//    const appOpenAd = AppOpenAd.createForAdUnitId(TestIds.APP_OPEN);
//    appOpenAd.load(); appOpenAd.show();
//
//  Interstitial Ad (between Reels):
//    import { InterstitialAd, TestIds } from 'react-native-google-mobile-ads';
//    const interstitial = InterstitialAd.createForAdUnitId(TestIds.INTERSTITIAL);
//    interstitial.load(); interstitial.show();
//
//  Banner Ad:
//    import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
//    <BannerAd unitId={TestIds.BANNER} size={BannerAdSize.ADAPTIVE_BANNER} />
// ─────────────────────────────────────────────────────────────────────────────

// ─── COUNTDOWN RING ──────────────────────────────────────────────────────────
function CountdownRing({ seconds, total, color }) {
  const SIZE = 44;
  const STROKE = 3;
  const R = (SIZE - STROKE) / 2;
  const CIRC = 2 * Math.PI * R;
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1, duration: total * 1000, useNativeDriver: false,
    }).start();
  }, []);

  return (
    <View style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
      <View style={[crs.track, { width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderColor: color + '22' }]} />
      <Text style={[crs.num, { color }]}>{seconds}</Text>
    </View>
  );
}
const crs = StyleSheet.create({
  track: { position: 'absolute', borderWidth: 3 },
  num: { fontSize: 14, fontWeight: '900' },
});

// ─────────────────────────────────────────────────────────────────────────────
//  APP OPEN AD MODAL
//  Shows when the app first launches — full screen takeover
// ─────────────────────────────────────────────────────────────────────────────
function AppOpenAdModal({ visible, onDismiss }) {
  const ad = APP_OPEN_AD;
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1.06)).current;
  const [countdown, setCountdown] = useState(5);
  const canClose = countdown <= 0;

  useEffect(() => {
    if (!visible) return;
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }),
    ]).start();
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) { clearInterval(interval); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [visible]);

  const handleClose = () => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 220, useNativeDriver: true })
      .start(() => onDismiss());
  };

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <Animated.View style={[ao.overlay, { opacity: fadeAnim }]}>
        <Animated.View style={[ao.card, { transform: [{ scale: scaleAnim }] }]}>
          {/* Background gradient layers */}
          <View style={[ao.bg1, { backgroundColor: ad.bg1 }]} />
          <View style={[ao.bg2, { backgroundColor: ad.bg2 }]} />

          {/* Grid texture */}
          <View style={ao.grid} pointerEvents="none">
            {Array.from({ length: 6 }).map((_, i) => (
              <View key={i} style={[ao.gridLine, { top: `${i * 18 + 5}%` }]} />
            ))}
          </View>

          {/* Top bar */}
          <View style={ao.topBar}>
            <View style={ao.adPill}><Text style={ao.adPillTxt}>Ad</Text></View>
            <Text style={ao.topLabel}>Sponsored by Google</Text>

            {/* Countdown / close button */}
            <TouchableOpacity
              onPress={canClose ? handleClose : null}
              style={[ao.closeBtn, canClose && ao.closeBtnActive]}
              activeOpacity={canClose ? 0.8 : 1}
            >
              {canClose
                ? <Text style={ao.closeBtnTxt}>✕  Close</Text>
                : <>
                    <CountdownRing seconds={countdown} total={5} color={ad.accent} />
                  </>
              }
            </TouchableOpacity>
          </View>

          {/* Giant emoji */}
          <Text style={ao.bigEmoji}>{ad.icon}</Text>

          {/* Brand */}
          <View style={ao.brandRow}>
            <View style={[ao.brandBadge, { backgroundColor: ad.accent + '18', borderColor: ad.accent + '44' }]}>
              <Text style={[ao.brandBadgeTxt, { color: ad.accent }]}>{ad.logo}</Text>
            </View>
          </View>

          {/* Content */}
          <View style={ao.content}>
            <View style={[ao.accentRule, { backgroundColor: ad.accent }]} />
            <Text style={ao.tagline}>{ad.tagline}</Text>
            <Text style={ao.body}>{ad.body}</Text>
          </View>

          {/* CTA */}
          <TouchableOpacity style={[ao.cta, { backgroundColor: ad.accent }]} activeOpacity={0.88}>
            <Text style={ao.ctaTxt}>{ad.cta}</Text>
          </TouchableOpacity>

          {/* Bottom */}
          <View style={ao.bottomRow}>
            <Text style={ao.adChoicesTxt}>▶  AdChoices</Text>
            <Text style={ao.poweredBy}>Powered by Google AdMob</Text>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const ao = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.92)',
    alignItems: 'center', justifyContent: 'center', padding: 16,
  },
  card: {
    width: '100%', borderRadius: 26, overflow: 'hidden',
    borderWidth: 1, borderColor: '#2A2A3A',
    position: 'relative',
  },
  bg1: { ...StyleSheet.absoluteFillObject },
  bg2: { ...StyleSheet.absoluteFillObject, top: '50%', opacity: 0.7 },
  grid: { ...StyleSheet.absoluteFillObject, opacity: 0.04 },
  gridLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: '#FFF' },

  topBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 18, paddingTop: 18, paddingBottom: 8,
  },
  adPill: {
    backgroundColor: '#1C1C26', borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 3,
    borderWidth: 1, borderColor: '#2A2A3A',
  },
  adPillTxt: { color: '#6B6B80', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  topLabel: { color: '#36364A', fontSize: 11, flex: 1 },
  closeBtn: {
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1, borderColor: '#2A2A3A',
    alignItems: 'center', justifyContent: 'center',
  },
  closeBtnActive: { borderColor: '#C6F13555', backgroundColor: '#C6F13515' },
  closeBtnTxt: { color: '#C6F135', fontSize: 12, fontWeight: '800' },

  bigEmoji: { fontSize: 72, textAlign: 'center', marginTop: 16, opacity: 0.9 },

  brandRow: { alignItems: 'center', marginTop: 12 },
  brandBadge: {
    paddingHorizontal: 18, paddingVertical: 7,
    borderRadius: 8, borderWidth: 1,
  },
  brandBadgeTxt: { fontSize: 13, fontWeight: '900', letterSpacing: 3 },

  content: { paddingHorizontal: 24, marginTop: 20, gap: 10 },
  accentRule: { height: 3, width: 40, borderRadius: 2 },
  tagline: { color: '#F2F0E8', fontSize: 24, fontWeight: '900', lineHeight: 30, letterSpacing: -0.5 },
  body: { color: 'rgba(242,240,232,0.55)', fontSize: 14, lineHeight: 22 },

  cta: { marginHorizontal: 24, marginTop: 24, borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  ctaTxt: { color: '#fff', fontSize: 15, fontWeight: '900', letterSpacing: 0.2 },

  bottomRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 24, paddingVertical: 14, marginTop: 6,
  },
  adChoicesTxt: { color: '#2A2A3A', fontSize: 10 },
  poweredBy: { color: '#2A2A3A', fontSize: 10 },
});

// ─────────────────────────────────────────────────────────────────────────────
//  INTERSTITIAL AD MODAL (Reels between-story ad)
// ─────────────────────────────────────────────────────────────────────────────
function InterstitialAdModal({ visible, onDismiss, adIndex = 0 }) {
  const ad = INTERSTITIAL_ADS[adIndex % INTERSTITIAL_ADS.length];
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(H)).current;
  const [countdown, setCountdown] = useState(4);
  const canClose = countdown <= 0;

  useEffect(() => {
    if (!visible) return;
    setCountdown(4);
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 8, tension: 90, useNativeDriver: true }),
    ]).start();
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) { clearInterval(interval); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [visible]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 0, duration: 220, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: H, duration: 280, useNativeDriver: true }),
    ]).start(() => onDismiss());
  };

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <Animated.View style={[ia.overlay, { opacity: fadeAnim }]}>
        <Animated.View style={[ia.sheet, { transform: [{ translateY: slideAnim }] }]}>
          <View style={[ia.bg1, { backgroundColor: ad.bg1 }]} />
          <View style={[ia.bg2, { backgroundColor: ad.bg2 }]} />

          {/* Top bar */}
          <SafeAreaView>
            <View style={ia.topBar}>
              <View style={ia.adPill}><Text style={ia.adPillTxt}>Ad · Interstitial</Text></View>
              <TouchableOpacity
                onPress={canClose ? handleClose : null}
                style={[ia.closeBtn, canClose && ia.closeBtnReady]}
                activeOpacity={canClose ? 0.8 : 1}
              >
                {canClose
                  ? <Text style={ia.closeTxt}>✕  Skip Ad</Text>
                  : <Text style={[ia.countdownTxt, { color: ad.accent }]}>Skip in {countdown}s</Text>
                }
              </TouchableOpacity>
            </View>
          </SafeAreaView>

          {/* Content */}
          <View style={ia.body}>
            <Text style={ia.bigEmoji}>{ad.icon}</Text>
            <View style={[ia.logoBadge, { backgroundColor: ad.accent + '18', borderColor: ad.accent + '44' }]}>
              <Text style={[ia.logoTxt, { color: ad.accent }]}>{ad.logo}</Text>
            </View>
            <View style={[ia.rule, { backgroundColor: ad.accent }]} />
            <Text style={ia.tagline}>{ad.tagline}</Text>
            <Text style={ia.bodyTxt}>{ad.body}</Text>
            <TouchableOpacity style={[ia.cta, { backgroundColor: ad.accent }]} activeOpacity={0.88}>
              <Text style={ia.ctaTxt}>{ad.cta} →</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={ia.footer}>
            <Text style={ia.footerTxt}>▶  AdChoices  ·  Why this ad?</Text>
            <Text style={ia.footerTxt}>Powered by Google AdMob</Text>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const ia = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)' },
  sheet: { flex: 1, position: 'relative', overflow: 'hidden' },
  bg1: { ...StyleSheet.absoluteFillObject },
  bg2: { ...StyleSheet.absoluteFillObject, top: '45%', opacity: 0.8 },

  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  adPill: {
    backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  adPillTxt: { color: '#6B6B80', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  closeBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  closeBtnReady: { borderColor: '#C6F13555', backgroundColor: '#C6F13512' },
  closeTxt: { color: '#C6F135', fontSize: 13, fontWeight: '800' },
  countdownTxt: { fontSize: 13, fontWeight: '800' },

  body: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 14 },
  bigEmoji: { fontSize: 80 },
  logoBadge: { paddingHorizontal: 22, paddingVertical: 9, borderRadius: 10, borderWidth: 1 },
  logoTxt: { fontSize: 15, fontWeight: '900', letterSpacing: 3 },
  rule: { height: 3, width: 48, borderRadius: 2 },
  tagline: { color: '#F2F0E8', fontSize: 26, fontWeight: '900', textAlign: 'center', lineHeight: 33, letterSpacing: -0.5 },
  bodyTxt: { color: 'rgba(242,240,232,0.5)', fontSize: 14, textAlign: 'center', lineHeight: 22 },
  cta: { borderRadius: 14, paddingVertical: 16, paddingHorizontal: 40, marginTop: 6 },
  ctaTxt: { color: '#fff', fontSize: 15, fontWeight: '900', letterSpacing: 0.2 },

  footer: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingHorizontal: 24, paddingVertical: 16,
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)',
  },
  footerTxt: { color: '#36364A', fontSize: 10 },
});

// ─────────────────────────────────────────────────────────────────────────────
//  INLINE BANNER AD
// ─────────────────────────────────────────────────────────────────────────────
function BannerAd({ adIndex = 0 }) {
  const ad = BANNER_ADS[adIndex % BANNER_ADS.length];
  const [dismissed, setDismissed] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const t = setTimeout(() => {
      Animated.timing(fadeAnim, { toValue: 1, duration: 380, useNativeDriver: true }).start();
    }, 500 + Math.random() * 400);
    return () => clearTimeout(t);
  }, []);

  if (dismissed) return null;

  return (
    <Animated.View style={[ban.shell, { opacity: fadeAnim }]}>
      <View style={ban.limeRule} />
      <View style={ban.head}>
        <View style={ban.adPill}><Text style={ban.adPillTxt}>Ad</Text></View>
        <Text style={ban.sponsored}>Sponsored</Text>
        <Text style={ban.google}>Google</Text>
        <TouchableOpacity onPress={() => {
          Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true })
            .start(() => setDismissed(true));
        }} style={ban.closeBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={ban.closeTxt}>✕</Text>
        </TouchableOpacity>
      </View>
      <View style={ban.body}>
        <View style={[ban.iconWrap, { backgroundColor: ad.accent + '1A' }]}>
          <Text style={ban.icon}>{ad.icon}</Text>
        </View>
        <View style={ban.textBlock}>
          <Text style={[ban.brand, { color: ad.accent }]}>{ad.brand}</Text>
          <Text style={ban.tagline} numberOfLines={1}>{ad.tagline}</Text>
        </View>
        <TouchableOpacity style={[ban.cta, { backgroundColor: ad.accent }]} activeOpacity={0.85}>
          <Text style={ban.ctaTxt}>{ad.cta}</Text>
        </TouchableOpacity>
      </View>
      <View style={ban.footer}>
        <Text style={ban.footerTxt}>▶  AdChoices</Text>
      </View>
    </Animated.View>
  );
}

const ban = StyleSheet.create({
  shell: { backgroundColor: '#111117', borderRadius: 16, borderWidth: 1, borderColor: '#1C1C26', overflow: 'hidden' },
  limeRule: { height: 2, width: 28, backgroundColor: '#C6F135', borderRadius: 1, margin: 12, marginBottom: 4 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, paddingBottom: 6 },
  adPill: { backgroundColor: '#1C1C26', borderRadius: 5, paddingHorizontal: 7, paddingVertical: 3, borderWidth: 1, borderColor: '#2A2A3A' },
  adPillTxt: { color: '#6B6B80', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  sponsored: { color: '#36364A', fontSize: 11, flex: 1 },
  google: { color: '#2A2A3A', fontSize: 10, fontWeight: '700' },
  closeBtn: { width: 22, height: 22, borderRadius: 6, backgroundColor: '#1C1C26', alignItems: 'center', justifyContent: 'center' },
  closeTxt: { color: '#6B6B80', fontSize: 9, fontWeight: '800' },
  body: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingBottom: 8 },
  iconWrap: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 19 },
  textBlock: { flex: 1 },
  brand: { fontSize: 12, fontWeight: '800' },
  tagline: { color: 'rgba(255,255,255,0.35)', fontSize: 11, marginTop: 2 },
  cta: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 9 },
  ctaTxt: { color: '#fff', fontSize: 11, fontWeight: '900' },
  footer: { paddingHorizontal: 12, paddingBottom: 10 },
  footerTxt: { color: '#2A2A3A', fontSize: 10 },
});

// ─────────────────────────────────────────────────────────────────────────────
//  REELS SCREEN
// ─────────────────────────────────────────────────────────────────────────────
const REELS_NEWS = [
  { id: '1', category: 'TECHNOLOGY', tag: '🔥 Trending', headline: 'GPT-5 Can Now See, Hear and Code in Real Time', summary: 'The latest model processes video streams, writes full codebases autonomously, and reasons through complex problems with near-human accuracy.', author: 'Sarah Chen', time: '2 min ago', readTime: '4 min', likes: '12.4K', comments: '3.2K', color1: '#0A0A14', color2: '#0D1F3C', accent: '#4FC3F7', emoji: '🤖' },
  { id: '2', category: 'WORLD',      tag: '🌍 Breaking', headline: 'Historic Climate Agreement Signed by 140 Nations', summary: 'World leaders commit to net-zero emissions by 2040, backed by $2 trillion in green infrastructure funding.', author: 'James Okafor', time: '18 min ago', readTime: '6 min', likes: '28.1K', comments: '9.7K', color1: '#071A0F', color2: '#0A2E1A', accent: '#69F0AE', emoji: '🌿' },
  { id: '3', category: 'FINANCE',    tag: '📈 Markets',  headline: 'Bitcoin Crosses $150K as Institutional Demand Surges', summary: 'BlackRock, Fidelity and JPMorgan collectively added $40B in BTC to their balance sheets within a single week.', author: 'Priya Nair', time: '35 min ago', readTime: '3 min', likes: '45.6K', comments: '14.2K', color1: '#140A00', color2: '#2E1A00', accent: '#FFB300', emoji: '₿' },
  { id: '4', category: 'SCIENCE',    tag: '🚀 Discovery',headline: 'NASA Confirms Liquid Ocean Beneath Europa\'s Icy Shell', summary: 'The Europa Clipper mission confirms a vast saltwater ocean 30km below the surface — dramatically boosting hopes for extraterrestrial life.', author: 'Dr. Lena Vogel', time: '1 hr ago', readTime: '7 min', likes: '67.3K', comments: '22.5K', color1: '#080D1A', color2: '#0C1F3A', accent: '#CE93D8', emoji: '🪐' },
  { id: '5', category: 'HEALTH',     tag: '💊 Research', headline: 'Trial Drug Reverses Alzheimer\'s Symptoms in 73% of Patients', summary: 'A Phase 3 clinical trial reveals that a new mRNA-based therapy restored cognitive function in a majority of participants.', author: 'Dr. Marcus Webb', time: '2 hr ago', readTime: '5 min', likes: '91.2K', comments: '31.4K', color1: '#0F0A12', color2: '#1E0A2E', accent: '#F48FB1', emoji: '🧠' },
  { id: '6', category: 'SPORTS',     tag: '⚽ Live',     headline: 'Mbappe Scores Hat-Trick as Real Madrid Wins Champions League', summary: 'In a stunning Wembley final, Kylian Mbappé delivered a masterclass against Manchester City, cementing his status as the world\'s best.', author: 'Carlos Ruiz', time: '3 hr ago', readTime: '4 min', likes: '134K', comments: '58K', color1: '#0F0C00', color2: '#1E1800', accent: '#FFF176', emoji: '⚽' },
];

// Insert a "reels ad" marker after every 2 stories
const REELS_WITH_ADS = [];
REELS_NEWS.forEach((item, i) => {
  REELS_WITH_ADS.push({ ...item, type: 'story' });
  if ((i + 1) % 2 === 0 && i < REELS_NEWS.length - 1) {
    REELS_WITH_ADS.push({ id: `ad_${i}`, type: 'reels_ad', adIndex: Math.floor(i / 2) });
  }
});

function ReelsStoryCard({ item, index, scrollY }) {
  const inputRange = [(index - 1) * H, index * H, (index + 1) * H];
  const scale    = scrollY.interpolate({ inputRange, outputRange: [0.93, 1, 0.93], extrapolate: 'clamp' });
  const opacity  = scrollY.interpolate({ inputRange, outputRange: [0.3, 1, 0.3],  extrapolate: 'clamp' });
  const transY   = scrollY.interpolate({ inputRange, outputRange: [32, 0, -32],   extrapolate: 'clamp' });

  return (
    <Animated.View style={[rs.card, { transform: [{ scale }, { translateY: transY }], opacity }]}>
      <View style={[rs.bg1, { backgroundColor: item.color1 }]} />
      <View style={[rs.bg2, { backgroundColor: item.color2 }]} />
      <Text style={rs.bgEmoji}>{item.emoji}</Text>

      <SafeAreaView style={rs.inner}>
        <View style={rs.topRow}>
          <View style={[rs.tagPill, { backgroundColor: item.accent + '1A', borderColor: item.accent + '44' }]}>
            <Text style={[rs.tagTxt, { color: item.accent }]}>{item.tag}</Text>
          </View>
          <View style={[rs.catPill, { borderColor: item.accent }]}>
            <Text style={[rs.catTxt, { color: item.accent }]}>{item.category}</Text>
          </View>
        </View>
        <View style={{ flex: 1 }} />
        <View style={rs.contentBox}>
          <View style={[rs.rule, { backgroundColor: item.accent }]} />
          <Text style={rs.headline}>{item.headline}</Text>
          <Text style={rs.summary}>{item.summary}</Text>
          <View style={rs.metaRow}>
            <View style={[rs.dot, { backgroundColor: item.accent }]} />
            <Text style={rs.author}>{item.author}</Text>
            <Text style={rs.sep}>·</Text>
            <Text style={rs.time}>{item.time}</Text>
            <View style={[rs.rtPill, { borderColor: item.accent + '44' }]}>
              <Text style={[rs.rtTxt, { color: item.accent }]}>{item.readTime}</Text>
            </View>
          </View>
          <View style={[rs.actions, { borderTopColor: item.accent + '22' }]}>
            <TouchableOpacity style={rs.actionBtn}><Text style={rs.actionIcon}>♥</Text><Text style={rs.actionCnt}>{item.likes}</Text></TouchableOpacity>
            <TouchableOpacity style={rs.actionBtn}><Text style={rs.actionIcon}>💬</Text><Text style={rs.actionCnt}>{item.comments}</Text></TouchableOpacity>
            <TouchableOpacity style={rs.actionBtn}><Text style={rs.actionIcon}>↗</Text><Text style={rs.actionCnt}>Share</Text></TouchableOpacity>
            <TouchableOpacity style={[rs.readMoreBtn, { backgroundColor: item.accent }]}>
              <Text style={rs.readMoreTxt}>Read More</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Animated.View>
  );
}

function ReelsAdCard({ item, index, scrollY }) {
  const ad = INTERSTITIAL_ADS[item.adIndex % INTERSTITIAL_ADS.length];
  const inputRange = [(index - 1) * H, index * H, (index + 1) * H];
  const scale  = scrollY.interpolate({ inputRange, outputRange: [0.93, 1, 0.93], extrapolate: 'clamp' });
  const opacity = scrollY.interpolate({ inputRange, outputRange: [0.3, 1, 0.3], extrapolate: 'clamp' });

  return (
    <Animated.View style={[rs.card, { transform: [{ scale }], opacity }]}>
      <View style={[rs.bg1, { backgroundColor: ad.bg1 }]} />
      <View style={[rs.bg2, { backgroundColor: ad.bg2 }]} />
      <Text style={rs.bgEmoji}>{ad.icon}</Text>

      <SafeAreaView style={rs.inner}>
        <View style={rac.topBar}>
          <View style={rac.adPill}><Text style={rac.adPillTxt}>Ad · Sponsored</Text></View>
          <Text style={rac.swipeTxt}>Swipe to continue reading ↓</Text>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 }}>
          <View style={[rac.logoBadge, { backgroundColor: ad.accent + '18', borderColor: ad.accent + '44' }]}>
            <Text style={[rac.logoTxt, { color: ad.accent }]}>{ad.logo}</Text>
          </View>
          <View style={[rac.rule, { backgroundColor: ad.accent }]} />
          <Text style={rac.tagline}>{ad.tagline}</Text>
          <Text style={rac.body}>{ad.body}</Text>
          <TouchableOpacity style={[rac.cta, { backgroundColor: ad.accent }]} activeOpacity={0.88}>
            <Text style={rac.ctaTxt}>{ad.cta} →</Text>
          </TouchableOpacity>
        </View>
        <View style={rac.footer}>
          <Text style={rac.footerTxt}>▶  AdChoices  ·  Powered by Google AdMob</Text>
        </View>
      </SafeAreaView>
    </Animated.View>
  );
}

const rac = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 8 },
  adPill: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  adPillTxt: { color: '#6B6B80', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  swipeTxt: { color: 'rgba(255,255,255,0.3)', fontSize: 11, letterSpacing: 0.5 },
  logoBadge: { paddingHorizontal: 22, paddingVertical: 9, borderRadius: 10, borderWidth: 1, marginBottom: 20 },
  logoTxt: { fontSize: 15, fontWeight: '900', letterSpacing: 3 },
  rule: { height: 3, width: 48, borderRadius: 2, marginBottom: 18 },
  tagline: { color: '#F2F0E8', fontSize: 26, fontWeight: '900', textAlign: 'center', lineHeight: 33, letterSpacing: -0.5, marginBottom: 14 },
  body: { color: 'rgba(242,240,232,0.5)', fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  cta: { borderRadius: 14, paddingVertical: 16, paddingHorizontal: 44 },
  ctaTxt: { color: '#fff', fontSize: 15, fontWeight: '900', letterSpacing: 0.2 },
  footer: { paddingVertical: 16, alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  footerTxt: { color: '#2A2A3A', fontSize: 10 },
});

function ReelsScreen({ onBack }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollY = useRef(new Animated.Value(0)).current;

  const renderItem = useCallback(({ item, index }) => {
    if (item.type === 'reels_ad') return <ReelsAdCard item={item} index={index} scrollY={scrollY} />;
    return <ReelsStoryCard item={item} index={index} scrollY={scrollY} />;
  }, [scrollY]);

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Animated.FlatList
        data={REELS_WITH_ADS}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        getItemLayout={(_, i) => ({ length: H, offset: H * i, index: i })}
        snapToInterval={H}
        snapToAlignment="start"
        decelerationRate={Platform.OS === 'ios' ? 'fast' : 0.98}
        disableIntervalMomentum
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        onMomentumScrollEnd={e => setCurrentIndex(Math.round(e.nativeEvent.contentOffset.y / H))}
        scrollEventThrottle={16}
        pagingEnabled={Platform.OS !== 'android'}
        bounces={false}
      />
      <SafeAreaView style={rs.topNav} pointerEvents="box-none">
        <View style={rs.navRow}>
          <TouchableOpacity onPress={onBack} style={rs.backBtn}>
            <Text style={rs.backTxt}>← Home</Text>
          </TouchableOpacity>
          <Text style={rs.counter}>{Math.min(currentIndex + 1, REELS_WITH_ADS.length)}/{REELS_WITH_ADS.length}</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const rs = StyleSheet.create({
  card: { width: W, height: H, overflow: 'hidden' },
  bg1: { ...StyleSheet.absoluteFillObject },
  bg2: { ...StyleSheet.absoluteFillObject, top: '40%', opacity: 0.75 },
  bgEmoji: { position: 'absolute', right: -10, top: H * 0.1, fontSize: 180, opacity: 0.07 },
  inner: { flex: 1, paddingHorizontal: 22 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 },
  tagPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  tagTxt: { fontSize: 11, fontWeight: '700' },
  catPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 5, borderWidth: 1.5 },
  catTxt: { fontSize: 10, fontWeight: '900', letterSpacing: 2 },
  contentBox: { backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 20, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  rule: { height: 3, width: 44, borderRadius: 2, marginBottom: 14 },
  headline: { color: '#FFF', fontSize: 22, fontWeight: '900', lineHeight: 29, letterSpacing: -0.4, marginBottom: 10 },
  summary: { color: 'rgba(255,255,255,0.6)', fontSize: 13, lineHeight: 20, marginBottom: 14 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 8 },
  author: { color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '600' },
  sep: { color: 'rgba(255,255,255,0.25)', marginHorizontal: 6 },
  time: { color: 'rgba(255,255,255,0.4)', fontSize: 12, flex: 1 },
  rtPill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 9, borderWidth: 1 },
  rtTxt: { fontSize: 10, fontWeight: '700' },
  actions: { flexDirection: 'row', alignItems: 'center', paddingTop: 12, borderTopWidth: 1, gap: 4 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6, paddingVertical: 3 },
  actionIcon: { fontSize: 15, color: 'rgba(255,255,255,0.55)' },
  actionCnt: { color: 'rgba(255,255,255,0.45)', fontSize: 11, fontWeight: '600' },
  readMoreBtn: { marginLeft: 'auto', paddingHorizontal: 16, paddingVertical: 7, borderRadius: 18 },
  readMoreTxt: { color: '#000', fontSize: 11, fontWeight: '900' },
  topNav: { position: 'absolute', top: 0, left: 0, right: 0 },
  navRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 14 },
  backBtn: { backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  backTxt: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  counter: { color: 'rgba(255,255,255,0.35)', fontSize: 12, fontWeight: '600' },
});

// ─────────────────────────────────────────────────────────────────────────────
//  HOME SCREEN
// ─────────────────────────────────────────────────────────────────────────────
const ARTICLES = [
  { id: '1', cat: 'TECH',    accent: '#38BDF8', emoji: '🤖', headline: 'GPT-5 Can Now See, Hear and Code in Real Time',         time: '22 min ago' },
  { id: '2', cat: 'WORLD',   accent: '#34D399', emoji: '🌍', headline: 'Historic Climate Pact Signed by 140 Nations',            time: '1 hr ago'   },
  { id: '3', cat: 'FINANCE', accent: '#F5A623', emoji: '₿',  headline: 'Bitcoin Shatters $150K — Institutions Lead the Charge', time: '41 min ago' },
  { id: '4', cat: 'SCIENCE', accent: '#A78BFA', emoji: '🪐', headline: 'Ocean Confirmed Under Europa\'s Ice',                   time: '2 hr ago'   },
  { id: '5', cat: 'HEALTH',  accent: '#F472B6', emoji: '🧠', headline: 'Drug Reverses Alzheimer\'s in 73% of Patients',         time: '3 hr ago'   },
];

function ArticleCard({ item }) {
  const scale = useRef(new Animated.Value(1)).current;
  const press = () => Animated.sequence([
    Animated.timing(scale, { toValue: 0.97, duration: 80, useNativeDriver: true }),
    Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }),
  ]).start();
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity onPress={press} activeOpacity={1} style={hs.card}>
        <View style={[hs.cardBar, { backgroundColor: item.accent }]} />
        <Text style={hs.cardEmoji}>{item.emoji}</Text>
        <View style={hs.cardBody}>
          <Text style={[hs.cardCat, { color: item.accent }]}>{item.cat}</Text>
          <Text style={hs.cardHeadline}>{item.headline}</Text>
          <Text style={hs.cardTime}>{item.time}</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

function HomeScreen({ onReels }) {
  const CATS = ['For You','World','Tech','Finance','Science','Sports'];
  const [cat, setCat] = useState('For You');
  return (
    <View style={hs.root}>
      <SafeAreaView style={{ backgroundColor: '#0B0B0F' }}>
        <View style={hs.topBar}>
          <View style={hs.logoMark}><Text style={hs.logoMarkTxt}>N</Text></View>
          <Text style={hs.logoName}>NEXUS</Text>
          <View style={hs.headerRight}>
            <TouchableOpacity style={hs.iconBtn}><Text style={hs.iconTxt}>🔍</Text></TouchableOpacity>
            <TouchableOpacity style={hs.iconBtn}>
              <Text style={hs.iconTxt}>🔔</Text>
              <View style={hs.notifDot} />
            </TouchableOpacity>
            <View style={hs.avatar}><Text style={hs.avatarTxt}>A</Text></View>
          </View>
        </View>
      </SafeAreaView>

      {/* Ticker */}
      <View style={hs.ticker}>
        <View style={hs.liveBadge}><Text style={hs.liveTxt}>LIVE</Text></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <Text style={hs.tickerTxt}>🔴 UN emergency session underway  •  Fed holds rates  •  Earthquake off Japan coast  •  Climate deal update  •</Text>
        </ScrollView>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 90 }}>
        {/* Cats */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={hs.catRow} style={{ marginTop: 16 }}>
          {CATS.map(c => (
            <TouchableOpacity key={c} onPress={() => setCat(c)} style={[hs.catChip, cat === c && hs.catChipOn]}>
              <Text style={[hs.catTxt, cat === c && hs.catTxtOn]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Section */}
        <View style={hs.sectionRow}>
          <View style={hs.sectionBar} />
          <Text style={hs.sectionTitle}>Top Stories</Text>
        </View>
        <View style={hs.pad}><ArticleCard item={ARTICLES[0]} /></View>

        {/* Banner ad slot 1 */}
        <View style={[hs.pad, { marginTop: 12 }]}><BannerAd adIndex={0} /></View>

        <View style={[hs.pad, { marginTop: 12 }]}><ArticleCard item={ARTICLES[1]} /></View>
        <View style={[hs.pad, { marginTop: 10 }]}><ArticleCard item={ARTICLES[2]} /></View>

        {/* Reels CTA */}
        <TouchableOpacity onPress={onReels} style={hs.reelsBanner} activeOpacity={0.88}>
          <View>
            <Text style={hs.reelsBannerTitle}>📰 NewsReels</Text>
            <Text style={hs.reelsBannerSub}>Swipe through top stories like reels</Text>
          </View>
          <View style={hs.reelsBannerBtn}><Text style={hs.reelsBannerBtnTxt}>Open ↗</Text></View>
        </TouchableOpacity>

        <View style={hs.sectionRow}>
          <View style={[hs.sectionBar, { backgroundColor: '#A78BFA' }]} />
          <Text style={hs.sectionTitle}>More Stories</Text>
        </View>
        <View style={hs.pad}><ArticleCard item={ARTICLES[3]} /></View>
        <View style={[hs.pad, { marginTop: 10 }]}><ArticleCard item={ARTICLES[4]} /></View>

        {/* Banner ad slot 2 */}
        <View style={[hs.pad, { marginTop: 12 }]}><BannerAd adIndex={1} /></View>
      </ScrollView>

      {/* Bottom nav */}
      <SafeAreaView style={hs.bottomNav}>
        <View style={hs.bottomNavInner}>
          {[['◈','Home'],['▤','Reels'],['◎','Explore'],['◇','Saved'],['◉','Me']].map(([icon, label], i) => (
            <TouchableOpacity key={label} style={hs.navItem} onPress={i === 1 ? onReels : null}>
              <Text style={[hs.navIcon, i === 0 && { color: '#C6F135' }]}>{icon}</Text>
              <Text style={[hs.navLabel, i === 0 && { color: '#C6F135' }]}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </SafeAreaView>
    </View>
  );
}

const hs = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0B0F' },
  pad: { paddingHorizontal: 18 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#1C1C26' },
  logoMark: { width: 26, height: 26, borderRadius: 7, backgroundColor: '#C6F135', alignItems: 'center', justifyContent: 'center' },
  logoMarkTxt: { color: '#0B0B0F', fontSize: 13, fontWeight: '900' },
  logoName: { color: '#F2F0E8', fontSize: 15, fontWeight: '900', letterSpacing: 3 },
  headerRight: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#14141E', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  iconTxt: { fontSize: 16 },
  notifDot: { position: 'absolute', top: 6, right: 6, width: 7, height: 7, borderRadius: 4, backgroundColor: '#FF3B5C', borderWidth: 1.5, borderColor: '#0B0B0F' },
  avatar: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#C6F135', alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { color: '#0B0B0F', fontWeight: '900', fontSize: 15 },
  ticker: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0D0D14', height: 34, borderBottomWidth: 1, borderBottomColor: '#1C1C26', overflow: 'hidden' },
  liveBadge: { backgroundColor: '#FF3B5C', paddingHorizontal: 10, height: '100%', alignItems: 'center', justifyContent: 'center' },
  liveTxt: { color: '#FFF', fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },
  tickerTxt: { color: '#555568', fontSize: 12, paddingHorizontal: 12, lineHeight: 34 },
  catRow: { paddingHorizontal: 18, gap: 8 },
  catChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#14141E', borderWidth: 1, borderColor: '#1C1C26' },
  catChipOn: { backgroundColor: '#C6F135', borderColor: '#C6F135' },
  catTxt: { color: '#555568', fontSize: 13, fontWeight: '600' },
  catTxtOn: { color: '#0B0B0F', fontWeight: '800' },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, marginTop: 22, marginBottom: 12 },
  sectionBar: { width: 4, height: 20, borderRadius: 2, backgroundColor: '#C6F135' },
  sectionTitle: { color: '#F2F0E8', fontSize: 16, fontWeight: '900' },
  card: { backgroundColor: '#111117', borderRadius: 16, borderWidth: 1, borderColor: '#1C1C26', flexDirection: 'row', alignItems: 'stretch', minHeight: 88, overflow: 'hidden' },
  cardBar: { width: 3 },
  cardEmoji: { position: 'absolute', right: 10, top: 8, fontSize: 42, opacity: 0.08 },
  cardBody: { flex: 1, padding: 14, gap: 5 },
  cardCat: { fontSize: 9, fontWeight: '900', letterSpacing: 2 },
  cardHeadline: { color: '#F2F0E8', fontSize: 14, fontWeight: '800', lineHeight: 20 },
  cardTime: { color: '#36364A', fontSize: 11 },
  reelsBanner: { marginHorizontal: 18, marginTop: 20, backgroundColor: '#14141E', borderRadius: 16, padding: 18, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#C6F13530' },
  reelsBannerTitle: { color: '#F2F0E8', fontSize: 15, fontWeight: '800', marginBottom: 4 },
  reelsBannerSub: { color: '#555568', fontSize: 12 },
  reelsBannerBtn: { marginLeft: 'auto', backgroundColor: '#C6F135', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  reelsBannerBtnTxt: { color: '#0B0B0F', fontSize: 13, fontWeight: '900' },
  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#0E0E18', borderTopWidth: 1, borderTopColor: '#1C1C26' },
  bottomNavInner: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 10 },
  navItem: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 4 },
  navIcon: { color: '#36364A', fontSize: 19 },
  navLabel: { color: '#36364A', fontSize: 10, fontWeight: '600' },
});

// ─────────────────────────────────────────────────────────────────────────────
//  ROOT APP
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState('loading');
  const [showAppOpenAd, setShowAppOpenAd] = useState(false);

  useEffect(() => {
    // Simulate splash → show App Open Ad
    const t = setTimeout(() => {
      setScreen('home');
      setShowAppOpenAd(true);
    }, 800);
    return () => clearTimeout(t);
  }, []);

  if (screen === 'reels') {
    return (
      <>
        <StatusBar barStyle="light-content" backgroundColor="#000" />
        <ReelsScreen onBack={() => setScreen('home')} />
      </>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0B0B0F' }}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0B0F" />

      {screen === 'loading' ? (
        // Splash screen
        <View style={splash.root}>
          <View style={splash.logoMark}><Text style={splash.logoMarkTxt}>N</Text></View>
          <Text style={splash.logoName}>NEXUS</Text>
          <Text style={splash.tagline}>Your world. Delivered.</Text>
          <ActivityIndicator style={{ marginTop: 48 }} />
        </View>
      ) : (
        <HomeScreen onReels={() => setScreen('reels')} />
      )}

      {/* App Open Ad — shown once on launch */}
      <AppOpenAdModal
        visible={showAppOpenAd}
        onDismiss={() => setShowAppOpenAd(false)}
      />
    </View>
  );
}

import { ActivityIndicator } from 'react-native';

const splash = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0B0F', alignItems: 'center', justifyContent: 'center' },
  logoMark: { width: 64, height: 64, borderRadius: 18, backgroundColor: '#C6F135', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  logoMarkTxt: { color: '#0B0B0F', fontSize: 36, fontWeight: '900' },
  logoName: { color: '#F2F0E8', fontSize: 28, fontWeight: '900', letterSpacing: 6 },
  tagline: { color: '#36364A', fontSize: 14, marginTop: 8, letterSpacing: 1 },
});