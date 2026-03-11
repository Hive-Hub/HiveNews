import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Animated,
  ImageBackground,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import AppDrawer from '../components/AppDrawer';
import CategoryTabs from '../components/CategoryTabs';
import EmptyState from '../components/EmptyState';
import ShimmerCard from '../components/ShimmerCard';
import TopLeftMenuButton from '../components/TopLeftMenuButton';
import { CATEGORIES } from '../data/mockNews';
import useNewsFeed from '../hooks/useNewsFeed';
import { palette } from '../theme/palette';
import { estimateReadTime, formatDate } from '../utils/formatters';

function ProgressDots({ total, current }) {
  return (
    <View style={styles.dotsRow}>
      {Array.from({ length: total }).map((_, index) => {
        const active = index === current;
        return <View key={index} style={[styles.dot, active ? styles.dotActive : null]} />;
      })}
    </View>
  );
}

function ReelCard({ article, index, scrollY, height, onOpen }) {
  const imageUrl = article?.images?.[0] || article?.imageUrl;
  const readTime = estimateReadTime(article?.content || article?.excerpt || '');
  const accent = article?.isBreaking ? '#FF6B6B' : '#22C55E';
  const categoryLabel = (article?.category || 'General').toUpperCase();

  const inputRange = [(index - 1) * height, index * height, (index + 1) * height];
  const scale = scrollY.interpolate({
    inputRange,
    outputRange: [0.95, 1, 0.95],
    extrapolate: 'clamp'
  });
  const opacity = scrollY.interpolate({
    inputRange,
    outputRange: [0.42, 1, 0.42],
    extrapolate: 'clamp'
  });
  const translateY = scrollY.interpolate({
    inputRange,
    outputRange: [26, 0, -26],
    extrapolate: 'clamp'
  });

  return (
    <Animated.View
      style={[
        styles.cardFrame,
        {
          height,
          opacity,
          transform: [{ scale }, { translateY }]
        }
      ]}
    >
      <Pressable style={styles.reelCard} onPress={onOpen}>
      {imageUrl ? (
        <ImageBackground source={{ uri: imageUrl }} style={styles.imageBg} resizeMode="cover">
          <View style={styles.textureLayer} pointerEvents="none">
            {Array.from({ length: 14 }).map((_, lineIndex) => (
              <View key={lineIndex} style={styles.textureLine} />
            ))}
          </View>

          <View style={styles.overlayTop}>
            {article?.isBreaking ? (
              <View style={styles.breakingTag}>
                <Text style={styles.breakingText}>BREAKING</Text>
              </View>
            ) : null}
            <View style={[styles.categoryChip, { borderColor: `${accent}88` }]}>
              <Text style={[styles.categoryText, { color: accent }]}>{categoryLabel}</Text>
            </View>
          </View>

          <View style={styles.overlayBottom}>
            <View style={[styles.accentRule, { backgroundColor: accent }]} />
            <Text style={styles.reelTitle} numberOfLines={3}>{article?.title || 'Untitled story'}</Text>
            <Text style={styles.reelDesc} numberOfLines={3}>
              {article?.excerpt || article?.description || 'Tap to read full story.'}
            </Text>

            <View style={styles.metaRow}>
              <View style={styles.metaInline}>
                <MaterialCommunityIcons name="calendar-month-outline" size={14} color="#D1D5DB" />
                <Text style={styles.metaText}>{formatDate(article?.publishedAt)}</Text>
              </View>
              <View style={styles.metaInline}>
                <MaterialCommunityIcons name="clock-time-three-outline" size={14} color="#D1D5DB" />
                <Text style={styles.metaText}>{readTime} min</Text>
              </View>
              <View style={styles.metaInline}>
                <MaterialCommunityIcons name="arrow-right-circle-outline" size={15} color="#D1D5DB" />
                <Text style={styles.metaText}>Open</Text>
              </View>
            </View>

            <View style={[styles.actionBar, { borderTopColor: `${accent}44` }]}>
              <View style={styles.actionPill}>
                <MaterialCommunityIcons name="heart-outline" size={15} color="#D1D5DB" />
                <Text style={styles.actionText}>Like</Text>
              </View>
              <View style={styles.actionPill}>
                <MaterialCommunityIcons name="comment-outline" size={15} color="#D1D5DB" />
                <Text style={styles.actionText}>Discuss</Text>
              </View>
              <View style={[styles.readMorePill, { backgroundColor: accent }]}>
                <Text style={styles.readMoreText}>Read</Text>
              </View>
            </View>
          </View>
        </ImageBackground>
      ) : (
        <View style={styles.fallbackCard}>
          <Text style={styles.fallbackTitle}>{article?.title}</Text>
          <Text style={styles.fallbackBody}>{article?.excerpt || article?.description}</Text>
        </View>
      )}
      </Pressable>
    </Animated.View>
  );
}

