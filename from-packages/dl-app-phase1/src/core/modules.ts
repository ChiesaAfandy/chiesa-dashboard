// Modules: every item in the Home menu is one. A module lives in
// src/modules/<id>/ and may only use the `api` object it is handed
// (12-architecture.md §13 and §15). It never imports another module.

import type { Component } from 'svelte';
import type { Storage } from '../platform/storage';
import { safePath } from '../platform/storage';
import type { Command, Registry } from './commands/registry';

/** One entry of a module's sub-menu. */
export interface Page {
  id: string;
  name: string;
  /** Name of an icon in ui/Icon.svelte. */
  icon: string;
  /** What the Panel shows for this page. Missing = not built yet. */
  panel?: Component;
}

/** Something a module has on a date; this is how modules meet (the date spine). */
export interface DateItem {
  date: string;
  time?: string;
  title: string;
  kind: 'event' | 'task' | 'due' | 'info';
  module: string;
  tag?: string;
}
export type DateSource = (from: string, to: string) => Promise<DateItem[]>;

export interface ModuleApi {
  pages: { add(page: Page): void };
  commands: { add(command: Command): void; run(name: string, params?: unknown): Promise<unknown> };
  /** Files inside the module's own vault folder only. */
  files: Storage;
  dates: { provide(source: DateSource): void };
}

export interface ModuleDef {
  id: string;
  name: string;
  icon: string;
  /** The module's folder in the vault, e.g. "Journal". */
  folder: string;
  setup(api: ModuleApi): void;
}

/** Only here so a module file reads nicely and gets type checking. */
export function defineModule(def: ModuleDef): ModuleDef {
  return def;
}

export interface LoadedModule {
  def: ModuleDef;
  pages: Page[];
  dateSources: DateSource[];
}

/** A view of the vault that can only see one folder. */
function folderStorage(storage: Storage, folder: string): Storage {
  const inside = (path: string) => `${folder}/${safePath(path)}`;
  return {
    read: (path) => storage.read(inside(path)),
    write: (path, text) => storage.write(inside(path), text),
    append: (path, text) => storage.append(inside(path), text),
    modified: (path) => storage.modified(inside(path)),
    list: (path) => storage.list(inside(path)),
  };
}

/** Runs `setup` for every module that is switched on. */
export function loadModules(
  defs: ModuleDef[],
  enabled: Record<string, boolean>,
  services: { storage: Storage; registry: Registry },
): LoadedModule[] {
  return defs
    .filter((def) => enabled[def.id] !== false)
    .map((def) => {
      const loaded: LoadedModule = { def, pages: [], dateSources: [] };
      def.setup({
        pages: { add: (page) => loaded.pages.push(page) },
        commands: {
          add: (command) => services.registry.add(command),
          run: (name, params) => services.registry.run(name, params),
        },
        files: folderStorage(services.storage, def.folder),
        dates: { provide: (source) => loaded.dateSources.push(source) },
      });
      return loaded;
    });
}
