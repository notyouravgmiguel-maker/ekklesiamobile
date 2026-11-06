import React from 'react';
import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Home, PlayCircle, HeartHandshake, Calendar, User } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { LiquidGlassDock } from '../../components/navigation/LiquidGlassDock';

export default function TabsLayout() {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      <Tabs
        tabBar={(props) => <LiquidGlassDock {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
          }}
        />
        <Tabs.Screen
          name="sermons"
          options={{
            title: 'Sermons',
          }}
        />
        <Tabs.Screen
          name="give"
          options={{
            title: 'Give',
          }}
        />
        <Tabs.Screen
          name="events"
          options={{
            title: 'Events',
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'My ID',
          }}
        />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
