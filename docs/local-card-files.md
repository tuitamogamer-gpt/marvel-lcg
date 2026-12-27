# Personal card files

Open **Card library** and expand **My card files**. Use **Import files** to select a pack JSON file, card images, or both at once. The app checks the whole batch before saving. Anyone using the same browser profile on this site can see the files. They stay in the browser's IndexedDB storage. Clearing site data removes them.

## Back up or move your files

1. Choose **Export backup**. Save the downloaded JSON file somewhere private. It includes all your reference cards and local images, even if a search hides some entries. Backups contain readable text and embedded image data. They are unencrypted.
2. In the destination browser, open **My card files** and choose **Restore backup**. Select the exported JSON file. A summary reports how many entries were restored and how many existing entries were kept.
3. Check your cards and images before clearing the original browser's site data.

Large backups split into parts of at most 150 MB or 20,000 entries each. Download every numbered part, then restore them one at a time. Each part is validated and saved as a unit. If validation or storage fails, that part makes no changes. You can safely retry a part.

Restoring preserves existing cards and images. It can add a missing image to a private card when its code, name, pack, type and text all match. If an existing entry differs and you want the backup version, export your current files first, remove just that entry and restore the backup again. Built-in card data and existing catalog artwork cannot be overwritten.

## Pack format

Use an array of cards, or a JSON object with a pack name and a cards array. This example uses an original sample entry.

```json
{
  "name": "Demo pack",
  "cards": [
    {
      "code": "demo01",
      "name": "Lookout",
      "type_code": "support",
      "text": "Keep this card beside your play area."
    }
  ]
}
```

Every entry needs a unique code and name. Codes use 1–40 letters, numbers, underscores or hyphens, starting with a letter or number. Uppercase and lowercase versions count as one code. Optional fields include `type_code`, `pack_code` and `text`. Rules are displayed as plain text. Give each side of a double-sided card its own code. The browser ignores remote images, HTML formatting and scripts. These entries are for reading and cannot change the rules, deck validation or online games.

Single-pack JSON exports may also have a top-level `Name` and `Cards` array. Each face can use `Name`, `Type`, `Rules` and `Special`. A face without a `code` needs exactly one entry in `Printings` with an `ArtificialId`. Select one printing or provide an explicit code for an ambiguous row. The same limits, duplicate checks and plain-text treatment apply.

## Images

**Download list (CSV)** exports all remaining gaps on this device with codes, titles, subtitles, packs and suggested filenames. The initial list has 13 Elektra and 10 Iron Fist faces. It shrinks as you save images.

In **Missing images**, use **Choose images** to match a batch by code, name or name with subtitle. Check each match before choosing **Save**. A filename that could match several entries needs a code. If two files match the same card, select just one. A corrupt image stops the save so you can correct the batch and try again.

Use a matching filename such as `demo01.png`. For built-in cards with missing art, expand **Missing images** and search by card name, pack or code. Select the code to copy it for batch filenames, or use **Add image** beside a card to choose a picture with any filename. On small screens this button shows a picture icon. A successful import fills the placeholder wherever that card appears in this browser. Use a file you own or have permission to use.

Each import batch allows 500 files and up to 100 MB total. A pack JSON file can contain up to 500 entries and be up to 4 MB. Each JPEG, PNG or WebP image can be up to 5 MB. Actual available space depends on the browser.

Search within **My card files** by code, name or pack. Expand an entry to read it or remove it. Removing a private card also removes its image. Removing a local image for a built-in card restores the text view with its name, values and rules. The **Text only** filter in the main library updates when you add or remove artwork.
