import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, Dimensions, TouchableOpacity,
  StatusBar, SafeAreaView, ScrollView, Animated,
} from 'react-native';

const { width: W } = Dimensions.get('window');

// ─── PALETTE ──────────────────────────────────────────────────────────────────
const C = {
  bg:        '#0B0B0F',
  surface:   '#111117',
  border:    '#1C1C26',
  borderHi:  '#2A2A3A',
  white:     '#F2F0E8',
  dim:       '#6B6B80',
  dimmer:    '#36364A',
  lime:      '#C6F135',
  red:       '#FF3B5C',
  amber:     '#F5A623',
  sky:       '#38BDF8',
  violet:    '#A78BFA',
  emerald:   '#34D399',
};

// ─── DATA ─────────────────────────────────────────────────────────────────────
const CATEGORIES = ['For You', 'World', 'Tech', 'Finance', 'Science', 'Health', 'Politics', 'Sports'];

const HERO = {
  id: 'h1',
  label: 'BREAKING',
  labelColor: C.red,
  category: 'WORLD',
  headline: 'Historic Climate Pact Signed by 140 Nations — $2 Trillion Green Pledge',
  summary: 'World leaders in Geneva commit to net-zero by 2040 in what analysts call the most consequential environmental accord ever negotiated.',
  author: 'Elena Vasquez',
  readTime: '6 min',
  time: '8 min ago',
  accent: C.emerald,
  emoji: '🌍',
  reads: '3.2M',
};

const FEATURED = [
  {
    id: 'f1', category: 'TECHNOLOGY', accent: C.sky,
    headline: 'GPT-5 Can Now See, Hear and Code in Real Time',
    time: '22 min ago', readTime: '4 min', emoji: '🤖', reads: '1.4M',
    bg: '#060D18',
  },
  {
    id: 'f2', category: 'FINANCE', accent: C.amber,
    headline: 'Bitcoin Shatters $150K — Institutions Lead the Charge',
    time: '41 min ago', readTime: '3 min', emoji: '₿', reads: '2.8M',
    bg: '#130D02',
  },
  {
    id: 'f3', category: 'SCIENCE', accent: C.violet,
    headline: 'Ocean Confirmed Under Europa\'s Ice — Life Possible',
    time: '1 hr ago', readTime: '7 min', emoji: '🪐', reads: '890K',
    bg: '#0C0818',
  },
];

const TRENDING = [
  { id: 't1', rank: '01', category: 'HEALTH',    accent: '#F472B6', headline: 'mRNA Drug Reverses Alzheimer\'s in 73% of Trial Patients',   time: '2 hr ago', reads: '5.1M' },
  { id: 't2', rank: '02', category: 'SPORTS',    accent: C.amber,   headline: 'Mbappe Hat-Trick Wins Champions League at Wembley',          time: '3 hr ago', reads: '8.6M' },
  { id: 't3', rank: '03', category: 'TECH',      accent: C.sky,     headline: 'Apple Quietly Launches AR Glasses for $999',                 time: '4 hr ago', reads: '3.3M' },
  { id: 't4', rank: '04', category: 'POLITICS',  accent: C.violet,  headline: 'G7 Reaches Landmark Agreement on Global AI Regulation',      time: '5 hr ago', reads: '1.9M' },
];

const EDITORS_PICKS = [
  { id: 'e1', category: 'SCIENCE',  accent: C.violet, headline: 'The Next Decade of Space Tourism Has Already Begun', time: '6 hr ago', readTime: '8 min' },
  { id: 'e2', category: 'FINANCE',  accent: C.amber,  headline: 'Why the Dollar\'s Dominance Is Being Quietly Challenged', time: '7 hr ago', readTime: '10 min' },
  { id: 'e3', category: 'TECH',     accent: C.sky,    headline: 'Inside the Lab Building a Brain-Computer Interface for Everyone', time: '8 hr ago', readTime: '12 min' },
];

