'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './Button';

interface DropdownItem {
  key: string;
  label?: React.ReactNode;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  divider?: boolean;
}

interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  align?: 'left' | 'right' | 'center';
  className?: string;
  menuClassName?: string;
  disabled?: boolean;
  closeOnItemClick?: boolean;
}

const Dropdown: React.FC<DropdownProps> = ({
  trigger,
  items,
  align = 'left',
  className,
  menuClassName,
  disabled = false,
  closeOnItemClick = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const toggleDropdown = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  };

  const closeDropdown = () => {
    setIsOpen(false);
  };

  const handleItemClick = (item: DropdownItem) => {
    if (item.disabled) return;
    
    if (item.onClick) {
      item.onClick();
    }
    
    if (closeOnItemClick) {
      closeDropdown();
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        closeDropdown();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        closeDropdown();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  // Focus management
  useEffect(() => {
    if (isOpen) {
      const firstFocusable = menuRef.current?.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      firstFocusable?.focus();
    }
  }, [isOpen]);

  const getAlignmentClasses = () => {
    switch (align) {
      case 'right':
        return 'right-0';
      case 'center':
        return 'left-1/2 -translate-x-1/2';
      default:
        return 'left-0';
    }
  };

  return (
    <div ref={dropdownRef} className={`relative inline-block ${className}`}>
      {/* Trigger */}
      <div onClick={toggleDropdown} className="cursor-pointer">
        {trigger}
      </div>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={menuRef}
            className={`
              absolute top-full mt-2 z-50
              bg-white rounded-lg shadow-lg border border-beige-200
              min-w-48 py-2
              ${getAlignmentClasses()}
              ${menuClassName}
            `}
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            {items.map((item, index) => {
              if (item.divider) {
                return (
                  <div
                    key={item.key || `divider-${index}`}
                    className="h-px bg-beige-200 mx-2 my-1"
                  />
                );
              }

              const content = (
                <div className="flex items-center space-x-3">
                  {item.icon && (
                    <span className="text-gray-500">{item.icon}</span>
                  )}
                  <span className="flex-1">{item.label}</span>
                </div>
              );

              if (item.href) {
                return (
                  <a
                    key={item.key}
                    href={item.href}
                    className={`
                      block px-4 py-2 text-sm transition-colors duration-150
                      ${
                        item.disabled
                          ? 'text-gray-400 cursor-not-allowed'
                          : 'text-gray-700 hover:bg-beige-50 hover:text-orange-600'
                      }
                    `}
                    onClick={() => handleItemClick(item)}
                  >
                    {content}
                  </a>
                );
              }

              return (
                <button
                  key={item.key}
                  className={`
                    w-full text-left px-4 py-2 text-sm transition-colors duration-150
                    ${
                      item.disabled
                        ? 'text-gray-400 cursor-not-allowed'
                        : 'text-gray-700 hover:bg-beige-50 hover:text-orange-600'
                    }
                  `}
                  onClick={() => handleItemClick(item)}
                  disabled={item.disabled}
                >
                  {content}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Preset dropdown trigger components
interface DropdownButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const DropdownButton: React.FC<DropdownButtonProps> = ({
  children,
  variant = 'outline',
  size = 'md',
  className,
}) => {
  return (
    <Button
      variant={variant}
      size={size}
      className={`flex items-center space-x-2 ${className}`}
    >
      {children}
      <span className="ml-2">⌄</span>
    </Button>
  );
};

// User menu dropdown preset
interface UserDropdownProps {
  user: {
    name: string;
    email?: string;
    avatar?: string;
  };
  onProfile?: () => void;
  onSettings?: () => void;
  onLogout?: () => void;
  className?: string;
}

export const UserDropdown: React.FC<UserDropdownProps> = ({
  user,
  onProfile,
  onSettings,
  onLogout,
  className,
}) => {
  const items: DropdownItem[] = [
    {
      key: 'profile',
      label: 'Profile',
      onClick: onProfile,
      icon: '👤',
    },
    {
      key: 'settings',
      label: 'Settings',
      onClick: onSettings,
      icon: '⚙️',
    },
    {
      key: 'divider-1',
      divider: true,
    },
    {
      key: 'logout',
      label: 'Log out',
      onClick: onLogout,
      icon: '🚪',
    },
  ];

  const trigger = (
    <div className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-beige-50 transition-colors duration-150 cursor-pointer">
      {user.avatar ? (
        <img
          src={user.avatar}
          alt={user.name}
          className="w-8 h-8 rounded-full object-cover"
        />
      ) : (
        <div className="w-8 h-8 bg-orange-200 rounded-full flex items-center justify-center">
          <span className="text-sm font-medium text-orange-800">
            {user.name.charAt(0).toUpperCase()}
          </span>
        </div>
      )}
      <div className="flex flex-col items-start">
        <span className="text-sm font-medium text-gray-900">{user.name}</span>
        {user.email && (
          <span className="text-xs text-gray-500">{user.email}</span>
        )}
      </div>
      <span className="text-gray-400">⌄</span>
    </div>
  );

  return (
    <Dropdown
      trigger={trigger}
      items={items}
      align="right"
      className={className}
    />
  );
};

export default Dropdown;
