import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, ScrollView } from 'react-native';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../AuthContext';

export default function LoginScreen() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { setUid } = useAuth();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.');
      return;
    }
    setError('');
    try {
      const res = await axios.post('https://flask-app-546873713889.asia-south1.run.app/login', {
        email,
        password,
      });
      console.log('Login API response:', res.data);
      console.log('User ID:', res.data.uid);
      setUid(res.data.uid);
      navigation.replace('MultipleBusiness', { userId: res.data.uid });
    
     
    } catch (err) {
      console.log('Login error:', err);
      setError(err.response?.data?.message || 'Invalid details. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.formContainer}>
          <Text style={styles.title}>{t('login', 'Login')}</Text>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
            <TextInput
            style={styles.input}
            placeholder="Password"
              value={password}
              onChangeText={setPassword}
            secureTextEntry
          />
          <TouchableOpacity style={styles.button} onPress={handleLogin} accessibilityLabel={t('login')}>
            <Text style={styles.buttonText}>{t('Login')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.homeButtonLink}
            onPress={() => navigation.replace('SignUp')}
            accessibilityLabel={t('home', 'Home')}
          >
             <Text> </Text>
            <Text style={styles.homeButtonText}>{t('home', "Don't have an account? Sign up")}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingVertical: 30,
  },
  formContainer: {
    width: '88%',
    padding: 24,
    backgroundColor: '#fff',
    borderRadius: 18,
        shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 32,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#23242B',
    letterSpacing: 1,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: '#F7F8FA',
    color: '#23242B',
  },
  button: {
    backgroundColor: '#222',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 8,
    shadowColor: '#222',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  homeButtonLink: {
    alignSelf: 'center',
    marginBottom: 10,
  },
  homeButtonText: {
    color: '#222',
    fontSize: 15,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  errorText: {
    color: '#D32F2F',
    marginBottom: 10,
    textAlign: 'center',
    fontSize: 14,
  },
});