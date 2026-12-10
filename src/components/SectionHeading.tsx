import { motion } from 'framer-motion';

export default function SectionHeading({
  eyebrow,
  title,
  desc,
  number,
  light = false,
}: {
  eyebrow: string;
  title: string;
  desc: string;
  number: string;
  light?: boolean;
}) {
  return (
    <div className="relative mb-14 grid gap-8 md:mb-20 md:grid-cols-[1fr_auto] md:items-end">
      <span
        aria-hidden
        dir="ltr"
        className={`pointer-events-none absolute -top-16 end-0 select-none font-display text-[9rem] font-black leading-none md:-top-24 md:text-[14rem] ${
          light ? 'text-ink/[0.04]' : 'text-outline'
        }`}
        style={{ fontFamily: '"Bodoni Moda", serif' }}
      >
        {number}
      </span>
      <div className="relative max-w-3xl">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="label mb-5 flex items-center gap-3 text-tiger"
        >
          <span className="h-px w-10 bg-tiger" />
          {eyebrow}
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 40, rotateX: -40 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformPerspective: 800, transformOrigin: 'bottom' }}
          className={`font-display text-4xl font-semibold leading-[1.05] sm:text-5xl md:text-7xl ${light ? 'text-ink' : 'text-bone'}`}
        >
          {title}
        </motion.h2>
      </div>
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className={`relative max-w-sm text-base leading-relaxed ${light ? 'text-ink/60' : 'text-mist'}`}
      >
        {desc}
      </motion.p>
    </div>
  );
}
