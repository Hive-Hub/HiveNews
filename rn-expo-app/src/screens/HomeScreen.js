import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import SearchInput from '../components/SearchInput';
import CategoryTabs from '../components/CategoryTabs';
import NewsCard from '../components/NewsCard';
import EmptyState from '../components/EmptyState';
import CustomButton from '../components/CustomButton';
import GoogleAdmobBanner from '../components/GoogleAdmobBanner';
import ShimmerCard from '../components/ShimmerCard';
import AppDrawer from '../components/AppDrawer';
import useNewsFeed from '../hooks/useNewsFeed';
import { CATEGORIES } from '../data/mockNews';
import { APP_COPY } from '../utils/constants';
import { useAuth } from '../context/AuthContext';

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const HV = {
  bg:        '#050805',
  surface:   '#0C120C',
  surface2:  '#111A11',
  surface3:  '#142014',
  border:    '#1E3120',
  borderHi:  '#2B4A2F',
  amber:     '#22C55E',
  amberDim:  '#22C55E44',
  amberSoft: '#22C55E18',
  amberHi:   '#4ADE80',
  cream:     '#EAF7EE',
  muted:     '#93C5A0',
  dim:       '#6F9B79',
  dimmer:    '#3E5E46',
  red:       '#FF3B5C',
  green:     '#34D399',
};

// ─── LIVE TICKER ──────────────────────────────────────────────────────────────
const TICKER_TEXT =
  'LIVE  —  Campus senate election updates  —  AI hackathon finals underway  —  Placement drive results rolling out  —  New lab inauguration this evening  —  ';

function LiveTicker() {
  const x = useRef(new Animated.Value(0)).current;
  const dotScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let mounted = true;
    const loop = () => {
      if (!mounted) return;
      x.setValue(0);
      Animated.timing(x, { toValue: -1300, duration: 20000, useNativeDriver: true })
        .start(({ finished }) => { if (finished && mounted) loop(); });
    };
    loop();

    // Pulsing dot
    Animated.loop(
      Animated.sequence([
        Animated.timing(dotScale, { toValue: 1.5, duration: 600, useNativeDriver: true }),
        Animated.timing(dotScale, { toValue: 1,   duration: 600, useNativeDriver: true }),
      ])
    ).start();

    return () => { mounted = false; x.stopAnimation(); };
  }, []);

  return (
    <View style={s.ticker}>
      <View style={s.tickerBadge}>
        <Animated.View style={[s.tickerDot, { transform: [{ scale: dotScale }] }]} />
        <Text style={s.tickerBadgeTxt}>LIVE</Text>
      </View>
      <View style={s.tickerTrack}>
        <Animated.Text numberOfLines={1} style={[s.tickerTxt, { transform: [{ translateX: x }] }]}>
          {TICKER_TEXT}{TICKER_TEXT}
        </Animated.Text>
      </View>
    </View>
  );
}

