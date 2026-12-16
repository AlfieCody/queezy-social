// Use with: EXPO_OVERRIDE_METRO_CONFIG=<this file>, run from the app's folder.
// Swaps the native-only modules for small web stand-ins. Nothing here changes a screen.
const path = require('path');
const root = process.cwd();
const { getDefaultConfig } = require(root + '/node_modules/expo/metro-config');
const config = getDefaultConfig(root);
config.watchFolders = [...(config.watchFolders || []), __dirname];
config.resolver.nodeModulesPaths = [root + '/node_modules'];
const shims = {
  'expo-secure-store': 'secure-store.js',
  'expo-file-system/legacy': 'fs.js',
  'expo-iap': 'iap.js',
  'react-native-webview': 'webview.js',
  '@react-native-community/datetimepicker': 'dtp.js',
  'react-native-safe-area-context': 'safe-area.js',
};
const orig = config.resolver.resolveRequest;
config.resolver.resolveRequest = (ctx, name, platform) =>
  platform === 'web' && shims[name]
    ? { type: 'sourceFile', filePath: path.join(__dirname, shims[name]) }
    : (orig || ctx.resolveRequest)(ctx, name, platform);
module.exports = config;
