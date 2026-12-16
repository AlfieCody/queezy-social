// Browsers report no notch or home bar, so the screenshots get an iPhone's real insets.
// shoot.py sets window.__insets. The path below is the real package.
const real = require('react-native-safe-area-context/lib/commonjs/index.js');
const zero = { top: 0, right: 0, bottom: 0, left: 0 };
module.exports = { ...real, useSafeAreaInsets: () => ({ ...zero, ...(globalThis.__insets || {}) }) };
