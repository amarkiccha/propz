import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export const WhatsAppButton = ({ projectName, fixed = false }) => {
  const [isHovered, setIsHovered] = useState(false);

  const message = encodeURIComponent(
    `Hi Propz, can I have brochure and cost sheet of ${projectName}?`
  );
  const whatsappUrl = `https://wa.me/919876543210?text=${message}`;

  if (fixed) {
    return (
      <motion.a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-24 md:bottom-8 right-4 md:right-8 z-40"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
        data-testid="whatsapp-fixed-btn"
      >
        <Button
          className="h-14 w-14 md:h-16 md:w-16 rounded-full bg-green-500 hover:bg-green-600 shadow-lg hover:shadow-xl transition-all"
          size="icon"
        >
          <MessageCircle className="h-7 w-7 md:h-8 md:w-8 text-white" />
        </Button>
        {isHovered && (
          <motion.span
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap bg-white px-3 py-2 rounded-lg shadow-md font-body text-sm text-propz-charcoal"
          >
            Get Brochure on WhatsApp
          </motion.span>
        )}
      </motion.a>
    );
  }

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="block"
      data-testid="whatsapp-btn"
    >
      <Button className="w-full h-14 bg-propz-maroon hover:bg-[#5a0701] text-white font-body font-semibold uppercase tracking-widest text-sm rounded-xl shadow-lg hover:shadow-xl transition-all">
        <MessageCircle className="h-5 w-5 mr-3" />
        Get Brochure on WhatsApp
      </Button>
    </a>
  );
};
