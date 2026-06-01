import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, ScrollView, RefreshControl, Image
} from 'react-native';
import { articlesAPI } from '../services/api';
import Icon from 'react-native-vector-icons/Feather';

const TABS = ['Following', 'Featured', 'Technology', 'Design', 'Science', 'Business'];

const ArticleCard = ({ article, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={() => onPress(article)}>
    <View style={styles.authorRow}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {article.author?.username?.[0]?.toUpperCase() || 'U'}
        </Text>
      </View>
      <Text style={styles.authorName}>{article.author?.username}</Text>
    </View>

    <View style={styles.cardContent}>
      <View style={styles.textContent}>
        <Text style={styles.title} numberOfLines={3}>{article.title}</Text>
        {article.subtitle ? (
          <Text style={styles.subtitle} numberOfLines={2}>{article.subtitle}</Text>
        ) : null}
      </View>
      {article.coverImage ? (
        <Image source={{ uri: article.coverImage }} style={styles.thumbnail} />
      ) : null}
    </View>

    <View style={styles.metaRow}>
      <Text style={styles.meta}>
        {new Date(article.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
      </Text>
      <Text style={styles.meta}>{article.readTime} min read</Text>
      <TouchableOpacity style={styles.saveBtn}>
        <Icon name="bookmark" size={16} color="#6b6b6b" />
      </TouchableOpacity>
      <TouchableOpacity>
        <Icon name="more-horizontal" size={16} color="#6b6b6b" />
      </TouchableOpacity>
    </View>
  </TouchableOpacity>
);

const FollowingScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('Following');
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchArticles = async () => {
    try {
      const res = activeTab === 'Following'
        ? await articlesAPI.getFollowing()
        : await articlesAPI.search(activeTab);
      setArticles(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchArticles();
  }, [activeTab]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchArticles();
  };

  return (
    <View style={styles.container}>
      {/* Tab Bar */}
      <View style={styles.tabsWrapper}>
        <TouchableOpacity style={styles.addTab}>
          <Icon name="plus" size={18} color="#fff" />
        </TouchableOpacity>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll}>
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab}
              style={styles.tab}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab}
              </Text>
              {activeTab === tab && <View style={styles.tabUnderline} />}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#1a8917" />
        </View>
      ) : (
        <FlatList
          data={articles}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <ArticleCard
              article={item}
              onPress={(a) => navigation.navigate('ArticleDetail', { article: a })}
            />
          )}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No stories yet</Text>
              <Text style={styles.emptySubText}>
                Follow writers to see their stories here
              </Text>
            </View>
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabsWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 0.5,
    borderBottomColor: '#2a2a2a',
  },
  addTab: { paddingHorizontal: 16, paddingVertical: 14 },
  tabsScroll: { flex: 1 },
  tab: { paddingHorizontal: 16, paddingVertical: 14, position: 'relative' },
  tabText: { color: '#6b6b6b', fontSize: 14 },
  tabTextActive: { color: '#fff', fontWeight: '600' },
  tabUnderline: {
    position: 'absolute', bottom: 0, left: 16, right: 16,
    height: 2, backgroundColor: '#fff',
  },
  card: { paddingHorizontal: 20, paddingVertical: 16 },
  authorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatar: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#6b46c1', alignItems: 'center', justifyContent: 'center', marginRight: 8,
  },
  avatarText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  authorName: { color: '#e0e0e0', fontSize: 13 },
  cardContent: { flexDirection: 'row', justifyContent: 'space-between' },
  textContent: { flex: 1, marginRight: 12 },
  title: { fontSize: 18, fontWeight: '700', color: '#fff', lineHeight: 24, marginBottom: 6 },
  subtitle: { fontSize: 14, color: '#a0a0a0', lineHeight: 20 },
  thumbnail: { width: 80, height: 80, borderRadius: 4, backgroundColor: '#1a1a1a' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 12 },
  meta: { fontSize: 13, color: '#6b6b6b' },
  saveBtn: { marginLeft: 'auto' },
  separator: { height: 0.5, backgroundColor: '#1a1a1a', marginHorizontal: 20 },
  emptyContainer: { alignItems: 'center', paddingTop: 80 },
  emptyText: { color: '#fff', fontSize: 18, fontWeight: '600', marginBottom: 8 },
  emptySubText: { color: '#6b6b6b', fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },
});

export default FollowingScreen;
