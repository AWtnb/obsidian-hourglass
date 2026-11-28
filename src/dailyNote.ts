import { App, TFile } from 'obsidian';

export const DAILY_NOTE_FORMAT = 'YYYY-MM-DD_ddd';

/** Build the daily note path for the given date. */
export const getDailyNotePath = (
	folder: string,
	date: moment.Moment,
): string => {
	const name = `${date.format(DAILY_NOTE_FORMAT)}.md`;
	if (folder === '') return name;
	return `${folder}/${name}`;
};

/** Get the daily note, creating an empty one when missing. */
export const getOrCreateDailyNote = async (
	app: App,
	folder: string,
	date: moment.Moment,
): Promise<TFile> => {
	const path = getDailyNotePath(folder, date);
	const existing = app.vault.getFileByPath(path);
	if (existing) return existing;
	return await app.vault.create(path, '');
};
