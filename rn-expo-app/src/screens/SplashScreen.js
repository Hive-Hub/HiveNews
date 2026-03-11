import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { palette } from '../theme/palette';

const { width: W, height: H } = Dimensions.get('window');

// ─── TOKENS ───────────────────────────────────────────────────────────────────
const HV = {
  bg:        '#050805',
  surface:   '#0C120C',
  border:    '#1E3120',
  amber:     '#22C55E',
  amberHi:   '#4ADE80',
  amberSoft: '#22C55E18',
  amberDim:  '#22C55E44',
  cream:     '#EAF7EE',
  dim:       '#6F9B79',
  dimmer:    '#3E5E46',
};

// ─── HEX GRID BACKGROUND ──────────────────────────────────────────────────────
function HexGrid() {
  const SIZE  = 44;
  const COL_W = SIZE * 0.866;
  const ROW_H = SIZE * 0.75;
  const anims = useRef([]);
  const cells = [];

  let i = 0;
  for (let r = 0; r < Math.ceil(H / ROW_H) + 2; r++) {
    for (let c = 0; c < Math.ceil(W / COL_W) + 2; c++) {
      const offset = r % 2 === 0 ? 0 : COL_W / 2;
      if (!anims.current[i]) anims.current[i] = new Animated.Value(0);
      cells.push({
        key: `${r}-${c}`,
        x: c * COL_W + offset - COL_W,
        y: r * ROW_H - ROW_H,
        anim: anims.current[i],
        delay: (r + c) * 28,
        target: 0.04 + Math.random() * 0.09,
      });
      i++;
    }
  }

  useEffect(() => {
    const animations = cells.map(({ anim, delay, target }) =>
      Animated.timing(anim, {
        toValue: target,
        duration: 700 + Math.random() * 500,
        delay,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      })
    );
    Animated.stagger(10, animations).start();
  }, []);

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {cells.map(({ key, x, y, anim }) => (
        <Animated.View
          key={key}
          style={{
            position: 'absolute',
            left: x, top: y,
            width: SIZE, height: SIZE * 0.866,
            borderWidth: 1,
            borderColor: HV.amber,
            borderRadius: 3,
            opacity: anim,
          }}
        />
      ))}
    </View>
  );
}

// ─── FLOATING PARTICLES ───────────────────────────────────────────────────────
function Particles() {
  const count = 10;
  const particles = useRef(
    Array.from({ length: count }, (_, i) => ({
      x: (i / count) * W * 0.9 + W * 0.05,
      y: new Animated.Value(H * 0.85 + Math.random() * 60),
      opacity: new Animated.Value(0),
      size: 3 + Math.random() * 4,
      delay: i * 300 + Math.random() * 400,
    }))
  ).current;

  useEffect(() => {
    particles.forEach(({ y, opacity, delay }) => {
      const run = () => {
        y.setValue(H * 0.85);
        opacity.setValue(0);
        Animated.parallel([
          Animated.timing(y, {
            toValue: H * 0.05,
            duration: 3500 + Math.random() * 2000,
            delay,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(opacity, { toValue: 0.7, duration: 400, delay, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 0,   duration: 2800, useNativeDriver: true }),
          ]),
        ]).start(() => run());
      };
      run();
    });
  }, []);

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {particles.map(({ x, y, opacity, size }, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: x, width: size, height: size,
            borderRadius: size / 2,
            backgroundColor: HV.amberHi,
            opacity,
            transform: [{ translateY: y }],
          }}
        />
      ))}
    </View>
  );
}

// ─── HONEY DRIP LINES ─────────────────────────────────────────────────────────
// Vertical amber lines that "drip" downward like honey behind the logo
function HoneyDrips() {
  const drips = useRef(
    [-80, -40, 0, 40, 80].map((offsetX, i) => ({
      offsetX,
      height: new Animated.Value(0),
      opacity: new Animated.Value(0),
      delay: 600 + i * 120,
      maxH: 60 + Math.random() * 60,
    }))
  ).current;

  useEffect(() => {
    drips.forEach(({ height, opacity, delay, maxH }) => {
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(opacity, { toValue: 0.35, duration: 200, useNativeDriver: false }),
          Animated.timing(height, {
            toValue: maxH,
            duration: 900 + Math.random() * 400,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false,
          }),
        ]),
        Animated.timing(opacity, { toValue: 0, duration: 500, useNativeDriver: false }),
      ]).start();
    });
  }, []);

  return (
    <View style={drip.wrap} pointerEvents="none">
      {drips.map(({ offsetX, height, opacity }, i) => (
        <Animated.View key={i} style={[drip.line, { marginLeft: offsetX, height, opacity }]} />
      ))}
    </View>
  );
}

