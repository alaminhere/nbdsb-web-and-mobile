const config = {
  nextPublicApiUrl: process.env.NEXT_PUBLIC_API_URL ?? "",
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME ?? "",
    apiKey: process.env.CLOUDINARY_API_KEY ?? "",
    apiSecret: process.env.CLOUDINARY_API_SECRET ?? "",

    publicPresetName: process.env.NEXT_PUBLIC_PRESET_NAME ?? "",
    publicCloudName: process.env.NEXT_PUBLIC_CLOUD_NAME ?? "",
  },
  google: {
    webClientId: process.env.WEB_CLIENT_ID ?? "",
    androidClientId: process.env.ANDROID_CLIENT_ID ?? "",
  },
  firebase: {
    firebaseServiceAccount: process.env.FIREBASE_SERVICE_ACCOUNT ?? "",
  },
  socket: {
    nextPublicSocketUrl: process.env.NEXT_PUBLIC_SOCKET_URL ?? "",
  },
};
export default config;
