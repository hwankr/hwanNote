import { Extension } from "@tiptap/core";
import { Plugin, TextSelection } from "@tiptap/pm/state";
import { ReplaceStep } from "@tiptap/pm/transform";
import type { EditorView } from "@tiptap/pm/view";
import { isDocumentActive, requestEditorFocus } from "../lib/editorFocusRestore";
import { isImeComposing } from "../lib/ime";
import { isWindowsWebView } from "../lib/windowsImeRecovery";

// selectionchange and blur can arrive after compositionend, before the next
// syllable. A pointer press or navigation key always ends this protection.
const COMMIT_SETTLE_MS = 100;
const NAVIGATION_KEY = /^(Arrow|Home|End|Page|Tab|Enter|NumpadEnter|Escape)/;

// If the browser split a single text node at the IME caret, let ProseMirror
// discard the extra block without redrawing the native composition range.
// Only rejoin an exact split of the existing text, never guess at new input.
function preserveCompositionText(view: EditorView) {
  const { selection } = view.state;
  if (!view.composing || !selection.empty || !(selection instanceof TextSelection)) return;
  const { node, offset } = view.domAtPos(selection.head);
  if (!(node instanceof Text) || node.length !== offset) return;
  const caret = view.dom.ownerDocument.getSelection();
  const tail = caret?.focusNode;
  if (!caret?.isCollapsed || caret.focusOffset !== 0 || !(tail instanceof Text) || !tail.data) return;
  const followsBreak = node.nextSibling?.nodeName === "BR" && node.nextSibling.nextSibling === tail;
  const followsBlock = node.parentElement?.nextElementSibling?.firstChild === tail;
  if ((followsBreak || followsBlock) && selection.$head.parent.childCount === 1 &&
      node.data + tail.data === selection.$head.parent.textContent) {
    node.appendData(tail.data);
    caret.collapse(node, offset);
  }
}