const drip = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: H * 0.5 + 60,
    left: W / 2,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  line: {
    width: 2,
    borderRadius: 1,
    backgroundColor: HV.amber,
    marginHorizontal: 2,
  },
});

// ─── BEE LOGO MARK ────────────────────────────────────────────────────────────
function BeeLogoMark({ scaleAnim, opacityAnim, glowAnim }) {
  // 6 orbiting dots
  const R   = 42;
  const orb = Array.from({ length: 6 }, (_, i) => {
    const angle = (i / 6) * 2 * Math.PI;
    return {
      x: R * Math.cos(angle),
      y: R * Math.sin(angle),
      anim: useRef(new Animated.Value(0)).current,
      delay: 700 + i * 90,
    };
  });

  useEffect(() => {
    orb.forEach(({ anim, delay }) => {
      Animated.spring(anim, {
        toValue: 1, friction: 4, tension: 140, delay, useNativeDriver: true,
      }).start();
    });
  }, []);

  return (
    <Animated.View style={[bm.wrap, { transform: [{ scale: scaleAnim }], opacity: opacityAnim }]}>
      {/* Glow ring */}
      <Animated.View style={[bm.glowRing, { opacity: glowAnim }]} />

      {/* Outer hex border */}
      <View style={bm.hexBorder} />

      {/* Center cell */}
      <View style={bm.center}>
        <Text style={bm.bee}>🐝</Text>
      </View>

      {/* Orbiting amber dots */}
      {orb.map(({ x, y, anim }, i) => (
        <Animated.View
          key={i}
          style={[
            bm.orbDot,
            {
              transform: [
                { translateX: x },
                { translateY: y },
                { scale: anim },
              ],
              opacity: anim,
            },
          ]}
        />
      ))}
    </Animated.View>
  );
}

const bm = StyleSheet.create({
  wrap: {
    width: 130, height: 130,
    alignItems: 'center', justifyContent: 'center',
  },
  glowRing: {
    position: 'absolute',
    width: 160, height: 160, borderRadius: 80,
    backgroundColor: HV.amber + '14',
    shadowColor: HV.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8, shadowRadius: 50,
  },
  hexBorder: {
    position: 'absolute',
    width: 110, height: 110, borderRadius: 28,
    borderWidth: 1.5, borderColor: HV.amber + '44',
    backgroundColor: HV.surface,
    transform: [{ rotate: '15deg' }],
  },
  center: {
    width: 76, height: 76, borderRadius: 20,
    backgroundColor: HV.amberSoft,
    borderWidth: 2, borderColor: HV.amber,
    alignItems: 'center', justifyContent: 'center',
    zIndex: 2,
    shadowColor: HV.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5, shadowRadius: 16,
  },
  bee: { fontSize: 38 },
  orbDot: {
    position: 'absolute',
    width: 9, height: 9, borderRadius: 5,
    backgroundColor: HV.amberHi,
    shadowColor: HV.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1, shadowRadius: 6,
  },
});

// ─── ANIMATED WORDMARK ────────────────────────────────────────────────────────
// "Hive" slides in from left, "News" from right, then rule draws left→right
function WordMark({ visible }) {
  const hiveX   = useRef(new Animated.Value(-40)).current;
  const newsX   = useRef(new Animated.Value(40)).current;
  const hiveOp  = useRef(new Animated.Value(0)).current;
  const newsOp  = useRef(new Animated.Value(0)).current;
  const ruleW   = useRef(new Animated.Value(0)).current;
  const tagOp   = useRef(new Animated.Value(0)).current;
  const tagY    = useRef(new Animated.Value(8)).current;

  useEffect(() => {
    if (!visible) return;
    Animated.sequence([
      // Hive slides in
      Animated.parallel([
        Animated.spring(hiveX,  { toValue: 0, friction: 6, tension: 120, useNativeDriver: true }),
        Animated.timing(hiveOp, { toValue: 1, duration: 350, useNativeDriver: true }),
      ]),
      // News slides in 80ms later
      Animated.parallel([
        Animated.spring(newsX,  { toValue: 0, friction: 6, tension: 120, useNativeDriver: true }),
        Animated.timing(newsOp, { toValue: 1, duration: 350, useNativeDriver: true }),
      ]),
      // Rule draws
      Animated.timing(ruleW, {
        toValue: 1, duration: 400,
        easing: Easing.out(Easing.quad),
        useNativeDriver: false,
      }),
      // Tagline appears
      Animated.parallel([
        Animated.timing(tagOp, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(tagY,  { toValue: 0, friction: 6,   useNativeDriver: true }),
      ]),
    ]).start();
  }, [visible]);

  const ruleWidth = ruleW.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={wm.wrap}>
      <View style={wm.nameRow}>
        <Animated.Text style={[wm.hive, { opacity: hiveOp, transform: [{ translateX: hiveX }] }]}>
          Hive
        </Animated.Text>
        <Animated.Text style={[wm.news, { opacity: newsOp, transform: [{ translateX: newsX }] }]}>
          News
        </Animated.Text>
      </View>

      {/* Animated underline rule */}
      <View style={wm.ruleTrack}>
        <Animated.View style={[wm.rule, { width: ruleWidth }]} />
      </View>

      {/* Tagline */}
      <Animated.Text style={[wm.tagline, { opacity: tagOp, transform: [{ translateY: tagY }] }]}>
        Voice of the Students
      </Animated.Text>
    </View>
  );
}

