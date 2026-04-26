'use client';

import { motion } from 'motion/react';
import Image from 'next/image';

const reviews = [
  {
    quote: "Unreal—Codespaces had me running a server in minutes, and that never happens as a new hire. What an awesome first week!",
    author: "Chris Westra",
    role: "Senior Software Engineer",
    avatar: "https://picsum.photos/seed/chris/100/100"
  },
  {
    quote: "Day 2 of Codespaces: Shipped a pull request and started working on another one without waiting for script/bootstrap.",
    author: "Yumin Wong",
    role: "Staff Software Engineer",
    avatar: "https://picsum.photos/seed/yumin/100/100"
  }
];

export default function Testimonials() {
  return (
    <section className="py-32 border-t border-foreground/5 transition-colors duration-300" id="testimonials-section">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-4xl font-display font-bold text-center mb-4 text-foreground">Innovators building with Nova</h2>
        <p className="text-center text-blue-500 font-medium mb-16 cursor-pointer hover:underline transition-colors">
          Read customer success stories &gt;
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {reviews.map((review) => (
            <div key={review.author} className="glass-card p-10 rounded-2xl border-foreground/5 relative shadow-xl hover:shadow-2xl transition-all">
               <div className="text-6xl text-foreground font-serif absolute top-6 left-6 opacity-5">“</div>
               <p className="text-xl leading-relaxed mb-10 relative z-10 text-foreground/90">{review.quote}</p>
               <div className="flex items-center gap-4">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden border border-foreground/10 bg-muted">
                    <Image src={review.avatar} alt={review.author} fill className="object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div>
                    <div className="font-bold text-foreground">{review.author}</div>
                    <div className="text-sm text-muted-foreground">{review.role}</div>
                  </div>
               </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
