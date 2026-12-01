import { App, normalizePath } from 'obsidian';

/** Read the tag note and return one tag per non-empty line, without the leading hash. */
export const loadTags = async (app: App, path: string): Promise<string[]> => {
	if (path.trim() === '') return [];
	const file = app.vault.getFileByPath(normalizePath(path.trim()));
	if (!file) return [];

	const body = await app.vault.cachedRead(file);
	const tags: string[] = [];
	for (const line of body.split('\n')) {
		const tag = line.trim().replace(/^#/, '');
		if (tag === '') continue;
		tags.push(tag);
	}
	return tags;
};
