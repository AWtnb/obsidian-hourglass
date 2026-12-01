import { App, PluginSettingTab, Setting } from 'obsidian';
import type HourglassPlugin from './main';

export type HourglassSettings = {
	tagNotePath: string;
};

export const DEFAULT_SETTINGS: HourglassSettings = {
	tagNotePath: '',
};

/** Settings tab to configure the note that lists the tags. */
export class HourglassSettingTab extends PluginSettingTab {
	constructor(
		app: App,
		private plugin: HourglassPlugin,
	) {
		super(app, plugin);
	}

	display(): void {
		this.containerEl.empty();

		new Setting(this.containerEl)
			.setName('Tag note path')
			.setDesc('Path of a note that lists one tag per line.')
			.addText((text) =>
				text
					.setPlaceholder('Tags.md')
					.setValue(this.plugin.settings.tagNotePath)
					.onChange(async (value) => {
						this.plugin.settings.tagNotePath = value;
						await this.plugin.saveSettings();
					}),
			);
	}
}
