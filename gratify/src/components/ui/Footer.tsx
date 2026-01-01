'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from './Button';

interface FooterProps {
  className?: string;
}

const Footer: React.FC<FooterProps> = ({ className }) => {
  const currentYear = new Date().getFullYear();

  const footerSections = [
    {
      title: 'Product',
      links: [
        { href: '/features', label: 'Features' },
        { href: '/pricing', label: 'Pricing' },
        { href: '/gallery', label: 'Gallery' },
        { href: '/comparison', label: 'Compare' },
      ],
    },
    {
      title: 'Company',
      links: [
        { href: '/about', label: 'About Us' },
        { href: '/blog', label: 'Blog' },
        { href: '/careers', label: 'Careers' },
        { href: '/contact', label: 'Contact' },
      ],
    },
    {
      title: 'Resources',
      links: [
        { href: '/help', label: 'Help Center' },
        { href: '/api', label: 'API Docs' },
        { href: '/community', label: 'Community' },
        { href: '/status', label: 'Status' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { href: '/privacy', label: 'Privacy Policy' },
        { href: '/terms', label: 'Terms of Service' },
        { href: '/cookies', label: 'Cookie Policy' },
        { href: '/security', label: 'Security' },
      ],
    },
  ];

  const socialLinks = [
    { href: 'https://twitter.com', label: 'Twitter', icon: '🐦' },
    { href: 'https://facebook.com', label: 'Facebook', icon: '📘' },
    { href: 'https://instagram.com', label: 'Instagram', icon: '📷' },
    { href: 'https://linkedin.com', label: 'LinkedIn', icon: '💼' },
    { href: 'https://github.com', label: 'GitHub', icon: '🐙' },
  ];

  return (
    <footer className={`bg-gradient-to-br from-beige-50 to-yellow-50 border-t border-beige-200 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Newsletter Section */}
        <div className="py-12 border-b border-beige-200">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Stay Updated with Gratify
              </h3>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                Get the latest updates, gratitude tips, and inspiration delivered to your inbox.
                Join thousands of grateful hearts worldwide.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2 rounded-lg border border-beige-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                <Button>
                  Subscribe
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                No spam, unsubscribe anytime.
              </p>
            </motion.div>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
            {/* Logo and Description */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                <Link href="/" className="flex items-center space-x-2 mb-4">
                  <span className="text-3xl">🫙</span>
                  <span className="text-2xl font-bold text-gray-900">Gratify</span>
                </Link>
                <p className="text-gray-600 mb-6">
                  Transform your mindset with the power of gratitude. 
                  Collect, reflect, and grow your appreciation for life's beautiful moments.
                </p>
                <div className="flex space-x-3">
                  {socialLinks.map((social) => (
                    <motion.a
                      key={social.label}
                      href={social.href}
                      className="flex items-center justify-center w-10 h-10 rounded-full bg-white border border-beige-200 text-gray-600 hover:text-orange-600 hover:border-orange-300 transition-all duration-200"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      aria-label={social.label}
                    >
                      <span className="text-lg">{social.icon}</span>
                    </motion.a>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Footer Links */}
            {footerSections.map((section, index) => (
              <div key={section.title}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">
                    {section.title}
                  </h4>
                  <ul className="space-y-2">
                    {section.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="text-gray-600 hover:text-orange-600 transition-colors duration-200 text-sm"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="py-6 border-t border-beige-200">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <p className="text-sm text-gray-500">
                © {currentYear} Gratify. All rights reserved. Made with ❤️ for grateful hearts.
              </p>
            </motion.div>
            <motion.div
              className="flex items-center space-x-6 mt-4 md:mt-0"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <span className="text-sm text-gray-500">🌱 Carbon Neutral</span>
              <span className="text-sm text-gray-500">🔒 SSL Secured</span>
              <span className="text-sm text-gray-500">♿ Accessible</span>
            </motion.div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
