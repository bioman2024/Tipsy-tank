import { motion } from 'framer-motion';
import { Recycle } from 'lucide-react';

export default function EcoStorySection() {
  return (
    <section className="py-24 bg-gradient-to-br from-cyan-500 to-purple-600">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="max-w-3xl mx-auto px-6 text-center"
      >
        <Recycle className="w-12 h-12 text-white mx-auto mb-6" aria-hidden="true" />
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
          Turn Empty Bottles into Living Art.
        </h2>
        <p className="text-lg text-white/90">
          Tipsy Tank is built around giving an empty glass bottle another use.
        </p>
      </motion.div>
    </section>
  );
}
