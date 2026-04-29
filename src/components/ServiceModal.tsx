import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle } from "lucide-react";

export interface ServiceInfo {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  description: string;
  items: { name: string; price: string }[];
  note?: string;
}

interface ServiceModalProps {
  service: ServiceInfo | null;
  onClose: () => void;
}

export default function ServiceModal({ service, onClose }: ServiceModalProps) {
  if (!service) return null;

  const Icon = service.icon;

  return (
    <AnimatePresence>
      {service && (
        <motion.div
          key="service-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[999] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
          >
            {/* Header */}
            <div className={`${service.color} px-6 py-5 flex items-center gap-4`}>
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white">{service.label}</h2>
                <p className="text-white/75 text-sm">{service.description}</p>
              </div>
              <button
                onClick={onClose}
                className="text-white/60 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Service Items */}
            <div className="p-5">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Services & Estimated Prices
              </p>
              <div className="flex flex-col gap-2">
                {service.items.map((item, i) => (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-gray-50 hover:bg-primary/5 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="text-sm text-gray-800">{item.name}</span>
                    </div>
                    <span className="text-sm font-bold text-primary flex-shrink-0 ml-2">
                      {item.price}
                    </span>
                  </motion.div>
                ))}
              </div>
              {service.note && (
                <p className="mt-4 text-xs text-gray-400 italic">{service.note}</p>
              )}
              <div className="mt-5 flex gap-3">
                <a
                  href="tel:+9779846560903"
                  className="flex-1 bg-primary text-white text-center py-3 rounded-xl font-semibold text-sm hover:bg-primary/90 transition-colors"
                >
                  📞 Call Now
                </a>
                <button
                  onClick={onClose}
                  className="px-5 py-3 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
