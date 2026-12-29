import { useState } from "react";
import { PLACEHOLDER_PHOTO } from "../../shared/catalog";

type ProductPhotoProps = {
  src: string;
  alt: string;
};

export function ProductPhoto({ src, alt }: ProductPhotoProps) {
  const [current, setCurrent] = useState(src);
  return (
    <img
      className="product-photo"
      src={current}
      alt={alt}
      width={1200}
      height={1200}
      onError={() => {
        if (current !== PLACEHOLDER_PHOTO) setCurrent(PLACEHOLDER_PHOTO);
      }}
    />
  );
}
