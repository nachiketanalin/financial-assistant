import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import axios from 'axios';
import { useRoute, useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../AuthContext';

export default function MultipleBusinessScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const userId = route.params?.userId;
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const { setBid } = useAuth();

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    axios.get(`https://flask-app-546873713889.asia-south1.run.app/${userId}/business_list`)
      .then(res => {
        setBusinesses(res.data.businesses || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [userId]);

  if (!userId) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}> 
        <Text style={{ color: '#D32F2F' }}>User ID missing. Please log in again.</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}> 
        <ActivityIndicator size="large" color="#222" />
      </View>
    );
  }

  const handleBusiness = (businessId) => {
    setBid(businessId);
    navigation.replace('MainTab');
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>My Business</Text>
          <Text style={styles.subtitle}>See all your business here.</Text>
        </View>
       
      </View>
      {/* Business List */}
      <FlatList
        data={businesses}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => handleBusiness(item.id)}>
            {/* <TouchableOpacity onPress={() => navigation.replace('MainTab')}> */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <View style={styles.cardRow}>
                <View style={styles.cardCol}>
                  <Text style={styles.cardLabel}>Income</Text>
                  <Text style={[styles.cardValue, { color: '#388E3C' }]}>{item.total_income}</Text>
                </View>
                <View style={styles.cardCol}>
                  <Text style={styles.cardLabel}>Expense</Text>
                  <Text style={[styles.cardValue, { color: '#D32F2F' }]}>{item.total_expense}</Text>
                </View>
              </View>
            </View>
          {/* </TouchableOpacity> */}
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={{ color: '#888', textAlign: 'center', marginTop: 40 }}>No businesses found.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', paddingHorizontal: 16, paddingTop: 80 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#222' },
  subtitle: { color: '#bbb', fontSize: 13, marginTop: 2 },
  addBtn: {
    backgroundColor: '#F44336',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  card: {
    borderRadius: 28,
    padding: 32,
    marginBottom: 28,
    backgroundColor: '#D8D8D8',
    shadowColor: '#888',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 10,
    width: '100%',
    alignSelf: 'center',
    minHeight: 160,
  },
  cardTitle: { color: '#222', fontWeight: 'bold', fontSize: 24, marginBottom: 24 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between' },
  cardCol: { alignItems: 'flex-start' },
  cardLabel: { color: '#222', fontSize: 15, opacity: 0.85 },
  cardValue: { fontWeight: 'bold', fontSize: 20, marginTop: 4 },
}); 