import React, { useRef, useEffect } from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Linking,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/Header';
import SearchInput from '../components/SearchInput';
import CategoryTabs from '../components/CategoryTabs';
import EmptyState from '../components/EmptyState';
import useGithubRepos from '../hooks/useGithubRepos';
import { palette, shadow } from '../theme/palette';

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
  sky:       '#38BDF8',
  green:     '#34D399',
};

// ─── LANGUAGE COLOUR MAP ──────────────────────────────────────────────────────
const LANG_COLORS = {
  JavaScript: '#F7DF1E',
  TypeScript: '#3178C6',
  Python:     '#3572A5',
  Dart:       '#00B4AB',
  Swift:      '#F05138',
  Kotlin:     '#A97BFF',
  Java:       '#B07219',
  Go:         '#00ADD8',
  Rust:       '#DEA584',
  C:          '#555555',
  'C++':      '#F34B7D',
  'C#':       '#178600',
  Ruby:       '#CC342D',
  Shell:      '#89E051',
};

function langColor(lang) {
  return LANG_COLORS[lang] || HV.amber;
}

// ─── ANIMATED REPO CARD ───────────────────────────────────────────────────────
function RepoCard({ item, index, onPress }) {
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const color     = langColor(item.language);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 380, delay: index * 55, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 7,   delay: index * 55, useNativeDriver: true }),
    ]).start();
  }, []);

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.97, duration: 80, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1,    friction: 4,   useNativeDriver: true }),
    ]).start();
    onPress(item);
  };

  return (
    <Animated.View style={{
      opacity: fadeAnim,
      transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
    }}>
      <Pressable style={s.card} onPress={handlePress}>
        {/* Left color accent bar */}
        <View style={[s.cardBar, { backgroundColor: color }]} />

        <View style={s.cardInner}>
          {/* Top row — name + external link icon */}
          <View style={s.cardTopRow}>
            <View style={s.nameRow}>
              <MaterialCommunityIcons name="source-repository" size={15} color={HV.amber} />
              <Text style={s.repoName} numberOfLines={1}>{item.name}</Text>
            </View>
            <View style={s.externalIcon}>
              <MaterialCommunityIcons name="open-in-new" size={13} color={HV.dimmer} />
            </View>
          </View>

          {/* Description */}
          <Text style={s.description} numberOfLines={2}>
            {item.description || 'No description provided.'}
          </Text>

          {/* Footer row */}
          <View style={s.cardFooter}>
            {/* Language pill */}
            <View style={[s.langPill, { borderColor: color + '44', backgroundColor: color + '12' }]}>
              <View style={[s.langDot, { backgroundColor: color }]} />
              <Text style={[s.langTxt, { color }]}>{item.language || 'Code'}</Text>
            </View>

            {/* Stars */}
            <View style={s.starsWrap}>
              <MaterialCommunityIcons name="star-four-points" size={12} color={HV.amber} />
              <Text style={s.starsTxt}>{item.stars ?? 0}</Text>
            </View>

            {/* Forks if available */}
            {item.forks !== undefined && (
              <View style={s.forksWrap}>
                <MaterialCommunityIcons name="source-branch" size={12} color={HV.dim} />
                <Text style={s.forksTxt}>{item.forks}</Text>
              </View>
            )}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── SCREEN HEADER ────────────────────────────────────────────────────────────
function ScreenHeader() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 7,   useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[s.screenHeader, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      {/* Top accent bar */}
      <View style={s.headerAccentBar} />

      <View style={s.headerTopRow}>
        {/* Logo mark */}
        <View style={s.headerLogoMark}>
          <Text style={s.headerLogoBee}>🐝</Text>
        </View>

        <View style={s.headerTextBlock}>
          <View style={s.headerTitleRow}>
            <Text style={s.headerTitle}>GitHub</Text>
            <Text style={s.headerTitleDim}> Repos</Text>
          </View>
          <Text style={s.headerSub}>Browse project repositories from Firestore</Text>
        </View>

        {/* Live badge */}
        <View style={s.liveBadge}>
          <View style={s.liveDot} />
          <Text style={s.liveTxt}>Live</Text>
        </View>
      </View>
    </Animated.View>
  );
}

