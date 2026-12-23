import type { ImageAsset } from "@/data/images";

/**
 * next/image source props for a prototype photo (static import) or a CMS
 * photo (URL). Uses the blurred preview when one is available, and keeps the
 * focal point chosen in the CMS in view.
 */
export function imageSource(img: ImageAsset) {
  const hasBlur = typeof img.src !== "string" || Boolean(img.blurDataURL);
  return {
    src: img.src,
    placeholder: hasBlur ? ("blur" as const) : ("empty" as const),
    ...(img.focus ? { style: { objectPosition: img.focus } } : {}),
    ...(typeof img.src === "string" && img.blurDataURL ? { blurDataURL: img.blurDataURL } : {}),
  };
}
