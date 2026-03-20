import React from 'react';
import { StatusBar } from 'react-native';
import AppProviders from './AppProviders';
import RootNavigator from '../navigation';
import { colors } from '../theme';

export default function App() {
  return (
    <AppProviders>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.surface}
      />
      <RootNavigator />
    </AppProviders>
  );
}
