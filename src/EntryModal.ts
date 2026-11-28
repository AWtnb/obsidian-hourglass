import { App, ButtonComponent, Modal, Setting } from 'obsidian';

/** Modal with a text area and an hour dropdown that starts unselected. */
export class EntryModal extends Modal {
	private text = '';
	private hour: number | null = null;
	private saveButton: ButtonComponent | null = null;

	constructor(
		app: App,
		private onSubmit: (hour: number, text: string) => void,
	) {
		super(app);
	}

	/** Enable the save button only when an hour is selected. */
	private updateSaveState(): void {
		this.saveButton?.setDisabled(this.hour === null);
	}

	onOpen(): void {
		this.setTitle('New entry');

		new Setting(this.contentEl).addTextArea((area) => {
			area.inputEl.rows = 6;
			area.inputEl.addClass('entry-textarea');
			area.onChange((value) => {
				this.text = value;
			});
			area.inputEl.focus();
		});

		new Setting(this.contentEl).addDropdown((dropdown) => {
			dropdown.addOption('', 'Select hour');
			for (let hour = 0; hour < 24; hour++) {
				dropdown.addOption(String(hour), `${hour}:00`);
			}
			dropdown.setValue('');
			dropdown.onChange((value) => {
				this.hour = value === '' ? null : Number(value);
				this.updateSaveState();
			});
		});

		new Setting(this.contentEl).addButton((button) => {
			this.saveButton = button;
			button
				.setButtonText('Save')
				.setCta()
				.onClick(() => {
					if (this.hour === null) return;
					this.close();
					this.onSubmit(this.hour, this.text);
				});
			this.updateSaveState();
		});
	}
}
