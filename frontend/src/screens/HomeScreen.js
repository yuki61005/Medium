import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl, Image, StatusBar
} from 'react-native';
import { articlesAPI } from '../services/api';
import Icon from 'react-native-vector-icons/Feather';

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
      <View style={styles.clapRow}>
        <Icon name="thumbs-up" size={13} color="#6b6b6b" />
        <Text style={styles.meta}> {article.clapCount}</Text>
      </View>
      <TouchableOpacity style={styles.saveBtn}>
        <Icon name="bookmark" size={16} color="#6b6b6b" />
      </TouchableOpacity>
      <TouchableOpacity>
        <Icon name="more-horizontal" size={16} color="#6b6b6b" />
      </TouchableOpacity>
    </View>
  </TouchableOpacity>
);

const HomeScreen = ({ navigation }) => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);

  const fetchArticles = useCallback(async (pageNum = 1) => {
    try {
      const res = await articlesAPI.getAll(pageNum);
      if (pageNum === 1) setArticles(res.data);
      else setArticles(prev => [...prev, ...res.data]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchArticles(); }, []);

  const onRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchArticles(1);
  };

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchArticles(next);
  };

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#1a8917" />
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Medium</Text>
        <TouchableOpacity>
          <Icon name="bell" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>For You</Text>

      <FlatList
        data={articles}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <ArticleCard
            article={item}
            onPress={(a) => navigation.navigate('ArticleDetail', { article: a })}
          />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#000' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 0.5, borderBottomColor: '#2a2a2a',
  },
  headerTitle: { fontSize: 28, fontWeight: '700', color: '#fff', fontFamily: 'Georgia' },
  sectionTitle: { fontSize: 22, fontWeight: '700', color: '#fff', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 },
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
  clapRow: { flexDirection: 'row', alignItems: 'center' },
  meta: { fontSize: 13, color: '#6b6b6b' },
  saveBtn: { marginLeft: 'auto' },
  separator: { height: 0.5, backgroundColor: '#1a1a1a', marginHorizontal: 20 },
});

export default HomeScreen;
