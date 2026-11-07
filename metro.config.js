const { getDefaultConfig } = require('expo/metro-config');
const path = require('node:path');

const config = getDefaultConfig(__dirname);
// Tamagui theme context must be shared when npm installs duplicate peer copies.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@tamagui/core' || moduleName === '@tamagui/web') {
    return context.resolveRequest({
      ...context, originModulePath: path.join(__dirname, 'package.json'),
    }, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};
module.exports = config;
