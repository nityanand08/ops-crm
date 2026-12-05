import React, { useEffect, useRef, useState } from 'react';

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function lerp(start: number, end: number, factor: number) {
  return start + (end - start) * factor;
}

/**
 * Lightweight passive scroll observer returning scrollY, normalized page progress (0..1),
 * and scroll direction.
 */
export function useWindowScroll() {
  const [state, setState] = useState({
    scrollY: 0,
    progress: 0,
    direction: 'down' as 'up' | 'down',
  });

  useEffect(() => {
    let lastY = window.scrollY;
    let rafId = 0;

    const update = () => {
      const y = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? clamp(y / docHeight, 0, 1) : 0;
      const direction = y < lastY ? 'up' : 'down';
      lastY = y;
      setState({ scrollY: y, progress, direction });
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return state;
}

/**
 * Top hairline scroll-progress indicator.
 */
export function ScrollProgressBar({ className = '' }: { className?: string }) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let current = 0;
    let target = 0;
    let rafId = 0;

    const readTarget = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      target = docHeight > 0 ? clamp(window.scrollY / docHeight, 0, 1) : 0;
    };

    const tick = () => {
      current = lerp(current, target, 0.18);
      if (Math.abs(target - current) < 0.0005) current = target;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${current})`;
      }
      if (current !== target) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onScroll = () => {
      readTarget();
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    readTarget();
    if (barRef.current) {
      barRef.current.style.transform = `scaleX(${target})`;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className={`pointer-events-none h-[2px] w-full overflow-hidden bg-transparent ${className}`}
      aria-hidden="true"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-signal will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}

/**
 * Viewport-triggered reveal with bespoke architectural cubic-bezier easing.
 */
interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'rise' | 'wipe' | 'scale' | 'left' | 'right';
  delay?: number;
  duration?: number;
  threshold?: number;
  once?: boolean;
}

export function ScrollReveal({
  children,
  className = '',
  variant = 'rise',
  delay = 0,
  duration = 680,
  threshold = 0.01,
  once = true,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Immediately reveal elements already within the viewport on mount
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.98 && rect.bottom > 0) {
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) observer.unobserve(el);
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold, rootMargin: '0px 0px -16px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, once]);

  const hiddenStyles: Record<NonNullable<ScrollRevealProps['variant']>, React.CSSProperties> = {
    rise: { opacity: 0, transform: 'translate3d(0, 24px, 0)' },
    wipe: { opacity: 0, clipPath: 'inset(0% 0% 100% 0%)', transform: 'translate3d(0, 12px, 0)' },
    scale: { opacity: 0, transform: 'translate3d(0, 16px, 0) scale(0.97)' },
    left: { opacity: 0, transform: 'translate3d(-22px, 0, 0)' },
    right: { opacity: 0, transform: 'translate3d(22px, 0, 0)' },
  };

  const shownStyle: React.CSSProperties = {
    opacity: 1,
    transform: 'translate3d(0, 0, 0) scale(1)',
    clipPath: 'inset(0% 0% 0% 0%)',
  };

  return (
    <div ref={ref} className={className}>
      <div
        className="scroll-motion-node will-change-[transform,opacity,clip-path] h-full"
        style={{
          ...(visible ? shownStyle : hiddenStyles[variant]),
          transitionProperty: 'transform, opacity, clip-path',
          transitionDuration: `${duration}ms`,
          transitionDelay: `${delay}ms`,
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Scroll-scrubbed 3D perspective stage that physically flattens and scales up as it scrolls into view.
 */
interface ScrollTiltStageProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}

export function ScrollTiltStage({
  children,
  className = '',
  maxTilt = 10,
}: ScrollTiltStageProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    let currentP = 0;
    let targetP = 0;
    let rafId = 0;

    const computeTarget = () => {
      const rect = outer.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // 0 when top is near bottom of viewport, 1 when top reaches 22% of viewport
      const raw = (vh * 0.92 - rect.top) / (vh * 0.72);
      targetP = clamp(raw, 0, 1);
    };

    const apply = (p: number) => {
      // Ease out cubic
      const eased = 1 - Math.pow(1 - p, 3);
      const tilt = (1 - eased) * maxTilt;
      const scale = 0.945 + eased * 0.055;
      const y = (1 - eased) * 28;
      inner.style.transform = `perspective(1400px) rotateX(${tilt.toFixed(
        3
      )}deg) translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    };

    const tick = () => {
      currentP = lerp(currentP, targetP, 0.12);
      if (Math.abs(targetP - currentP) < 0.001) currentP = targetP;
      apply(currentP);
      if (currentP !== targetP) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onScroll = () => {
      computeTarget();
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    computeTarget();
    currentP = targetP;
    apply(currentP);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [maxTilt]);

  return (
    <div ref={outerRef} className={className}>
      <div
        ref={innerRef}
        className="scroll-motion-node will-change-transform origin-top"
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Continuous scroll-scrubbed parallax translation on X or Y axis with spring damping.
 */
interface ScrollParallaxProps {
  children: React.ReactNode;
  className?: string;
  axis?: 'y' | 'x';
  range?: [number, number];
}

export function ScrollParallax({
  children,
  className = '',
  axis = 'y',
  range = [-28, 28],
}: ScrollParallaxProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [rangeStart, rangeEnd] = range;

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    let current = 0;
    let target = 0;
    let rafId = 0;

    const computeTarget = () => {
      const rect = outer.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const total = vh + rect.height;
      const progress = total > 0 ? clamp((vh - rect.top) / total, 0, 1) : 0.5;
      target = rangeStart + (rangeEnd - rangeStart) * progress;
    };

    const apply = (val: number) => {
      inner.style.transform =
        axis === 'x'
          ? `translate3d(${val.toFixed(2)}px, 0, 0)`
          : `translate3d(0, ${val.toFixed(2)}px, 0)`;
    };

    const tick = () => {
      current = lerp(current, target, 0.11);
      if (Math.abs(target - current) < 0.05) current = target;
      apply(current);
      if (current !== target) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onScroll = () => {
      computeTarget();
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    computeTarget();
    current = target;
    apply(current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [axis, rangeStart, rangeEnd]);

  return (
    <div ref={outerRef} className={className}>
      <div ref={innerRef} className="scroll-motion-node will-change-transform">
        {children}
      </div>
    </div>
  );
}

/**
 * Smooth ease-out count-up number triggered when scrolled into view.
 */
interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
}

export function AnimatedNumber({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  duration = 850,
  className = '',
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = clamp(elapsed / duration, 0, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      setDisplay(value * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [started, value, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/**
 * Scroll-triggered expanding progress bar.
 */
interface AnimatedBarFillProps {
  percent: number;
  className?: string;
  trackClassName?: string;
  delay?: number;
  color?: string;
}

export function AnimatedBarFill({
  percent,
  className = 'bg-foreground',
  trackClassName = 'h-1.5 rounded-full bg-muted overflow-hidden',
  delay = 0,
  color,
}: AnimatedBarFillProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className={trackClassName}>
      <div
        className={`h-full rounded-full ${className}`}
        style={{
          width: visible ? `${clamp(percent, 0, 100)}%` : '0%',
          backgroundColor: color,
          transitionProperty: 'width',
          transitionDuration: '850ms',
          transitionDelay: `${delay}ms`,
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
    </div>
  );
}
