import pkg from '../../package.json';

/** Versionsangaben für Export, Offline-Hinweis und Einstellungen. */
export const APP_VERSION: string = pkg.version;

/** `true` nur im Einzeldatei-Vorschaubuild: kein Service Worker, Downloads können blockiert sein. */
export const IS_PREVIEW: boolean = typeof __PREVIEW__ === 'boolean' && __PREVIEW__;

/** Nur gesetzt, wenn ein Build gezielt markiert wurde (Update-Test); sonst leer. */
export const BUILD_MARK: string = typeof __BUILD_MARK__ === 'string' ? __BUILD_MARK__ : '';