// ─── BRAND BAR ────────────────────────────────────────────────────────────────
function BrandBar({ user }) {
  const glow = useRef(new Animated.Value(0.65)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1,    duration: 2400, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0.65, duration: 2400, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  const name = user?.displayName || user?.email?.split('@')[0] || 'Reader';

  return (
    <View style={s.brandBar}>
      {/* Amber top rule */}
      <View style={s.brandTopRule} />

      <View style={s.brandInner}>
        {/* Logo section — indented to clear the fixed menu button */}
        <View style={s.brandLogoSection}>
          <Animated.View style={[s.logoMark, { opacity: glow }]}>
            <Text style={s.logoMarkBee}>🐝</Text>
          </Animated.View>
          <View style={s.logoTextCol}>
            <View style={s.logoNameRow}>
              <Text style={s.logoHive}>Hive</Text>
              <Text style={s.logoNews}>News</Text>
            </View>
            <View style={s.logoRule} />
          </View>
        </View>

        {/* Date pill — top right */}
        <View style={s.datePill}>
          <MaterialCommunityIcons name="calendar-outline" size={10} color={HV.amber} />
          <Text style={s.dateTxt}>{today}</Text>
        </View>
      </View>

      {/* Greeting row */}
      <View style={s.greetRow}>
        <Text style={s.greetTxt}>
          Good {getTimeOfDay()},{' '}
          <Text style={s.greetName}>{name}</Text>
          {'  '}
          <Text style={s.greetEmoji}>{getGreetEmoji()}</Text>
        </Text>
        <View style={s.greetBadge}>
          <View style={s.greetBadgeDot} />
          <Text style={s.greetBadgeTxt}>Student Edition</Text>
        </View>
      </View>
    </View>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
function getGreetEmoji() {
  const h = new Date().getHours();
  if (h < 12) return '☀️';
  if (h < 17) return '🌤️';
  return '🌙';
}

// ─── ACTION STRIP ─────────────────────────────────────────────────────────────
function ActionStrip({ navigation, logout }) {
  const actions = [
    { icon: 'account-circle-outline', label: 'Profile',  sub: 'Your account',  onPress: () => navigation.navigate('Profile') },
    { icon: 'lifebuoy',               label: 'Support',  sub: 'Get help',       onPress: () => navigation.navigate('Feedback') },
    { icon: 'logout',                 label: 'Sign out', sub: 'See you soon',   onPress: logout },
  ];

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.actionStrip}>
      {actions.map((a) => (
        <TouchableOpacity key={a.label} style={s.actionChip} onPress={a.onPress} activeOpacity={0.75}>
          <View style={s.actionChipIcon}>
            <MaterialCommunityIcons name={a.icon} size={18} color={HV.amber} />
          </View>
          <View style={s.actionChipText}>
            <Text style={s.actionChipLabel}>{a.label}</Text>
            <Text style={s.actionChipSub}>{a.sub}</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={14} color={HV.dimmer} />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

// ─── HERO CARD ────────────────────────────────────────────────────────────────
function HeroCard({ item, onPress }) {
  const scale    = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 7,   useNativeDriver: true }),
    ]).start();
  }, []);

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.975, duration: 90,  useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1,     friction: 5,   useNativeDriver: true }),
    ]).start();
    onPress?.();
  };

  return (
    <Animated.View style={{ transform: [{ scale }], opacity: fadeAnim, translateY: slideAnim }}>
      <Pressable style={s.heroCard} onPress={handlePress}>
        <View style={s.heroTopRule} />

        {/* Header row */}
        <View style={s.heroHeaderRow}>
          <View style={[s.heroBadge, item.isBreaking && s.heroBadgeBreaking]}>
            {item.isBreaking && <View style={s.heroBadgePulse} />}
            <Text style={[s.heroBadgeTxt, item.isBreaking && s.heroBadgeTxtBreaking]}>
              {item.isBreaking ? '⚡ BREAKING' : '★ TOP STORY'}
            </Text>
          </View>
          <View style={s.heroCatPill}>
            <Text style={s.heroCatTxt}>{item.category}</Text>
          </View>
        </View>

        {/* Title */}
        <Text style={s.heroTitle} numberOfLines={3}>{item.title}</Text>

        {/* Excerpt */}
        <Text style={s.heroExcerpt} numberOfLines={2}>{item.excerpt}</Text>

        {/* Footer */}
        <View style={s.heroFooter}>
          <View style={s.heroAuthorRow}>
            <View style={s.heroAuthorAvatar}>
              <Text style={s.heroAuthorInitial}>
                {(item.author || 'S')[0].toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={s.heroAuthorName}>{item.author || 'Staff Reporter'}</Text>
              <Text style={s.heroAuthorTime}>{item.publishedAt || 'Just now'}</Text>
            </View>
          </View>
          <Pressable style={s.heroReadBtn} onPress={handlePress}>
            <Text style={s.heroReadBtnTxt}>Read Story</Text>
            <MaterialCommunityIcons name="arrow-right" size={13} color={HV.bg} />
          </Pressable>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── LIVE NOW SECTION ─────────────────────────────────────────────────────────
function LiveSection({ items, navigation }) {
  return (
    <View style={s.liveSection}>
      <View style={s.liveSectionHead}>
        <View style={s.liveHeadLeft}>
          <View style={s.livePulseWrap}>
            <View style={s.livePulseDot} />
            <View style={s.livePulseRing} />
          </View>
          <Text style={s.liveSectionTitle}>Live Now</Text>
          <View style={s.liveCountBadge}>
            <Text style={s.liveCountTxt}>{items.length}</Text>
          </View>
        </View>
        <Text style={s.liveTimeTxt}>Updated just now</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.liveRow}>
        {items.map((item, idx) => (
          <Pressable
            key={item.id}
            style={s.liveCard}
            onPress={() => navigation.navigate('Article', { article: item })}
          >
            <View style={s.liveCardTopRule} />
            <View style={s.liveCardNum}>
              <Text style={s.liveCardNumTxt}>{String(idx + 1).padStart(2, '0')}</Text>
            </View>
            <Text style={s.liveCardCat}>{item.category}</Text>
            <Text style={s.liveCardTitle} numberOfLines={3}>{item.title}</Text>
            <View style={s.liveCardFooter}>
              <View style={s.liveCardDot} />
              <Text style={s.liveCardMeta}>{item.author || 'Staff'}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

// ─── SECTION LABEL ────────────────────────────────────────────────────────────
function SectionLabel({ title, count, accent = HV.amber }) {
  return (
    <View style={s.sectionLabelRow}>
      <View style={[s.sectionLabelBar, { backgroundColor: accent }]} />
      <Text style={s.sectionLabelTxt}>{title}</Text>
      {count !== undefined && (
        <View style={s.sectionLabelCount}>
          <Text style={s.sectionLabelCountTxt}>{count}</Text>
        </View>
      )}
    </View>
  );
}

// ─── FIXED HAMBURGER MENU BUTTON ──────────────────────────────────────────────
function HamburgerBtn({ isOpen, onPress }) {
  const rot1  = useRef(new Animated.Value(0)).current;
  const rot3  = useRef(new Animated.Value(0)).current;
  const op2   = useRef(new Animated.Value(1)).current;
  const slide1 = useRef(new Animated.Value(0)).current;
  const slide3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(rot1,   { toValue: isOpen ? 1 : 0, duration: 220, useNativeDriver: true }),
      Animated.timing(rot3,   { toValue: isOpen ? 1 : 0, duration: 220, useNativeDriver: true }),
      Animated.timing(op2,    { toValue: isOpen ? 0 : 1, duration: 180, useNativeDriver: true }),
      Animated.timing(slide1, { toValue: isOpen ? 6 : 0, duration: 220, useNativeDriver: true }),
      Animated.timing(slide3, { toValue: isOpen ? -6 : 0, duration: 220, useNativeDriver: true }),
    ]).start();
  }, [isOpen]);

  const r1 = rot1.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] });
  const r3 = rot3.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-45deg'] });

  return (
    <TouchableOpacity style={[s.hamburgerBtn, isOpen && s.hamburgerBtnOpen]} onPress={onPress} activeOpacity={0.85}>
      <Animated.View style={[s.hLine, { transform: [{ translateY: slide1 }, { rotate: r1 }] }]} />
      <Animated.View style={[s.hLineShort, { opacity: op2 }]} />
      <Animated.View style={[s.hLine, { transform: [{ translateY: slide3 }, { rotate: r3 }] }]} />
    </TouchableOpacity>
  );
}

