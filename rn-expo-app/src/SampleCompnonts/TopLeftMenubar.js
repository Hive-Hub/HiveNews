import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';

// ─── DATA ──────────────────────────────────────────────────────────────────────

const MENU_TREE = [
  {
    id: 'favorites',
    label: 'Favorites',
    children: [
      { id: 'desktop',   label: 'Desktop',      icon: '🖥️' },
      { id: 'downloads', label: 'Downloads',     icon: '⬇️' },
      { id: 'recents',   label: 'Recents',       icon: '🕐' },
    ],
  },
  {
    id: 'locations',
    label: 'Locations',
    children: [
      { id: 'icloud',    label: 'iCloud Drive',  icon: '☁️' },
      { id: 'local',     label: 'On My Device',  icon: '📱' },
    ],
  },
  {
    id: 'folders',
    label: 'My Folders',
    children: [
      { id: 'documents', label: 'Documents',     icon: '📄' },
      { id: 'pictures',  label: 'Pictures',      icon: '🖼️' },
      { id: 'music',     label: 'Music',         icon: '🎵' },
      { id: 'videos',    label: 'Videos',        icon: '🎬' },
    ],
  },
  {
    id: 'tags',
    label: 'Tags',
    children: [
      { id: 'red',       label: 'Red',           icon: '🔴' },
      { id: 'blue',      label: 'Blue',          icon: '🔵' },
      { id: 'green',     label: 'Green',         icon: '🟢' },
    ],
  },
];

const BREADCRUMB_MAP = {
  desktop:   ['Favorites', 'Desktop'],
  downloads: ['Favorites', 'Downloads'],
  recents:   ['Favorites', 'Recents'],
  icloud:    ['Locations', 'iCloud Drive'],
  local:     ['Locations', 'On My Device'],
  documents: ['My Folders', 'Documents'],
  pictures:  ['My Folders', 'Pictures'],
  music:     ['My Folders', 'Music'],
  videos:    ['My Folders', 'Videos'],
  red:       ['Tags', 'Red'],
  blue:      ['Tags', 'Blue'],
  green:     ['Tags', 'Green'],
};

const MOCK_FILES = {
  desktop:   ['README.txt', 'notes.md', 'screenshot.png'],
  downloads: ['setup.dmg', 'invoice.pdf', 'archive.zip', 'photo.jpg'],
  recents:   ['report.docx', 'App.js', 'style.css'],
  icloud:    ['Backup/', 'Shared/', 'Work/'],
  local:     ['Apps/', 'Ringtones/', 'Wallpapers/'],
  documents: ['Resume.pdf', 'Budget.xlsx', 'Contract.docx', 'Passport.pdf'],
  pictures:  ['vacation.jpg', 'profile.png', 'meme.gif', 'wallpaper.jpg'],
  music:     ['playlist.m3u', 'song1.mp3', 'song2.mp3'],
  videos:    ['clip.mp4', 'tutorial.mov', 'screencast.avi'],
  red:       ['urgent.pdf', 'todo.txt'],
  blue:      ['projects/', 'work/'],
  green:     ['done.md', 'archived/'],
};

const FILE_ICONS = {
  txt:'📝', md:'📝', pdf:'📕', png:'🖼️', jpg:'🖼️', gif:'🖼️',
  mp3:'🎵', mp4:'🎬', mov:'🎬', avi:'🎬', zip:'🗜️', dmg:'💿',
  xlsx:'📊', docx:'📄', css:'🎨', js:'⚙️', m3u:'🎵',
};

function getFileIcon(name) {
  if (name.endsWith('/')) return '📁';
  const ext = name.split('.').pop();
  return FILE_ICONS[ext] || '📄';
}

// ─── ACCORDION SECTION ─────────────────────────────────────────────────────────

