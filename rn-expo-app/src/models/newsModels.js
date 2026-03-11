function toMillis(value) {
  if (!value) return Date.now();

  if (typeof value?.toMillis === 'function') {
    return value.toMillis();
  }

  if (typeof value === 'number') {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? Date.now() : parsed;
  }

  return Date.now();
}

function toInt(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

export function newsPostFromMap(id, data = {}) {
  const timestampMs = toMillis(data.timestamp);
  const rawImages = Array.isArray(data.images) ? data.images.filter((v) => typeof v === 'string') : [];
  const imageUrl = data.image_url || data.imageUrl || '';
  const normalizedImages = rawImages.length > 0 ? rawImages : imageUrl ? [String(imageUrl)] : [];
  const description = data.description || data.excerpt || '';

  return {
    id,
    title: data.title || '',
    description,
    excerpt: data.excerpt || description || data.content?.slice(0, 140) || '',
    content: data.content || '',
    imageUrl,
    images: normalizedImages,
    youtubeUrl: data.youtube_url || data.youtubeUrl || '',
    author: data.author || 'Editorial Desk',
    category: data.category || 'General',
    publishedAt: new Date(timestampMs).toISOString(),
    timestamp: timestampMs,
    isBreaking: Boolean(data.isBreaking),
    isLive: Boolean(data.isLive),
    likesCount: toInt(data.likesCount, 0),
    commentsCount: toInt(data.commentsCount, 0),
    sharesCount: toInt(data.sharesCount, 0),
    tags: Array.isArray(data.tags) ? data.tags : []
  };
}

export function newsPostToMap(post = {}) {
  return {
    title: post.title || '',
    description: post.description || post.excerpt || '',
    content: post.content || '',
    author: post.author || 'Admin',
    category: post.category || 'General',
    image_url: post.imageUrl || '',
    images: Array.isArray(post.images) ? post.images : [],
    youtube_url: post.youtubeUrl || '',
    timestamp: toInt(post.timestamp, Date.now()),
    isBreaking: Boolean(post.isBreaking),
    isLive: Boolean(post.isLive),
    likesCount: toInt(post.likesCount, 0),
    commentsCount: toInt(post.commentsCount, 0),
    sharesCount: toInt(post.sharesCount, 0),
    tags: Array.isArray(post.tags) ? post.tags : []
  };
}

export function adPostFromMap(id, data = {}) {
  return {
    id,
    title: data.title || '',
    imageUrl: data.image_url || data.imageUrl || '',
    redirectUrl: data.redirect_url || data.redirectUrl || data.targetUrl || data.target_url || '',
    priority: toInt(data.priority, 1),
    active: Boolean(data.active),

    // Compatibility for older RN callers.
    targetUrl: data.targetUrl || data.target_url || data.redirectUrl || data.redirect_url || '',
    createdAt: toMillis(data.createdAt || data.timestamp)
  };
}

export function adPostToMap(ad = {}) {
  return {
    title: ad.title || '',
    image_url: ad.imageUrl || '',
    redirect_url: ad.redirectUrl || ad.targetUrl || '',
    active: ad.active !== false,
    priority: toInt(ad.priority, 1)
  };
}

export function commentFromMap(id, data = {}) {
  const timestampMs = toMillis(data.timestamp || data.createdAt);

  return {
    id,
    userId: data.userId || '',
    userName: data.userName || 'Anonymous',
    userPhotoUrl: data.userPhotoUrl || '',
    text: data.text || '',
    timestamp: timestampMs
  };
}

export function commentToMap(comment = {}) {
  return {
    userId: comment.userId || '',
    userName: comment.userName || 'Anonymous',
    userPhotoUrl: comment.userPhotoUrl || '',
    text: comment.text || '',
    timestamp: comment.timestamp || Date.now()
  };
}
