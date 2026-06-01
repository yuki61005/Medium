import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, Modal, TextInput, Alert, ScrollView
} from 'react-native';
import { libraryAPI } from '../services/api';
import Icon from 'react-native-vector-icons/Feather';

const LIBRARY_TABS = ['Your lists', 'Saved lists', 'Digest', 'Highlights', 'Reading history'];

const ListCard = ({ list, onPress, onDelete }) => (
  <TouchableOpacity style={styles.listCard} onPress={() => onPress(list)}>
    <View style={styles.listHeader}>
      <View style={styles.listAvatar}>
        <Text style={styles.listAvatarText}>h</Text>
      </View>
      <View style={styles.listInfo}>
        <Text style={styles.listOwner}>Hkkportfolio</Text>
        <Text style={styles.listName}>{list.name}</Text>
        <View style={styles.listMeta}>
          <Text style={styles.listStories}>{list.articles?.length || 0} stories</Text>
          {list.isPrivate && <Icon name="lock" size={13} color="#6b6b6b" style={{ marginLeft: 6 }} />}
        </View>
      </View>
      <View style={styles.listActions}>
        <TouchableOpacity style={styles.listActionBtn}>
          <Icon name="download" size={18} color="#6b6b6b" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.listActionBtn}
          onPress={() => onDelete(list._id)}
        >
          <Icon name="more-horizontal" size={18} color="#6b6b6b" />
        </TouchableOpacity>
      </View>
    </View>

    {/* Preview images */}
    <View style={styles.previewRow}>
      {[0, 1, 2].map(i => (
        <View key={i} style={styles.previewImg} />
      ))}
    </View>
  </TouchableOpacity>
);

const LibraryScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('Your lists');
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchLists();
  }, []);

  const fetchLists = async () => {
    try {
      const res = await libraryAPI.getLists();
      setLists(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const createList = async () => {
    if (!newListName.trim()) return;
    setCreating(true);
    try {
      const res = await libraryAPI.createList({ name: newListName.trim() });
      setLists(prev => [res.data, ...prev]);
      setModalVisible(false);
      setNewListName('');
    } catch (e) {
      Alert.alert('Error', 'Failed to create list');
    } finally {
      setCreating(false);
    }
  };

  const deleteList = (listId) => {
    Alert.alert('Delete list', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await libraryAPI.deleteList(listId);
          setLists(prev => prev.filter(l => l._id !== listId));
        }
      }
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Your library</Text>
        <TouchableOpacity
          style={styles.newListBtn}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.newListBtnText}>New list</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll}>
        {LIBRARY_TABS.map(tab => (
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

      {loading ? (
        <ActivityIndicator color="#1a8917" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={lists}
          keyExtractor={item => item._id}
          renderItem={({ item }) => (
            <ListCard
              list={item}
              onPress={(l) => navigation.navigate('ListDetail', { list: l })}
              onDelete={deleteList}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No lists yet</Text>
              <TouchableOpacity onPress={() => setModalVisible(true)}>
                <Text style={styles.createText}>Create your first list</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      {/* Create List Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>New list</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="List name"
              placeholderTextColor="#6b6b6b"
              value={newListName}
              onChangeText={setNewListName}
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => { setModalVisible(false); setNewListName(''); }}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.createBtn, !newListName.trim() && styles.createBtnDisabled]}
                onPress={createList}
                disabled={!newListName.trim() || creating}
              >
                {creating
                  ? <ActivityIndicator size="small" color="#fff" />
                  : <Text style={styles.createBtnText}>Create</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12,
  },
  pageTitle: { fontSize: 28, fontWeight: '700', color: '#fff' },
  newListBtn: {
    backgroundColor: '#1a8917', paddingHorizontal: 16,
    paddingVertical: 8, borderRadius: 4,
  },
  newListBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  tabsScroll: { borderBottomWidth: 0.5, borderBottomColor: '#2a2a2a', marginBottom: 8 },
  tab: { paddingHorizontal: 16, paddingVertical: 12, position: 'relative' },
  tabText: { color: '#6b6b6b', fontSize: 14 },
  tabTextActive: { color: '#fff', fontWeight: '600' },
  tabUnderline: {
    position: 'absolute', bottom: 0, left: 16, right: 16,
    height: 2, backgroundColor: '#fff',
  },
  listCard: {
    marginHorizontal: 16, marginVertical: 8,
    backgroundColor: '#0f0f0f', borderRadius: 8,
    padding: 16,
  },
  listHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  listAvatar: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: '#6b46c1', alignItems: 'center', justifyContent: 'center', marginRight: 10,
  },
  listAvatarText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  listInfo: { flex: 1 },
  listOwner: { color: '#a0a0a0', fontSize: 12, marginBottom: 2 },
  listName: { color: '#fff', fontSize: 17, fontWeight: '700', marginBottom: 4 },
  listMeta: { flexDirection: 'row', alignItems: 'center' },
  listStories: { color: '#6b6b6b', fontSize: 13 },
  listActions: { flexDirection: 'row', gap: 8 },
  listActionBtn: { padding: 4 },
  previewRow: { flexDirection: 'row', marginTop: 14, gap: 2 },
  previewImg: { flex: 1, height: 80, backgroundColor: '#1a1a1a', borderRadius: 4 },
  emptyContainer: { alignItems: 'center', paddingTop: 80 },
  emptyText: { color: '#fff', fontSize: 18, fontWeight: '600', marginBottom: 12 },
  createText: { color: '#1a8917', fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#1a1a1a', borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 24 },
  modalTitle: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 16 },
  modalInput: {
    backgroundColor: '#2a2a2a', borderRadius: 8,
    paddingHorizontal: 14, paddingVertical: 12,
    color: '#fff', fontSize: 16, marginBottom: 20,
  },
  modalActions: { flexDirection: 'row', gap: 12 },
  cancelBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 8,
    borderWidth: 1, borderColor: '#3a3a3a', alignItems: 'center',
  },
  cancelBtnText: { color: '#fff', fontSize: 15 },
  createBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 8,
    backgroundColor: '#1a8917', alignItems: 'center',
  },
  createBtnDisabled: { backgroundColor: '#0f4a0f' },
  createBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});

export default LibraryScreen;
