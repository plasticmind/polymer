import { EditorView, keymap, lineNumbers, drawSelection } from '@codemirror/view';
import { EditorState, Prec } from '@codemirror/state';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';

// Colors come from the live palette, so the code belongs to the wall.
export const highlight = Prec.highest(syntaxHighlighting(HighlightStyle.define([
  { tag: [t.comment, t.lineComment], color: 'var(--grey)' },
  { tag: [t.string, t.special(t.string)], color: 'var(--light)' },
  { tag: [t.number, t.bool], color: 'var(--warm)' },
  { tag: [t.labelName, t.keyword, t.definitionKeyword], color: 'var(--hot)' },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.propertyName, t.variableName, t.name], color: 'var(--ink)' },
  { tag: [t.operator, t.punctuation, t.bracket, t.paren], color: 'var(--grey)' },
])));

export function createEditor(parent, { onRun }) {
  const view = new EditorView({
    parent,
    state: EditorState.create({
      extensions: [
        Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => (onRun(), true) }, { key: 'Ctrl-Enter', run: () => (onRun(), true) }])),
        lineNumbers(), history(), drawSelection(), javascript(), highlight, EditorView.lineWrapping,
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
      ],
    }),
  });
  return {
    view,
    get code() { return view.state.doc.toString(); },
    set code(text) { view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } }); },
  };
}
