# Hourglass

An Obsidian plugin for writing diary entries without worrying about the timeline.
Write first, then pick the hour it belongs to.

## How it works

1. Open the note you want to write into.
2. Run the command `Add diary entry` (or tap the pencil icon in the ribbon).
3. Write what happened in the text area.
4. Pick a tag from the dropdown (optional).
5. Pick the hour from the dropdown. It starts unselected, and Save stays disabled until an hour is chosen.
6. Save. The entry is added to the note that was active when the modal was opened.

Nothing happens when no Markdown note is open.

Entries are written under an hour heading:

```md
## 11:00-

- What happened.
```

- An entry starts at an hour heading and continues until just before the next heading.
  Blank lines inside an entry have no special meaning.
- If the hour heading already exists, the text is merged into that entry.
- Otherwise, a new heading is inserted in time order.

Entries are written under an hour heading:

```md
## 11:00-

- What happened.
```

- An entry starts at an hour heading and continues until just before the next heading.
  Blank lines inside an entry have no special meaning.
- If the hour heading already exists, the text is appended to the end of that entry.
- Otherwise, a new heading is inserted in time order.

### Tags

Text is always added as a list item. When a tag is selected, it is placed right after the list marker.

| Selection | Written as |
| --- | --- |
| `meal` | `- #meal Had curry.` |
| No tag | `- Had curry.` |

```md
## 18:00-

- First list item
- #meal Had curry.
- #meal Had salad.
```

Only the first line of multi-line text gets the list marker and the tag.

## Settings

| Setting | Description |
| --- | --- |
| Tag note | A note that lists one tag per line. |

- The note is resolved in the same way as a link, so the extension and the folder can be omitted (e.g. `Tags`).
  If several notes share the same name, include the folder (e.g. `folder/Tags`).
- A leading `#` on each line is optional. Tags cannot contain spaces.
- The note is read every time the modal is opened, so edits take effect without reloading.

## Note format

- Entries are placed between the front matter and the last `---` (hr).
- Nothing else is expected between the front matter and the last hr.
- The target note does not have to be a daily note, but the format below is assumed.

```md
---
tags:
  - 11-28
---

## 09:00-

- Breakfast.

## 11:00-

- Walked to the station.

---
Morning:
Noon:
Night:
```

## Installation

Run `install:vault` with the vault folder path as an argument.
This runs `pnpm install` and `pnpm run build` through [install.ps1](install.ps1), then copies the built files into the vault.

```cmd
pnpm run install:vault C:\Users\awtnb\Obsidian\Diary
```

### Manual install

Copy `main.js`, `manifest.json`, and `styles.css` into `<vault>/.obsidian/plugins/hourglass/`, then enable the plugin in Settings.

## Develop / Debug

Run the commands below from any shell (cmd, nushell, etc.).

### Create a test vault

A folder containing `.obsidian` is recognized as a vault by Obsidian.

```cmd
mkdir hourglass-test-vault\.obsidian\plugins
cd hourglass-test-vault\.obsidian\plugins
git clone https://github.com/AWtnb/obsidian-hourglass hourglass
cd hourglass
pnpm install
pnpm dev
```

Then on Obsidian, choose `Open folder as vault` and select `hourglass-test-vault`.

### Enable the plugin

On Obsidian, turn off `Restricted mode` in `Community plugins` setting, then run the `Reload app without saving` command. `Hourglass` should appear in the `Community plugins` list.

---

- Generated from [obsidian-sample-plugin](https://github.com/obsidianmd/obsidian-sample-plugin)
- [API Documentation](https://github.com/obsidianmd/obsidian-api)
- [Mobile development](https://docs.obsidian.md/Plugins/Getting+started/Mobile+development)

    ```JavaScript
    this.app.emulateMobile(!this.app.isMobile);
    ```