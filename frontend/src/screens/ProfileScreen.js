import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';

export default function ProfileScreen() {
  return (
    <View style={styles.container}>
      {/* Avatar */}
      <View style={styles.avatarContainer}>
        <View style={styles.avatarCircle}>
          <Feather name="user" size={60} color="#7B6CF6" />
        </View>
        <Text style={styles.name}>Amit Patel</Text>
        <Text style={styles.email}>amitpatel@email.com</Text>
      </View>

      {/* Info Section */}
      <View style={styles.infoBox}>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Aadhar Number</Text>
          <Text style={styles.value}>########1276</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Mobile Number</Text>
          <Text style={styles.value}>+######8942</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Gender</Text>
          <Text style={styles.value}>Male</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Date of Birth</Text>
          <Text style={styles.value}>01 Jan 1990</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FA',
    paddingHorizontal: 4,
    paddingTop: 60,
    alignItems: 'center',
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  avatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#EFEFFD',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#222',
    fontFamily: 'Poppins',
  },
  email: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
    fontFamily: 'Poppins',
  },
  infoBox: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  infoRow: {
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#7B6CF6',
    fontFamily: 'Poppins',
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    color: '#333',
    fontFamily: 'Poppins',
  },
});
