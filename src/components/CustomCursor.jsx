import { useEffect, useRef } from "react";

export default function CustomCursor() {
  const coreRef = useRef();
  const trailRef = useRef();
  const pos = useRef({ tx: 0, ty: 0, cx: 0, cy: 0 });

  useEffect(() => {
    const isCoarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    if (isCoarse) return;

    const onMove = (e) => {
      pos.current.tx = e.clientX;
      pos.current.ty = e.clientY;
      if (coreRef.current) {
        coreRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf;
    const loop = () => {
      pos.current.cx += (pos.current.tx - pos.current.cx) * 0.18;
      pos.current.cy += (pos.current.ty - pos.current.cy) * 0.18;
      if (trailRef.current) {
        trailRef.current.style.transform = `translate(${pos.current.cx}px, ${pos.current.cy}px) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div ref={coreRef} className="cursor-core" aria-hidden="true" />
      <div ref={trailRef} className="cursor-trail" aria-hidden="true" />
    </>
  );
}
