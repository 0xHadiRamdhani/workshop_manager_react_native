import { Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { BorderRadius, Spacing, WorkshopColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

// Custom Tab Bar Component
const CustomTabBar = ({ state, descriptors, navigation }: any) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const getTabIcon = (routeName: string, focused: boolean) => {
    const icons: Record<string, string> = {
      dashboard: focused ? '🏠' : '🏡',
      customers: focused ? '👥' : '👤',
      'service-orders': focused ? '🔧' : '🔨',
      inventory: focused ? '📦' : '📋',
      profile: focused ? '👤' : '🙂',
    };
    return icons[routeName] || '📱';
  };

  const getTabLabel = (routeName: string) => {
    const labels: Record<string, string> = {
      dashboard: 'Beranda',
      customers: 'Pelanggan',
      'service-orders': 'Service',
      inventory: 'Stok',
      profile: 'Profil',
    };
    return labels[routeName] || routeName;
  };

  return (
    <View style={styles.tabBarContainer}>
      <View style={styles.tabBar}>
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const label = getTabLabel(route.name);
          const isFocused = state.index === index;

          // Hide tabs based on role
          if ((route.name === 'customers' || route.name === 'inventory') && !isAdmin) {
            return null;
          }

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
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              style={styles.tabButton}
            >
              <View style={[
                styles.tabIconContainer,
                isFocused && styles.tabIconContainerFocused
              ]}>
                <Text style={[
                  styles.tabIcon,
                  isFocused && styles.tabIconFocused
                ]}>
                  {getTabIcon(route.name, isFocused)}
                </Text>
              </View>
              <Text style={[
                styles.tabLabel,
                isFocused && styles.tabLabelFocused
              ]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="dashboard" />
      <Tabs.Screen name="customers" />
      <Tabs.Screen name="service-orders" />
      <Tabs.Screen name="inventory" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    backgroundColor: WorkshopColors.surface,
    borderTopWidth: 1,
    borderTopColor: WorkshopColors.border,
    paddingBottom: 20, // Safe area for iPhone
  },
  tabBar: {
    flexDirection: 'row',
    height: 60,
    paddingHorizontal: Spacing.sm,
    paddingTop: Spacing.sm,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
  },
  tabIconContainer: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  tabIconContainerFocused: {
    backgroundColor: WorkshopColors.primary + '20', // 20% opacity
  },
  tabIcon: {
    fontSize: 20,
    textAlign: 'center',
  },
  tabIconFocused: {
    color: WorkshopColors.primary,
  },
  tabLabel: {
    fontSize: 12,
    color: WorkshopColors.textSecondary,
    textAlign: 'center',
  },
  tabLabelFocused: {
    color: WorkshopColors.primary,
    fontWeight: '600',
  },
});
