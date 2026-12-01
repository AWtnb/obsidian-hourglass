import { Plugin } from 'obsidian';
import { getOrCreateDailyNote } from './dailyNote';
import { addEntry, formatEntry } from './entries';
import { EntryModal } from './EntryModal';
import {
	DEFAULT_SETTINGS,
	HourglassSettings,
	HourglassSettingTab,
} from './settings';
import { loadTags } from './tags';

export default class HourglassPlugin extends Plugin {
	settings: HourglassSettings = { ...DEFAULT_SETTINGS };

	async onload(): Promise<void> {
		await this.loadSettings();
		this.addSettingTab(new HourglassSettingTab(this.app, this));
		this.addCommand({
			id: 'add-diary-entry',
			name: 'Add diary entry',
			callback: () => this.openModal(),
		});
		this.addRibbonIcon('pencil', 'Add diary entry', () => this.openModal());
	}

	/** Load the saved settings, falling back to the defaults. */
	private async loadSettings(): Promise<void> {
		this.settings = { ...DEFAULT_SETTINGS, ...(await this.loadData()) };
	}

	/** Persist the current settings. */
	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	/** Open the entry modal and write the result into today's note. */
	private async openModal(): Promise<void> {
		const now = window.moment();
		const tags = await loadTags(this.app, this.settings.tagNotePath);
		new EntryModal(this.app, tags, async (hour, text, tag) => {
			if (text.trim() === '') return;
			const file = await getOrCreateDailyNote(this.app, '', now);
			await this.app.vault.process(file, (body) =>
				addEntry(body, hour, formatEntry(tag, text)),
			);
		}).open();
	}
}
