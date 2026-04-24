/**
 * missionControlDrawerStore.ts
 * Singleton drawer state — mode, position, and expanded.
 *
 * Toggle contract:
 *   closed            → open in mode + position, expanded = false
 *   open, other mode  → swap mode + position, reset expanded = false
 *   open, same mode   → close, reset expanded = false
 */
import { useState, useEffect } from 'react';

export type DrawerMode     = 'queue' | 'packet' | 'advisor';
export type DrawerPosition = 'left'  | 'center' | 'right';

interface DrawerState {
  drawerOpen     : boolean;
  drawerMode     : DrawerMode     | null;
  drawerPosition : DrawerPosition | null;
  drawerExpanded : boolean;
}

let _state: DrawerState = {
  drawerOpen     : false,
  drawerMode     : null,
  drawerPosition : null,
  drawerExpanded : false,
};

const _listeners = new Set<() => void>();
function _notify() { _listeners.forEach(fn => fn()); }

export function drawerToggle(mode: DrawerMode, position: DrawerPosition): void {
  if (!_state.drawerOpen) {
    _state = { drawerOpen: true, drawerMode: mode, drawerPosition: position, drawerExpanded: false };
  } else if (_state.drawerMode !== mode) {
    // Mode swap always resets expanded
    _state = { drawerOpen: true, drawerMode: mode, drawerPosition: position, drawerExpanded: false };
  } else {
    // Same zone again — close
    _state = { drawerOpen: false, drawerMode: null, drawerPosition: null, drawerExpanded: false };
  }
  _notify();
}

export function drawerClose(): void {
  _state = { drawerOpen: false, drawerMode: null, drawerPosition: null, drawerExpanded: false };
  _notify();
}

export function drawerToggleExpanded(): void {
  if (!_state.drawerOpen) return;
  _state = { ..._state, drawerExpanded: !_state.drawerExpanded };
  _notify();
}

export function useDrawerStore() {
  const [, rerender] = useState(0);

  useEffect(() => {
    const fn = () => rerender(n => n + 1);
    _listeners.add(fn);
    return () => { _listeners.delete(fn); };
  }, []);

  return {
    drawerOpen      : _state.drawerOpen,
    drawerMode      : _state.drawerMode,
    drawerPosition  : _state.drawerPosition,
    drawerExpanded  : _state.drawerExpanded,
    toggle          : drawerToggle,
    close           : drawerClose,
    toggleExpanded  : drawerToggleExpanded,
  };
}