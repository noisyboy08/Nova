import { useEffect, useState, useRef } from 'react';

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

export default function useCountUp(end = 0, duration = 2000) {
  const [value, setValue] = useState(0);
  const startRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    startRef.current = null;
    const startValue = 0;

    const step = (ts) => {
      if (!startRef.current) startRef.current = ts;
      const progress = Math.min((ts - startRef.current) / Math.max(duration, 1), 1);
      const eased = easeOutQuart(progress);
      setValue(startValue + (end - startValue) * eased);
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
      else setValue(end);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [end, duration]);

  return Math.round(value);
}
