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

	/** Build the form. The textarea comes first in the DOM so that Tab moves from it to the header controls. */
	onOpen(): void {
		this.setTitle('Event');
		this.contentEl.addClass('hourglass-content');

		const area = this.contentEl.createEl('textarea', {
			cls: 'hourglass-textarea',
		});
		area.rows = 8;
		area.addEventListener('input', () => {
			this.text = area.value;
		});

		// Shown above the textarea by CSS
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

		const hourDropdown = new DropdownComponent(header);
		hourDropdown.addOption('', 'Select hour');
		for (let hour = 0; hour < 24; hour++) {
			hourDropdown.addOption(String(hour), `${hour}:00`);
		}
		hourDropdown.setValue(String(this.hour));
		hourDropdown.onChange((value) => {
			this.hour = value === '' ? null : Number(value);
			this.updateSaveState();
		});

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

		area.focus();
	}
}
