'use client';

import { useEffect } from 'react';
import type { SectionMeta } from '@/content/sections';
import { stepNearestKeyboardGroup } from '@/lib/keyboardGroups';

interface KeyboardNavProps {
  sections: SectionMeta[];
}

export function KeyboardNav({ sections }: KeyboardNavProps) {
  useEffect(() => {
    const getCurrentIndex = (): number => {
      const offset = 120;
      let currentIndex = 0;
      for (let i = 0; i < sections.length; i += 1) {
        const el = document.getElementById(sections[i].id);
        if (el && el.getBoundingClientRect().top <= offset) {
          currentIndex = i;
        }
      }
      return currentIndex;
    };

    const scrollToIndex = (index: number) => {
      const clamped = Math.max(0, Math.min(sections.length - 1, index));
      const target = document.getElementById(sections[clamped].id);
      if (!target) {
        return;
      }
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') {
        return;
      }

      const key = event.key;

      if (key === 'ArrowLeft') {
        if (stepNearestKeyboardGroup(-1)) {
          event.preventDefault();
        }
        return;
      }

      if (key === 'ArrowRight') {
        if (stepNearestKeyboardGroup(1)) {
          event.preventDefault();
        }
        return;
      }

      const currentIndex = getCurrentIndex();

      if (key === 'ArrowDown' || key === 'PageDown' || (key === ' ' && !event.shiftKey)) {
        if (activeTag === 'button' || activeTag === 'a') {
          return;
        }
        event.preventDefault();
        scrollToIndex(currentIndex + 1);
      } else if (key === 'ArrowUp' || key === 'PageUp' || (key === ' ' && event.shiftKey)) {
        if (activeTag === 'button' || activeTag === 'a') {
          return;
        }
        event.preventDefault();
        scrollToIndex(currentIndex - 1);
      } else if (key === 'Home') {
        event.preventDefault();
        scrollToIndex(0);
      } else if (key === 'End') {
        event.preventDefault();
        scrollToIndex(sections.length - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sections]);

  return null;
}
