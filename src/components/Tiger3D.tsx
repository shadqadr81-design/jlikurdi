import { useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

/** The Shad tiger mark, rendered as a layered 3D object that follows the cursor. */
export default function Tiger3D({ className = '' }: { className?: string }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotY = useSpring(useTransform(mx, [-1, 1], [-22, 22]), { stiffness: 80, damping: 18 });
  const rotX = useSpring(useTransform(my, [-1, 1], [16, -16]), { stiffness: 80, damping: 18 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [mx, my]);

  return (
    <div className={`relative aspect-square ${className}`} style={{ perspective: 1200 }}>
      <motion.div style={{ rotateX: rotX, rotateY: rotY }} className="preserve-3d relative h-full w-full">
        {/* glow */}
        <motion.div
          style={{ z: -120 }}
          className="absolute inset-[12%] rounded-full bg-tiger/35 blur-[80px]"
          animate={{ opacity: [0.6, 1, 0.6], scale: [0.95, 1.05, 0.95] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* hexagonal frame */}
        <motion.svg style={{ z: -60 }} viewBox="0 0 100 100" className="absolute inset-[4%] h-[92%] w-[92%]">
          <polygon
            points="50,2 93,26 93,74 50,98 7,74 7,26"
            fill="none"
            stroke="rgba(244,239,230,0.14)"
            strokeWidth="0.3"
          />
          <polygon
            points="50,10 86,30 86,70 50,90 14,70 14,30"
            fill="none"
            stroke="rgba(255,107,26,0.35)"
            strokeWidth="0.25"
            strokeDasharray="2 3"
          />
        </motion.svg>

        {/* orbit rings */}
        <div className="preserve-3d absolute inset-0" style={{ transform: 'rotateX(72deg) translateZ(-20px)' }}>
          <div className="absolute inset-[2%] animate-spin-slow rounded-full border border-tiger/40 border-t-transparent border-l-transparent" />
          <div className="absolute inset-[10%] animate-spin-slower rounded-full border border-dashed border-bone/15" />
          <div className="absolute inset-[2%] animate-spin-slow">
            <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-tiger shadow-[0_0_20px_4px_rgba(255,107,26,0.7)]" />
          </div>
        </div>
        <div className="preserve-3d absolute inset-0" style={{ transform: 'rotateY(70deg) rotateX(10deg)' }}>
          <div className="absolute inset-[6%] animate-spin-slower rounded-full border border-glacier/20 border-b-transparent" />
        </div>

        {/* tiger */}
        <motion.div
          style={{ z: 70 }}
          className="absolute inset-[17%]"
          animate={{ y: [0, -14, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <img
            src="/brand/tiger.png"
            alt="Shad tiger"
            className="h-full w-full object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.7)]"
            draggable={false}
          />
        </motion.div>

        {/* floating code chips — from the logo */}
        <motion.div
          style={{ z: 140 }}
          className="absolute right-[6%] top-[16%] rounded-lg border border-tiger/40 bg-ink/70 px-2.5 py-1 font-mono text-xs text-tiger backdrop-blur"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          dir="ltr"
        >
          &lt;/&gt;
        </motion.div>
        <motion.div
          style={{ z: 110 }}
          className="absolute bottom-[18%] left-[4%] flex items-center gap-1.5 rounded-full border border-bone/15 bg-ink/70 px-3 py-1 font-mono text-[10px] tracking-widest text-bone/80 backdrop-blur"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
          dir="ltr"
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" /> REC
        </motion.div>
      </motion.div>
    </div>
  );
}
