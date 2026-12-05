import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ScrollParallax } from '@/components/motion/ScrollChoreography';
import { Globe, Instagram, Linkedin, MessageCircle } from 'lucide-react';

export function Footer() {
  const { isAuthenticated } = useAuth();

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Dashboard', to: isAuthenticated ? '/admin-dashboard' : '/admin-login' },
    { label: 'Directory', to: '/candidate-page' },
    { label: 'Contact us', to: 'mailto:hello@opscrm.io', external: true },
  ];

  const socialLinks = [
    { label: 'WhatsApp', href: 'https://whatsapp.com', icon: MessageCircle },
    { label: 'Instagram', href: 'https://instagram.com', icon: Instagram },
    { label: 'Website', href: '/', icon: Globe },
    { label: 'LinkedIn', href: 'https://linkedin.com', icon: Linkedin },
  ];

  return (
    <div className="mt-auto px-3 sm:px-5 pb-3 sm:pb-5 pt-4 bg-background">
      <footer className="relative overflow-hidden rounded-2xl sm:rounded-[24px] bg-[#111110] text-white border border-white/[0.06] max-w-[1480px] mx-auto">
        {/* Warm Copper / Burnt Terracotta Bottom-Right Ambient Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 78% 72% at 82% 102%, rgba(226, 108, 56, 0.82) 0%, rgba(162, 62, 24, 0.5) 36%, rgba(56, 22, 10, 0.22) 62%, rgba(17, 17, 16, 0) 84%), radial-gradient(ellipse 55% 45% at 38% 106%, rgba(196, 82, 36, 0.36) 0%, rgba(17, 17, 16, 0) 72%)',
          }}
        />

        {/* Top Links & Contact Row */}
        <div className="relative z-10 px-6 sm:px-10 lg:px-14 pt-10 sm:pt-14 flex flex-col sm:flex-row justify-between items-start gap-10">
          {/* Left Navigation Column */}
          <nav aria-label="Footer navigation" className="flex flex-col space-y-3.5">
            {navLinks.map((item) =>
              item.external ? (
                <a
                  key={item.label}
                  href={item.to}
                  className="text-[15px] sm:text-base font-medium text-white/85 hover:text-white hover:translate-x-0.5 transition-all w-fit"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  to={item.to}
                  className="text-[15px] sm:text-base font-medium text-white/85 hover:text-white hover:translate-x-0.5 transition-all w-fit"
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          {/* Right Socials & Contact Info */}
          <div className="flex flex-col sm:items-end space-y-4">
            <div className="flex items-center gap-3.5">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target={social.href.startsWith('http') ? '_blank' : undefined}
                    rel={
                      social.href.startsWith('http')
                        ? 'noopener noreferrer'
                        : undefined
                    }
                    aria-label={social.label}
                    className="text-white/80 hover:text-white hover:-translate-y-0.5 transition-all"
                  >
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} />
                  </a>
                );
              })}
            </div>

            <div className="sm:text-right space-y-1.5 text-xs sm:text-[13px] text-white/55 font-normal">
              <p>
                E-mail:{' '}
                <a
                  href="mailto:hello@opscrm.io"
                  className="hover:text-white/90 transition-colors"
                >
                  hello@opscrm.io
                </a>
              </p>
              <p>+1 (415) 890-4210</p>
              <p>San Francisco, CA, USA</p>
            </div>
          </div>
        </div>

        {/* Monumental Edge-to-Edge Wordmark */}
        <div className="relative z-10 mt-10 sm:mt-14 px-3 sm:px-6 overflow-hidden select-none">
          <ScrollParallax axis="y" range={[12, 0]}>
            <div
              className="font-display font-bold tracking-[-0.04em] leading-[0.78] text-center whitespace-nowrap translate-y-[18%] bg-gradient-to-r from-white/[0.12] via-[#E5784A]/45 to-[#FFA478]/75 bg-clip-text text-transparent"
              style={{ fontSize: 'clamp(4rem, 17.5vw, 15rem)' }}
            >
              OPSCRM
            </div>
          </ScrollParallax>
        </div>
      </footer>
    </div>
  );
}

export default Footer;
