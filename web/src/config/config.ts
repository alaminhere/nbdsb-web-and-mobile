const config = {
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME ?? "",
    apiKey: process.env.CLOUDINARY_API_KEY ?? "",
    apiSecret: process.env.CLOUDINARY_API_SECRET ?? "",

    publicPresetName: process.env.NEXT_PUBLIC_PRESET_NAME ?? "",
    publicCloudName: process.env.NEXT_PUBLIC_CLOUD_NAME ?? "",
  },
  nextPublicApiUrl: process.env.NEXT_PUBLIC_API_URL ?? "",
};
export default config;