const wm = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 8, marginTop: 28 },
  nameRow: { flexDirection: 'row', alignItems: 'baseline' },
  hive: {
    fontSize: 48, fontWeight: '900', color: HV.amber,
    letterSpacing: -1.5,
    textShadowColor: HV.amber,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
  },
  news: {
    fontSize: 48, fontWeight: '200', color: HV.cream,
    letterSpacing: -1.5,
  },
  ruleTrack: { width: '80%', height: 2, backgroundColor: HV.border, overflow: 'hidden' },
  rule: { height: 2, backgroundColor: HV.amber, borderRadius: 1 },
  tagline: {
    color: HV.dim, fontSize: 13, fontWeight: '500',
    letterSpacing: 2.5, textTransform: 'uppercase',
    fontStyle: 'italic',
  },
});

// ─── LOADING BAR ──────────────────────────────────────────────────────────────
function LoadingBar({ visible }) {
  const progress = useRef(new Animated.Value(0)).current;
  const opacity  = useRef(new Animated.Value(0)).current;
  const shine    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    Animated.timing(progress, {
      toValue: 1, duration: 2400,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
      useNativeDriver: false,
    }).start();
    // Shine sweep loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(shine, { toValue: 1, duration: 900, useNativeDriver: false }),
        Animated.timing(shine, { toValue: 0, duration: 0,   useNativeDriver: false }),
      ])
    ).start();
  }, [visible]);

  const width     = progress.interpolate({ inputRange: [0, 1], outputRange: ['4%', '92%'] });
  const shineLeft = shine.interpolate({ inputRange: [0, 1], outputRange: ['-20%', '110%'] });

  return (
    <Animated.View style={[lb.wrap, { opacity }]}>
      {/* Tick marks */}
      {[0.25, 0.5, 0.75].map((p) => (
        <View key={p} style={[lb.tick, { left: `${p * 100}%` }]} />
      ))}
      <Animated.View style={[lb.fill, { width }]}>
        {/* Shine sweep */}
        <Animated.View style={[lb.shine, { left: shineLeft }]} />
      </Animated.View>
    </Animated.View>
  );
}

const lb = StyleSheet.create({
  wrap: {
    width: '72%', height: 3, borderRadius: 2,
    backgroundColor: HV.border, overflow: 'hidden',
    position: 'relative',
  },
  tick: {
    position: 'absolute', top: 0, bottom: 0,
    width: 1, backgroundColor: HV.bg, zIndex: 2,
  },
  fill: {
    height: '100%', borderRadius: 2,
    backgroundColor: HV.amber, overflow: 'hidden',
  },
  shine: {
    position: 'absolute', top: 0, bottom: 0,
    width: '25%', backgroundColor: 'rgba(255,255,255,0.45)',
    borderRadius: 2,
  },
});

// ─── LOADING STEPS TEXT ───────────────────────────────────────────────────────
const STEPS = [
  'Waking up the hive…',
  'Connecting to sources…',
  'Fetching top stories…',
  'Personalising your feed…',
  'Almost ready…',
];

