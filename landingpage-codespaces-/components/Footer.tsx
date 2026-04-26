'use client';

import { Twitter, Facebook, Youtube, Linkedin, Sparkles } from 'lucide-react';
import Link from 'next/link';

const footerLinks = [
  {
    title: "Product",
    links: ["Features", "Security", "Team", "Enterprise", "Customer stories", "The ReadME Project", "Pricing", "Resources", "Roadmap"]
  },
  {
    title: "Platform",
    links: ["Developer API", "Partners", "Atom", "Electron", "GitHub Desktop"]
  },
  {
    title: "Support",
    links: ["Docs", "Community Forum", "Professional Services", "Skills", "Status", "Contact GitHub"]
  },
  {
    title: "Company",
    links: ["About", "Blog", "Careers", "Press", "Inclusion", "Social Impact", "Shop"]
  }
];

export default function Footer() {
  return (
    <footer className="bg-background pt-20 pb-10 border-t border-foreground/5 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row justify-between gap-12 mb-20">
          <div className="flex-1">
             <Link href="/" className="inline-block text-foreground hover:opacity-80 transition-opacity mb-4">
                <Sparkles size={36} />
                <span className="ml-2 text-2xl font-display font-bold">Nova</span>
             </Link>
             <p className="text-muted-foreground text-sm max-w-xs font-mono italic">
                Empowering the next generation of intelligent workflows.
             </p>
          </div>
          
          <div className="flex-[3] grid grid-cols-2 md:grid-cols-4 gap-8">
             {footerLinks.map((column) => (
                <div key={column.title}>
                   <h4 className="text-muted-foreground font-mono text-xs uppercase mb-4 tracking-widest">{column.title}</h4>
                   <ul className="space-y-3">
                      {column.links.map((link) => (
                        <li key={link}>
                           <Link href="#" className="text-muted-foreground text-sm hover:text-foreground transition-colors">
                              {link}
                           </Link>
                        </li>
                      ))}
                   </ul>
                </div>
             ))}
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-10 border-t border-foreground/10 gap-6">
           <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <p>&copy; 2024 Nova, Inc.</p>
              <Link href="#" className="hover:text-foreground">Terms</Link>
              <Link href="#" className="hover:text-foreground">Privacy</Link>
              <Link href="#" className="hover:text-foreground">Site Map</Link>
           </div>

           <div className="flex items-center gap-6 text-muted-foreground">
              <Twitter size={20} className="hover:text-foreground transition-colors cursor-pointer" />
              <Facebook size={20} className="hover:text-foreground transition-colors cursor-pointer" />
              <Youtube size={20} className="hover:text-foreground transition-colors cursor-pointer" />
              <Linkedin size={20} className="hover:text-foreground transition-colors cursor-pointer" />
           </div>
        </div>
      </div>
    </footer>
  );
}
