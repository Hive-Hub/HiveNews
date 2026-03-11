import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  FlatList,
  Animated,
  Platform,
} from 'react-native';

const { width: W, height: H } = Dimensions.get('window');

// ─── NEWS DATA ─────────────────────────────────────────────────────────────────

const NEWS = [
  {
    id: '1',
    category: 'TECHNOLOGY',
    tag: '🔥 Trending',
    headline: 'OpenAI Unveils GPT-5 With Real-Time Reasoning & Vision',
    summary:
      'The latest model can process video streams, write full codebases autonomously, and reason through multi-step problems with near-human accuracy. Developers are calling it a paradigm shift.',
    author: 'Sarah Chen',
    time: '2 min ago',
    readTime: '4 min read',
    likes: '12.4K',
    comments: '3.2K',
    color1: '#0A0A14',
    color2: '#0D1F3C',
    accent: '#4FC3F7',
    emoji: '🤖',
  },
  {
    id: '2',
    category: 'WORLD',
    tag: '🌍 Breaking',
    headline: 'Historic Climate Agreement Signed by 140 Nations in Geneva',
    summary:
      'World leaders commit to net-zero emissions by 2040 in what analysts are calling the most ambitious environmental accord in history, backed by $2 trillion in green infrastructure funding.',
    author: 'James Okafor',
    time: '18 min ago',
    readTime: '6 min read',
    likes: '28.1K',
    comments: '9.7K',
    color1: '#071A0F',
    color2: '#0A2E1A',
    accent: '#69F0AE',
    emoji: '🌿',
  },
  {
    id: '3',
    category: 'FINANCE',
    tag: '📈 Markets',
    headline: 'Bitcoin Crosses $150K as Institutional Demand Surges',
    summary:
      'The flagship cryptocurrency hit a new all-time high after BlackRock, Fidelity and JPMorgan collectively added $40B in BTC to their balance sheets within a single week.',
    author: 'Priya Nair',
    time: '35 min ago',
    readTime: '3 min read',
    likes: '45.6K',
    comments: '14.2K',
    color1: '#140A00',
    color2: '#2E1A00',
    accent: '#FFB300',
    emoji: '₿',
  },
  {
    id: '4',
    category: 'SCIENCE',
    tag: '🚀 Discovery',
    headline: 'NASA Confirms Liquid Ocean Beneath Europa\'s Icy Shell',
    summary:
      'A breakthrough in planetary science: the Europa Clipper mission sends back data confirming a vast saltwater ocean 30km below the surface — dramatically boosting hopes for extraterrestrial life.',
    author: 'Dr. Lena Vogel',
    time: '1 hr ago',
    readTime: '7 min read',
    likes: '67.3K',
    comments: '22.5K',
    color1: '#080D1A',
    color2: '#0C1F3A',
    accent: '#CE93D8',
    emoji: '🪐',
  },
  {
    id: '5',
    category: 'HEALTH',
    tag: '💊 Research',
    headline: 'Trial Drug Reverses Alzheimer\'s Symptoms in 73% of Patients',
    summary:
      'A Phase 3 clinical trial published in The Lancet reveals that a new mRNA-based therapy restored cognitive function in a majority of participants over 18 months, with minimal side effects.',
    author: 'Dr. Marcus Webb',
    time: '2 hr ago',
    readTime: '5 min read',
    likes: '91.2K',
    comments: '31.4K',
    color1: '#0F0A12',
    color2: '#1E0A2E',
    accent: '#F48FB1',
    emoji: '🧠',
  },
  {
    id: '6',
    category: 'SPORTS',
    tag: '⚽ Live',
    headline: 'Mbappe Scores Hat-Trick as Real Madrid Wins Champions League',
    summary:
      'In a stunning final at Wembley, Kylian Mbappé delivered a masterclass performance against Manchester City, cementing his status as the best player on the planet.',
    author: 'Carlos Ruiz',
    time: '3 hr ago',
    readTime: '4 min read',
    likes: '134K',
    comments: '58K',
    color1: '#0F0C00',
    color2: '#1E1800',
    accent: '#FFF176',
    emoji: '⚽',
  },
];

// ─── PROGRESS BAR ──────────────────────────────────────────────────────────────