export default function NewsFeedScreen({ navigation }) {
  const [category, setCategory] = useState('All');
  const [isDrawerVisible, setDrawerVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [chromeHeight, setChromeHeight] = useState(0);
  const { height: windowHeight } = useWindowDimensions();
  const tabBarHeight = useBottomTabBarHeight();
  const insets = useSafeAreaInsets();
  const listRef = useRef(null);
  const scrollY = useRef(new Animated.Value(0)).current;
  const reelHeight = Math.max(340, Math.floor(windowHeight - chromeHeight - tabBarHeight - insets.bottom));

  const { items, isLoading, isRefreshing, error, refresh } = useNewsFeed({
    query: '',
    category
  });

  const onScroll = useMemo(
    () =>
      Animated.event(
        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
        { useNativeDriver: true }
      ),
    [scrollY]
  );

  const onMomentumScrollEnd = useCallback((event) => {
    const index = Math.round(event.nativeEvent.contentOffset.y / reelHeight);
    if (Number.isInteger(index) && index >= 0) {
      setActiveIndex(index);
    }
  }, [reelHeight]);

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    const first = viewableItems?.[0]?.index;
    if (typeof first === 'number') setActiveIndex(first);
  }).current;

  const viewabilityConfig = useMemo(
    () => ({
      itemVisiblePercentThreshold: 70
    }),
    []
  );

  const renderItem = useCallback(
    ({ item, index }) => (
      <ReelCard
        article={item}
        index={index}
        scrollY={scrollY}
        height={reelHeight}
        onOpen={() => navigation.navigate('Article', { article: item })}
      />
    ),
    [navigation, reelHeight, scrollY]
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View onLayout={(event) => setChromeHeight(event.nativeEvent.layout.height)}>
        <View style={styles.headerBar}>
          <TopLeftMenuButton onPress={() => setDrawerVisible(true)} isOpen={isDrawerVisible} />
          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle}>News Reels</Text>
            <Text style={styles.headerSub}>Swipe up for next story</Text>
          </View>
          <Pressable style={styles.circleBtn} onPress={() => navigation.navigate('Profile')}>
            <MaterialCommunityIcons name="account-circle-outline" size={20} color={palette.text} />
          </Pressable>
        </View>

        <View style={styles.topMetaRow}>
          <Text style={styles.appName}>NEWSREEL</Text>
          <ProgressDots total={Math.max(items.length, 1)} current={Math.min(activeIndex, Math.max(items.length - 1, 0))} />
          <Text style={styles.counterText}>
            {Math.min(activeIndex + 1, Math.max(items.length, 1))}/{Math.max(items.length, 1)}
          </Text>
        </View>

        <View style={styles.categoriesWrap}>
          <CategoryTabs items={CATEGORIES} active={category} onSelect={setCategory} />
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingWrap}>
          <ShimmerCard />
        </View>
      ) : (
        <Animated.FlatList
          ref={listRef}
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          pagingEnabled={Platform.OS !== 'android'}
          decelerationRate={Platform.OS === 'ios' ? 'fast' : 0.98}
          snapToInterval={reelHeight}
          snapToAlignment="start"
          disableIntervalMomentum
          bounces={false}
          onScroll={onScroll}
          onMomentumScrollEnd={onMomentumScrollEnd}
          scrollEventThrottle={16}
          getItemLayout={(_, index) => ({ length: reelHeight, offset: reelHeight * index, index })}
          contentContainerStyle={styles.feedContainer}
          viewabilityConfig={viewabilityConfig}
          onViewableItemsChanged={onViewableItemsChanged}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={palette.primary} />}
          ListEmptyComponent={
            <EmptyState
              title={error ? 'Unable to load reels' : 'No stories available'}
              description={error || 'Try another category or pull to refresh.'}
            />
          }
        />
      )}

      {activeIndex === 0 && items.length > 0 ? (
        <View style={[styles.swipeHint, { bottom: tabBarHeight + 16 }]} pointerEvents="none">
          <Text style={styles.swipeHintText}>swipe up for next story</Text>
          <Text style={styles.swipeArrow}>^</Text>
        </View>
      ) : null}

      <AppDrawer visible={isDrawerVisible} onClose={() => setDrawerVisible(false)} navigation={navigation} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000'
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 8
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#0F180F',
    borderWidth: 1,
    borderColor: '#1F3A24',
    alignItems: 'center',
    justifyContent: 'center'
  },
  headerTextWrap: {
    alignItems: 'center'
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800'
  },
  headerSub: {
    marginTop: 2,
    color: '#8FB59A',
    fontSize: 12
  },
  topMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8
  },
  appName: {
    color: '#22C55E',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.2
  },
  counterText: {
    color: 'rgba(166,227,182,0.72)',
    fontSize: 12,
    fontWeight: '700'
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5
  },
  dot: {
    width: 6,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(165,214,179,0.32)'
  },
  dotActive: {
    width: 20,
    backgroundColor: '#22C55E'
  },
  categoriesWrap: {
    paddingHorizontal: 14,
    marginBottom: 10
  },
  feedContainer: {
    paddingHorizontal: 0,
    paddingBottom: 0,
    flexGrow: 1
  },
  cardFrame: {
    width: '100%'
  },
  reelCard: {
    flex: 1,
    borderRadius: 0,
    overflow: 'hidden',
    backgroundColor: '#08110A'
  },
  imageBg: {
    flex: 1,
    justifyContent: 'space-between'
  },
  textureLayer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.05,
    paddingTop: 92
  },
  textureLine: {
    height: 1,
    backgroundColor: '#FFFFFF',
    marginVertical: 12,
    marginHorizontal: 20
  },
  overlayTop: {
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  breakingTag: {
    backgroundColor: '#DC2626',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4
  },
  breakingText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4
  },
  categoryChip: {
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: 'rgba(8,20,10,0.72)',
    paddingHorizontal: 10,
    paddingVertical: 5
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '800'
  },
  overlayBottom: {
    backgroundColor: 'rgba(0,0,0,0.62)',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 20,
    gap: 10
  },
  accentRule: {
    height: 3,
    width: 52,
    borderRadius: 2
  },
  reelTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 30
  },
  reelDesc: {
    color: 'rgba(218,239,223,0.9)',
    fontSize: 14,
    lineHeight: 22
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 2
  },
  metaInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  metaText: {
    color: '#CDE8D2',
    fontSize: 11,
    fontWeight: '600'
  },
  actionBar: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34,197,94,0.12)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 4
  },
  actionText: {
    color: '#D4F0DB',
    fontSize: 11,
    fontWeight: '700'
  },
  readMorePill: {
    marginLeft: 'auto',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7
  },
  readMoreText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '800'
  },
  fallbackCard: {
    flex: 1,
    padding: 16,
    justifyContent: 'center'
  },
  fallbackTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800'
  },
  fallbackBody: {
    marginTop: 8,
    color: '#D1D5DB',
    fontSize: 14,
    lineHeight: 20
  },
  swipeHint: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center'
  },
  swipeHintText: {
    color: 'rgba(152,214,169,0.74)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase'
  },
  swipeArrow: {
    color: 'rgba(110,196,135,0.8)',
    fontSize: 18,
    marginTop: 4
  },
  loadingWrap: {
    paddingHorizontal: 14,
    paddingTop: 18
  }
});
