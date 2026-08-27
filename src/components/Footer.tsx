import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-[#ffffff] border-t border-[#e2bebf]/60 mt-auto">
      <div className="max-w-[1280px] mx-auto px-5 py-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-col items-center md:items-start">
          <div className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-[#261819] flex items-center gap-2">
            <span className="material-symbols-outlined text-[#b31a3c] fill text-xl">volunteer_activism</span>
            Vaidya Mithra
          </div>
          <p className="font-['Be_Vietnam_Pro'] text-xs text-[#5a4042] mt-1 text-center md:text-left">
            © 2024 Vaidya Mithra. A Digital India Healthcare Initiative. Synthetic Prototype.
          </p>
        </div>

        <nav className="flex flex-wrap justify-center md:justify-end gap-5 text-xs text-[#5a4042] font-medium font-['Be_Vietnam_Pro']">
          <a href="#privacy" className="hover:text-[#b31a3c] hover:underline transition-colors">Privacy Policy</a>
          <a href="#terms" className="hover:text-[#b31a3c] hover:underline transition-colors">Terms of Service</a>
          <a href="#contact" className="hover:text-[#b31a3c] hover:underline transition-colors">Contact Us</a>
          <a href="#support" className="hover:text-[#b31a3c] hover:underline transition-colors">Support</a>
          <a href="#help" className="hover:text-[#b31a3c] hover:underline transition-colors">Help Center</a>
        </nav>
      </div>
    </footer>
  );
};
