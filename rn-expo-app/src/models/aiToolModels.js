export function aiToolFromMap(id, data = {}) {
  return {
    id,
    name: data.name || '',
    description: data.description || '',
    url: data.url || '',
    iconUrl: data.iconUrl || data.icon_url || '',
    category: data.category || 'General'
  };
}

export function aiToolToMap(tool = {}) {
  return {
    name: tool.name || '',
    description: tool.description || '',
    url: tool.url || '',
    iconUrl: tool.iconUrl || '',
    category: tool.category || 'General'
  };
}
