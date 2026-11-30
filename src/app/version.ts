import pkg from '../../package.json';

/** Versionsangaben für Export, Offline-Hinweis und Einstellungen. */
export const APP_VERSION: string = pkg.version;

/** Nur gesetzt, wenn ein Build gezielt markiert wurde (Update-Test); sonst leer. */
export const BUILD_MARK: string = typeof __BUILD_MARK__ === 'string' ? __BUILD_MARK__ : '';
