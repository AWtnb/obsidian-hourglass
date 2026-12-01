const HEADING = /^## (\d{2}):(\d{2})-(\d{2}:\d{2})?\s*$/;

/** Build the heading line for the given hour. */
const headingOf = (hour: number): string => {
	return `## ${String(hour).padStart(2, '0')}:00-`;
};

type Parts = { before: string[]; entries: string[][]; after: string[] };

/** Get the start minutes of an entry from its heading line. */
const startOf = (entry: string[]): number => {
	const match = HEADING.exec(entry[0] ?? '');
	if (!match) return 0;
	return Number(match[1]) * 60 + Number(match[2]);
};

/** Find the line index right after the front matter. */
const findBodyStart = (lines: string[]): number => {
	if (lines[0]?.trim() !== '---') return 0;
	for (let i = 1; i < lines.length; i++) {
		if (lines[i]?.trim() === '---') return i + 1;
	}
	return 0;
};

/** Find the line index of the last hr, or the line count when missing. */
const findFooterStart = (lines: string[], from: number): number => {
	for (let i = lines.length - 1; from <= i; i--) {
		if (lines[i]?.trim() === '---') return i;
	}
	return lines.length;
};

/** Split the note into the part before the entries, the entries, and the part after. */
const parse = (body: string): Parts => {
	const lines = body.split('\n');
	const bodyStart = findBodyStart(lines);
	const footerStart = findFooterStart(lines, bodyStart);

	const entries: string[][] = [];
	for (const line of lines.slice(bodyStart, footerStart)) {
		if (HEADING.test(line)) {
			entries.push([line]);
			continue;
		}
		entries[entries.length - 1]?.push(line);
	}
	return {
		before: lines.slice(0, bodyStart),
		entries,
		after: lines.slice(footerStart),
	};
};

/** Trim trailing blank lines and add exactly one for spacing before the next heading. */
const normalize = (entry: string[]): string[] => {
	const lines = trimEnd(entry);
	return [...lines, ''];
};

/** Remove trailing blank lines. */
const trimEnd = (entry: string[]): string[] => {
	const lines = [...entry];
	while (lines.length && lines[lines.length - 1]?.trim() === '') lines.pop();
	return lines;
};

const withBlank = (before: string[]): string[] => {
	if (before[before.length - 1]?.trim() === '') return before;
	return [...before, ''];
};

/** Add an entry to the note: append when the hour matches, else insert by time. */
export const addEntry = (body: string, hour: number, text: string): string => {
	const { before, entries, after } = parse(body);
	const startMinutes = hour * 60;

	const sameIndex = entries.findIndex(
		(entry) => startOf(entry) === startMinutes,
	);
	if (sameIndex !== -1) {
		const merged = trimEnd(entries[sameIndex] ?? []);
		entries[sameIndex] = [...merged, ...text.split('\n')];
	}
	if (sameIndex === -1) {
		const created = [headingOf(hour), ...text.split('\n')];
		const index = entries.findIndex(
			(entry) => startMinutes < startOf(entry),
		);
		if (index === -1) entries.push(created);
		if (index !== -1) entries.splice(index, 0, created);
	}

	const middle = entries.flatMap((entry) => normalize(entry));
	return [...withBlank(before), ...middle, ...after].join('\n');
};

/** Prefix the text with the tag, or with a list marker when no tag is given. */
export const formatEntry = (tag: string, text: string): string => {
	if (tag === '') return `- ${text.trim()}`;
	return `#${tag} ${text.trim()}`;
};
