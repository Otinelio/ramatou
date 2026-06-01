import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Waves } from "lucide-react";

export function SplashScreen() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    // Show splash screen for 2.5 seconds to give a premium feel and allow initial resources to load
    const timer = setTimeout(() => {
      setShow(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#FDFBF7]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        >
          {/* Logo / Brand Name */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col items-center gap-4"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#1A6B72] text-[#FDFBF7] shadow-lg">
              <Waves size={40} />
            </div>
            
            <h1 className="font-display text-4xl font-bold tracking-wider text-[#0F2942] md:text-5xl">
              RAMATOU
            </h1>
            <p className="font-accent text-lg tracking-[0.3em] text-[#D8624E] uppercase">
              Plage
            </p>
          </motion.div>

          {/* Loading Indicator */}
          <motion.div
            className="mt-12 h-1 w-48 overflow-hidden rounded-full bg-black/5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <motion.div
              className="h-full bg-[#1A6B72]"
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{
                repeat: Infinity,
                duration: 1.5,
                ease: "easeInOut",
              }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
