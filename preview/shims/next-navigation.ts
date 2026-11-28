import { useMemo, useSyncExternalStore } from "react";

const EVENT = "elya:navigate";
function subscribe(cb: () => void) {
  window.addEventListener("popstate", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(EVENT, cb);
  };
}
export function navigate(url: string, replace = false, scroll = true) {
  if (replace) history.replaceState(null, "", url);
  else history.pushState(null, "", url);
  window.dispatchEvent(new Event(EVENT));
  if (scroll && !replace) window.scrollTo(0, 0);
}
export function usePathname() {
  return useSyncExternalStore(subscribe, () => location.pathname, () => "/fr");
}
export function useSearchParams() {
  const s = useSyncExternalStore(subscribe, () => location.search, () => "");
  return useMemo(() => new URLSearchParams(s), [s]);
}
export function useRouter() {
  return {
    push: (u: string, o?: { scroll?: boolean }) => navigate(u, false, o?.scroll !== false),
    replace: (u: string, o?: { scroll?: boolean }) => navigate(u, true, o?.scroll !== false),
    back: () => history.back(),
    refresh: () => {},
    prefetch: () => {},
  };
}
export function notFound(): never {
  throw new Error("NEXT_NOT_FOUND");
}
