import React, { useEffect } from 'react';
import { ActivityIndicator, StatusBar, Text, View } from 'react-native';

export interface SplashScreenProps {
  onDone?: () => void;
  timeoutMs?: number;
  title?: string;
}

const SplashScreen: React.FC<SplashScreenProps> = ({
  onDone,
  timeoutMs = 1500,
  title = 'DistroTrack',
}) => {
  useEffect(() => {
    if (!timeoutMs || timeoutMs <= 0) return;
    const t = setTimeout(() => onDone?.(), timeoutMs);
    return () => clearTimeout(t);
  }, [onDone, timeoutMs]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#1a1a1a',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <StatusBar barStyle='light-content' />
      <Text
        style={{
          color: '#f25151',
          fontSize: 34,
          fontWeight: 'bold',
          letterSpacing: 1,
          textTransform: 'uppercase',
        }}>
        {title}
      </Text>
      <Text
        style={{
          color: '#f3b3b3',
          fontSize: 14,
          marginTop: 6,
          opacity: 0.8,
        }}>
        Initializing system...
      </Text>
      <ActivityIndicator
        size='large'
        color='#f25151'
        style={{ marginTop: 18 }}
      />
    </View>
  );
};

export default SplashScreen;
