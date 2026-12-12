
import { useEffect, useRef } from 'react';

function CustomCursor() {
  const cursorRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;

    if (!cursor || !dot || !ring) return;

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let animationFrame;

    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;

      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;

      if (
        Math.abs(mouseX - ringX) > 0.5 ||
        Math.abs(mouseY - ringY) > 0.5
      ) {
        animationFrame = requestAnimationFrame(animateRing);
      } else {
        ringX = mouseX;
        ringY = mouseY;
        ring.style.left = `${ringX}px`;
        ring.style.top = `${ringY}px`;
        animationFrame = null;
      }
    };

    const handleMouseMove = (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;

      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;

      if (!animationFrame) {
        animationFrame = requestAnimationFrame(animateRing);
      }

      const target = event.target;

      if (!(target instanceof Element)) return;

      const isInput = target.closest(
        'input, textarea, select, [contenteditable="true"]'
      );

      const isInteractive = target.closest(
        'button, a, [role="button"], .event-card, .booking-card, .dash-nav-link'
      );

      cursor.classList.toggle('cursor-hidden', Boolean(isInput));
      cursor.classList.toggle('cursor-hover', Boolean(isInteractive));
    };

    document.addEventListener('mousemove', handleMouseMove);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <div className="event-glow-cursor" ref={cursorRef}>
      <span className="event-cursor-dot" ref={dotRef} />
      <span className="event-cursor-ring" ref={ringRef} />
    </div>
  );
}

export default CustomCursor;
