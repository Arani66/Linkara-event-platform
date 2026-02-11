import { Linkedin, Instagram, Copyright } from "lucide-react";
import React, { ReactElement } from "react";
import { useTheme } from "../App";

interface SocialPillProps {
  icon: ReactElement;
  label: string;
  href: string;
}

const SocialPill: React.FC<SocialPillProps> = ({ icon, label, href }) => {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center pl-2.5 bg-white/10 p-2.5 rounded-full 
        hover:bg-white/20 transition-all duration-300 ease-out hover:pr-5"
    >
      <div className="text-white shrink-0"> {icon} </div>

      <span
        className="max-w-0 overflow-hidden opacity-0 whitespace-nowrap text-sm font-medium
        group-hover:max-w-[100px] group-hover:opacity-100 group-hover:ml-3 
        transition-all duration-300 ease-out"
      >
        {" "}
        {label}
      </span>
    </a>
  );
};

const Footer: React.FC = () => {
  const { isDarkMode } = useTheme();
  return (
    <footer
      className={`w-full shadow-sm py-4 md:py-6 border-t border-white/10 mt-auto ${
        isDarkMode
          ? "bg-slate-900 border-slate-800 text-slate-300"
          : "bg-[#04445F] border-white/10 text-white"
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 md:px-12">
        <div className="flex flex-col-reverse md:flex-row justify-between items-center gap-4 md:gap-6">
          {/* Copyright */}
          <div className="flex items-center gap-1.5 text-gray-200 text-xs sm:text-sm">
            <Copyright size={16} />
            <span className="text-xs">2026 Linkara. All rights reserved</span>
          </div>

          {/* Social Media */}
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
            <span className={`text-sm font-medium text-gray-300`}>
              Follow Us
            </span>
            <div className="flex items-center gap-3">
              <SocialPill
                icon={<Linkedin size={18} />}
                label="LinkedIn"
                href="https://www.linkedin.com/company/110521635/admin/dashboard/"
              />
              <SocialPill
                icon={<Instagram size={18} />}
                label="Instagram"
                href="https://www.instagram.com/linkara.lk?igsh=MWFlcGR5aHhiMWt3MQ=="
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
