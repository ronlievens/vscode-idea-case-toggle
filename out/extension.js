"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = require("vscode");
const caseToggle_1 = require("./caseToggle");
async function toggleEditorText(editor) {
    const document = editor.document;
    const originalSelections = editor.selections;
    const nonEmptySelections = originalSelections.filter((selection) => !selection.isEmpty);
    if (nonEmptySelections.length === 0) {
        return;
    }
    const candidates = nonEmptySelections.map((range) => ({
        range,
        start: document.offsetAt(range.start),
        end: document.offsetAt(range.end),
    }));
    const edits = (0, caseToggle_1.dropOverlapping)(candidates)
        .map(({ range }) => {
        const original = document.getText(range);
        return { range, original, text: (0, caseToggle_1.toggleCase)(original) };
    })
        .filter(({ original, text }) => text !== original);
    if (edits.length === 0) {
        return;
    }
    const applied = await editor.edit((editBuilder) => {
        for (const { range, text } of edits) {
            editBuilder.replace(range, text);
        }
    });
    if (!applied) {
        throw new Error('The editor could not apply the case changes.');
    }
    // toggleCase never changes the text length, so the original selections
    // (including their direction) are still valid. Restore them explicitly
    // because VS Code collapses or moves selections that are replaced.
    editor.selections = originalSelections;
}
async function toggleInputText() {
    const oldClipboard = await vscode.env.clipboard.readText();
    let clipboardWasChanged = false;
    try {
        await vscode.env.clipboard.writeText('');
        clipboardWasChanged = true;
        await vscode.commands.executeCommand('editor.action.clipboardCopyAction');
        await new Promise((resolve) => setTimeout(resolve, 50));
        const selectedText = await vscode.env.clipboard.readText();
        if (!selectedText ||
            selectedText.endsWith('\n') ||
            selectedText.endsWith('\r')) {
            return;
        }
        const toggledText = (0, caseToggle_1.toggleCase)(selectedText);
        await vscode.env.clipboard.writeText(toggledText);
        await vscode.commands.executeCommand('editor.action.clipboardPasteAction');
        for (let i = 0; i < toggledText.length; i++) {
            await vscode.commands.executeCommand('cursorLeftSelect');
        }
    }
    finally {
        if (clipboardWasChanged) {
            await vscode.env.clipboard.writeText(oldClipboard);
        }
    }
}
function showCommandError(error) {
    const message = error instanceof Error ? error.message : String(error);
    void vscode.window.showErrorMessage(`Toggle Case failed: ${message}`);
}
function activate(context) {
    context.subscriptions.push(vscode.commands.registerCommand('ideaToggleCase.configureShortcut', async () => {
        await vscode.commands.executeCommand('workbench.action.openGlobalKeybindings', 'ideaToggleCase.toggle');
    }), vscode.commands.registerCommand('ideaToggleCase.toggle', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            return;
        }
        try {
            await toggleEditorText(editor);
        }
        catch (error) {
            showCommandError(error);
        }
    }), vscode.commands.registerCommand('ideaToggleCase.toggleInput', async () => {
        try {
            await toggleInputText();
        }
        catch (error) {
            showCommandError(error);
        }
    }), vscode.commands.registerCommand('ideaToggleCase.toggleRenameInput', async () => {
        try {
            await toggleInputText();
        }
        catch (error) {
            showCommandError(error);
        }
    }));
}
function deactivate() { }
