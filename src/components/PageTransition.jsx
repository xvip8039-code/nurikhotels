import { motion } from 'framer-motion'

// Sahifalararo oltin chiziqli parda
export default function PageTransition({ children }) {
  return (
    <>
      <motion.div
        className="fixed inset-0 z-[70] pointer-events-none bg-obsidian"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 1 }}
        style={{ originY: 0 }}
        transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
      >
        <motion.div className="absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent" />
      </motion.div>
      <motion.main
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6, delay: 0.25 }}
      >
        {children}
      </motion.main>
    </>
  )
}
