// The modules built into the app, in menu order.
// Adding a module = a new folder here + one line in this list.

import type { ModuleDef } from '../core/modules';
import calendar from './calendar/module';
import journal from './journal/module';
import focus from './focus/module';

export const MODULES: ModuleDef[] = [journal, calendar, focus];
