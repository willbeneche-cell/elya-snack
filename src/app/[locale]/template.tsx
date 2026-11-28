import type { ReactNode } from "react";

/**
 * A template re-mounts on every navigation, so the page content plays its
 * entrance each time (header, footer and cart stay put in the layout).
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
