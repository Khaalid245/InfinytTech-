import React, { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { cn } from '../../utils/cn';

interface SiteMotionChromeProps {
  theme?: 'dark' | 'light';
}

export const ScrollProgressBar: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2.5px] z-50 origin-left pointer-events-none bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500"
      style={{ scaleX }}
    />
  );
};

export const BackToTopButton: React.FC<SiteMotionChromeProps> = ({
  theme = 'dark',
}) => {
  const [visible, setVisible] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const isDark = theme === 'dark';

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.9 }}
          transition={{ duration: 0.2 }}
          whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.05 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
          className={cn(
            'fixed bottom-5 left-5 z-30 w-10 h-10 rounded-full border shadow-lg flex items-center justify-center transition-colors cursor-pointer',
            isDark
              ? 'bg-[#121417]/90 border-[#2A2F3A] text-slate-200 hover:border-amber-500/60 hover:text-amber-400 shadow-black/40'
              : 'bg-white/90 border-slate-200 text-slate-700 hover:border-amber-500 hover:text-amber-600 shadow-slate-300/60'
          )}
        >
          <ArrowUp className="w-4 h-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
};
