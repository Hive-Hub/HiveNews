function toNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export function githubRepoFromMap(id, data = {}) {
  return {
    id,
    name: data.name || '',
    description: data.description || '',
    url: data.url || data.htmlUrl || data.html_url || '',
    language: data.language || 'Unknown',
    category: data.category || 'General',
    htmlUrl: data.htmlUrl || data.html_url || '',
    stars: toNumber(data.stars, 0),
    timestamp: toNumber(data.timestamp, 0),

    // Compatibility fields for existing RN UI/data variants.
    fullName: data.fullName || data.full_name || '',
    owner: data.owner || '',
    forks: toNumber(data.forks, 0),
    openIssues: toNumber(data.openIssues || data.open_issues, 0),
    updatedAt: data.updatedAt || data.updated_at || ''
  };
}

export function githubRepoToMap(repo = {}) {
  return {
    name: repo.name || '',
    description: repo.description || '',
    url: repo.url || repo.htmlUrl || '',
    language: repo.language || 'Unknown',
    category: repo.category || 'General',
    stars: toNumber(repo.stars, 0),
    timestamp: toNumber(repo.timestamp, Date.now())
  };
}
