import { View, Pressable, Text, Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';

export default function BottomTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();

  const renderIcon = (routeName: string, isFocused: boolean) => {
    let iconName = 'home';
    
    switch (routeName) {
      case 'index':
        iconName = isFocused ? 'home' : 'home-outline';
        break;
      case 'chat':
        iconName = isFocused ? 'robot' : 'robot-outline';
        break;
      case 'dashboard':
        iconName = isFocused ? 'chart-bar' : 'chart-bar';
        break;
      case 'psikolog':
        iconName = isFocused ? 'brain' : 'brain';
        break;
    }

    return (
      <MaterialCommunityIcons 
        name={iconName as any} 
        size={24} 
        color={isFocused ? colors['on-primary-container'] : colors['on-surface-variant']} 
      />
    );
  };

  const getLabel = (routeName: string) => {
    switch (routeName) {
      case 'index': return 'Beranda';
      case 'chat': return 'Chat AI';
      case 'dashboard': return 'Dashboard';
      case 'psikolog': return 'Psikolog';
      default: return '';
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
      <View style={styles.tabRow}>
        {state.routes.map((route: any, index: number) => {
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={index}
              onPress={onPress}
              style={[
                styles.tabItem,
                isFocused && styles.tabItemActive,
              ]}
            >
              {renderIcon(route.name, isFocused)}
              <Text
                style={[
                  styles.tabLabel,
                  { color: isFocused ? colors['on-primary-container'] : colors['on-surface-variant'] },
                ]}
              >
                {getLabel(route.name)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 12,
      },
      web: {
        boxShadow: '0px -4px 12px rgba(0, 0, 0, 0.08)',
      },
    }),
    borderTopWidth: 1,
    borderTopColor: 'rgba(190, 201, 197, 0.2)',
  },
  tabRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 9999,
  },
  tabItemActive: {
    backgroundColor: colors['primary-container'],
  },
  tabLabel: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 11,
    letterSpacing: 1,
    marginTop: 4,
  },
});
