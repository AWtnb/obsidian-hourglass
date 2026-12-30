import { Editor, MarkdownView, Plugin, TFile } from 'obsidian';
import { addEntry, findHourAt, formatEntry } from './entries';
import { EntryModal } from './EntryModal';
import {
	DEFAULT_SETTINGS,
	HourglassSettings,
	HourglassSettingTab,
} from './settings';
import { loadTags } from './tags';

const ICON = 'calendar-clock';

export default class HourglassPlugin extends Plugin {
	settings: HourglassSettings = { ...DEFAULT_SETTINGS };

	async onload(): Promise<void> {
		await this.loadSettings();
		this.addSettingTab(new HourglassSettingTab(this.app, this));
		this.addCommand({
			id: 'add-diary-entry',
			name: 'Add diary entry',
			icon: ICON,
			callback: () => this.openModal(),
		});
		this.addRibbonIcon(ICON, 'Add diary entry', () => this.openModal());
	}

	/** Load the saved settings, falling back to the defaults. */
	private async loadSettings(): Promise<void> {
		this.settings = { ...DEFAULT_SETTINGS, ...(await this.loadData()) };
	}

	/** Persist the current settings. */
	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	/** Open the entry modal and write the result into the active note. Do nothing when no note is open. */
	private async openModal(): Promise<void> {
		const file = this.app.workspace.getActiveFile();
		if (!file) return;
		if (file.extension !== 'md') return;

		const defaultHour = this.getDefaultHour(file);
		const tags = await loadTags(this.app, this.settings.tagNotePath);
		new EntryModal(this.app, tags, defaultHour, async (hour, text, tag) => {
			if (text.trim() === '') return;

			const entry = formatEntry(tag, text);
			if (this.addViaEditor(file, hour, entry)) return;

			await this.app.vault.process(
				file,
				(body) => addEntry(body, hour, entry).body,
			);
		}).open();
	}

	/** Get the active editor. Return null when the file is not shown in it. */
	private getEditor(file: TFile): Editor | null {
		const view = this.app.workspace.getActiveViewOfType(MarkdownView);
		if (!view) return null;
		if (view.file !== file) return null;
		return view.editor;
	}

	/** Get the hour of the entry at the cursor, falling back to the current hour. */
	private getDefaultHour(file: TFile): number {
		const editor = this.getEditor(file);
		const hour = editor
			? findHourAt(editor.getValue(), editor.getCursor().line)
			: null;
		return hour ?? new Date().getHours();
	}

	/**
	 * Add the entry through the active editor and move the cursor to the end of the added text.
	 * Return false when the file is not shown in the active editor.
	 */
	private addViaEditor(file: TFile, hour: number, entry: string): boolean {
		const editor = this.getEditor(file);
		if (!editor) return false;

		const result = addEntry(editor.getValue(), hour, entry);
		editor.setValue(result.body);
		editor.setCursor({
			line: result.line,
			ch: editor.getLine(result.line).length,
		});
		editor.focus();
		return true;
	}
}
