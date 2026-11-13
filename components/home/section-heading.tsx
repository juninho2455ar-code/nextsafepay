'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

type SectionHeadingProps = {
  index?: string
  eyebrow: string
  title: React.ReactNode
  description?: string
  align?: 'left' | 'center'
  className?: string
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
}: SectionHeadingProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.55, ease: 'easeOut' }}
      className={cn(
        'flex max-w-2xl flex-col gap-6',
        align === 'center' && 'mx-auto items-center text-center',
        className,
      )}
    >
      <span className="text-sm font-medium tracking-normal text-foreground/60">{eyebrow}</span>
      <h2 className="text-balance text-4xl font-semibold leading-[1.1] tracking-[-0.045em] text-foreground md:text-[2.6rem]">
        {title}
      </h2>
      {description && (
        <p className="text-pretty text-[16px] leading-[1.7] text-foreground/60">
          {description}
        </p>
      )}
    </motion.div>
  )
}
