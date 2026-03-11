import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/Header';
import CustomButton from '../components/CustomButton';
import SearchInput from '../components/SearchInput';
import CategoryTabs from '../components/CategoryTabs';
import EmptyState from '../components/EmptyState';
import useAiTools from '../hooks/useAiTools';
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
  sky:       '#34D399',
  violet:    '#4ADE80',
  green:     '#34D399',
};

// ─── CATEGORY → ACCENT COLOR MAP ─────────────────────────────────────────────
const CAT_COLORS = {
  'Writing':       '#22C55E',
  'Image':         '#4ADE80',
  'Code':          '#34D399',
  'Audio':         '#10B981',
  'Video':         '#16A34A',
  'Research':      '#86EFAC',
  'Productivity':  '#15803D',
  'Chat':          '#4ADE80',
  'Search':        '#22C55E',
  'General':       '#22C55E',
  'All':           '#22C55E',
};

function catColor(cat) {
  return CAT_COLORS[cat] || HV.amber;
}

// ─── ANIMATED TOOL CARD ───────────────────────────────────────────────────────
function ToolCard({ item, index, onPress }) {
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const color     = catColor(item.category);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 360, delay: index * 50, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 7,   delay: index * 50, useNativeDriver: true }),
    ]).start();
  }, []);

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.97, duration: 80, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1,    friction: 4,  useNativeDriver: true }),
    ]).start();
    onPress(item.url);
  };

  return (
    <Animated.View style={{
      opacity: fadeAnim,
      transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
    }}>
      <Pressable style={s.card} onPress={handlePress}>
        {/* Left accent bar */}
        <View style={[s.cardBar, { backgroundColor: color }]} />

        <View style={s.cardInner}>
          {/* Top row */}
          <View style={s.cardTopRow}>
            {/* Icon bubble */}
            <View style={[s.iconBubble, { backgroundColor: color + '18', borderColor: color + '44' }]}>
              <MaterialCommunityIcons name="robot-outline" size={18} color={color} />
            </View>

            <Text style={s.toolName} numberOfLines={1}>{item.name}</Text>

            {/* External open button */}
            <TouchableOpacity style={[s.openBtn, { borderColor: color + '44', backgroundColor: color + '12' }]} onPress={handlePress}>
              <MaterialCommunityIcons name="arrow-top-right" size={13} color={color} />
              <Text style={[s.openBtnTxt, { color }]}>Open</Text>
            </TouchableOpacity>
          </View>

          {/* Description */}
          <Text style={s.description} numberOfLines={2}>
            {item.description || 'No description available.'}
          </Text>

          {/* Footer */}
          <View style={s.cardFooter}>
            <View style={[s.catChip, { borderColor: color + '44', backgroundColor: color + '10' }]}>
              <MaterialCommunityIcons name="shape-outline" size={11} color={color} />
              <Text style={[s.catChipTxt, { color }]}>{item.category || 'General'}</Text>
            </View>

            {item.isFree !== undefined && (
              <View style={[s.freeBadge, item.isFree ? s.freeBadgeOn : s.freeBadgeOff]}>
                <Text style={[s.freeBadgeTxt, item.isFree ? s.freeBadgeTxtOn : s.freeBadgeTxtOff]}>
                  {item.isFree ? 'Free' : 'Paid'}
                </Text>
              </View>
            )}

            {item.rating !== undefined && (
              <View style={s.ratingWrap}>
                <MaterialCommunityIcons name="star-four-points" size={11} color={HV.amber} />
                <Text style={s.ratingTxt}>{item.rating}</Text>
              </View>
            )}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── SCREEN HEADER ────────────────────────────────────────────────────────────
function ScreenHeader({ onSubmit }) {
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-14)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 7,   useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[s.screenHeader, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <View style={s.headerTopBar} />

      <View style={s.headerTopRow}>
        {/* Logo */}
        <View style={s.headerLogoMark}>
          <Text style={s.headerLogoBee}>🐝</Text>
        </View>
        <View style={s.headerTextBlock}>
          <View style={s.headerTitleRow}>
            <Text style={s.headerTitleAmber}>AI</Text>
            <Text style={s.headerTitleCream}> Tools Hub</Text>
          </View>
          <Text style={s.headerSub}>Discover and open useful AI tools</Text>
        </View>

        {/* Submit button */}
        <TouchableOpacity style={s.submitBtn} onPress={onSubmit} activeOpacity={0.8}>
          <MaterialCommunityIcons name="plus" size={15} color={HV.bg} />
          <Text style={s.submitBtnTxt}>Submit</Text>
        </TouchableOpacity>
      </View>

      {/* Decorative category color strip */}
      <View style={s.colorStrip}>
        {Object.values(CAT_COLORS).slice(0, 8).map((c, i) => (
          <View key={i} style={[s.colorStripDot, { backgroundColor: c }]} />
        ))}
      </View>
    </Animated.View>
  );
}

