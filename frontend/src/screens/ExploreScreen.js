import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator
} from 'react-native';
import { articlesAPI } from '../services/api';
import Icon from 'react-native-vector-icons/Feather';

const TAGS = ['Technology', 'Design', 'Programming', 'Science', 'Culture', 'Business', 'Health', 'AI'];

const ExploreScreen = ({ navigation }) => {
  const [query, setQuery] = useState('');
  const [trending, setTrending] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    articlesAPI.getTrending()
      .then(res => setTrending(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = async (text) => {
    setQuery(text);
    if (text.length < 2) { setSearchResults([]); return; }
    setSearching(true);
    try {
      const res = await articlesAPI.search(text);
      setSearchResults(res.data);
    } finally {
      setSearching(false);
    }
  };

  const TrendingItem = ({ item, index }) => (
    <TouchableOpacity
      style={styles.trendingItem}
      onPress={() => navigation.navigate('ArticleDetail', { article: item })}
    >
      <Text style={styles.trendingNum}>{index + 1}</Text>
      <View style={styles.trendingContent}>
        <View style={styles.authorRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.author?.username?.[0]?.toUpperCase()}</Text>
          </View>
          <Text style={styles.authorName}>{item.author?.username}</Text>
        </View>
        <Text style={styles.trendingTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.trendingMeta}>
          {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
          {item.clapCount > 0 ? ` · ⭐` : ''}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.pageTitle}>Explore</Text>

      <View style={styles.searchBar}>
        <Icon name="search" size={16} color="#a0a0a0" style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search Medium"
          placeholderTextColor="#6b6b6b"
          value={query}
          onChangeText={handleSearch}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => { setQuery(''); setSearchResults([]); }}>
            <Icon name="x" size={16} color="#a0a0a0" />
          </TouchableOpacity>
        )}
      </View>

      {/* Tags */}
      <View style={styles.tagsRow}>
        {TAGS.map(tag => (
          <TouchableOpacity
            key={tag}
            style={styles.tag}
            onPress={() => handleSearch(tag)}
          >
            <Text style={styles.tagText}>{tag}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {searching && <ActivityIndicator color="#1a8917" style={{ marginTop: 20 }} />}

      {query.length > 0 && !searching ? (
        <FlatList
          data={searchResults}
          keyExtractor={i => i._id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.searchResult}
              onPress={() => navigation.navigate('ArticleDetail', { article: item })}
            >
              <Text style={styles.resultTitle}>{item.title}</Text>
              <Text style={styles.resultAuthor}>by {item.author?.username}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No results found</Text>}
        />
      ) : (
        <>
          <Text style={styles.sectionTitle}>Trending on Medium</Text>
          {loading ? <ActivityIndicator color="#1a8917" /> : (
            <FlatList
              data={trending}
              keyExtractor={i => i._id}
              renderItem={({ item, index }) => <TrendingItem item={item} index={index} />}
            />
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingTop: 16 },
  pageTitle: { fontSize: 28, fontWeight: '700', color: '#fff', paddingHorizontal: 20, marginBottom: 16 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1a1a1a', borderRadius: 8,
    marginHorizontal: 20, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 16,
  },
  searchInput: { flex: 1, color: '#fff', fontSize: 15 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 8, marginBottom: 20 },
  tag: { backgroundColor: '#1a1a1a', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  tagText: { color: '#e0e0e0', fontSize: 13 },
  sectionTitle: { fontSize: 22, fontWeight: '700', color: '#fff', paddingHorizontal: 20, marginBottom: 16 },
  trendingItem: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 12 },
  trendingNum: { fontSize: 28, fontWeight: '700', color: '#2a2a2a', width: 36, marginTop: 4 },
  trendingContent: { flex: 1 },
  authorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  avatar: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#6b46c1', alignItems: 'center', justifyContent: 'center', marginRight: 6,
  },
  avatarText: { color: '#fff', fontSize: 10, fontWeight: '600' },
  authorName: { color: '#a0a0a0', fontSize: 13 },
  trendingTitle: { color: '#fff', fontSize: 15, fontWeight: '600', marginBottom: 4 },
  trendingMeta: { color: '#6b6b6b', fontSize: 13 },
  searchResult: { paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 0.5, borderBottomColor: '#1a1a1a' },
  resultTitle: { color: '#fff', fontSize: 15, fontWeight: '600' },
  resultAuthor: { color: '#6b6b6b', fontSize: 13, marginTop: 4 },
  emptyText: { color: '#6b6b6b', textAlign: 'center', marginTop: 40 },
});

export default ExploreScreen;
