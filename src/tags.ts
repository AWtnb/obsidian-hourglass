import { App } from 'obsidian';

/** Read the tag note and return one tag per non-empty line, without the leading hash. */
export const loadTags = async (app: App, path: string): Promise<string[]> => {
	const linkpath = path.trim();
	if (linkpath === '') return [];

	// Resolve the path in the same way as a link in a note
	const file = app.metadataCache.getFirstLinkpathDest(linkpath, '');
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
