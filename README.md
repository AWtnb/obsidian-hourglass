# Hourglass

An Obsidian plugin for writing diary entries without worrying about the timeline.
Write first, then pick the hour it belongs to.

## How it works

1. Run the command `Add diary entry` (or tap the pencil icon in the ribbon).
2. Write what happened in the text area.
3. Pick the hour from the dropdown. It starts unselected, and Save stays disabled until an hour is chosen.
4. Save. The entry is added to today's daily note.

Entries are written under an hour heading:

```md
## 11:00-

What happened.
```

- An entry starts at an hour heading and continues until just before the next heading.
  Blank lines inside an entry have no special meaning.
- If the hour heading already exists, the text is appended to the end of that entry.
- Otherwise, a new heading is inserted in time order.

## Daily note format

- File name: `YYYY-MM-DD_ddd.md`, stored in the vault root.
- Entries are placed between the front matter and the last `---` (hr).
- Nothing else is expected between the front matter and the last hr.

```md
---
tags:
  - 11-28
---

## 09:00-

Breakfast.

## 11:00-

Walked to the station.

---
Morning:
Noon:
Night:
```

## Installation
Run [install.ps1](install.ps1) with vault folder path as an argument.

```cmd
powershell -nop .\install.ps1 C:\Users\awtnb\Obsidian\Diary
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
