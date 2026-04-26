'use client';

import { Sparkles } from 'lucide-react';

const pricingData = [
  { cores: '2 core', ram: '4GB', price: '$.18' },
  { cores: '4 core', ram: '8GB', price: '$.36' },
  { cores: '8 core', ram: '16GB', price: '$.72' },
  { cores: '16 core', ram: '32GB', price: '$1.44' },
  { cores: '32 core', ram: '64GB', price: '$2.88' },
];

export default function Pricing() {
  return (
    <section className="py-32" id="pricing-section">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-5xl font-display font-bold text-center mb-20 text-foreground">Pay as you go</h2>

        <div className="glass-card rounded-2xl overflow-hidden border-foreground/10 flex flex-col md:flex-row shadow-2xl">
          {/* Box left */}
          <div className="flex-1 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600 p-12 flex flex-col justify-center items-center text-center">
             <div className="bg-white/20 p-4 rounded-full mb-6 backdrop-blur-md transition-transform hover:scale-110">
                <Sparkles size={48} className="text-white" />
             </div>
             <h3 className="text-2xl font-bold mb-4 text-white">Available today for all customers</h3>
             <button className="bg-white text-black px-8 py-3 rounded-full font-bold hover:bg-gray-100 transition-colors shadow-lg">
                Get started &gt;
             </button>
          </div>

          {/* Table right */}
          <div className="flex-[1.5] p-10 bg-background dark:bg-[#010409]/80 transition-colors duration-300">
             <div className="mb-8 font-display">
                <h4 className="font-bold text-xl mb-1 text-foreground">Nova Logic Compute</h4>
                <p className="text-sm text-muted-foreground font-mono">Isolated AI runtimes billed per token</p>
             </div>

             <div className="space-y-0.5">
                <div className="grid grid-cols-3 text-[10px] text-muted-foreground uppercase font-bold tracking-widest mb-4 px-4">
                  <div>Model</div>
                  <div>Context</div>
                  <div>Price</div>
                </div>
                
                {pricingData.map((item) => (
                  <div key={item.cores} className="grid grid-cols-3 items-center py-4 px-4 border-t border-foreground/5 hover:bg-foreground/5 transition-colors rounded-lg">
                    <div className="font-bold text-sm text-foreground">{item.cores}</div>
                    <div className="text-muted-foreground text-sm">{item.ram}</div>
                    <div>
                       <div className="font-bold text-sm text-foreground">{item.price}</div>
                       <div className="text-[10px] text-muted-foreground">per hour</div>
                    </div>
                  </div>
                ))}
             </div>

             <div className="mt-10 pt-10 border-t border-foreground/10">
                <div className="flex justify-between items-center">
                   <div>
                      <h4 className="font-bold text-lg text-foreground">Storage & Memory</h4>
                      <p className="text-xs text-muted-foreground">charged when inactive</p>
                   </div>
                   <div className="text-right">
                      <div className="text-2xl font-bold font-mono text-foreground">$0.07</div>
                      <div className="text-[10px] text-muted-foreground">per gigabyte per month</div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </section>
  );
}
