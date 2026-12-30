import { App, ButtonComponent, DropdownComponent, Modal } from 'obsidian';

/** Modal with a full-width text area and a footer row of tag dropdown, hour dropdown and save button. */
export class EntryModal extends Modal {
	private text = '';
	private hour: number | null;
	private tag = '';
	private saveButton: ButtonComponent | null = null;

	constructor(
		app: App,
		private tags: string[],
		defaultHour: number,
		private onSubmit: (hour: number, text: string, tag: string) => void,
	) {
		super(app);
		this.hour = defaultHour;
	}

	/** Enable the save button only when an hour is selected. */
	private updateSaveState(): void {
		this.saveButton?.setDisabled(this.hour === null);
	}

	onOpen(): void {
		this.setTitle('Event');

		const header = this.contentEl.createDiv({ cls: 'hourglass-header' });

		const tagDropdown = new DropdownComponent(header);
		tagDropdown.addOption('', 'No tag');
		for (const tag of this.tags) {
			tagDropdown.addOption(tag, `#${tag}`);
		}
		tagDropdown.setValue('');
		tagDropdown.onChange((value) => {
			this.tag = value;
		});

		const dropdown = new DropdownComponent(header);
		dropdown.addOption('', 'Select hour');
		for (let hour = 0; hour < 24; hour++) {
			dropdown.addOption(String(hour), `${hour}:00`);
		}
		dropdown.setValue(String(this.hour));
		dropdown.onChange((value) => {
			this.hour = value === '' ? null : Number(value);
			this.updateSaveState();
		});

		const area = this.contentEl.createEl('textarea', {
			cls: 'hourglass-textarea',
		});
		area.rows = 8;
		area.addEventListener('input', () => {
			this.text = area.value;
		});
		area.focus();

		this.saveButton = new ButtonComponent(header);
		this.saveButton
			.setButtonText('Save')
			.setCta()
			.onClick(() => {
				if (this.hour === null) return;
				this.close();
				this.onSubmit(this.hour, this.text, this.tag);
			});
		this.updateSaveState();
	}
}
