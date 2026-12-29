export default {
  expo: {
    name: "RepLog",
    slug: "replog",
    version: process.env.APP_VERSION || "2.0.0",
    orientation: "portrait",
    icon: "./src/assets/images/icon.png",
    scheme: "replog",
    userInterfaceStyle: "automatic",
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.replog.ios.app",
      buildNumber: process.env.APP_BUILD || "1",
      infoPlist: { ITSAppUsesNonExemptEncryption: false }
    },
    android: {
      package: "com.replog.android.app",
      versionCode: Number(process.env.APP_BUILD) || 1,
      adaptiveIcon: {
        backgroundColor: "#E6F4FE",
        foregroundImage: "./src/assets/images/android-icon-foreground.png",
        backgroundImage: "./src/assets/images/android-icon-background.png",
        monochromeImage: "./src/assets/images/android-icon-monochrome.png"
      },
      predictiveBackGestureEnabled: false
    },
    web: {
      output: "static",
      favicon: "./src/assets/images/favicon.png"
    },
    plugins: [
      "expo-router",
      [
        "expo-splash-screen",
        {
          image: "./src/assets/images/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#ffffff",
          dark: {
            backgroundColor: "#000000"
          }
        }
      ],
      "expo-web-browser",
      "expo-secure-store",
      "expo-document-picker"
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true
    }
  }
};