// ─── UTILS ────────────────────────────────────────────────────────────────────
function useEntrance(delay = 0) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(18)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity,     { toValue: 1, duration: 480, delay, useNativeDriver: true }),
      Animated.spring(translateY,  { toValue: 0, friction: 7, tension: 80, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return { opacity, transform: [{ translateY }] };
}

// ─── LIVE TICKER ──────────────────────────────────────────────────────────────
const TICKER_TEXT = '🔴  LIVE  —  UN Security Council emergency session underway   •   Fed holds rates steady amid inflation data   •   Major earthquake off coast of Japan, no tsunami warning   •   Wildfires contained in Southern California   •   ';

function LiveTicker() {
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const run = () => {
      x.setValue(0);
      Animated.timing(x, { toValue: -(W * 5.2), duration: 32000, useNativeDriver: true }).start(({ finished }) => { if (finished) run(); });
    };
    run();
  }, []);
  return (
    <View style={s.ticker}>
      <View style={s.tickerLiveBadge}><Text style={s.tickerLiveText}>LIVE</Text></View>
      <View style={{ flex: 1, overflow: 'hidden' }}>
        <Animated.Text style={[s.tickerBody, { transform: [{ translateX: x }] }]} numberOfLines={1}>
          {TICKER_TEXT}{TICKER_TEXT}
        </Animated.Text>
      </View>
    </View>
  );
}

