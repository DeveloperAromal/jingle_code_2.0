import { useEffect, useState } from "react";
import { renderThumbnail } from "../helpers/thumbnails";

export function useThumbnails(names: string[], color: string) {
  const [images, setImages] = useState<Record<string, string>>({});
  const key = names.join();

  useEffect(() => {
    let current = true;
    const run = async () => {
      for (const name of key.split(",")) {
        const image = await renderThumbnail(name, color);
        if (!current) return;
        setImages((all) => ({ ...all, [name]: image }));
      }
    };
    const timer = window.setTimeout(() => void run().catch(() => undefined), 60);
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [key, color]);

  return images;
}
