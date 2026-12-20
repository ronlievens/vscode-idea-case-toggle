# Idea Toggle Case

Toggle the case of selected text using the same rule as IDEA: uppercase text becomes lowercase; all other text becomes uppercase.


## Usage

Select **Toggle Case (Idea Style)** from the Command Palette, or press **Ctrl+Shift+U** on any platform.

To change the shortcut, run **Configure Toggle Case Shortcut** from the Command Palette. This opens the VS Code Keyboard Shortcuts editor filtered to the Toggle Case command. The default **Ctrl+Shift+U** keeps **Cmd+Shift+U** available for Output on macOS.

In an editor, the command toggles every non-empty selection at once. If there are no non-empty selections, it does nothing. The original selections are preserved, including their direction. Like IDEA, characters are toggled one by one, so characters whose case change would alter the length (such as `ß`) stay as they are.

The shortcut also works in the inline **Rename Symbol** input opened with **F2**, and in focused search inputs. In these inputs, select the text to toggle; an empty selection does nothing. The extension temporarily uses the clipboard to copy and paste the selection, then restores its previous text. The toggled text stays selected.

## Requirements

* Visual Studio Code 1.85 or later
* Node.js and npm (to build the extension)

## Build

Run these commands from the repository root:

```sh
npm install
npm run compile
```

The TypeScript extension is compiled to `out/`.

## Install locally

Package and install the VSIX:

```sh
npx @vscode/vsce package --out idea-toggle-case.vsix
code --install-extension idea-toggle-case.vsix --force
```

Reload VS Code after installation.

## License

This project is distributed under the [MIT License](./LICENSE).
