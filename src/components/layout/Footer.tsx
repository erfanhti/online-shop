import { Heart, Store, Github, Linkedin, Instagram, MessageCircle } from "lucide-react";
import Link from "next/link";
import GlassContainer from "../primitives/GlassContainer";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    { icon: Github, label: "Github", href: "#" },
    { icon: Linkedin, label: "LinkedIn", href: "#" },
    { icon: Instagram, label: "Instagram", href: "#" },
    { icon: MessageCircle, label: "Telegram", href: "#" },
  ];

  const footerSections = [
    {
      title: "دسترسی سریع",
      links: [
        { label: "صفحه اصلی", href: "#home" },
        { label: "خدمات ما", href: "#services" },
        { label: "نمونه کارها", href: "#portfolio" },
      ],
    },
    {
      title: "پشتیبانی",
      links: [
        { label: "سوالات متداول", href: "#faq" },
        { label: "تماس با ما", href: "#contact" },
        { label: "حریم خصوصی", href: "#privacy" },
      ],
    },
  ];

  return (
    <footer className="w-full bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 border-t border-white/20 dark:border-white/10 text-slate-600 dark:text-slate-300 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* بخش اصلی فوتر */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* ستون اول: درباره برند */}
          <GlassContainer padding="lg" rounded="lg" variant="flat">
            <div className="flex items-center gap-2.5 mb-4">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="p-2.5 bg-gradient-to-br from-primary-600 to-primary-700 rounded-lg shadow-glow-primary">
                  <Store size={24} color="white" strokeWidth={2} />
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-bold text-gradient">نکست شاپ</span>
                  <span className="text-xs text-primary-600 dark:text-primary-400 font-semibold tracking-wider">
                    Premium Shop
                  </span>
                </div>
              </Link>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              ما در تلاشیم تا بهترین خدمات و تجربه‌ی کاربری را در دنیای وب برای شما خلق کنیم.
            </p>
          </GlassContainer>

          {/* ستون‌های میانی */}
          {footerSections.map((section, idx) => (
            <div key={idx}>
              <h3 className="text-slate-900 dark:text-slate-100 font-bold text-base mb-4 pb-2 border-b-2 border-primary-500">
                {section.title}
              </h3>
              <ul className="space-y-2">
                {section.links.map((link, linkIdx) => (
                  <li key={linkIdx}>
                    <a
                      href={link.href}
                      className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors duration-200 text-sm"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* ستون آخر: شبکه‌های اجتماعی */}
          <GlassContainer padding="lg" rounded="lg" variant="flat">
            <h3 className="text-slate-900 dark:text-slate-100 font-bold text-base mb-4">
              همراه ما باشید
            </h3>
            <p className="text-sm mb-4 text-slate-600 dark:text-slate-300">
              آخرین اخبار و به‌روزرسانی‌ها را دنبال کنید.
            </p>
            <div className="flex items-center gap-3 flex-wrap">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="p-2.5 rounded-lg glass text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                  >
                    <Icon size={18} strokeWidth={2} />
                  </a>
                );
              })}
            </div>
          </GlassContainer>
        </div>

        {/* Copyright */}
        <div className="border-t border-white/20 dark:border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
          <div>
            <p>© {currentYear} تمام حقوق این وب‌سایت محفوظ است.</p>
          </div>
          <div className="flex items-center gap-1.5">
            <span>طراحی شده با</span>
            <Heart size={14} className="text-rose-500 fill-rose-500 animate-pulse" />
            <span>در محیط React</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
