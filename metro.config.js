const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Block heavy unused modules from bundling
config.resolver.blockList = [
  /node_modules\/@shopify\/react-native-skia\/.*/,
  /node_modules\/victory-native\/.*/,
];

module.exports = config;
