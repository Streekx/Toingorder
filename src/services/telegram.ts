import type { TelegramUserContext } from '../types';

interface TelegramThemeParams {
  bg_color?: string;
  text_color?: string;
  hint_color?: string;
  link_color?: string;
  button_color?: string;
  button_text_color?: string;
  secondary_bg_color?: string;
}

interface TelegramWebAppInstance {
  initData?: string;
  initDataUnsafe?: {
    user?: {
      id?: number;
      first_name?: string;
      last_name?: string;
      username?: string;
      language_code?: string;
      photo_url?: string;
    };
  };
  colorScheme?: 'light' | 'dark';
  themeParams?: TelegramThemeParams;
  isExpanded?: boolean;
  viewportHeight?: number;
  viewportStableHeight?: number;
  platform?: string;
  ready: () => void;
  expand: () => void;
  openLink: (url: string, options?: { try_instant_view?: boolean }) => void;
  openTelegramLink?: (url: string) => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  enableClosingConfirmation?: () => void;
  disableClosingConfirmation?: () => void;
  onEvent?: (eventType: string, callback: () => void) => void;
  offEvent?: (eventType: string, callback: () => void) => void;
  BackButton?: {
    isVisible: boolean;
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
  };
  MainButton?: {
    text: string;
    color?: string;
    textColor?: string;
    isVisible: boolean;
    isActive: boolean;
    show: () => void;
    hide: () => void;
    enable: () => void;
    disable: () => void;
    setText: (text: string) => void;
    setParams: (params: {
      text?: string;
      color?: string;
      text_color?: string;
      is_active?: boolean;
      is_visible?: boolean;
    }) => void;
    showProgress: (leaveActive?: boolean) => void;
    hideProgress: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
  };
  HapticFeedback?: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
    selectionChanged: () => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebAppInstance;
    };
  }
}

export function getTelegramWebApp(): TelegramWebAppInstance | null {
  if (typeof window === 'undefined') return null;
  const wa = window.Telegram?.WebApp;
  if (!wa) return null;
  return wa;
}

export function isInsideTelegram(): boolean {
  const wa = getTelegramWebApp();
  if (!wa) return false;
  return Boolean(wa.initData && wa.initData.length > 0) || wa.platform !== 'unknown';
}

export function initTelegramWebApp(onThemeDetected?: (scheme: 'light' | 'dark') => void): void {
  const wa = getTelegramWebApp();
  if (!wa) return;

  try {
    wa.ready();
    wa.expand();

    if (wa.colorScheme && onThemeDetected) {
      onThemeDetected(wa.colorScheme);
    }

    const handleThemeChanged = () => {
      if (wa.colorScheme && onThemeDetected) {
        onThemeDetected(wa.colorScheme);
      }
    };

    wa.onEvent?.('themeChanged', handleThemeChanged);
  } catch {
    // Gracefully continue in standard browsers or restricted WebView contexts
  }
}

export function applyTelegramChromeColors(isDark: boolean): void {
  const wa = getTelegramWebApp();
  if (!wa) return;
  const bg = isDark ? '#0F1117' : '#FFFFFF';
  try {
    wa.setHeaderColor?.(bg);
    wa.setBackgroundColor?.(bg);
  } catch {
    // Older Telegram clients ignore unsupported color APIs
  }
}

/**
 * Returns raw initData string to be sent to the Python backend.
 * The backend MUST cryptographically validate this HMAC-SHA256 payload.
 */
export function getTelegramInitData(): string {
  const wa = getTelegramWebApp();
  return wa?.initData ?? '';
}

/**
 * Reads display-only user context from Telegram WebApp.
 * Never treat this object as proof of identity — authenticate on the backend via initData.
 */
export function getTelegramUserContext(): TelegramUserContext {
  const wa = getTelegramWebApp();
  const user = wa?.initDataUnsafe?.user;
  if (user && (user.first_name || user.username)) {
    return {
      id: user.id,
      firstName: user.first_name ?? user.username ?? 'Telegram User',
      lastName: user.last_name,
      username: user.username,
      languageCode: user.language_code,
      photoUrl: user.photo_url,
      isTelegramEnvironment: isInsideTelegram(),
    };
  }

  return {
    firstName: 'Guest User',
    username: undefined,
    isTelegramEnvironment: isInsideTelegram(),
  };
}

export function syncTelegramBackButton(visible: boolean, onBack: () => void): () => void {
  const wa = getTelegramWebApp();
  const bb = wa?.BackButton;
  if (!bb) return () => {};

  try {
    if (visible) {
      bb.onClick(onBack);
      bb.show();
    } else {
      bb.hide();
    }
  } catch {
    // Ignore unsupported WebView versions
  }

  return () => {
    try {
      bb.offClick(onBack);
    } catch {
      // Ignore cleanup errors
    }
  };
}

export function syncTelegramMainButton(options: {
  visible: boolean;
  text: string;
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
}): () => void {
  const wa = getTelegramWebApp();
  const mb = wa?.MainButton;
  if (!mb || !isInsideTelegram()) return () => {};

  try {
    if (!options.visible) {
      mb.hide();
      return () => {};
    }

    mb.setParams({
      text: options.text,
      color: '#0EA55B',
      text_color: '#FFFFFF',
      is_active: !options.disabled,
      is_visible: true,
    });

    if (options.loading) {
      mb.showProgress(true);
    } else {
      mb.hideProgress();
    }

    mb.onClick(options.onClick);
    mb.show();
  } catch {
    // Ignore unsupported WebView versions
  }

  return () => {
    try {
      mb.offClick(options.onClick);
      mb.hideProgress();
      mb.hide();
    } catch {
      // Ignore cleanup errors
    }
  };
}

export function openExternalUrl(url: string): void {
  const wa = getTelegramWebApp();
  if (wa?.openLink && isInsideTelegram()) {
    try {
      wa.openLink(url);
      return;
    } catch {
      // Fallback below
    }
  }

  // Standard browser fallback without using window.open popup blocking pitfalls
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export function triggerHaptic(type: 'light' | 'medium' | 'success' | 'error' = 'light'): void {
  const wa = getTelegramWebApp();
  if (!wa?.HapticFeedback) return;
  try {
    if (type === 'success' || type === 'error') {
      wa.HapticFeedback.notificationOccurred(type);
    } else {
      wa.HapticFeedback.impactOccurred(type);
    }
  } catch {
    // Ignore unsupported haptics
  }
}
