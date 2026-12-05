'use client';

import { useEffect, useRef, type RefObject } from 'react';

interface RegisteredGroup {
  id: string;
  getElement: () => HTMLElement | null;
  step: (delta: -1 | 1) => void;
}

const registry = new Map<string, RegisteredGroup>();

export function stepNearestKeyboardGroup(delta: -1 | 1): boolean {
  if (typeof window === 'undefined' || registry.size === 0) {
    return false;
  }

  const viewportCenter = window.innerHeight / 2;
  let bestGroup: RegisteredGroup | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const group of registry.values()) {
    const el = group.getElement();
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.bottom <= 72 || rect.top >= window.innerHeight - 32) {
      continue;
    }
    const edgeDistance =
      viewportCenter >= rect.top && viewportCenter <= rect.bottom
        ? 0
        : Math.min(Math.abs(rect.top - viewportCenter), Math.abs(rect.bottom - viewportCenter));
    const centerDistance = Math.abs(rect.top + rect.height / 2 - viewportCenter);
    const distance = edgeDistance * 1000 + centerDistance;
    if (distance < bestDistance) {
      bestDistance = distance;
      bestGroup = group;
    }
  }

  if (!bestGroup) {
    return false;
  }

  bestGroup.step(delta);
  return true;
}

export function useKeyboardGroup(
  id: string,
  ref: RefObject<HTMLElement | null>,
  count: number,
  currentIndex: number,
  onSelect: (nextIndex: number) => void,
) {
  const indexRef = useRef(currentIndex);
  const countRef = useRef(count);
  const selectRef = useRef(onSelect);

  indexRef.current = currentIndex;
  countRef.current = count;
  selectRef.current = onSelect;

  useEffect(() => {
    registry.set(id, {
      id,
      getElement: () => ref.current,
      step: (delta) => {
        const total = countRef.current;
        if (total <= 1) return;
        const next = (indexRef.current + delta + total) % total;
        selectRef.current(next);
      },
    });
    return () => {
      registry.delete(id);
    };
  }, [id, ref]);
}