// ─── STATS ROW ────────────────────────────────────────────────────────────────
function StatsRow({ total, filtered: filteredCount, categories }) {
  return (
    <View style={s.statsRow}>
      <View style={s.statItem}>
        <Text style={s.statNum}>{total}</Text>
        <Text style={s.statLbl}>Total Tools</Text>
      </View>
      <View style={s.statDivider} />
      <View style={s.statItem}>
        <Text style={s.statNum}>{filteredCount}</Text>
        <Text style={s.statLbl}>Showing</Text>
      </View>
      <View style={s.statDivider} />
      <View style={s.statItem}>
        <Text style={s.statNum}>{categories.length - 1}</Text>
        <Text style={s.statLbl}>Categories</Text>
      </View>
    </View>
  );
}

// ─── SHIMMER LOADING ─────────────────────────────────────────────────────────
function ShimmerCards() {
  return (
    <View style={s.shimmerWrap}>
      {[0, 1, 2, 3].map((i) => (
        <View key={i} style={[s.shimmerCard, { opacity: 1 - i * 0.2 }]}>
          <View style={s.shimmerBar} />
          <View style={s.shimmerInner}>
            <View style={s.shimmerTopRow}>
              <View style={s.shimmerIcon} />
              <View style={s.shimmerTitle} />
            </View>
            <View style={s.shimmerLine} />
            <View style={[s.shimmerLine, { width: '55%' }]} />
            <View style={s.shimmerFooterRow}>
              <View style={s.shimmerChip} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

// ─── MAIN SCREEN ─────────────────────────────────────────────────────────────
export default function AiToolsScreen({ navigation }) {
  const [searchQuery,       setSearchQuery]       = useState('');
  const [selectedCategory,  setSelectedCategory]  = useState('All');
  const { tools, isLoading, errorMessage } = useAiTools();

  const categories = useMemo(() => {
    const set = new Set(tools.map((t) => t.category || 'General'));
    return ['All', ...Array.from(set).sort()];
  }, [tools]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tools.filter((tool) => {
      const catOk = selectedCategory === 'All' || tool.category === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return `${tool.name} ${tool.description} ${tool.category}`.toLowerCase().includes(q);
    });
  }, [tools, selectedCategory, searchQuery]);

  const openTool = async (url) => {
    if (!url) return;
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) await Linking.openURL(url);
  };

  return (
    <SafeAreaView style={s.safe}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={s.headerWrap}>
            {/* Screen header */}
            <ScreenHeader onSubmit={() => navigation.navigate('AiToolSubmission')} />

            {/* Search */}
            <View style={s.searchWrap}>
              <SearchInput value={searchQuery} onChangeText={setSearchQuery} />
            </View>

            {/* Category tabs */}
            <CategoryTabs items={categories} active={selectedCategory} onSelect={setSelectedCategory} />

            {/* Stats */}
            {!isLoading && tools.length > 0 && (
              <StatsRow total={tools.length} filtered={filtered.length} categories={categories} />
            )}

            {/* Section label */}
            <View style={s.sectionRow}>
              <View style={s.sectionBar} />
              <Text style={s.sectionTitle}>
                {selectedCategory === 'All' ? 'All AI Tools' : selectedCategory}
                {searchQuery ? `  ·  "${searchQuery}"` : ''}
              </Text>
            </View>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={
          isLoading
            ? <ShimmerCards />
            : (
              <EmptyState
                title={errorMessage ? 'Unable to load tools' : 'No tools found'}
                description={errorMessage || 'Try a different search or category.'}
              />
            )
        }
        renderItem={({ item, index }) => (
          <ToolCard item={item} index={index} onPress={openTool} />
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
    borderTopWidth: 2, borderTopColor: HV.amber + '88',
    borderRadius: 20, overflow: 'hidden',
    padding: 16, gap: 14,
  },
  headerTopBar: {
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
  headerTitleAmber: { fontSize: 20, fontWeight: '900', color: HV.amber, letterSpacing: -0.3 },
  headerTitleCream: { fontSize: 20, fontWeight: '300', color: HV.cream, letterSpacing: -0.3 },
  headerSub: { color: HV.dim, fontSize: 12, marginTop: 3, fontWeight: '500' },

  submitBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: HV.amber,
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8,
    shadowColor: HV.amber, shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25, shadowRadius: 8, elevation: 4,
  },
  submitBtnTxt: { color: HV.bg, fontSize: 12, fontWeight: '900' },

  // Color category strip
  colorStrip: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  colorStripDot: { width: 8, height: 8, borderRadius: 4 },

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
    borderRadius: 16, paddingVertical: 14,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 3 },
  statNum: { color: HV.amber, fontSize: 18, fontWeight: '900' },
  statLbl: { color: HV.dimmer, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  statDivider: { width: 1, height: 32, backgroundColor: HV.border },

  // ── Section label ──────────────────────────────────────────────────────────
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sectionBar: { width: 4, height: 20, borderRadius: 2, backgroundColor: HV.amber },
  sectionTitle: { color: HV.cream, fontSize: 15, fontWeight: '900', flex: 1 },

  // ── Tool card ──────────────────────────────────────────────────────────────
  card: {
    flexDirection: 'row',
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.border,
    borderRadius: 18, overflow: 'hidden',
  },
  cardBar: { width: 3 },
  cardInner: { flex: 1, padding: 14, gap: 9 },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBubble: {
    width: 36, height: 36, borderRadius: 10,
    borderWidth: 1, alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  toolName: {
    color: HV.cream, fontSize: 15, fontWeight: '800',
    flex: 1, letterSpacing: -0.2,
  },
  openBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderWidth: 1, borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  openBtnTxt: { fontSize: 11, fontWeight: '800' },

  description: {
    color: HV.dim, fontSize: 13, lineHeight: 19,
  },

  cardFooter: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingTop: 10, borderTopWidth: 1, borderTopColor: HV.border,
    flexWrap: 'wrap',
  },
  catChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    borderWidth: 1, borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  catChipTxt: { fontSize: 11, fontWeight: '800', letterSpacing: 0.2 },

  freeBadge: {
    paddingHorizontal: 9, paddingVertical: 4,
    borderRadius: 20, borderWidth: 1,
  },
  freeBadgeOn:  { backgroundColor: HV.green + '14', borderColor: HV.green + '44' },
  freeBadgeOff: { backgroundColor: HV.red   + '12', borderColor: HV.red   + '33' },
  freeBadgeTxt: { fontSize: 10, fontWeight: '900', letterSpacing: 0.3 },
  freeBadgeTxtOn:  { color: HV.green },
  freeBadgeTxtOff: { color: HV.red },

  ratingWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: HV.amberSoft, borderWidth: 1, borderColor: HV.amberDim,
    borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4,
  },
  ratingTxt: { color: HV.amber, fontSize: 11, fontWeight: '800' },

  // ── Shimmer loading ────────────────────────────────────────────────────────
  shimmerWrap: { gap: 12, marginTop: 4 },
  shimmerCard: {
    flexDirection: 'row',
    backgroundColor: HV.surface,
    borderWidth: 1, borderColor: HV.border,
    borderRadius: 18, overflow: 'hidden',
  },
  shimmerBar: { width: 3, backgroundColor: HV.borderHi },
  shimmerInner: { flex: 1, padding: 14, gap: 10 },
  shimmerTopRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  shimmerIcon: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: HV.borderHi,
  },
  shimmerTitle: {
    flex: 1, height: 14, borderRadius: 7, backgroundColor: HV.borderHi,
  },
  shimmerLine: {
    height: 11, width: '90%', borderRadius: 6, backgroundColor: HV.border,
  },
  shimmerFooterRow: {
    flexDirection: 'row', paddingTop: 10,
    borderTopWidth: 1, borderTopColor: HV.border,
  },
  shimmerChip: {
    height: 22, width: 80, borderRadius: 11, backgroundColor: HV.amberSoft,
    borderWidth: 1, borderColor: HV.amberDim,
  },
});