function AccordionSection({ section, activeId, onSelect, sidebarOpen }) {
  const [open, setOpen] = useState(true);
  const rotateAnim = useRef(new Animated.Value(1)).current;
  const heightAnim = useRef(new Animated.Value(1)).current;
  const ITEM_H = 44;

  const toggle = () => {
    const to = open ? 0 : 1;
    Animated.parallel([
      Animated.timing(rotateAnim, { toValue: to, duration: 180, useNativeDriver: true }),
      Animated.timing(heightAnim, { toValue: to, duration: 180, useNativeDriver: false }),
    ]).start();
    setOpen(!open);
  };

  const rotate = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] });
  const maxH = heightAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, section.children.length * ITEM_H],
  });

  return (
    <View style={styles.section}>
      <TouchableOpacity onPress={toggle} style={styles.sectionHeader} activeOpacity={0.7}>
        <Animated.Text style={[styles.chevron, { transform: [{ rotate }] }]}>›</Animated.Text>
        {sidebarOpen && (
          <Text style={styles.sectionLabel} numberOfLines={1}>{section.label}</Text>
        )}
      </TouchableOpacity>

      <Animated.View style={{ overflow: 'hidden', maxHeight: maxH }}>
        {section.children.map((child) => {
          const isActive = activeId === child.id;
          return (
            <TouchableOpacity
              key={child.id}
              onPress={() => onSelect(child)}
              activeOpacity={0.8}
              style={[styles.menuItem, isActive && styles.menuItemActive]}
            >
              {isActive && <View style={styles.activeBar} />}
              <Text style={styles.menuIcon}>{child.icon}</Text>
              {sidebarOpen && (
                <Text
                  numberOfLines={1}
                  style={[styles.menuLabel, isActive && styles.menuLabelActive]}
                >
                  {child.label}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </Animated.View>
    </View>
  );
}

// ─── SIDEBAR ───────────────────────────────────────────────────────────────────

function Sidebar({ activeId, onSelect, open }) {
  const widthAnim = useRef(new Animated.Value(open ? 195 : 52)).current;

  React.useEffect(() => {
    Animated.spring(widthAnim, {
      toValue: open ? 195 : 52,
      friction: 7,
      tension: 100,
      useNativeDriver: false,
    }).start();
  }, [open]);

  return (
    <Animated.View style={[styles.sidebar, { width: widthAnim }]}>
      <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 12 }}>
        {MENU_TREE.map((section) => (
          <AccordionSection
            key={section.id}
            section={section}
            activeId={activeId}
            onSelect={onSelect}
            sidebarOpen={open}
          />
        ))}
      </ScrollView>

      {open && (
        <View style={styles.storageBox}>
          <Text style={styles.storageTitle}>Storage</Text>
          <View style={styles.storageTrack}>
            <View style={[styles.storageFill, { width: '62%' }]} />
          </View>
          <Text style={styles.storageText}>62.3 GB of 100 GB</Text>
        </View>
      )}
    </Animated.View>
  );
}

// ─── FILE GRID ─────────────────────────────────────────────────────────────────

function FileGrid({ activeItem }) {
  if (!activeItem) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyEmoji}>📂</Text>
        <Text style={styles.emptyTitle}>No folder selected</Text>
        <Text style={styles.emptySub}>Pick something from the sidebar</Text>
      </View>
    );
  }

  const files = MOCK_FILES[activeItem.id] || [];
  const crumbs = BREADCRUMB_MAP[activeItem.id] || [activeItem.label];

  return (
    <View style={styles.contentArea}>
      {/* Breadcrumb */}
      <View style={styles.breadcrumb}>
        {crumbs.map((c, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center' }}>
            {i > 0 && <Text style={styles.crumbSep}> / </Text>}
            <Text style={[styles.crumbText, i === crumbs.length - 1 && styles.crumbLast]}>
              {c}
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.itemCount}>{files.length} items</Text>

      <ScrollView contentContainerStyle={styles.grid}>
        {files.map((file, i) => (
          <TouchableOpacity key={i} style={styles.fileCard} activeOpacity={0.7}>
            <Text style={styles.fileIcon}>{getFileIcon(file)}</Text>
            <Text style={styles.fileName} numberOfLines={2}>{file}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

// ─── TOP BAR ──────────────────────────────────────────────────────────────────

function TopBar({ open, onToggle, title }) {
  return (
    <View style={styles.topBar}>
      <TouchableOpacity onPress={onToggle} style={styles.hamburgerBtn} activeOpacity={0.7}>
        <View style={styles.hLine} />
        <View style={[styles.hLine, { width: open ? 20 : 14 }]} />
        <View style={styles.hLine} />
      </TouchableOpacity>

      <Text style={styles.topBarTitle} numberOfLines={1}>{title || 'Files'}</Text>

      <TouchableOpacity style={styles.moreBtn}>
        <Text style={{ color: '#C8FF57', fontSize: 20 }}>⋯</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── APP ───────────────────────────────────────────────────────────────────────

export default function App() {
  const [open, setOpen] = useState(true);
  const [activeItem, setActiveItem] = useState(null);

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#111118" />
      <TopBar
        open={open}
        onToggle={() => setOpen((v) => !v)}
        title={activeItem?.label}
      />
      <View style={styles.body}>
        <Sidebar activeId={activeItem?.id} onSelect={setActiveItem} open={open} />
        <View style={styles.divider} />
        <FileGrid activeItem={activeItem} />
      </View>
    </SafeAreaView>
  );
}

// ─── STYLES ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#111118' },

  // Top bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111118',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#1C1C28',
  },
  hamburgerBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'flex-start',
    gap: 4,
  },
  hLine: {
    width: 20,
    height: 2,
    backgroundColor: '#C8FF57',
    borderRadius: 2,
    marginVertical: 2,
  },
  topBarTitle: {
    flex: 1,
    color: '#F0EEE6',
    fontSize: 17,
    fontWeight: '700',
    marginLeft: 14,
    letterSpacing: 0.1,
  },
  moreBtn: {
    padding: 4,
  },

  // Body
  body: { flex: 1, flexDirection: 'row' },

  // Sidebar
  sidebar: {
    backgroundColor: '#0C0C14',
    paddingTop: 10,
  },
  divider: { width: 1, backgroundColor: '#1C1C28' },

  // Section
  section: { marginBottom: 2 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  chevron: {
    color: '#44445A',
    fontSize: 17,
    fontWeight: '700',
    width: 20,
    textAlign: 'center',
  },
  sectionLabel: {
    color: '#44445A',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginLeft: 4,
    flex: 1,
  },

  // Menu item
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    paddingHorizontal: 8,
    marginHorizontal: 5,
    borderRadius: 9,
    position: 'relative',
  },
  menuItemActive: {
    backgroundColor: '#191926',
  },
  activeBar: {
    position: 'absolute',
    left: 0,
    top: 9,
    bottom: 9,
    width: 3,
    borderRadius: 2,
    backgroundColor: '#C8FF57',
  },
  menuIcon: {
    fontSize: 18,
    width: 28,
    textAlign: 'center',
  },
  menuLabel: {
    flex: 1,
    color: '#888899',
    fontSize: 13,
    fontWeight: '500',
    marginLeft: 8,
  },
  menuLabelActive: {
    color: '#F0EEE6',
    fontWeight: '700',
  },

  // Storage
  storageBox: {
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: '#1C1C28',
  },
  storageTitle: {
    color: '#44445A',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  storageTrack: {
    height: 3,
    backgroundColor: '#1C1C28',
    borderRadius: 2,
    marginBottom: 6,
  },
  storageFill: {
    height: 3,
    backgroundColor: '#C8FF57',
    borderRadius: 2,
  },
  storageText: {
    color: '#383848',
    fontSize: 10,
  },

  // Content area
  contentArea: { flex: 1, backgroundColor: '#111118' },
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#1C1C28',
  },
  crumbText: { color: '#44445A', fontSize: 13 },
  crumbSep:  { color: '#2A2A38', fontSize: 13 },
  crumbLast: { color: '#F0EEE6', fontWeight: '700' },
  itemCount: {
    color: '#383848',
    fontSize: 11,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 2,
    letterSpacing: 0.5,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
  },
  fileCard: {
    width: '30%',
    margin: '1.5%',
    backgroundColor: '#0C0C14',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1C1C28',
  },
  fileIcon: { fontSize: 28, marginBottom: 8 },
  fileName: { color: '#888899', fontSize: 11, textAlign: 'center', lineHeight: 16 },

  // Empty
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyEmoji: { fontSize: 52, marginBottom: 14 },
  emptyTitle: { color: '#F0EEE6', fontSize: 18, fontWeight: '700', marginBottom: 6 },
  emptySub:   { color: '#383848', fontSize: 13 },
});