function ProgressDots({ total, current }) {
  return (
    <View style={styles.dotsRow}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            {
              backgroundColor: i === current ? '#FFFFFF' : 'rgba(255,255,255,0.25)',
              width: i === current ? 20 : 6,
            },
          ]}
        />
      ))}
    </View>
  );
}

// ─── CATEGORY PILL ─────────────────────────────────────────────────────────────

function CategoryPill({ label, accent }) {
  return (
    <View style={[styles.categoryPill, { borderColor: accent }]}>
      <Text style={[styles.categoryText, { color: accent }]}>{label}</Text>
    </View>
  );
}

// ─── NEWS CARD ─────────────────────────────────────────────────────────────────

function NewsCard({ item, index, scrollY }) {
  const inputRange = [(index - 1) * H, index * H, (index + 1) * H];

  const scale = scrollY.interpolate({
    inputRange,
    outputRange: [0.94, 1, 0.94],
    extrapolate: 'clamp',
  });

  const opacity = scrollY.interpolate({
    inputRange,
    outputRange: [0.4, 1, 0.4],
    extrapolate: 'clamp',
  });

  const translateY = scrollY.interpolate({
    inputRange,
    outputRange: [30, 0, -30],
    extrapolate: 'clamp',
  });

  // Newspaper fold line animation
  const foldOpacity = scrollY.interpolate({
    inputRange: [(index - 0.5) * H, index * H, (index + 0.5) * H],
    outputRange: [1, 0, 1],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      style={[
        styles.card,
        {
          transform: [{ scale }, { translateY }],
          opacity,
        },
      ]}
    >
      {/* Background gradient layers */}
      <View style={[styles.cardBg, { backgroundColor: item.color1 }]} />
      <View style={[styles.cardBgGradient, { backgroundColor: item.color2 }]} />

      {/* Newspaper texture lines */}
      <View style={styles.textureLines} pointerEvents="none">
        {Array.from({ length: 18 }).map((_, i) => (
          <View key={i} style={styles.textureLine} />
        ))}
      </View>

      {/* Fold crease line (animates on swipe) */}
      <Animated.View style={[styles.foldLine, { opacity: foldOpacity }]} />

      {/* Giant background emoji */}
      <Text style={styles.bgEmoji}>{item.emoji}</Text>

      {/* Top: Tag + Category */}
      <SafeAreaView style={styles.cardInner}>
        <View style={styles.topRow}>
          <View style={[styles.tagPill, { backgroundColor: item.accent + '22', borderColor: item.accent + '55' }]}>
            <Text style={[styles.tagText, { color: item.accent }]}>{item.tag}</Text>
          </View>
          <CategoryPill label={item.category} accent={item.accent} />
        </View>

        {/* Spacer */}
        <View style={{ flex: 1 }} />

        {/* Main content block */}
        <View style={styles.contentBlock}>
          {/* Accent top rule */}
          <View style={[styles.rule, { backgroundColor: item.accent }]} />

          {/* Headline */}
          <Text style={styles.headline}>{item.headline}</Text>

          {/* Summary */}
          <Text style={styles.summary}>{item.summary}</Text>

          {/* Meta row */}
          <View style={styles.metaRow}>
            <View style={styles.authorBlock}>
              <View style={[styles.authorDot, { backgroundColor: item.accent }]} />
              <Text style={styles.authorText}>{item.author}</Text>
              <Text style={styles.dot2}>·</Text>
              <Text style={styles.timeText}>{item.time}</Text>
            </View>
            <View style={[styles.readTimePill, { borderColor: item.accent + '44' }]}>
              <Text style={[styles.readTimeText, { color: item.accent }]}>{item.readTime}</Text>
            </View>
          </View>

          {/* Action bar */}
          <View style={[styles.actionBar, { borderTopColor: item.accent + '22' }]}>
            <TouchableOpacity style={styles.actionBtn}>
              <Text style={styles.actionIcon}>♥</Text>
              <Text style={styles.actionCount}>{item.likes}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <Text style={styles.actionIcon}>💬</Text>
              <Text style={styles.actionCount}>{item.comments}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <Text style={styles.actionIcon}>↗</Text>
              <Text style={styles.actionCount}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.readMoreBtn, { backgroundColor: item.accent }]}>
              <Text style={styles.readMoreText}>Read More</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Animated.View>
  );
}