// ─── CATEGORY STRIP ───────────────────────────────────────────────────────────
function CategoryStrip({ active, onChange }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.catRow} style={{ marginTop: 18 }}>
      {CATEGORIES.map(cat => {
        const on = cat === active;
        return (
          <TouchableOpacity key={cat} onPress={() => onChange(cat)} activeOpacity={0.75}
            style={[s.catChip, on && s.catChipOn]}>
            <Text style={[s.catLabel, on && s.catLabelOn]}>{cat}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

// ─── HERO CARD ────────────────────────────────────────────────────────────────
function HeroCard({ item }) {
  const anim = useEntrance(80);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const press = () => Animated.sequence([
    Animated.timing(scaleAnim, { toValue: 0.97, duration: 80, useNativeDriver: true }),
    Animated.spring(scaleAnim, { toValue: 1, friction: 5, useNativeDriver: true }),
  ]).start();

  return (
    <Animated.View style={[s.heroWrap, anim]}>
      <TouchableOpacity onPress={press} activeOpacity={1} style={[s.heroCard]}>
        <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, s.heroInner]}>
          {/* Giant background emoji */}
          <Text style={s.heroBgEmoji}>{item.emoji}</Text>

          {/* Gradient overlay */}
          <View style={s.heroOverlay} />

          {/* Top row */}
          <View style={s.heroTop}>
            <View style={[s.heroBadge, { backgroundColor: item.labelColor + '22', borderColor: item.labelColor + '55' }]}>
              <View style={[s.heroBadgeDot, { backgroundColor: item.labelColor }]} />
              <Text style={[s.heroBadgeText, { color: item.labelColor }]}>{item.label}</Text>
            </View>
            <View style={[s.heroCatChip, { borderColor: item.accent + '66' }]}>
              <Text style={[s.heroCatText, { color: item.accent }]}>{item.category}</Text>
            </View>
          </View>

          {/* Bottom content */}
          <View style={s.heroBottom}>
            <View style={[s.heroRule, { backgroundColor: item.accent }]} />
            <Text style={s.heroHeadline}>{item.headline}</Text>
            <Text style={s.heroSummary} numberOfLines={2}>{item.summary}</Text>

            <View style={s.heroMeta}>
              <View style={s.heroMetaLeft}>
                <View style={[s.heroDot, { backgroundColor: item.accent }]} />
                <Text style={s.heroAuthor}>{item.author}</Text>
                <Text style={s.heroSep}>·</Text>
                <Text style={s.heroTime}>{item.time}</Text>
              </View>
              <View style={s.heroStats}>
                <Text style={s.heroReads}>{item.reads} reads</Text>
                <View style={[s.readTimePill, { borderColor: item.accent + '55' }]}>
                  <Text style={[s.readTimeText, { color: item.accent }]}>{item.readTime}</Text>
                </View>
              </View>
            </View>
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── SECTION TITLE ────────────────────────────────────────────────────────────
function SectionTitle({ title, sub, accent = C.lime, delay = 0 }) {
  const anim = useEntrance(delay);
  return (
    <Animated.View style={[s.sectionTitleRow, anim]}>
      <View style={[s.sectionAccent, { backgroundColor: accent }]} />
      <View>
        <Text style={s.sectionTitle}>{title}</Text>
        {sub && <Text style={s.sectionSub}>{sub}</Text>}
      </View>
      <TouchableOpacity style={s.seeAllBtn}>
        <Text style={s.seeAllText}>See all</Text>
        <Text style={[s.seeAllArrow, { color: accent }]}>→</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── FEATURED CARD ────────────────────────────────────────────────────────────
function FeaturedCard({ item, index }) {
  const anim = useEntrance(200 + index * 80);
  const scale = useRef(new Animated.Value(1)).current;
  const press = () => Animated.sequence([
    Animated.timing(scale, { toValue: 0.95, duration: 80, useNativeDriver: true }),
    Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }),
  ]).start();

  return (
    <Animated.View style={[{ transform: [{ scale }] }, anim]}>
      <TouchableOpacity onPress={press} activeOpacity={1}
        style={[s.featCard, { backgroundColor: item.bg }]}>
        {/* Corner emoji */}
        <Text style={s.featEmoji}>{item.emoji}</Text>

        {/* Left accent bar */}
        <View style={[s.featBar, { backgroundColor: item.accent }]} />

        <View style={s.featContent}>
          <Text style={[s.featCat, { color: item.accent }]}>{item.category}</Text>
          <Text style={s.featHeadline} numberOfLines={3}>{item.headline}</Text>
          <View style={s.featMeta}>
            <Text style={s.featTime}>{item.time}</Text>
            <View style={s.featMetaDivider} />
            <Text style={s.featReads}>{item.reads}</Text>
            <View style={[s.featReadTime, { backgroundColor: item.accent + '18', borderColor: item.accent + '44' }]}>
              <Text style={[s.featReadTimeText, { color: item.accent }]}>{item.readTime}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── TRENDING ROW ─────────────────────────────────────────────────────────────
function TrendingRow({ item, index }) {
  const anim = useEntrance(300 + index * 60);
  return (
    <Animated.View style={anim}>
      <TouchableOpacity style={s.trendRow} activeOpacity={0.8}>
        <Text style={[s.trendRank, { color: item.accent }]}>{item.rank}</Text>
        <View style={[s.trendDividerV, { backgroundColor: item.accent + '44' }]} />
        <View style={s.trendBody}>
          <Text style={[s.trendCat, { color: item.accent }]}>{item.category}</Text>
          <Text style={s.trendHeadline} numberOfLines={2}>{item.headline}</Text>
          <View style={s.trendFooter}>
            <Text style={s.trendTime}>{item.time}</Text>
            <Text style={s.trendSep}>·</Text>
            <Text style={s.trendReads}>{item.reads} reads</Text>
          </View>
        </View>
        <Text style={s.trendArrow}>›</Text>
      </TouchableOpacity>
      {index < TRENDING.length - 1 && <View style={s.trendBorder} />}
    </Animated.View>
  );
}

// ─── EDITOR PICK ──────────────────────────────────────────────────────────────
function EditorPick({ item, index }) {
  const anim = useEntrance(350 + index * 70);
  return (
    <Animated.View style={anim}>
      <TouchableOpacity style={s.editorRow} activeOpacity={0.8}>
        <View style={[s.editorNumber, { borderColor: item.accent + '44' }]}>
          <Text style={[s.editorNumberText, { color: item.accent }]}>{index + 1}</Text>
        </View>
        <View style={s.editorContent}>
          <Text style={[s.editorCat, { color: item.accent }]}>{item.category}</Text>
          <Text style={s.editorHeadline} numberOfLines={2}>{item.headline}</Text>
          <View style={s.editorMeta}>
            <Text style={s.editorTime}>{item.time}</Text>
            <Text style={s.editorSep}>·</Text>
            <Text style={[s.editorRead, { color: item.accent }]}>{item.readTime} read</Text>
          </View>
        </View>
        <View style={[s.bookmarkBtn, { borderColor: C.borderHi }]}>
          <Text style={s.bookmarkIcon}>🔖</Text>
        </View>
      </TouchableOpacity>
      {index < EDITORS_PICKS.length - 1 && <View style={s.trendBorder} />}
    </Animated.View>
  );
}

// ─── HEADER ───────────────────────────────────────────────────────────────────
function Header() {
  const anim = useEntrance(0);
  const today = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <Animated.View style={[s.header, anim]}>
      <View style={s.headerLeft}>
        <View style={s.logoRow}>
          <View style={s.logoMark}><Text style={s.logoMarkText}>N</Text></View>
          <Text style={s.logoName}>NEXUS</Text>
          <View style={s.logoBeta}><Text style={s.logoBetaText}>NEWS</Text></View>
        </View>
        <Text style={s.headerDate}>{today}</Text>
      </View>
      <View style={s.headerRight}>
        <TouchableOpacity style={s.headerIconBtn}>
          <Text style={s.headerIconText}>🔍</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.headerIconBtn}>
          <Text style={s.headerIconText}>🔔</Text>
          <View style={s.notifBadge} />
        </TouchableOpacity>
        <TouchableOpacity style={s.avatarBtn}>
          <Text style={s.avatarText}>A</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

// ─── BOTTOM NAV ───────────────────────────────────────────────────────────────
const NAV = [
  { id: 'home',    icon: '◈',  label: 'Home' },
  { id: 'reels',   icon: '▤',  label: 'Reels' },
  { id: 'explore', icon: '◎',  label: 'Explore' },
  { id: 'saved',   icon: '◇',  label: 'Saved' },
  { id: 'profile', icon: '◉',  label: 'Me' },
];

function BottomNav() {
  const [active, setActive] = useState('home');
  return (
    <SafeAreaView style={s.bottomSafe}>
      <View style={s.bottomNav}>
        {NAV.map(n => {
          const on = n.id === active;
          return (
            <TouchableOpacity key={n.id} onPress={() => setActive(n.id)}
              style={s.navItem} activeOpacity={0.75}>
              <View style={[s.navIconWrap, on && s.navIconWrapOn]}>
                <Text style={[s.navIcon, on && s.navIconOn]}>{n.icon}</Text>
              </View>
              <Text style={[s.navLabel, on && s.navLabelOn]}>{n.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [cat, setCat] = useState('For You');

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <SafeAreaView style={{ backgroundColor: C.bg }}>
        <Header />
      </SafeAreaView>

      <LiveTicker />

      <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 20 }}>

        <CategoryStrip active={cat} onChange={setCat} />

        {/* ── Hero ── */}
        <View style={s.heroSection}>
          <HeroCard item={HERO} />
        </View>

        {/* ── Featured ── */}
        <SectionTitle title="Featured Stories" sub="Curated for you" accent={C.sky} delay={160} />
        <View style={s.featuredList}>
          {FEATURED.map((item, i) => (
            <FeaturedCard key={item.id} item={item} index={i} />
          ))}
        </View>

        {/* ── Trending ── */}
        <SectionTitle title="Trending Now" sub="Most read today" accent={C.red} delay={240} />
        <View style={s.card}>
          {TRENDING.map((item, i) => (
            <TrendingRow key={item.id} item={item} index={i} />
          ))}
        </View>

        {/* ── Editor's Picks ── */}
        <SectionTitle title="Editor's Picks" sub="Long reads worth your time" accent={C.violet} delay={300} />
        <View style={s.card}>
          {EDITORS_PICKS.map((item, i) => (
            <EditorPick key={item.id} item={item} index={i} />
          ))}
        </View>

        {/* ── Footer note ── */}
        <View style={s.footerNote}>
          <Text style={s.footerText}>© 2026 Nexus News · Updated every 5 minutes</Text>
        </View>
      </ScrollView>

      <BottomNav />
    </View>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  headerLeft: { gap: 3 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoMark: { width: 28, height: 28, borderRadius: 7, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' },
  logoMarkText: { color: '#0B0B0F', fontSize: 15, fontWeight: '900' },
  logoName: { color: C.white, fontSize: 18, fontWeight: '900', letterSpacing: 3 },
  logoBeta: { backgroundColor: C.border, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5, borderWidth: 1, borderColor: C.borderHi },
  logoBetaText: { color: C.dim, fontSize: 9, fontWeight: '800', letterSpacing: 1.5 },
  headerDate: { color: C.dimmer, fontSize: 11, fontWeight: '500', letterSpacing: 0.3 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerIconBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center', position: 'relative',
  },
  headerIconText: { fontSize: 16 },
  notifBadge: {
    position: 'absolute', top: 7, right: 7,
    width: 7, height: 7, borderRadius: 4, backgroundColor: C.red,
    borderWidth: 1.5, borderColor: C.bg,
  },
  avatarBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: C.bg, fontWeight: '900', fontSize: 16 },

  // Ticker
  ticker: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0D0D14', height: 34,
    borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.border,
    overflow: 'hidden',
  },
  tickerLiveBadge: {
    backgroundColor: C.red, paddingHorizontal: 12, height: '100%',
    alignItems: 'center', justifyContent: 'center',
  },
  tickerLiveText: { color: '#FFF', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  tickerBody: { color: '#9898B8', fontSize: 12, fontWeight: '500', letterSpacing: 0.2, width: W * 12 },

  // Categories
  catRow: { paddingHorizontal: 18, gap: 8, paddingBottom: 2 },
  catChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 22,
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.border,
  },
  catChipOn: { backgroundColor: C.lime, borderColor: C.lime },
  catLabel: { color: C.dim, fontSize: 13, fontWeight: '600' },
  catLabelOn: { color: C.bg, fontWeight: '800' },

  // Hero
  heroSection: { paddingHorizontal: 18, marginTop: 20 },
  heroWrap: {},
  heroCard: { borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: C.borderHi },
  heroInner: {
    backgroundColor: '#080E18', minHeight: 280,
    padding: 22, justifyContent: 'space-between',
  },
  heroBgEmoji: {
    position: 'absolute', right: -12, top: 10,
    fontSize: 130, opacity: 0.07,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1,
  },
  heroBadgeDot: { width: 6, height: 6, borderRadius: 3 },
  heroBadgeText: { fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  heroCatChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, borderWidth: 1.5 },
  heroCatText: { fontSize: 10, fontWeight: '900', letterSpacing: 2 },
  heroBottom: { marginTop: 40, gap: 10 },
  heroRule: { height: 3, width: 44, borderRadius: 2 },
  heroHeadline: { color: C.white, fontSize: 22, fontWeight: '900', lineHeight: 29, letterSpacing: -0.4 },
  heroSummary: { color: 'rgba(242,240,232,0.55)', fontSize: 13, lineHeight: 20, fontWeight: '400' },
  heroMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  heroMetaLeft: { flexDirection: 'row', alignItems: 'center', gap: 0 },
  heroDot: { width: 6, height: 6, borderRadius: 3, marginRight: 8 },
  heroAuthor: { color: 'rgba(242,240,232,0.7)', fontSize: 12, fontWeight: '700' },
  heroSep: { color: C.dimmer, marginHorizontal: 6 },
  heroTime: { color: C.dim, fontSize: 12 },
  heroStats: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heroReads: { color: C.dimmer, fontSize: 11 },
  readTimePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, borderWidth: 1 },
  readTimeText: { fontSize: 11, fontWeight: '700' },

  // Section title
  sectionTitleRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 18, marginTop: 30, marginBottom: 14,
  },
  sectionAccent: { width: 4, height: 36, borderRadius: 2 },
  sectionTitle: { color: C.white, fontSize: 17, fontWeight: '900', letterSpacing: -0.2 },
  sectionSub: { color: C.dimmer, fontSize: 11, fontWeight: '500', marginTop: 2 },
  seeAllBtn: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 4 },
  seeAllText: { color: C.dim, fontSize: 13, fontWeight: '600' },
  seeAllArrow: { fontSize: 15, fontWeight: '700' },

  // Featured cards
  featuredList: { paddingHorizontal: 18, gap: 12 },
  featCard: {
    borderRadius: 16, overflow: 'hidden',
    borderWidth: 1, borderColor: C.border,
    flexDirection: 'row', alignItems: 'stretch',
    minHeight: 110,
  },
  featBar: { width: 3 },
  featEmoji: { position: 'absolute', right: 10, top: 8, fontSize: 52, opacity: 0.1 },
  featContent: { flex: 1, padding: 16, gap: 6, justifyContent: 'center' },
  featCat: { fontSize: 9, fontWeight: '900', letterSpacing: 2 },
  featHeadline: { color: C.white, fontSize: 15, fontWeight: '800', lineHeight: 21, letterSpacing: -0.2 },
  featMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  featTime: { color: C.dimmer, fontSize: 11 },
  featMetaDivider: { width: 3, height: 3, borderRadius: 2, backgroundColor: C.dimmer },
  featReads: { color: C.dimmer, fontSize: 11 },
  featReadTime: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, borderWidth: 1, marginLeft: 'auto' },
  featReadTimeText: { fontSize: 10, fontWeight: '700' },

  // Card wrapper
  card: {
    marginHorizontal: 18, backgroundColor: C.surface,
    borderRadius: 18, borderWidth: 1, borderColor: C.border, overflow: 'hidden',
  },

  // Trending
  trendRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  trendRank: { fontSize: 20, fontWeight: '900', width: 30, textAlign: 'center', opacity: 0.8 },
  trendDividerV: { width: 1, height: 46, borderRadius: 1 },
  trendBody: { flex: 1, gap: 4 },
  trendCat: { fontSize: 9, fontWeight: '900', letterSpacing: 2 },
  trendHeadline: { color: C.white, fontSize: 14, fontWeight: '700', lineHeight: 20 },
  trendFooter: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  trendTime: { color: C.dimmer, fontSize: 11 },
  trendSep: { color: C.dimmer },
  trendReads: { color: C.dimmer, fontSize: 11 },
  trendArrow: { color: C.dimmer, fontSize: 20 },
  trendBorder: { height: 1, backgroundColor: C.border, marginLeft: 58 },

  // Editor's pick
  editorRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 },
  editorNumber: { width: 36, height: 36, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  editorNumberText: { fontSize: 15, fontWeight: '900' },
  editorContent: { flex: 1, gap: 4 },
  editorCat: { fontSize: 9, fontWeight: '900', letterSpacing: 2 },
  editorHeadline: { color: C.white, fontSize: 14, fontWeight: '700', lineHeight: 20 },
  editorMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  editorTime: { color: C.dimmer, fontSize: 11 },
  editorSep: { color: C.dimmer },
  editorRead: { fontSize: 11, fontWeight: '700' },
  bookmarkBtn: { width: 34, height: 34, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  bookmarkIcon: { fontSize: 14 },

  // Footer
  footerNote: { alignItems: 'center', paddingVertical: 24, marginTop: 10 },
  footerText: { color: C.dimmer, fontSize: 11, letterSpacing: 0.3 },

  // Bottom Nav
  bottomSafe: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: C.surface,
    borderTopWidth: 1, borderTopColor: C.border,
  },
  bottomNav: {
    flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 6,
  },
  navItem: { flex: 1, alignItems: 'center', gap: 3 },
  navIconWrap: { width: 40, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  navIconWrapOn: { backgroundColor: C.lime + '1A' },
  navIcon: { color: C.dimmer, fontSize: 20 },
  navIconOn: { color: C.lime },
  navLabel: { color: C.dimmer, fontSize: 10, fontWeight: '600' },
  navLabelOn: { color: C.lime, fontWeight: '800' },
});