import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Header from '../components/Header';
import CustomButton from '../components/CustomButton';
import GoogleAdmobBanner from '../components/GoogleAdmobBanner';
import { palette, shadow } from '../theme/palette';
import { estimateReadTime, formatDate } from '../utils/formatters';
import usePostSocial from '../hooks/usePostSocial';

export default function ArticleScreen({ route, navigation }) {
  const { article } = route.params || {};
  const readTime = estimateReadTime(article?.content || article?.excerpt || '');
  const [commentText, setCommentText] = useState('');
  const {
    isLiked,
    comments,
    isSubmittingComment,
    isTogglingLike,
    socialError,
    toggleLike,
    addComment
  } = usePostSocial(article?.id);

  const handleCommentSubmit = async () => {
    const ok = await addComment(commentText);
    if (ok) setCommentText('');
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.contentWrap}>
        {article?.imageUrl ? (
          <Image source={{ uri: article.imageUrl }} style={styles.heroImage} resizeMode="cover" />
        ) : null}

        <Header
          title={article?.title || 'Article'}
          subtitle={`${article?.author || 'Editorial'} | ${formatDate(article?.publishedAt || new Date())}`}
        />

        <View style={styles.metaRow}>
          <View style={styles.metaChip}>
            <MaterialCommunityIcons name="shape-outline" size={14} color={palette.accent} />
            <Text style={styles.category}>{article?.category || 'General'}</Text>
          </View>
          <View style={styles.metaChip}>
            <MaterialCommunityIcons name="clock-time-three-outline" size={14} color={palette.textMuted} />
            <Text style={styles.readTime}>{readTime} min read</Text>
          </View>
        </View>

        <View style={styles.storyCard}>
          <Text style={styles.content}>
            {article?.content || article?.excerpt || 'Article content goes here.'}
          </Text>
        </View>

        <View style={styles.socialRow}>
          <View style={styles.likeButtonWrap}>
            <CustomButton
              title={isLiked ? 'Unlike' : 'Like'}
              icon={isLiked ? 'heart-off-outline' : 'heart-outline'}
              onPress={toggleLike}
              loading={isTogglingLike}
              variant={isLiked ? 'neutral' : 'primary'}
            />
          </View>
          <View style={styles.commentsMeta}>
            <MaterialCommunityIcons name="comment-text-multiple-outline" size={15} color={palette.textMuted} />
            <Text style={styles.commentsCount}>{comments.length} comments</Text>
          </View>
        </View>

        <View style={styles.commentComposer}>
          <Text style={styles.composerTitle}>Join the discussion</Text>
          <TextInput
            value={commentText}
            onChangeText={setCommentText}
            placeholder="Write a comment..."
            placeholderTextColor={palette.textMuted}
            style={styles.commentInput}
            multiline
          />
          <CustomButton
            title="Post"
            onPress={handleCommentSubmit}
            loading={isSubmittingComment}
          />
        </View>

        {socialError ? <Text style={styles.socialError}>{socialError}</Text> : null}

        <View style={styles.commentsWrap}>
          {comments.map((comment) => (
            <View key={comment.id} style={styles.commentCard}>
              <Text style={styles.commentAuthor}>{comment.userName}</Text>
              <Text style={styles.commentBody}>{comment.text}</Text>
              <View style={styles.commentTimeWrap}>
                <MaterialCommunityIcons name="clock-outline" size={12} color={palette.textMuted} />
                <Text style={styles.commentTime}>{formatDate(comment.timestamp)}</Text>
              </View>
            </View>
          ))}
        </View>

        {!!article?.tags?.length && (
          <View style={styles.tagsRow}>
            {article.tags.map((tag) => (
              <View key={tag} style={styles.tagChip}>
                <Text style={styles.tagText}>#{tag}</Text>
              </View>
            ))}
          </View>
        )}

        <GoogleAdmobBanner />

        <View style={styles.actionsRow}>
          <CustomButton title="Back to Feed" icon="arrow-left" onPress={() => navigation.goBack()} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background
  },
  contentWrap: {
    padding: 16,
    gap: 10,
    paddingBottom: 30
  },
  heroImage: {
    width: '100%',
    height: 230,
    borderRadius: 20,
    marginBottom: 4,
    backgroundColor: '#D1D5DB'
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: palette.surface,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: 11,
    paddingVertical: 6
  },
  category: {
    color: palette.accent,
    fontWeight: '700',
    fontSize: 13
  },
  readTime: {
    color: palette.textMuted,
    fontSize: 13
  },
  storyCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    padding: 15,
    ...shadow.card
  },
  content: {
    color: palette.text,
    fontSize: 16,
    lineHeight: 26
  },
  socialRow: {
    marginTop: 6,
    marginBottom: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  likeButtonWrap: {
    width: 150
  },
  commentsMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  commentsCount: {
    color: palette.textMuted,
    fontSize: 13,
    fontWeight: '600'
  },
  commentComposer: {
    marginTop: 4,
    marginBottom: 2,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    padding: 12
  },
  composerTitle: {
    color: palette.text,
    fontWeight: '700',
    marginBottom: 10
  },
  commentInput: {
    minHeight: 78,
    maxHeight: 120,
    color: palette.text,
    fontSize: 14,
    textAlignVertical: 'top',
    marginBottom: 10
  },
  socialError: {
    marginTop: 6,
    color: palette.danger,
    fontSize: 13
  },
  commentsWrap: {
    marginTop: 8
  },
  commentCard: {
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    borderRadius: 14,
    padding: 13,
    marginBottom: 10,
    ...shadow.card
  },
  commentAuthor: {
    color: palette.text,
    fontWeight: '700',
    fontSize: 13
  },
  commentBody: {
    marginTop: 6,
    color: palette.text,
    fontSize: 14,
    lineHeight: 20
  },
  commentTimeWrap: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  commentTime: {
    color: palette.textMuted,
    fontSize: 12
  },
  tagsRow: {
    marginTop: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  tagChip: {
    backgroundColor: palette.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999
  },
  tagText: {
    color: palette.primary,
    fontWeight: '600',
    fontSize: 12
  },
  actionsRow: {
    marginTop: 24
  }
});
