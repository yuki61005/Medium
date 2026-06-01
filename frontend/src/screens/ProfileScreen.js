import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, ScrollView, Alert
} from 'react-native';
import { usersAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import Icon from 'react-native-vector-icons/Feather';

const PROFILE_TABS = ['Stories', 'Lists', 'About'];

const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('Stories');
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      usersAPI.getArticles(user.id || user._id)
        .then(res => setArticles(res.data))
        .finally(() => setLoading(false));
    }
  }, [user]);

  const handleLogout = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Settings icon */}
      <TouchableOpacity style={styles.settingsBtn} onPress={handleLogout}>
        <Icon name="settings" size={22} color="#fff" />
      </TouchableOpacity>

      {/* Profile Info */}
      <View style={styles.profileSection}>
        <View style={styles.bigAvatar}>
          <Text style={styles.bigAvatarText}>
            {user?.username?.[0]?.toUpperCase() || 'U'}
          </Text>
        </View>
        <Text style={styles.username}>{user?.username || 'User'}</Text>
        <View style={styles.statsRow}>
          <Text style={styles.statText}>
            <Text style={styles.statNum}>0</Text> followers
          </Text>
          <Text style={styles.statDot}>·</Text>
          <Text style={styles.statText}>
            <Text style={styles.statNum}>0</Text> following
          </Text>
        </View>
        <View style={styles.profileActions}>
          <TouchableOpacity style={styles.statsBtn}>
            <Text style={styles.statsBtnText}>View stats</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <Text style={styles.editBtnText}>Edit your profile</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsRow}>
        {PROFILE_TABS.map(tab => (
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
      </View>

      {/* Stories Tab */}
      {activeTab === 'Stories' && (
        <>
          {/* Public/Private filter */}
          <TouchableOpacity style={styles.filterBtn}>
            <Text style={styles.filterText}>Public</Text>
            <Icon name="chevron-down" size={16} color="#fff" />
          </TouchableOpacity>

          {loading ? (
            <ActivityIndicator color="#1a8917" style={{ marginTop: 40 }} />
          ) : articles.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>No public stories</Text>
              <Text style={styles.emptySubtitle}>You haven't published any stories</Text>
              <TouchableOpacity>
                <Text style={styles.getStarted}>Get started</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={articles}
              keyExtractor={i => i._id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.articleItem}
                  onPress={() => navigation.navigate('ArticleDetail', { article: item })}
                >
                  <Text style={styles.articleTitle}>{item.title}</Text>
                  <Text style={styles.articleMeta}>
                    {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    {' · '}{item.readTime} min read
                  </Text>
                </TouchableOpacity>
              )}
            />
          )}
        </>
      )}

      {activeTab === 'About' && (
        <ScrollView style={styles.aboutSection}>
          <Text style={styles.bioText}>{user?.bio || 'No bio yet.'}</Text>
          <Text style={styles.emailText}>{user?.email}</Text>
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  settingsBtn: { alignSelf: 'flex-end', padding: 16 },
  profileSection: { alignItems: 'center', paddingBottom: 20, paddingHorizontal: 20 },
  bigAvatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#6b46c1', alignItems: 'center',
    justifyContent: 'center', marginBottom: 14,
  },
  bigAvatarText: { color: '#fff', fontSize: 36, fontWeight: '700' },
  username: { color: '#fff', fontSize: 26, fontWeight: '700', marginBottom: 8 },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  statText: { color: '#a0a0a0', fontSize: 14 },
  statNum: { color: '#fff', fontWeight: '600' },
  statDot: { color: '#6b6b6b', marginHorizontal: 8, fontSize: 16 },
  profileActions: { flexDirection: 'row', gap: 12 },
  statsBtn: {
    backgroundColor: '#e0e0e0', paddingHorizontal: 20,
    paddingVertical: 10, borderRadius: 20,
  },
  statsBtnText: { color: '#000', fontWeight: '600', fontSize: 14 },
  editBtn: {
    borderWidth: 1, borderColor: '#3a3a3a', paddingHorizontal: 20,
    paddingVertical: 10, borderRadius: 20,
  },
  editBtnText: { color: '#fff', fontSize: 14 },
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.5, borderBottomColor: '#2a2a2a',
    paddingHorizontal: 20,
  },
  tab: { marginRight: 24, paddingVertical: 12, position: 'relative' },
  tabText: { color: '#6b6b6b', fontSize: 15 },
  tabTextActive: { color: '#fff', fontWeight: '600' },
  tabUnderline: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    height: 2, backgroundColor: '#fff',
  },
  filterBtn: {
    flexDirection: 'row', alignItems: 'center',
    margin: 16, borderWidth: 1, borderColor: '#3a3a3a',
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    alignSelf: 'flex-start',
  },
  filterText: { color: '#fff', marginRight: 6, fontSize: 14 },
  emptyContainer: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 8 },
  emptySubtitle: { color: '#6b6b6b', fontSize: 14, marginBottom: 16 },
  getStarted: { color: '#fff', fontSize: 14, textDecorationLine: 'underline' },
  articleItem: {
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 0.5, borderBottomColor: '#1a1a1a',
  },
  articleTitle: { color: '#fff', fontSize: 16, fontWeight: '600', marginBottom: 6 },
  articleMeta: { color: '#6b6b6b', fontSize: 13 },
  aboutSection: { padding: 20 },
  bioText: { color: '#e0e0e0', fontSize: 15, lineHeight: 22, marginBottom: 16 },
  emailText: { color: '#6b6b6b', fontSize: 14 },
});

export default ProfileScreen;
