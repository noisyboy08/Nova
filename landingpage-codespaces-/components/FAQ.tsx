'use client';

import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const faqs = [
  { q: "How do I get access to Codespaces?", a: "Codespaces is available to all GitHub Pro, Team, and Enterprise accounts. Individual users can also access it with a free tier of compute and storage each month." },
  { q: "Does GitHub use Codespaces?", a: "Yes! GitHub engineers build GitHub inside GitHub Codespaces every day." },
  { q: "How much does Codespaces cost for organizations?", a: "Codespaces is billed on a pay-as-you-go basis for compute and storage. Organizations can set spending limits and control budget usage at the team level." },
  { q: "What is github.dev?", a: "Github.dev is a lightweight, web-based editor that provides a quick way to browse and edit code on GitHub. Unlike Codespaces, it doesn't provide a backing VM or terminal." },
  { q: "When can I use Codespaces on my personal repos?", a: "All users on GitHub Free. Pro, and Team have access to a quota of free monthly usage for their personal and public repositories." },
  { q: "Can I run a Codespace locally?", a: "Yes, you can connect to your cloud-hosted Codespace from your local VS Code desktop application for a hybrid experience." },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="py-32" id="faq-section">
      <div className="max-w-3xl mx-auto px-6">
        <h2 className="text-4xl md:text-5xl font-display font-bold text-center mb-16 text-foreground">Frequently asked questions</h2>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="border-b border-foreground/10">
               <button 
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full py-6 flex items-center justify-between text-left group"
               >
                 <span className="text-lg font-medium text-foreground group-hover:text-blue-500 transition-colors flex items-center gap-4">
                    <span className="text-blue-500/50">{openIndex === index ? <Minus size={20} /> : <Plus size={20} />}</span>
                    {faq.q}
                 </span>
               </button>
               <AnimatePresence>
                  {openIndex === index && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                       <p className="pb-6 pl-9 text-muted-foreground leading-relaxed">
                         {faq.a}
                       </p>
                    </motion.div>
                  )}
               </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
