/* eslint-disable @next/next/no-img-element */
import type { ImgHTMLAttributes } from "react";

// User uploads are already resized/re-encoded by the API; static hosting has no image proxy.
export function RemoteImage({
  alt = "",
  loading = "lazy",
  decoding = "async",
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  return <img {...props} alt={alt} loading={loading} decoding={decoding} />;
}