// ─── LOADING STATE ────────────────────────────────────────────────────────────
function LoadingCards() {
  return (
    <View style={s.loadingWrap}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={[s.shimmerCard, { opacity: 1 - i * 0.25 }]}>
          <View style={s.shimmerBar} />
          <View style={s.shimmerInner}>
            <View style={s.shimmerTitle} />
            <View style={s.shimmerLine} />
            <View style={[s.shimmerLine, { width: '60%' }]} />
            <View style={s.shimmerFooter}>
              <View style={s.shimmerPill} />
              <View style={s.shimmerStar} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

// ─── MAIN SCREEN ─────────────────────────────────────────────────────────────
export default function GithubReposScreen() {
  const {
    repos, isLoading, isRefreshing, errorMessage,
    categories, selectedCategory, searchQuery,
    search, setCategory, refresh,
  } = useGithubRepos();

  const openRepo = async (repo) => {
    const url = repo.url || repo.htmlUrl;
    if (!url) return;
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) await Linking.openURL(url);
  };

  return (
    <SafeAreaView style={s.safe}>
      <FlatList
        data={repos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor={HV.amber}
            colors={[HV.amber]}
          />
        }
        ListHeaderComponent={
          <View style={s.headerWrap}>
            <ScreenHeader />

            {/* Search */}
            <View style={s.searchWrap}>
              <SearchInput value={searchQuery} onChangeText={search} />
            </View>

            {/* Category tabs */}
            <CategoryTabs items={categories} active={selectedCategory} onSelect={setCategory} />

            {/* Stats row */}
            {!isLoading && repos.length > 0 && (
              <View style={s.statsRow}>
                <View style={s.statItem}>
                  <Text style={s.statNum}>{repos.length}</Text>
                  <Text style={s.statLbl}>Repos</Text>
                </View>
                <View style={s.statDivider} />
                <View style={s.statItem}>
                  <Text style={s.statNum}>
                    {repos.reduce((acc, r) => acc + (r.stars ?? 0), 0)}
                  </Text>
                  <Text style={s.statLbl}>Total Stars</Text>
                </View>
                <View style={s.statDivider} />
                <View style={s.statItem}>
                  <Text style={s.statNum}>
                    {new Set(repos.map(r => r.language).filter(Boolean)).size}
                  </Text>
                  <Text style={s.statLbl}>Languages</Text>
                </View>
              </View>
            )}

            {/* Section label */}
            <View style={s.sectionRow}>
              <View style={s.sectionBar} />
              <Text style={s.sectionTitle}>
                {selectedCategory === 'All' ? 'All Repositories' : selectedCategory}
              </Text>
            </View>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={
          isLoading
            ? <LoadingCards />
            : (
              <EmptyState
                title={errorMessage ? 'Unable to load repositories' : 'No repositories found'}
                description={errorMessage || 'Try changing your search or category filter.'}
              />
            )
        }
        renderItem={({ item, index }) => (
          <RepoCard item={item} index={index} onPress={openRepo} />
        )}
      />
    </SafeAreaView>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: HV.bg },
  list: { padding: 16, paddingBottom: 36, flexGrow: 1 },
  headerWrap: { gap: 14, marginBottom: 10 },

  // ── Screen header ──────────────────────────────────────────────────────────
  screenHeader: {
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.border,
    borderRadius: 20, overflow: 'hidden',
    padding: 16,
    borderTopWidth: 2, borderTopColor: HV.amber + '88',
  },
  headerAccentBar: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: 2, backgroundColor: HV.amber,
  },
  headerTopRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  headerLogoMark: {
    width: 44, height: 44, borderRadius: 13,
    backgroundColor: HV.amberSoft,
    borderWidth: 1.5, borderColor: HV.amber + '55',
    alignItems: 'center', justifyContent: 'center',
  },
  headerLogoBee: { fontSize: 24 },
  headerTextBlock: { flex: 1 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'baseline' },
  headerTitle: {
    fontSize: 20, fontWeight: '900', color: HV.amber, letterSpacing: -0.3,
  },
  headerTitleDim: {
    fontSize: 20, fontWeight: '300', color: HV.cream, letterSpacing: -0.3,
  },
  headerSub: { color: HV.dim, fontSize: 12, marginTop: 3, fontWeight: '500' },
  liveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: HV.amberSoft, borderWidth: 1, borderColor: HV.amberDim,
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5,
  },
  liveDot: {
    width: 6, height: 6, borderRadius: 3, backgroundColor: HV.amber,
  },
  liveTxt: { color: HV.amber, fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },

  // ── Search ─────────────────────────────────────────────────────────────────
  searchWrap: {
    borderRadius: 14, overflow: 'hidden',
    borderWidth: 1, borderColor: HV.border,
    backgroundColor: HV.surface,
  },

  // ── Stats row ──────────────────────────────────────────────────────────────
  statsRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.border,
    borderRadius: 16, paddingVertical: 14, paddingHorizontal: 8,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 3 },
  statNum: { color: HV.amber, fontSize: 18, fontWeight: '900' },
  statLbl: { color: HV.dimmer, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  statDivider: { width: 1, height: 32, backgroundColor: HV.border },

  // ── Section label ──────────────────────────────────────────────────────────
  sectionRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  sectionBar: { width: 4, height: 20, borderRadius: 2, backgroundColor: HV.amber },
  sectionTitle: { color: HV.cream, fontSize: 15, fontWeight: '900' },

  // ── Repo card ──────────────────────────────────────────────────────────────
  card: {
    flexDirection: 'row',
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.border,
    borderRadius: 18, overflow: 'hidden',
  },
  cardBar: { width: 3 },
  cardInner: { flex: 1, padding: 14, gap: 8 },
  cardTopRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 },
  repoName: {
    color: HV.cream, fontSize: 15, fontWeight: '800',
    flex: 1, letterSpacing: -0.2,
  },
  externalIcon: {
    width: 26, height: 26, borderRadius: 7,
    backgroundColor: HV.surface2,
    borderWidth: 1, borderColor: HV.border,
    alignItems: 'center', justifyContent: 'center',
  },
  description: {
    color: HV.dim, fontSize: 13, lineHeight: 19, fontWeight: '400',
  },
  cardFooter: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingTop: 10, borderTopWidth: 1, borderTopColor: HV.border,
    flexWrap: 'wrap',
  },

  // Language pill
  langPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    borderWidth: 1, borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  langDot: { width: 7, height: 7, borderRadius: 4 },
  langTxt: { fontSize: 11, fontWeight: '800', letterSpacing: 0.3 },

  // Stars
  starsWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: HV.amberSoft, borderWidth: 1, borderColor: HV.amberDim,
    borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4,
  },
  starsTxt: { color: HV.amber, fontSize: 11, fontWeight: '800' },

  // Forks
  forksWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: HV.surface2, borderWidth: 1, borderColor: HV.border,
    borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4,
  },
  forksTxt: { color: HV.dim, fontSize: 11, fontWeight: '700' },

  // ── Loading shimmer ────────────────────────────────────────────────────────
  loadingWrap: { gap: 12, marginTop: 8 },
  shimmerCard: {
    flexDirection: 'row',
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.border,
    borderRadius: 18, overflow: 'hidden',
  },
  shimmerBar: { width: 3, backgroundColor: HV.borderHi },
  shimmerInner: { flex: 1, padding: 14, gap: 10 },
  shimmerTitle: {
    height: 14, width: '65%', borderRadius: 7,
    backgroundColor: HV.borderHi,
  },
  shimmerLine: {
    height: 11, width: '90%', borderRadius: 6,
    backgroundColor: HV.border,
  },
  shimmerFooter: {
    flexDirection: 'row', gap: 8, marginTop: 2,
    paddingTop: 10, borderTopWidth: 1, borderTopColor: HV.border,
  },
  shimmerPill: {
    height: 22, width: 72, borderRadius: 11,
    backgroundColor: HV.border,
  },
  shimmerStar: {
    height: 22, width: 50, borderRadius: 11,
    backgroundColor: HV.amberSoft,
    borderWidth: 1, borderColor: HV.amberDim,
  },
});