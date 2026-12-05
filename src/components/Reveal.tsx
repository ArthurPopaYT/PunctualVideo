import type { CSSProperties, ReactNode } from 'react';
import { useInView } from '../hooks/useInView';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** Adds a blur-to-sharp settle on top of the fade + lift. */
  blur?: boolean;
}

/** Fades + lifts (optionally un-blurs) its children the first time they scroll into view. */
export function Reveal({ children, delay = 0, className = '', blur = false }: RevealProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`reveal ${blur ? 'reveal-blur' : ''} ${inView ? 'is-visible' : ''} ${className}`}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}
