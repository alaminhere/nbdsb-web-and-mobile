import config from "@/config/config";

const generateImgURL = async (file: File) => {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("upload_preset", config.cloudinary.publicPresetName!);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${config.cloudinary.publicCloudName}/image/upload`,
    {
      method: "POST",
      body: formData, 
    },
  );

  const data = await res.json();
  if (!res.ok) {
    return {
      success: false,
      message: data.error.message || "Failed to upload image",
    };
  }
  return {
    success: true,
    message: "",
    url: data.secure_url,
    public_id: data.public_id,
  };
};

export default generateImgURL;
