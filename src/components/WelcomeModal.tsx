import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

export default function WelcomeModal() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const seen = sessionStorage.getItem("rn_welcome_shown");
    if (!seen) {
      const t = setTimeout(() => setShow(true), 400);
      return () => clearTimeout(t);
    }
    return undefined;
  }, []);

  function close() {
    sessionStorage.setItem("rn_welcome_shown", "true");
    setShow(false);
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="welcome-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.82)", backdropFilter: "blur(6px)" }}
          onClick={close}
        >
          <motion.div
            initial={{ scale: 0.7, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: -20 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
            onClick={(e) => e.stopPropagation()}
            className="relative text-center max-w-lg w-full"
          >
            {/* Glow rings */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="welcome-ring welcome-ring-1" />
              <div className="welcome-ring welcome-ring-2" />
              <div className="welcome-ring welcome-ring-3" />
            </div>

            {/* Content */}
            <div className="relative z-10 px-6 py-10">
              {/* Logo glow */}
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="text-6xl mb-4"
              >
                📱
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="welcome-sub-text text-sm font-semibold uppercase tracking-[0.25em] mb-3"
              >
                Welcome to
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="welcome-glow-text text-4xl sm:text-5xl font-extrabold leading-tight mb-2"
              >
                RN Mobile Hub
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55 }}
                className="text-gray-300 text-sm mb-8"
              >
                Narayansthan-8, Besisahar, Lamjung — Nepal's Best Mobile Shop
              </motion.p>

              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                onClick={close}
                className="bg-primary text-white px-8 py-3 rounded-full font-bold text-base shadow-lg hover:bg-primary/90 transition-colors"
              >
                Explore Shop →
              </motion.button>
            </div>

            {/* Close */}
            <button
              onClick={close}
              className="absolute top-2 right-2 text-white/50 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
