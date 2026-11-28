import type { ImgHTMLAttributes } from "react";
type Props = ImgHTMLAttributes<HTMLImageElement> & { priority?: boolean; src: string };
export default function Image({ priority, ...rest }: Props) {
  return <img decoding="async" loading={priority ? "eager" : "lazy"} {...rest} />;
}
