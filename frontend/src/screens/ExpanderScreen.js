import React from 'react';
import { SafeAreaView } from 'react-native';
import { WebView } from 'react-native-webview';

const CHATBOT_URL = 'https://data-devs.app.n8n.cloud/webhook/895cfbdc-d90f-4e40-a73f-df02674b00c4/chat';

export default function ExpanderScreen() {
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