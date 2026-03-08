import { WHATSAPP_NUMBER } from "@/lib/constants";
import { MessageCircle } from "lucide-react";
import { motion } from "motion/react";

export function FloatingWhatsApp() {
  return (
    <motion.a
      data-ocid="home.floating_whatsapp_button"
      href={`https://wa.me/${WHATSAPP_NUMBER}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact us on WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, type: "spring", stiffness: 200, damping: 15 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      className="fixed bottom-6 right-5 z-50 flex items-center justify-center w-14 h-14 rounded-full shadow-gold"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.70 0.18 152), oklch(0.58 0.20 148))",
      }}
    >
      <MessageCircle className="w-7 h-7 text-white fill-white/20" />
      {/* Pulse ring */}
      <span
        className="absolute inset-0 rounded-full animate-ping opacity-30"
        style={{ background: "oklch(0.70 0.18 152)" }}
      />
    </motion.a>
  );
}
