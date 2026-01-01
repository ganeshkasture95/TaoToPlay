# React Native Vector Icons Setup

This app uses `react-native-vector-icons` for icons. Follow these steps to ensure icons work properly:

## Installation

1. Install dependencies:
```bash
npm install
```

## Android Setup

For React Native 0.83.1, autolinking should handle most of the setup automatically. However, if icons don't appear:

1. Make sure the fonts are copied to the assets folder. Run:
```bash
npx react-native-asset
```

Or manually copy fonts from:
```
node_modules/react-native-vector-icons/Fonts/
```
to:
```
android/app/src/main/assets/fonts/
```

2. Rebuild the app:
```bash
npm run android
```

## iOS Setup

1. Install CocoaPods dependencies:
```bash
cd ios
pod install
cd ..
```

2. The fonts should be automatically linked via CocoaPods.

3. Rebuild the app:
```bash
npm run ios
```

## Troubleshooting

If icons don't appear:
1. Clear Metro bundler cache: `npx react-native start --reset-cache`
2. Clean and rebuild:
   - Android: `cd android && ./gradlew clean && cd ..`
   - iOS: Clean build folder in Xcode
3. Reinstall dependencies: `rm -rf node_modules && npm install`
