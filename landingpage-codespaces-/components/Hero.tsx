'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUp, Paperclip, MousePointer2, Search, Sparkles, Loader2 } from 'lucide-react';

const brands = [
  { name: 'MERCURY' },
  { name: 'Retool' },
  { name: 'remote' },
  { name: 'ARC' },
  { name: 'Raycast' },
  { name: 'runway' },
];

export default function Hero() {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!input.trim()) return;

    // Validate GitHub PR URL
    const match = input.match(/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/);
    if (!match) {
      setError('Please enter a valid GitHub PR URL (e.g., https://github.com/owner/repo/pull/123)');
      return;
    }

    setIsLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('http://localhost:3000/api/review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: input }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to review PR');
      }

      setResult(data);
      setInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <section className="relative pt-44 pb-20 overflow-hidden min-h-screen flex flex-col items-center justify-center" id="nova-hero">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-blue-500/[0.03] dark:bg-white/[0.02] blur-[120px] rounded-full -z-10" />

      <div className="max-w-5xl mx-auto px-6 text-center">
        {/* Banner */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-center gap-2 text-xs font-medium text-muted-foreground mb-8 hover:text-foreground transition-colors cursor-pointer group"
        >
          <Sparkles size={12} className="text-blue-500/60 group-hover:text-blue-500 transition-colors" />
          <span>Introducing Nova — Begin &rarr;</span>
        </motion.div>

        {/* Headline */}
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-5xl md:text-7xl font-display font-medium tracking-tight mb-8 leading-[1.1] text-foreground"
          id="nova-headline"
        >
          Discover Your First <br />
          <span className="font-mono italic font-light opacity-90 tracking-tighter text-foreground/80">Intelligent Workflow Creator.</span>
        </motion.h1>

        {/* Subline */}
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="text-lg text-muted-foreground max-w-xl mx-auto mb-12 font-mono text-[14px]"
          id="nova-subline"
        >
          Nova runs AI workflows to plan, execute and <br /> optimize with one command.
        </motion.p>

        {/* Main Interface */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative max-w-3xl mx-auto shadow-2xl"
          id="nova-interface-box"
        >
           <div className="glass-card rounded-[24px] overflow-hidden p-1.5 border-foreground/5 dark:border-foreground/10">
              <div className="bg-white dark:bg-[#0a0a0a] rounded-[22px] overflow-hidden border border-foreground/10 dark:border-foreground/5 shadow-inner transition-colors duration-300">
                 {/* Input Area */}
                 <div className="p-8 text-left min-h-[160px] relative">
                    <textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyPress}
                      placeholder="Paste a GitHub PR URL to review (e.g., https://github.com/owner/repo/pull/123)"
                      className="w-full bg-transparent text-foreground font-mono text-sm leading-relaxed max-w-md resize-none outline-none placeholder:text-muted-foreground/50"
                      rows={4}
                      disabled={isLoading}
                    />
                    
                    {error && (
                      <div className="absolute bottom-20 left-8 right-20 text-red-500 text-xs font-mono">
                        {error}
                      </div>
                    )}

                    {result && (
                      <div className="absolute bottom-20 left-8 right-20 text-green-500 text-xs font-mono">
                        ✓ Review completed: {result.analysis?.verdict} (Risk: {result.analysis?.risk?.score}/100)
                      </div>
                    )}
                    
                    <div className="absolute bottom-6 right-6">
                       <button 
                         onClick={handleSubmit}
                         disabled={isLoading || !input.trim()}
                         className="bg-foreground text-background p-2 rounded-lg hover:scale-105 transition-transform shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                       >
                          {isLoading ? (
                            <Loader2 size={20} className="stroke-[3] animate-spin" />
                          ) : (
                            <ArrowUp size={20} className="stroke-[3]" />
                          )}
                       </button>
                    </div>
                 </div>

                 {/* Action Bar */}
                 <div className="bg-muted px-6 py-4 flex items-center justify-between border-t border-foreground/5">
                    <div className="flex items-center gap-2">
                       <button className="flex items-center gap-2 bg-foreground/5 hover:bg-foreground/10 text-muted-foreground font-medium text-[11px] px-3 py-1.5 rounded-lg border border-foreground/5 transition-colors cursor-pointer">
                          <Paperclip size={13} />
                          Attach
                       </button>
                       <button className="flex items-center gap-2 bg-foreground/5 hover:bg-foreground/10 text-muted-foreground font-medium text-[11px] px-3 py-1.5 rounded-lg border border-foreground/5 transition-colors cursor-pointer">
                          <MousePointer2 size={13} />
                          Think
                       </button>
                       <button className="flex items-center gap-2 bg-foreground/5 hover:bg-foreground/10 text-muted-foreground font-medium text-[11px] px-3 py-1.5 rounded-lg border border-foreground/5 transition-colors cursor-pointer">
                          <Search size={13} />
                          Search
                       </button>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-mono font-medium">
                       <div className="w-2.5 h-2.5 rounded-full bg-orange-500/40 border border-orange-500/50 shadow-[0_0_8px_rgba(249,115,22,0.3)]" />
                       Prompt Templates
                    </div>
                 </div>
              </div>
           </div>
        </motion.div>

        {/* Social Proof Section */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="mt-32 w-full pt-16"
          id="social-proof"
        >
           <p className="text-muted-foreground text-xs uppercase tracking-[0.2em] font-mono mb-12">
             Trusted by brands redefining success
           </p>
           
           <div className="flex flex-wrap items-center justify-center gap-12 md:gap-20 opacity-30 grayscale hover:grayscale-0 transition-all duration-700">
              {brands.map((brand) => (
                <div key={brand.name} className="flex items-center gap-2 filter grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-300">
                  <span className="font-display font-medium text-xl tracking-tight text-foreground/50">{brand.name}</span>
                </div>
              ))}
           </div>
        </motion.div>
      </div>
    </section>
  );
}
