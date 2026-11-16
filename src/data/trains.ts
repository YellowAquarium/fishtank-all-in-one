import type { TrainTypeConfig } from '../types/trains';

const japaneseModules = import.meta.glob('./japanese-trains/*.json', {
	eager: true,
	import: 'default',
}) as Record<string, TrainTypeConfig[]>;

const singaporeanModules = import.meta.glob('./singaporean-trains/*.json', {
	eager: true,
	import: 'default',
}) as Record<string, TrainTypeConfig[]>;

export const japaneseTrains = Object.values(japaneseModules).flat();
export const singaporeanTrains = Object.values(singaporeanModules).flat();
