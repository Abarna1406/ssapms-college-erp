import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle, X, BookOpen, MessageCircle, Keyboard } from "lucide-react";

export function FloatingHelpButton() {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-6 right-6 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="mb-3 w-64 rounded-2xl border border-border bg-popover p-2 shadow-2xl"
          >
            <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Need help?</p>
            {[
              { icon: BookOpen, label: "Documentation" },
              { icon: Keyboard, label: "Keyboard shortcuts" },
              { icon: MessageCircle, label: "Contact support" },
            ].map((it) => (
              <button key={it.label} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-muted transition-colors">
                <it.icon className="h-4 w-4 text-primary-600" /> {it.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        whileTap={{ scale: 0.92 }}
        onClick={() => setOpen((o) => !o)}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary-600 to-accent-600 text-white shadow-glow"
      >
        {open ? <X className="h-5 w-5" /> : <HelpCircle className="h-5 w-5" />}
      </motion.button>
    </div>
  );
}
