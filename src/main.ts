import { Plugin } from 'obsidian';
import { getOrCreateDailyNote } from './dailyNote';
import { addEntry } from './entries';
import { EntryModal } from './EntryModal';

export default class HourglassPlugin extends Plugin {
	onload(): void {
		this.addCommand({
			id: 'add-diary-entry',
			name: 'Add diary entry',
			callback: () => this.openModal(),
		});
		this.addRibbonIcon('pencil', 'Add diary entry', () => this.openModal());
	}

	/** Open the entry modal and write the result into today's note. */
	private openModal(): void {
		const now = window.moment();
		new EntryModal(this.app, async (hour, text) => {
			if (text.trim() === '') return;
			const file = await getOrCreateDailyNote(this.app, '', now);
			await this.app.vault.process(file, (body) =>
				addEntry(body, hour, text),
			);
		}).open();
	}
}