// ─── TOP NAV ───────────────────────────────────────────────────────────────────

function TopNav({ current, total }) {
  return (
    <SafeAreaView style={styles.topNav} pointerEvents="none">
      <View style={styles.topNavInner}>
        <Text style={styles.appName}>📰 NEWSREEL</Text>
        <ProgressDots total={total} current={current} />
        <Text style={styles.counterText}>{current + 1}/{total}</Text>
      </View>
    </SafeAreaView>
  );
}

// ─── APP ───────────────────────────────────────────────────────────────────────

export default function App() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollY = useRef(new Animated.Value(0)).current;

  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { useNativeDriver: true }
  );

  const onMomentumScrollEnd = useCallback((e) => {
    const index = Math.round(e.nativeEvent.contentOffset.y / H);
    setCurrentIndex(index);
  }, []);

  const renderItem = useCallback(({ item, index }) => (
    <NewsCard item={item} index={index} scrollY={scrollY} />
  ), [scrollY]);

  const getItemLayout = useCallback((_, index) => ({
    length: H,
    offset: H * index,
    index,
  }), []);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      <Animated.FlatList
        data={NEWS}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        snapToInterval={H}
        snapToAlignment="start"
        decelerationRate={Platform.OS === 'ios' ? 'fast' : 0.98}
        disableIntervalMomentum={true}
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        onMomentumScrollEnd={onMomentumScrollEnd}
        scrollEventThrottle={16}
        pagingEnabled={Platform.OS !== 'android'}
        bounces={false}
        style={styles.list}
      />

      <TopNav current={currentIndex} total={NEWS.length} />

      {/* Swipe hint on first card */}
      {currentIndex === 0 && (
        <View style={styles.swipeHint} pointerEvents="none">
          <Text style={styles.swipeHintText}>swipe up for next story</Text>
          <Text style={styles.swipeArrow}>↑</Text>
        </View>
      )}
    </View>
  );
}

// ─── STYLES ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  list: { flex: 1 },

  // Card
  card: {
    width: W,
    height: H,
    overflow: 'hidden',
  },
  cardBg: {
    ...StyleSheet.absoluteFillObject,
  },
  cardBgGradient: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.7,
    top: '40%',
  },

  // Newspaper texture
  textureLines: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.03,
    paddingTop: 80,
    gap: 0,
  },
  textureLine: {
    height: 1,
    backgroundColor: '#FFFFFF',
    marginVertical: 13,
    marginHorizontal: 24,
  },

  // Fold crease
  foldLine: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },

  // BG emoji
  bgEmoji: {
    position: 'absolute',
    right: -10,
    top: H * 0.12,
    fontSize: 180,
    opacity: 0.08,
  },

  // Card inner
  cardInner: {
    flex: 1,
    paddingHorizontal: 22,
  },

  // Top row
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  tagPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  categoryPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },

  // Content block
  contentBlock: {
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 20,
    padding: 22,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  rule: {
    height: 3,
    width: 48,
    borderRadius: 2,
    marginBottom: 16,
  },
  headline: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 31,
    letterSpacing: -0.4,
    marginBottom: 14,
  },
  summary: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '400',
    marginBottom: 16,
  },

  // Meta
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  authorBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  authorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 7,
  },
  authorText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '600',
  },
  dot2: {
    color: 'rgba(255,255,255,0.3)',
    marginHorizontal: 5,
  },
  timeText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
  },
  readTimePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
  },
  readTimeText: {
    fontSize: 11,
    fontWeight: '700',
  },

  // Action bar
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 14,
    borderTopWidth: 1,
    gap: 6,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  actionIcon: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
  },
  actionCount: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    fontWeight: '600',
  },
  readMoreBtn: {
    marginLeft: 'auto',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
  },
  readMoreText: {
    color: '#000',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.3,
  },

  // Top nav overlay
  topNav: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  topNavInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 10,
  },
  appName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  counterText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    fontWeight: '600',
  },

  // Progress dots
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFF',
    transition: 'width 0.3s',
  },

  // Swipe hint
  swipeHint: {
    position: 'absolute',
    bottom: 52,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  swipeHintText: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  swipeArrow: {
    color: 'rgba(255,255,255,0.25)',
    fontSize: 18,
  },
});