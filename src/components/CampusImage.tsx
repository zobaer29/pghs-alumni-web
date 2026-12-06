/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ImgHTMLAttributes } from "react";
import images from "@/lib/static-images.json";

interface CampusImageProps extends Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "src" | "srcSet" | "width" | "height"
> {
  photo: keyof typeof images;
  alt: string;
  fill?: boolean;
  priority?: boolean;
}

// Static exports have no image server. Ship real files and let the browser
// choose a source by viewport width and display density.
export function CampusImage({
  photo,
  alt,
  fill,
  priority,
  style,
  sizes = "100vw",
  loading,
  ...props
}: CampusImageProps) {
  const image = images[photo];
  const layout: CSSProperties = fill
    ? { position: "absolute", inset: 0, width: "100%", height: "100%" }
    : { maxWidth: "100%", height: "auto" };
  return (
    <img
      {...props}
      src={image.src}
      srcSet={image.variants
        .map((variant) => `${variant.src} ${variant.width}w`)
        .join(", ")}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={alt}
      loading={priority ? "eager" : (loading ?? "lazy")}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      style={{ ...layout, ...style }}
    />
  );
}
