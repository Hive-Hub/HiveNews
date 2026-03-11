import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { palette, shadow } from '../theme/palette';
import { formatDate, estimateReadTime } from '../utils/formatters';

export default function NewsCard({ article, onPress }) {
  const readTime = article.readTimeMinutes || estimateReadTime(article.content);

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <Image source={{ uri: article.imageUrl }} style={styles.image} resizeMode="cover" />
      {article.isLive ? (
        <View style={styles.livePill}>
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      ) : null}
      {article.isBreaking ? (
        <View style={styles.breakingPill}>
          <Text style={styles.breakingText}>BREAKING</Text>
        </View>
      ) : null}
      <View style={styles.content}>
        <View style={styles.metaRow}>
          <Text style={styles.category}>{article.category.toUpperCase()}</Text>
          <View style={styles.metaInline}>
            <MaterialCommunityIcons name="calendar-month-outline" size={13} color={palette.textMuted} />
            <Text style={styles.metaText}>{formatDate(article.publishedAt)}</Text>
          </View>
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {article.title}
        </Text>

        <Text style={styles.excerpt} numberOfLines={2}>
          {article.excerpt}
        </Text>

        <View style={styles.footerRow}>
          <View style={styles.metaInline}>
            <MaterialCommunityIcons name="account-outline" size={13} color={palette.textMuted} />
            <Text style={styles.byline}>{article.author}</Text>
          </View>
          <View style={styles.metaInline}>
            <MaterialCommunityIcons name="clock-time-three-outline" size={13} color={palette.textMuted} />
            <Text style={styles.metaText}>{readTime} min read</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    ...shadow.card
  },
  image: {
    width: '100%',
    height: 186,
    backgroundColor: '#D1D5DB'
  },
  breakingPill: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: palette.danger,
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
  livePill: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#DC2626',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4
  },
  liveText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4
  },
  content: {
    padding: 15,
    gap: 8
  },
  metaInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  category: {
    color: palette.accent,
    fontSize: 11,
    letterSpacing: 0.8,
    fontWeight: '800'
  },
  metaText: {
    color: palette.textMuted,
    fontSize: 12
  },
  title: {
    color: palette.text,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24
  },
  excerpt: {
    color: palette.textMuted,
    fontSize: 14,
    lineHeight: 20
  },
  footerRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  byline: {
    color: palette.text,
    fontWeight: '600',
    fontSize: 13
  }
});
