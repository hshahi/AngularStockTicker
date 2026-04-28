import { Injectable, signal, computed, effect, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type Theme = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'stock-ticker-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {

  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  /** The user's explicit preference (light | dark | system). */
  readonly preference = signal<Theme>(this.loadPreference());

  /** The resolved theme that is actually applied to the DOM. */
  readonly resolved = computed<'light' | 'dark'>(() => {
    const pref = this.preference();
    if (pref !== 'system') return pref;
    return this.systemPrefersDark() ? 'dark' : 'light';
  });

  /** Whether the system prefers dark mode (tracked reactively). */
  private readonly systemPrefersDark = signal(this.getSystemPreference());

  constructor() {
    // Listen for OS-level theme changes
    if (this.isBrowser) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', (e) => this.systemPrefersDark.set(e.matches));
    }

    // Apply theme to DOM whenever resolved theme changes
    effect(() => {
      const theme = this.resolved();
      this.applyToDOM(theme);
    });
  }

  /** Cycle through: system → light → dark → system */
  toggle(): void {
    const current = this.preference();
    const next: Theme = current === 'system' ? 'light'
                      : current === 'light'  ? 'dark'
                      : 'system';
    this.setPreference(next);
  }

  /** Set a specific theme preference. */
  setPreference(theme: Theme): void {
    this.preference.set(theme);
    this.savePreference(theme);
  }

  private applyToDOM(theme: 'light' | 'dark'): void {
    if (!this.isBrowser) return;
    document.documentElement.setAttribute('data-theme', theme);
  }

  private loadPreference(): Theme {
    if (!this.isBrowser) return 'system';
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
    return 'system';
  }

  private savePreference(theme: Theme): void {
    if (!this.isBrowser) return;
    localStorage.setItem(STORAGE_KEY, theme);
  }

  private getSystemPreference(): boolean {
    if (!this.isBrowser) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
}
