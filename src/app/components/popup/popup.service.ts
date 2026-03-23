import { Injectable, signal, computed } from '@angular/core';

export interface PopupButton {
  text: string;
  handler: () => void;
  class?: string; // Optional Tailwind classes for styling
}

export interface PopupConfig {
  type: 'success' | 'warn' | 'error' | 'info' | 'custom';
  header: string;
  content: string;
  buttons: PopupButton[];
  iconSvgPath?: string; // For custom icon path
  iconBgClass?: string; // e.g., 'bg-green-100'
  iconTextClass?: string; // e.g., 'text-green-600'
}

@Injectable({
  providedIn: 'root',
})
export class PopupService {
  private _config = signal<PopupConfig | null>(null);
  config = this._config.asReadonly();
  isOpen = computed(() => !!this._config());

  private getDefaultButtons(type: PopupConfig['type']): PopupButton[] {
    const secondaryButton: PopupButton = {
      text: 'Cancel',
      handler: () => this.close(),
      class: 'mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-xs ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-600 dark:hover:bg-gray-700 sm:mt-0 sm:w-auto'
    };

    switch (type) {
      case 'success':
        return [
          {
            text: 'OK',
            handler: () => this.close(),
            class: 'inline-flex w-full justify-center rounded-md bg-green-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-green-500 dark:bg-green-700 dark:hover:bg-green-600 sm:ml-3 sm:w-auto'
          }
        ];
      case 'warn':
        return [
          {
            text: 'Proceed',
            handler: () => this.close(),
            class: 'inline-flex w-full justify-center rounded-md bg-yellow-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-yellow-500 dark:bg-yellow-700 dark:hover:bg-yellow-600 sm:ml-3 sm:w-auto'
          },
          secondaryButton
        ];
      case 'error':
        return [
          {
            text: 'OK',
            handler: () => this.close(),
            class: 'inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-red-500 dark:bg-red-700 dark:hover:bg-red-600 sm:ml-3 sm:w-auto'
          }
        ];
      case 'info':
        return [
          {
            text: 'OK',
            handler: () => this.close(),
            class: 'inline-flex w-full justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-500 dark:bg-blue-700 dark:hover:bg-blue-600 sm:ml-3 sm:w-auto'
          }
        ];
      case 'custom':
        return [];
      default:
        return [];
    }
  }

  private getDefaultIconClasses(type: PopupConfig['type']): { bgClass: string; textClass: string; svgPath: string } {
    switch (type) {
      case 'success':
        return {
          bgClass: 'bg-green-100 dark:bg-green-900/20',
          textClass: 'text-green-600 dark:text-green-400',
          svgPath: 'M5 13l4 4L19 7'
        };
      case 'warn':
        return {
          bgClass: 'bg-yellow-100 dark:bg-yellow-900/20',
          textClass: 'text-yellow-600 dark:text-yellow-400',
          svgPath: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z'
        };
      case 'error':
        return {
          bgClass: 'bg-red-100 dark:bg-red-900/20',
          textClass: 'text-red-600 dark:text-red-400',
          svgPath: 'M12 9v3.75m9 .75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z'
        };
      case 'info':
        return {
          bgClass: 'bg-blue-100 dark:bg-blue-900/20',
          textClass: 'text-blue-600 dark:text-blue-400',
          svgPath: 'M11.25 11.25l.041-.02a.75 .75 0 011.063.852l-.708 2.836a.75 .75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z'
        };
      default:
        return { bgClass: '', textClass: '', svgPath: '' };
    }
  }

  open(config: PopupConfig) {
    const defaults = this.getDefaultIconClasses(config.type);
    this._config.set({
      ...config,
      buttons: config.buttons.length > 0 ? config.buttons : this.getDefaultButtons(config.type),
      iconBgClass: config.iconBgClass || defaults.bgClass,
      iconTextClass: config.iconTextClass || defaults.textClass,
      iconSvgPath: config.iconSvgPath || defaults.svgPath
    });
  }

  success(content: string, header: string, buttons: PopupButton[] = [], iconSvgPath?: string, iconBgClass?: string, iconTextClass?: string) {
    this.open({ type: 'success', content, header, buttons, iconSvgPath, iconBgClass, iconTextClass });
  }

  warn(content: string, header: string, buttons: PopupButton[] = [], iconSvgPath?: string, iconBgClass?: string, iconTextClass?: string) {
    this.open({ type: 'warn', content, header, buttons, iconSvgPath, iconBgClass, iconTextClass });
  }

  error(content: string, header: string, buttons: PopupButton[] = [], iconSvgPath?: string, iconBgClass?: string, iconTextClass?: string) {
    this.open({ type: 'error', content, header, buttons, iconSvgPath, iconBgClass, iconTextClass });
  }

  info(content: string, header: string, buttons: PopupButton[] = [], iconSvgPath?: string, iconBgClass?: string, iconTextClass?: string) {
    this.open({ type: 'info', content, header, buttons, iconSvgPath, iconBgClass, iconTextClass });
  }

  // custom(content: string, header: string, buttons: PopupButton[] = [], iconSvgPath?: string, iconBgClass?: string, iconTextClass?: string) {
  //   this.open({ type: 'custom', content, header, buttons, iconSvgPath, iconBgClass, iconTextClass });
  // }
custom(config: Omit<PopupConfig, 'type'>) {
    this.open({ ...config, type: 'custom' });
  }
  close() {
    this._config.set(null);
  }
}