function LoadingSteps({ visible }) {
  const [step, setStep] = useState(0);
  const opacity = useRef(new Animated.Value(0)).current;
  const slideY  = useRef(new Animated.Value(6)).current;

  const transition = (newStep) => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(slideY,  { toValue: -6, duration: 180, useNativeDriver: true }),
    ]).start(() => {
      setStep(newStep);
      slideY.setValue(6);
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(slideY,  { toValue: 0, friction: 6,   useNativeDriver: true }),
      ]).start();
    });
  };

  useEffect(() => {
    if (!visible) return;
    opacity.setValue(1);
    const timings = [0, 500, 1100, 1700, 2200];
    const timers = timings.map((t, i) =>
      i === 0 ? null : setTimeout(() => transition(i), t)
    );
    return () => timers.forEach((t) => t && clearTimeout(t));
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.Text style={[ls.txt, { opacity, transform: [{ translateY: slideY }] }]}>
      {STEPS[step]}
    </Animated.Text>
  );
}

const ls = StyleSheet.create({
  txt: {
    color: HV.dim, fontSize: 12, fontWeight: '600',
    letterSpacing: 0.6, marginTop: 12,
  },
});

// ─── SPLASH SCREEN ────────────────────────────────────────────────────────────
export default function SplashScreen({ navigation }) {
  const { waitForAuthInit, isAuthenticated } = useAuth();

  // Animation refs
  const logoScale   = useRef(new Animated.Value(0.4)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const glowAnim    = useRef(new Animated.Value(0.5)).current;
  const exitOpacity = useRef(new Animated.Value(1)).current;

  const [logoVisible, setLogoVisible] = useState(false);
  const [barVisible,  setBarVisible]  = useState(false);

  // Sequence: hex grid fades → logo bounces in → wordmark draws → bar loads → exit
  useEffect(() => {
    // Logo entrance
    setTimeout(() => {
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1, friction: 4, tension: 100, useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1, duration: 500, useNativeDriver: true,
        }),
      ]).start(() => {
        setLogoVisible(true);
        setTimeout(() => setBarVisible(true), 900);
      });
    }, 400);

    // Glow pulse loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1,   duration: 2000, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.5, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Auth + timing
  useEffect(() => {
    let mounted = true;
    async function init() {
      await waitForAuthInit();
      await new Promise((r) => setTimeout(r, 3200));
      if (!mounted) return;
      // Exit fade
      Animated.timing(exitOpacity, {
        toValue: 0, duration: 500, useNativeDriver: true,
      }).start(() => {
        navigation.replace(isAuthenticated ? 'MainWrapper' : 'Login');
      });
    }
    init();
    return () => { mounted = false; };
  }, [waitForAuthInit, isAuthenticated, navigation]);

  return (
    <Animated.View style={[s.root, { opacity: exitOpacity }]}>
      {/* Deep amber-dark BG */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: HV.bg }]} />

      {/* Radial amber top glow */}
      <View style={s.glowTop} pointerEvents="none" />
      <View style={s.glowBot} pointerEvents="none" />

      {/* Honeycomb grid */}
      <HexGrid />

      {/* Honey drip lines (behind logo) */}
      <HoneyDrips />

      {/* Floating particles */}
      <Particles />

      {/* Center content */}
      <View style={s.center}>
        {/* Bee logo mark */}
        <BeeLogoMark
          scaleAnim={logoScale}
          opacityAnim={logoOpacity}
          glowAnim={glowAnim}
        />

        {/* HiveNews wordmark with animated letters */}
        <WordMark visible={logoVisible} />

        {/* Progress bar + steps */}
        <View style={s.loadingWrap}>
          <LoadingBar visible={barVisible} />
          <LoadingSteps visible={barVisible} />
        </View>
      </View>

      {/* Bottom stamp */}
      <View style={s.footer} pointerEvents="none">
        <View style={s.footerDot} />
        <Text style={s.footerTxt}>Powered by HiveNews Engine</Text>
        <View style={s.footerDot} />
      </View>
    </Animated.View>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1 },

  glowTop: {
    position: 'absolute', top: -120, left: W / 2 - 180,
    width: 360, height: 360, borderRadius: 180,
    backgroundColor: HV.amber + '0F',
    shadowColor: HV.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6, shadowRadius: 100,
  },
  glowBot: {
    position: 'absolute', bottom: -80, left: W / 2 - 130,
    width: 260, height: 260, borderRadius: 130,
    backgroundColor: HV.amber + '08',
  },

  center: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 32,
  },

  loadingWrap: {
    alignItems: 'center', marginTop: 44, gap: 0, width: '100%',
  },

  footer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingBottom: 36,
  },
  footerDot: {
    width: 4, height: 4, borderRadius: 2, backgroundColor: HV.dimmer,
  },
  footerTxt: {
    color: HV.dimmer, fontSize: 11, fontWeight: '500', letterSpacing: 0.8,
  },
});