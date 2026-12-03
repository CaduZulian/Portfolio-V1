'use client';

import { ComponentProps, useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ExternalLink, Link, Share } from 'react-feather';

import { Button } from '../Button';
import { ButtonLink } from '../ButtonLink';
import styles from './styles.module.scss';

export type ButtonDropdownProps = Omit<
  ComponentProps<typeof Button>,
  'onClick' | 'aria-expanded' | 'aria-controls'
> & {
  options: Array<{
    label: string;
    href: string;
    target?: ComponentProps<typeof ButtonLink>['target'];
    color?: ComponentProps<typeof ButtonLink>['color'];
  }>;
};

export const ButtonDropdown = ({
  children,
  color,
  options,
  ...rest
}: ButtonDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const optionsId = useId();

  const handleOnBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsOpen(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      containerRef.current?.querySelector('button')?.focus();
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);

    return () =>
      document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className={styles.container}
      onBlur={handleOnBlur}
      onKeyDown={handleKeyDown}
    >
      <Button
        {...rest}
        color={color}
        type='button'
        aria-expanded={isOpen}
        aria-controls={optionsId}
        onClick={() => setIsOpen((open) => !open)}
      >
        {children}
        <motion.span
          className={styles.chevron}
          initial={false}
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.25, ease: 'easeInOut' }}
          aria-hidden='true'
        >
          <ChevronDown size={20} />
        </motion.span>
      </Button>

      <motion.div
        key='options'
        id={optionsId}
        className={styles.options}
        initial='closed'
        animate={isOpen ? 'open' : 'closed'}
        inert={!isOpen}
        aria-hidden={!isOpen}
        style={{ pointerEvents: isOpen ? 'auto' : 'none' }}
        variants={{
          open: {
            visibility: 'visible',
            transition: {
              duration: 0,
              when: 'beforeChildren',
              staggerChildren: 0.12,
            },
          },
          closed: {
            transition: {
              when: 'afterChildren',
              staggerChildren: 0.08,
              staggerDirection: -1,
            },
            transitionEnd: { visibility: 'hidden' },
          },
        }}
      >
        {options.map((option, index) => (
          <motion.div
            key={option.href || option.label}
            className={styles.option}
            variants={{
              closed: {
                y: `${-(index + 1) * 150}%`,
                opacity: 0,
                transition: { duration: 0.25, ease: 'easeIn' },
              },
              open: {
                y: '0%',
                opacity: 1,
                transition: {
                  duration: 0.35,
                  ease: 'easeOut',
                },
              },
            }}
          >
            <ButtonLink
              color={option.color ?? color}
              href={option.href}
              target={option.target}
              rel={
                option.target === '_blank' ? 'noopener noreferrer' : undefined
              }
              onClick={() => setIsOpen(false)}
            >
              {option.label} <ExternalLink />
            </ButtonLink>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};