// ─── HOME SCREEN ──────────────────────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
  const [query,           setQuery]         = useState('');
  const [category,        setCategory]      = useState('All');
  const [isDrawerVisible, setDrawerVisible] = useState(false);
  const { user, logout } = useAuth();

  const { items, isLoading, isRefreshing, error, refresh } = useNewsFeed({ query, category });

  const liveItems  = useMemo(() => items.filter((i) => i.isLive).slice(0, 10), [items]);
  const heroItem   = items[0] || null;
  const topStories = heroItem ? items.slice(1) : items;

  const header = useMemo(
    () => (
      <View style={s.listHeader}>

        {/* ── Brand bar (left-padded to clear fixed menu button) ── */}
        <BrandBar user={user} />

        {/* ── Live ticker ── */}
        <LiveTicker />

        {/* ── Action strip ── */}
        <ActionStrip navigation={navigation} logout={logout} />

        {/* ── Hero card ── */}
        {heroItem && (
          <HeroCard
            item={heroItem}
            onPress={() => navigation.navigate('Article', { article: heroItem })}
          />
        )}

        {/* ── Search ── */}
        <View style={s.searchWrap}>
          <SearchInput value={query} onChangeText={setQuery} />
        </View>

        {/* ── Category tabs ── */}
        <CategoryTabs items={CATEGORIES} active={category} onSelect={setCategory} />

        {/* ── Live section ── */}
        {liveItems.length > 0 && (
          <LiveSection items={liveItems} navigation={navigation} />
        )}

        {/* ── Ad banner ── */}
        <View style={s.adWrap}>
          <View style={s.adLabelRow}>
            <View style={s.adLabelBar} />
            <Text style={s.adLabelTxt}>SPONSORED</Text>
          </View>
          <GoogleAdmobBanner />
        </View>

        {/* ── Top stories section label ── */}
        <SectionLabel title="Top Stories" count={topStories.length} />
      </View>
    ),
    [query, category, user, logout, navigation, isDrawerVisible, heroItem, liveItems, topStories.length]
  );

  const emptyMessage = error
    ? { title: 'Unable to load feed', description: error }
    : { title: APP_COPY.emptyFeedTitle, description: APP_COPY.emptyFeedDescription };

  return (
    <SafeAreaView style={s.safe}>

      {/* ── FIXED TOP-LEFT HAMBURGER MENU ── */}
      <View style={s.fixedMenuWrap} pointerEvents="box-none">
        <HamburgerBtn
          isOpen={isDrawerVisible}
          onPress={() => setDrawerVisible((v) => !v)}
        />
      </View>

      <FlatList
        data={topStories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.list}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <View style={s.sep} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          isLoading ? (
            <View style={s.loadingWrap}>
              <ShimmerCard />
              <View style={{ height: 14 }} />
              <ShimmerCard />
              <View style={{ height: 14 }} />
              <ShimmerCard />
            </View>
          ) : items.length === 0 ? (
            <EmptyState title={emptyMessage.title} description={emptyMessage.description} />
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor={HV.amber}
            colors={[HV.amber]}
          />
        }
        renderItem={({ item }) => (
          <NewsCard
            article={item}
            onPress={() => navigation.navigate('Article', { article: item })}
          />
        )}
      />

      <AppDrawer
        visible={isDrawerVisible}
        onClose={() => setDrawerVisible(false)}
        navigation={navigation}
      />
    </SafeAreaView>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: HV.bg },

  // FlatList
  list: {
    paddingHorizontal: 16,
    paddingTop: 72,       // clears the 48px menu btn + 14px top offset + breathing room
    paddingBottom: 36,
    flexGrow: 1,
  },
  listHeader: { gap: 18, marginBottom: 20 },
  sep: { height: 14 },
  loadingWrap: { marginTop: 32 },

  // ── Fixed menu button ──────────────────────────────────────────────────────
  fixedMenuWrap: {
    position: 'absolute',
    top: 14, left: 16,
    zIndex: 999,
  },
  hamburgerBtn: {
    width: 48, height: 48,
    borderRadius: 15,
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.borderHi,
    borderTopWidth: 2, borderTopColor: HV.amber,
    alignItems: 'center', justifyContent: 'center',
    gap: 5,
    shadowColor: HV.amber,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2, shadowRadius: 10,
    elevation: 8,
  },
  hamburgerBtnOpen: {
    backgroundColor: HV.amberSoft,
    borderColor: HV.amberDim,
    borderTopColor: HV.amber,
  },
  hLine: {
    width: 22, height: 2, borderRadius: 1.5,
    backgroundColor: HV.amber,
  },
  hLineShort: {
    width: 15, height: 2, borderRadius: 1.5,
    backgroundColor: HV.muted,
    alignSelf: 'flex-start', marginLeft: 13,
  },

  // ── Brand bar ──────────────────────────────────────────────────────────────
  brandBar: {
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.border,
    borderTopWidth: 2, borderTopColor: HV.amber,
    borderRadius: 22,
    overflow: 'hidden',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
    gap: 12,
  },
  brandTopRule: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: 2, backgroundColor: HV.amber,
  },
  brandInner: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 56,   // clears 48px menu button + 8px gap
  },
  brandLogoSection: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  logoMark: {
    width: 46, height: 46, borderRadius: 14,
    backgroundColor: HV.amberSoft,
    borderWidth: 1.5, borderColor: HV.amber + '66',
    alignItems: 'center', justifyContent: 'center',
  },
  logoMarkBee: { fontSize: 26 },
  logoTextCol: { gap: 2 },
  logoNameRow: { flexDirection: 'row', alignItems: 'baseline' },
  logoHive: {
    fontSize: 24, fontWeight: '900', color: HV.amber,
    letterSpacing: -0.5,
    textShadowColor: HV.amber,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 14,
  },
  logoNews: {
    fontSize: 24, fontWeight: '200', color: HV.cream, letterSpacing: -0.5,
  },
  logoRule: {
    height: 2, width: 44, borderRadius: 1, backgroundColor: HV.amber,
  },
  datePill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: HV.surface3,
    borderWidth: 1, borderColor: HV.border,
    borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6,
  },
  dateTxt: { color: HV.dim, fontSize: 10, fontWeight: '600' },

  // Greeting row
  greetRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1, borderTopColor: HV.border,
  },
  greetTxt: { color: HV.dim, fontSize: 13, fontWeight: '500' },
  greetName: { color: HV.cream, fontWeight: '800' },
  greetEmoji: { fontSize: 14 },
  greetBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: HV.amberSoft,
    borderWidth: 1, borderColor: HV.amberDim,
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4,
  },
  greetBadgeDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: HV.amber },
  greetBadgeTxt: { color: HV.amber, fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },

  // ── Ticker ─────────────────────────────────────────────────────────────────
  ticker: {
    height: 38, borderRadius: 12, overflow: 'hidden',
    flexDirection: 'row',
    borderWidth: 1, borderColor: HV.border,
    backgroundColor: HV.surface,
  },
  tickerBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, backgroundColor: HV.red,
  },
  tickerDot: {
    width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff',
  },
  tickerBadgeTxt: { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 1.2 },
  tickerTrack: {
    flex: 1, justifyContent: 'center', overflow: 'hidden', paddingLeft: 12,
  },
  tickerTxt: { color: HV.muted, fontSize: 12, letterSpacing: 0.2, width: 2600 },

  // ── Action strip ───────────────────────────────────────────────────────────
  actionStrip: { gap: 10, paddingHorizontal: 2 },
  actionChip: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.border,
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11,
    minWidth: 150,
  },
  actionChipIcon: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: HV.amberSoft,
    borderWidth: 1, borderColor: HV.amberDim,
    alignItems: 'center', justifyContent: 'center',
  },
  actionChipText: { flex: 1 },
  actionChipLabel: { color: HV.cream, fontSize: 13, fontWeight: '800' },
  actionChipSub:   { color: HV.dimmer, fontSize: 11, marginTop: 1 },

  // ── Hero card ──────────────────────────────────────────────────────────────
  heroCard: {
    backgroundColor: HV.surface2,
    borderWidth: 1, borderColor: HV.borderHi,
    borderTopWidth: 2, borderTopColor: HV.amber,
    borderRadius: 24, overflow: 'hidden',
    padding: 20, gap: 12,
  },
  heroTopRule: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: 2, backgroundColor: HV.amber,
  },
  heroHeaderRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginTop: 2,
  },
  heroBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 20, backgroundColor: HV.amberSoft,
    borderWidth: 1, borderColor: HV.amberDim,
  },
  heroBadgeBreaking: {
    backgroundColor: 'rgba(255,59,92,0.12)',
    borderColor: 'rgba(255,59,92,0.40)',
  },
  heroBadgePulse: {
    width: 6, height: 6, borderRadius: 3, backgroundColor: HV.red,
  },
  heroBadgeTxt: { color: HV.amber, fontSize: 10, fontWeight: '900', letterSpacing: 0.8 },
  heroBadgeTxtBreaking: { color: '#FF6B82' },
  heroCatPill: {
    backgroundColor: HV.surface3,
    borderWidth: 1, borderColor: HV.border,
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4,
  },
  heroCatTxt: { color: HV.dim, fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },
  heroTitle: {
    color: HV.cream, fontSize: 22, lineHeight: 30,
    fontWeight: '900', letterSpacing: -0.4,
  },
  heroExcerpt: { color: HV.dim, fontSize: 13, lineHeight: 21 },
  heroFooter: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 14, borderTopWidth: 1, borderTopColor: HV.border,
  },
  heroAuthorRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  heroAuthorAvatar: {
    width: 30, height: 30, borderRadius: 9,
    backgroundColor: HV.amberSoft,
    borderWidth: 1, borderColor: HV.amberDim,
    alignItems: 'center', justifyContent: 'center',
  },
  heroAuthorInitial: { color: HV.amber, fontSize: 13, fontWeight: '900' },
  heroAuthorName: { color: HV.muted, fontSize: 12, fontWeight: '700' },
  heroAuthorTime: { color: HV.dimmer, fontSize: 10, marginTop: 1 },
  heroReadBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: HV.amber,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 9,
    shadowColor: HV.amber, shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25, shadowRadius: 8, elevation: 4,
  },
  heroReadBtnTxt: { color: HV.bg, fontSize: 12, fontWeight: '900' },

  // ── Search ─────────────────────────────────────────────────────────────────
  searchWrap: {
    borderRadius: 14, overflow: 'hidden',
    borderWidth: 1, borderColor: HV.border,
    backgroundColor: HV.surface,
  },

  // ── Live section ───────────────────────────────────────────────────────────
  liveSection: { gap: 12 },
  liveSectionHead: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  liveHeadLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  livePulseWrap: {
    width: 16, height: 16, alignItems: 'center', justifyContent: 'center',
  },
  livePulseDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: HV.red, position: 'absolute',
  },
  livePulseRing: {
    width: 16, height: 16, borderRadius: 8,
    borderWidth: 1.5, borderColor: HV.red + '55',
    position: 'absolute',
  },
  liveSectionTitle: { color: HV.cream, fontSize: 15, fontWeight: '900' },
  liveCountBadge: {
    backgroundColor: HV.red + '18', borderWidth: 1, borderColor: HV.red + '44',
    borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2,
  },
  liveCountTxt: { color: HV.red, fontSize: 10, fontWeight: '900' },
  liveTimeTxt: { color: HV.dimmer, fontSize: 10, fontWeight: '500' },

  liveRow: { gap: 10, paddingRight: 4 },
  liveCard: {
    width: 188,
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.border,
    borderTopWidth: 2, borderTopColor: HV.red + '88',
    borderRadius: 16,
    padding: 14, gap: 7, overflow: 'hidden',
  },
  liveCardTopRule: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: 2, backgroundColor: HV.red,
  },
  liveCardNum: {
    backgroundColor: HV.red + '18',
    borderWidth: 1, borderColor: HV.red + '33',
    borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  liveCardNumTxt: { color: HV.red, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  liveCardCat: { color: HV.amber, fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginTop: 2 },
  liveCardTitle: { color: HV.cream, fontSize: 13, fontWeight: '700', lineHeight: 18 },
  liveCardFooter: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  liveCardDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: HV.red },
  liveCardMeta: { color: HV.dimmer, fontSize: 10, fontWeight: '600' },

  // ── Ad banner ──────────────────────────────────────────────────────────────
  adWrap: {
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.border,
    borderRadius: 16, overflow: 'hidden',
  },
  adLabelRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 14, paddingTop: 10, paddingBottom: 4,
  },
  adLabelBar: { width: 3, height: 14, borderRadius: 2, backgroundColor: HV.amber },
  adLabelTxt: { color: HV.dimmer, fontSize: 9, fontWeight: '900', letterSpacing: 2 },

  // ── Section label ──────────────────────────────────────────────────────────
  sectionLabelRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  sectionLabelBar: { width: 4, height: 22, borderRadius: 2 },
  sectionLabelTxt: {
    color: HV.cream, fontSize: 17, fontWeight: '900', letterSpacing: -0.3, flex: 1,
  },
  sectionLabelCount: {
    backgroundColor: HV.amberSoft, borderWidth: 1, borderColor: HV.amberDim,
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3,
  },
  sectionLabelCountTxt: { color: HV.amber, fontSize: 11, fontWeight: '800' },
});