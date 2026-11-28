import { createElement, lazy, Suspense, type ComponentType } from "react";
export default function dynamic<P extends object>(loader: () => Promise<{ default: ComponentType<P> } | ComponentType<P>>) {
  const Lazy = lazy(async () => {
    const m = await loader();
    return { default: ("default" in (m as object) ? (m as { default: ComponentType<P> }).default : (m as ComponentType<P>)) };
  });
  return (props: P) => createElement(Suspense, { fallback: null }, createElement(Lazy, props));
}
