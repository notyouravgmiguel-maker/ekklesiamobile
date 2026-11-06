import React from 'react';
import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native';

interface LoadingSpinnerProps {
  size?: number;
  color?: string;
  duration?: number;
  playState?: 'running' | 'paused';
  className?: string;
}

let LoadingComponent: any = null;
if (Platform.OS === 'web') {
  try {
    // Dynamic import / require for loading-dev on web
    const loadingLib = require('loading-dev');
    LoadingComponent = loadingLib.Loading || loadingLib.default?.Loading || loadingLib.default;
  } catch (e) {
    LoadingComponent = null;
  }
}

export function LoadingSpinner({
  size = 28,
  color = '#6A1324',
  duration = 1000,
  playState = 'running',
}: LoadingSpinnerProps) {
  if (Platform.OS === 'web' && LoadingComponent) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <LoadingComponent size={size} color={color} duration={duration} playState={playState} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <ActivityIndicator size={size > 30 ? 'large' : 'small'} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

