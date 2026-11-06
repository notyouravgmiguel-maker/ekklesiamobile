import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Home, PlayCircle, HeartHandshake, Calendar, User } from 'lucide-react-native';
import { useAppTheme } from '../../theme/ThemeContext';
import { MiniPlayer } from '../player/MiniPlayer';

const TAB_ICONS: Record<string, any> = {
  index: Home,
  sermons: PlayCircle,
  give: HeartHandshake,
  events: Calendar,
  profile: User,
};

const TAB_LABELS: Record<string, string> = {
  index: 'Home',
  sermons: 'Sermons',
  give: 'Give',
  events: 'Events',
  profile: 'My ID',
};

export interface LiquidGlassDockProps {
  state: any;
  descriptors: any;
  navigation?: any;
  navigateToTab?: (routeKey: string) => void;
  emitter?: any;
  insets?: any;
}

export function LiquidGlassDock({
  state,
  descriptors,
  navigation,
  navigateToTab,
  emitter,
}: LiquidGlassDockProps) {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  return (
    <View
      style={[
        styles.dockOuterWrapper,
        {
          maxWidth: isTablet ? 620 : 500,
          left: isTablet ? (width - 620) / 2 : 10,
          right: isTablet ? (width - 620) / 2 : 10,
        },
      ]}
      pointerEvents="box-none"
    >
      {/* Mini Player floating directly above the glass tab bar */}
      <MiniPlayer />

      {/* Floating Liquid Glass Tab Bar */}
      <View
        style={[
          styles.glassBar,
          {
            backgroundColor: isDark ? 'rgba(32, 22, 28, 0.88)' : 'rgba(255, 255, 255, 0.88)',
            borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.7)',
          },
        ]}
      >
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          const label = TAB_LABELS[route.name] || options.title || route.name;
          const IconComponent = TAB_ICONS[route.name] || Home;

          const onPress = () => {
            const emitFn = emitter?.emit || navigation?.emit;
            const event = emitFn?.({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event?.defaultPrevented) {
              if (navigateToTab) {
                navigateToTab(route.key);
              } else if (navigation?.navigate) {
                navigation.navigate(route.name);
              } else {
                const targetPath = route.name === 'index' ? '/(tabs)' : `/(tabs)/${route.name}`;
                router.push(targetPath as any);
              }
            }
          };

          const onLongPress = () => {
            const emitFn = emitter?.emit || navigation?.emit;
            emitFn?.({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          const activeColor = isDark ? colors.accent : colors.burgundy;
          const inactiveColor = colors.textTertiary;

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={(options as any).tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              style={[
                styles.tabItem,
                isFocused && [
                  styles.tabItemFocused,
                  {
                    backgroundColor: isDark
                      ? 'rgba(197, 155, 39, 0.16)'
                      : 'rgba(106, 19, 36, 0.08)',
                  },
                ],
              ]}
              activeOpacity={0.7}
            >
              <IconComponent
                size={20}
                color={isFocused ? activeColor : inactiveColor}
                strokeWidth={isFocused ? 2.3 : 1.8}
              />
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: isFocused ? activeColor : colors.textSecondary,
                    fontWeight: isFocused ? '700' : '500',
                  },
                ]}
                numberOfLines={1}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dockOuterWrapper: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    width: 'auto',
    zIndex: 999,
  },
  glassBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 58,
    borderRadius: 29,
    borderWidth: 1.2,
    paddingHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 12,
    ...(Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(28px) saturate(190%)',
          WebkitBackdropFilter: 'blur(28px) saturate(190%)',
        } as any)
      : {}),
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 2,
    borderRadius: 20,
    marginHorizontal: 1,
  },
  tabItemFocused: {
    paddingVertical: 5,
    paddingHorizontal: 6,
  },
  tabLabel: {
    fontSize: 10,
    marginTop: 2,
    textAlign: 'center',
  },
});