export const WindowsIme = Extension.create({
  name: "windowsIme",
  // Inspect inferred Enter events before the block and list keymaps.
  priority: 1000,

  addProseMirrorPlugins() {
    if (!isWindowsWebView()) return [];

    const editor = this.editor;
    let composing = false;
    let replacement: Range | null = null;
    let committedAt = Number.NEGATIVE_INFINITY;
    const protectingCaret = () => composing || performance.now() - committedAt < COMMIT_SETTLE_MS;
    const reset = () => {
      composing = false;
      replacement = null;
      committedAt = Number.NEGATIVE_INFINITY;
    };

    return [new Plugin({
      // A bare <br> inserted by the IME can bypass beforeinput and the Enter
      // keymap entirely. Reject only that one insertion at the current caret.
      filterTransaction(tr, state) {
        if (!tr.getMeta("composition") || !protectingCaret() || tr.steps.length !== 1) return true;
        const [step] = tr.steps;
        if (!(step instanceof ReplaceStep) || !state.selection.empty || step.from !== state.selection.head ||
            step.to !== step.from || step.slice.size !== 1 || step.slice.content.firstChild?.type.name !== "hardBreak") {
          return true;
        }
        preserveCompositionText(editor.view);
        return false;
      },
      props: {
        handleDOMEvents: {
          compositionstart(view) {
            composing = view.hasFocus();
            return false;
          },
          compositionend() {
            if (composing) committedAt = performance.now();
            composing = false;
            replacement = null;
            return false;
          },
          keydown(_view, event) {
            // A confirmation can still report 229 after compositionend.
            // During preedit the browser can also navigate away on plain Tab.
            if ((event.key === "Enter" && event.keyCode === 229) ||
                (event.key === "Tab" && isImeComposing(event) && !event.ctrlKey && !event.altKey && !event.metaKey)) {
              event.preventDefault();
              return true;
            }
            if ((!isImeComposing(event) && event.key !== "Shift") ||
                NAVIGATION_KEY.test(event.key) || NAVIGATION_KEY.test(event.code)) {
              reset();
            }
            return false;
          },
          beforeinput(_view, event) {
            if (protectingCaret() && (event.inputType === "insertParagraph" || event.inputType === "insertLineBreak")) {
              event.preventDefault();
              return true;
            }
            return false;
          },
          blur(view, event) {
            const doc = view.dom.ownerDocument;
            const lostCaret = protectingCaret() && !event.relatedTarget && isDocumentActive(doc);
            reset();
            if (lostCaret) {
              requestEditorFocus(editor, {
                start: "microtask",
                permission: () => isDocumentActive(doc) && doc.activeElement === doc.body && !doc.body.inert
                  ? "allow" : "deny",
              });
            }
            return false;
          },
        },
        // ProseMirror may infer Enter from a transient split in the editable
        // DOM. A real Enter passes through keydown above and ends protection.
        handleKeyDown(view, event) {
          if (event.key !== "Enter" || event.keyCode !== 13 || event.target || !protectingCaret()) return false;
          preserveCompositionText(view);
          return true;
        },
        // Ignore only a collapsed DOM caret crossing a line without an edit.
        // The normal ProseMirror observer writes the existing selection back.
        // Always accept new text, selection ranges, and editor commands.
        createSelectionBetween(view, anchor, head) {
          const { doc, selection } = view.state;
          if (!protectingCaret() || head.doc !== doc || anchor.pos !== head.pos ||
              !(selection instanceof TextSelection) || !selection.empty || selection.head === head.pos) {
            return null;
          }
          if (!selection.$head.sameParent(head)) return selection;
          const from = Math.min(selection.head, head.pos);
          const to = Math.max(selection.head, head.pos);
          return doc.textBetween(from, to, "", node => node.type.name === "hardBreak" ? "\n" : "")
            .includes("\n") ? selection : null;
        },
      },
      view(view) {
        const doc = view.dom.ownerDocument;
        // WebView2 selects the previous syllable for replacement just before
        // compositionupdate. If the range disappears before the default edit,
        // restoring only a collapsed caret would duplicate that syllable.
        const rememberReplacement = () => {
          const caret = doc.getSelection();
          replacement = composing && caret?.rangeCount && !caret.isCollapsed
            ? caret.getRangeAt(0).cloneRange() : null;
        };
        const restoreReplacement = (event: InputEvent) => {
          const range = replacement;
          replacement = null;
          if (!range || range.collapsed || event.inputType !== "insertCompositionText" ||
              event.target !== view.dom || !view.hasFocus() || !view.dom.contains(range.commonAncestorContainer)) return;
          const caret = doc.getSelection();
          if (caret?.isCollapsed && caret.focusNode !== range.endContainer) {
            caret.setBaseAndExtent(range.startContainer, range.startOffset, range.endContainer, range.endOffset);
          }
        };
        const restoreMissingCaret = () => {
          if (!protectingCaret() || !view.hasFocus() || !isDocumentActive(doc)) return;
          const caret = doc.getSelection();
          if (caret && (!caret.rangeCount || (caret.isCollapsed && !view.dom.contains(caret.anchorNode)))) {
            view.focus();
          }
        };
        view.dom.addEventListener("compositionupdate", rememberReplacement, true);
        doc.addEventListener("beforeinput", restoreReplacement);
        doc.addEventListener("selectionchange", restoreMissingCaret);
        doc.addEventListener("pointerdown", reset, true);
        doc.addEventListener("mousedown", reset, true);
        doc.addEventListener("visibilitychange", reset);
        doc.defaultView?.addEventListener("blur", reset);
        return {
          destroy() {
            reset();
            view.dom.removeEventListener("compositionupdate", rememberReplacement, true);
            doc.removeEventListener("beforeinput", restoreReplacement);
            doc.removeEventListener("selectionchange", restoreMissingCaret);
            doc.removeEventListener("pointerdown", reset, true);
            doc.removeEventListener("mousedown", reset, true);
            doc.removeEventListener("visibilitychange", reset);
            doc.defaultView?.removeEventListener("blur", reset);
          },
        };
      },
    })];
  },
});
