import { useEffect, useState } from "react";

// Profile photo: uploaded via admin (settings) → /profile.jpg → /profile.jpeg → null
export default function useProfilePhoto() {
  const [src, setSrc] = useState("/profile.jpg");

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((s) => { if (s.profile_image) setSrc(s.profile_image); })
      .catch(() => {});
  }, []);

  const onError = (e) => {
    const img = e.currentTarget;
    if (img.src.endsWith("/profile.jpg")) {
      img.src = "/profile.jpeg";
    } else {
      img.style.display = "none";
      if (img.nextSibling?.style) img.nextSibling.style.display = "flex";
    }
  };

  return { src, onError };
}
