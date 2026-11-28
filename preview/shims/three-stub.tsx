import { useEffect } from "react";
// three.js is not installed in this preview environment: the 3D scene is replaced by this marker.
export default function PouchCarouselStub() {
  useEffect(() => {
    document.documentElement.dataset.threeStub = "mounted";
  }, []);
  return <div data-three-stub className="absolute inset-0" />;
}
