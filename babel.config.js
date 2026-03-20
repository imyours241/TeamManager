module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // WatermelonDB decorator support
    ['@babel/plugin-proposal-decorators', {legacy: true}],
    // Environment variables from .env
    ['module:react-native-dotenv', {
      envName: 'APP_ENV',
      moduleName: '@env',
      path: '.env',
      safe: false,
      allowUndefined: true,
    }],
    // React Native Reanimated - MUST BE LAST
    'react-native-reanimated/plugin',
  ],
};
