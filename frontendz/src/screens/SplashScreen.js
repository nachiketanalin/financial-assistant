import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';

export default function SplashScreen({ navigation }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('SignUp');
    }, 5000);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      {/* Logo and App Name */}
      

      {/* Illustration with glow */}
      <View style={styles.illustrationBox}>
        <View style={styles.imageBackground}>
          <Image
            source={require('../../assets/icon.png')}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>
      </View>

      {/* Headline */}
      <Text style={styles.headline}>
        Manage your business{'\n'}smarter & more organized
      </Text>

      {/* Subtext */}
      <Text style={styles.subtext}>
        Elegant tools to run and scale your finances in one app.
      </Text>

      {/* Button */}
      <TouchableOpacity style={styles.button} onPress={() => navigation.replace('SignUp')}>
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    alignSelf: 'flex-start',
  },
  logoCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    marginRight: 10,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  logoText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 22,
    fontFamily: 'Poppins',
    letterSpacing: 1,
  },
  illustrationBox: {
    marginTop: 30,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: 200,
  },
  imageBackground: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#1e1e1e',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
  },
  illustration: {
    width: 160,
    height: 160,
  },
  headline: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '700',
    fontFamily: 'Poppins',
    textAlign: 'center',
    marginVertical: 10,
    lineHeight: 34,
  },
  subtext: {
    color: '#aaa',
    fontSize: 15,
    fontFamily: 'Poppins',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  button: {
    backgroundColor: '#2c2c2c',
    borderRadius: 30,
    paddingVertical: 16,
    paddingHorizontal: 48,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
    fontFamily: 'Poppins',
  },
});
