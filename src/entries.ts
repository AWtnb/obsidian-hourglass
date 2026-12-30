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

type AddResult = { body: string; line: number };

/** Add an entry to the note: append when the hour matches, else insert by time. Return the new body and the line index of the last added line. */
export const addEntry = (
	body: string,
	hour: number,
	text: string,
): AddResult => {
	const { before, entries, after } = parse(body);
	const startMinutes = hour * 60;
	const textLines = text.split('\n');

	let target = entries.findIndex((entry) => startOf(entry) === startMinutes);
	if (target !== -1) {
		const merged = trimEnd(entries[target] ?? []);
		entries[target] = [...merged, ...textLines];
	} else {
		const created = [headingOf(hour), ...textLines];
		const index = entries.findIndex(
			(entry) => startMinutes < startOf(entry),
		);
		if (index === -1) {
			target = entries.length;
			entries.push(created);
		} else {
			target = index;
			entries.splice(index, 0, created);
		}
	}

	const head = withBlank(before);
	const middle = entries.flatMap((entry) => normalize(entry));

	// The added text is always the tail of the target entry
	const preceding = entries
		.slice(0, target)
		.flatMap((entry) => normalize(entry)).length;
	const last = trimEnd(entries[target] ?? []).length - 1;

	return {
		body: [...head, ...middle, ...after].join('\n'),
		line: head.length + preceding + last,
	};
};

export const formatEntry = (tag: string, text: string): string => {
	const prefix = tag !== '' ? `#${tag} ` : '';
	return `\n${prefix}${text.trim()}`;
};

/** Find the start hour of the entry that contains the line. Return null when the line is outside the entries. */
export const findHourAt = (body: string, line: number): number | null => {
	const lines = body.split('\n');
	const bodyStart = findBodyStart(lines);
	const footerStart = findFooterStart(lines, bodyStart);
	if (footerStart <= line) return null;

	for (let i = line; bodyStart <= i; i--) {
		const match = HEADING.exec(lines[i] ?? '');
		if (match) return Number(match[1]);
	}
	return null;
};
