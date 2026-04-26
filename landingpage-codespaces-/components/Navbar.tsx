'use client';

import { useState, useEffect } from 'react';
import { Menu, X, Sparkles, Moon, Sun } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import { useTheme } from 'next-themes';

const navLinks = [
  { name: 'Templates', href: '#features-section' },
  { name: 'Pricing', href: '#pricing-section' },
  { name: 'Insights', href: '#feature-grid-section' },
  { name: 'Dashboard', href: 'http://localhost:3000/dashboard' },
];

const THEME_COOKIE = 'nova_theme';

function readThemeCookie() {
  if (typeof document === 'undefined') return null;
  const entry = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${THEME_COOKIE}=`));
  if (!entry) return null;
  const value = entry.split('=')[1];
  return value === 'dark' || value === 'light' ? value : null;
}

function writeThemeCookie(theme: 'dark' | 'light') {
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; samesite=lax`;
}

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch
  useEffect(() => {
    requestAnimationFrame(() => {
      setMounted(true);
      const persisted = readThemeCookie();
      if (persisted) setTheme(persisted);
    });
  }, [setTheme]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mounted) return undefined;
    const persisted = readThemeCookie();
    if (!persisted && (resolvedTheme === 'dark' || resolvedTheme === 'light')) {
      writeThemeCookie(resolvedTheme);
    }
    const timer = setInterval(() => {
      const current = readThemeCookie();
      if (current && current !== resolvedTheme) {
        setTheme(current);
      }
    }, 1200);
    return () => clearInterval(timer);
  }, [mounted, resolvedTheme, setTheme]);

  const handleThemeToggle = () => {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    writeThemeCookie(next);
  };

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-background/80 backdrop-blur-md py-3 border-b border-foreground/5' : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2 group cursor-pointer">
            <div className="w-6 h-6 flex items-center justify-center">
               <motion.div 
                 animate={{ rotate: [0, 90, 0] }}
                 transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                 className="text-foreground"
               >
                 <Sparkles size={24} />
               </motion.div>
            </div>
            <span className="text-xl font-display font-bold tracking-tight text-foreground">Nova</span>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.href} 
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          {/* Theme Toggle Button */}
          {mounted && (
            <button
              id="theme-toggle"
              onClick={handleThemeToggle}
              className="p-2 rounded-full hover:bg-foreground/5 transition-colors text-foreground"
              aria-label="Toggle theme"
            >
              {resolvedTheme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          )}

          <Link
            href="http://localhost:3000/dashboard"
            className="hidden sm:block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mr-2"
          >
            Dashboard
          </Link>
          <Link
            href="http://localhost:3000/install"
            className="bg-foreground text-background px-6 py-2.5 rounded-full font-bold text-sm hover:opacity-90 transition-all shadow-xl"
          >
            Install App
          </Link>
          <button 
            className="md:hidden text-foreground ml-2" 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden absolute top-full left-0 right-0 bg-background border-b border-foreground/5 p-6 shadow-2xl"
          >
            <div className="flex flex-col gap-6 text-center">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  href={link.href} 
                  className="text-lg font-medium text-muted-foreground hover:text-foreground"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              <hr className="border-foreground/5" />
              <Link href="http://localhost:3000/dashboard" className="text-muted-foreground font-medium">
                Dashboard
              </Link>
              <Link
                href="http://localhost:3000/install"
                className="bg-foreground text-background py-3 rounded-full font-bold block"
              >
                Install App
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
