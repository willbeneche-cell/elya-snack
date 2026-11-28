import type { AnchorHTMLAttributes, ReactNode } from "react";
import { navigate } from "./next-navigation";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode; prefetch?: boolean; scroll?: boolean; replace?: boolean };
export default function Link({ href, onClick, prefetch: _p, scroll, replace, ...rest }: Props) {
  return (
    <a
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        if (href.startsWith("#") || /^https?:/.test(href)) return;
        e.preventDefault();
        navigate(href, !!replace, scroll !== false);
      }}
    />
  );
}
