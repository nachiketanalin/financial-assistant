import React from 'react';
import { SafeAreaView } from 'react-native';
import { WebView } from 'react-native-webview';

const CHATBOT_URL = 'https://elevenlabs.io/app/talk-to?agent_id=agent_9101k0zhgsrhe53a7yagca6t03yh';

export default function PersonalAgentScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <WebView
        source={{ uri: CHATBOT_URL }}
        style={{ flex: 1 }}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
      />
    </SafeAreaView>
  );
} 