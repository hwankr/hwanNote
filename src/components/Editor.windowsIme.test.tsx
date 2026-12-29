// @vitest-environment jsdom

import type { Editor as TiptapEditor } from "@tiptap/core";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "../i18n/context";
import { installWindowsImeRecovery } from "../lib/windowsImeRecovery";
import Editor from "./Editor";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type MovedListener = (event: { payload: { x: number; y: number } }) => void;

const native = vi.hoisted(() => {
  // ProseMirror reads vendor once at import. jsdom reports Apple by default,
  // enabling Safari's suppression of the first key after compositionend.
  vi.spyOn(navigator, "vendor", "get").mockReturnValue("Google Inc.");
  return { moved: null as MovedListener | null };
});

vi.mock("@tauri-apps/api/core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tauri-apps/api/core")>()),
  isTauri: () => true,
}));
vi.mock("@tauri-apps/api/window", () => ({
  getCurrentWindow: () => ({
    outerPosition: () => Promise.resolve({ x: 100, y: 100 }),
    onMoved: (callback: MovedListener) => {
      native.moved = callback;
      return Promise.resolve(() => undefined);
    },
    onScaleChanged: () => Promise.resolve(() => undefined),
  }),
}));

const KEY_INTERVAL_MS = 200;

describe("Windows IME recovery with the real editor", () => {
  let container: HTMLDivElement;
  let root: Root;
  let editor: TiptapEditor;
  let cleanup: (() => void) | undefined;
  const originalRangeRects = Object.getOwnPropertyDescriptor(Range.prototype, "getClientRects");
  const originalRangeBounds = Object.getOwnPropertyDescriptor(Range.prototype, "getBoundingClientRect");

  beforeEach(() => {
    vi.useFakeTimers();
    window.localStorage.clear();
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Mozilla/5.0 (Windows NT 10.0; Win64; x64)");
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    vi.spyOn(document, "hasFocus").mockReturnValue(true);
    // jsdom has no layout. These stubs support ProseMirror's scroll calculations.
    Object.defineProperty(Range.prototype, "getClientRects", { configurable: true, value: () => [] });
    Object.defineProperty(Range.prototype, "getBoundingClientRect", { configurable: true, value: () => new DOMRect() });
    native.moved = null;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    cleanup?.();
    cleanup = undefined;
    act(() => root.unmount());
    container.remove();
    vi.useRealTimers();
    vi.restoreAllMocks();
    if (originalRangeRects) Object.defineProperty(Range.prototype, "getClientRects", originalRangeRects);
    else Reflect.deleteProperty(Range.prototype, "getClientRects");
    if (originalRangeBounds) Object.defineProperty(Range.prototype, "getBoundingClientRect", originalRangeBounds);
    else Reflect.deleteProperty(Range.prototype, "getBoundingClientRect");
  });

  async function mountFocusedEditor() {
    await act(async () => {
      root.render(
        <I18nProvider>
          <Editor
            content={{ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "메모 입력" }] }] }}
            tabSize={4}
            spellcheck={false}
            autofocus={false}
            onChange={() => {}}
            onCursorChange={() => {}}
            onEditorReady={(nextEditor) => {
              if (nextEditor) editor = nextEditor;
            }}
          />
        </I18nProvider>
      );
    });
    cleanup = installWindowsImeRecovery();
    await act(async () => {
      for (let tick = 0; tick < 3; tick += 1) await Promise.resolve();
    });
    expect(native.moved).not.toBeNull();
    act(() => {
      editor.commands.setTextSelection(3);
      editor.view.focus();
    });
    expect(document.activeElement).toBe(editor.view.dom);
  }

  async function advance(milliseconds: number) {
    await act(async () => { await vi.advanceTimersByTimeAsync(milliseconds); });
  }

  function compose(type: "compositionstart" | "compositionupdate" | "compositionend", data: string) {
    editor.view.dom.dispatchEvent(new CompositionEvent(type, { data, bubbles: true }));
  }

  async function startKoreanInput() {
    await mountFocusedEditor();
    act(() => {
      editor.commands.setContent("<p>앞부분 뒷부분</p><p>다음 줄</p>");
      editor.commands.setTextSelection(4);
      compose("compositionstart", "");
    });
    const text = editor.view.dom.querySelector("p")!.firstChild as Text;
    await act(async () => {
      text.insertData(3, "한");
      window.getSelection()!.collapse(text, 4);
      compose("compositionupdate", "한");
    });
    expect(editor.state.selection.from).toBe(5);
    return text;
  }

  function moveDomCaretToNextLine() {
    const next = editor.view.dom.querySelectorAll("p")[1].firstChild!;
    window.getSelection()!.collapse(next, 0);
    document.dispatchEvent(new Event("selectionchange"));
  }

  it.each(["during", "just after", "with Shift after"])("rejects an unsolicited DOM jump to the next line %s composition", async (when) => {
    const text = await startKoreanInput();
    act(() => {
      if (when !== "during") compose("compositionend", "한");
      if (when === "with Shift after") {
        editor.view.dom.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift", shiftKey: true, bubbles: true }));
      }
      moveDomCaretToNextLine();
    });
    expect(editor.state.selection.from).toBe(5);
    expect(window.getSelection()?.anchorNode).toBe(text);
    expect(window.getSelection()?.anchorOffset).toBe(4);
    await act(async () => {
      if (when === "during") compose("compositionend", "한");
      compose("compositionstart", "");
      const selection = window.getSelection()!;
      (selection.focusNode as Text).insertData(selection.focusOffset, "글");
      selection.collapse(text, 5);
      compose("compositionend", "글");
    });
    expect(editor.getText()).toBe("앞부분한글 뒷부분\n\n다음 줄");
    expect(editor.state.selection.from).toBe(6);
    expect(document.activeElement).toBe(editor.view.dom);
  });

  it("recovers a caret dropped on the page between Korean syllables without a window move", async () => {
    const text = await startKoreanInput();
    await act(async () => {
      compose("compositionend", "한");
      editor.view.dom.blur();
      window.getSelection()!.removeAllRanges();
    });
    // The next keystroke can arrive before the next animation frame.
    expect(document.activeElement).toBe(editor.view.dom);
    expect(window.getSelection()?.anchorNode).toBe(text);
    expect(window.getSelection()?.anchorOffset).toBe(4);
    expect(editor.state.selection.from).toBe(5);
  });

  it.each(["empty", "outside"])("restores an %s DOM caret even if the editor still has focus", async (where) => {
    const text = await startKoreanInput();
    act(() => {
      compose("compositionend", "한");
      if (where === "outside") window.getSelection()!.collapse(document.body, 0);
      else window.getSelection()!.removeAllRanges();
      document.dispatchEvent(new Event("selectionchange"));
    });
    expect(window.getSelection()?.anchorNode).toBe(text);
    expect(window.getSelection()?.anchorOffset).toBe(4);
    expect(editor.state.selection.from).toBe(5);
  });

  it("retains the final composition change when the editor blurs in the same task", async () => {
    const text = await startKoreanInput();
    await act(async () => {
      text.replaceData(3, 1, "할");
      window.getSelection()!.collapse(text, 4);
      compose("compositionend", "할");
      editor.view.dom.blur();
      window.getSelection()!.removeAllRanges();
    });
    await advance(50);
    expect(editor.getText()).toBe("앞부분할 뒷부분\n\n다음 줄");
    expect(document.activeElement).toBe(editor.view.dom);
    expect(window.getSelection()?.anchorNode).toBe(text);
    expect(window.getSelection()?.anchorOffset).toBe(4);
    expect(editor.state.selection.from).toBe(5);
  });

  it.each(["next line", "missing", "pointer"])("keeps the IME replacement range until beforeinput (%s)", async (reason) => {
    const text = await startKoreanInput();
    const selection = window.getSelection()!;
    const next = editor.view.dom.querySelectorAll("p")[1].firstChild!;
    await act(async () => {
      // WebView2 selects the preedit text before compositionupdate. The next
      // insertCompositionText must replace that range, even if selectionchange
      // hasn't fired yet.
      selection.setBaseAndExtent(text, 3, text, 4);
      compose("compositionupdate", "할");
      if (reason === "pointer") editor.view.dom.dispatchEvent(new Event("pointerdown", { bubbles: true }));
      if (reason === "missing") selection.removeAllRanges();
      else selection.collapse(next, 0);
      editor.view.dom.dispatchEvent(new InputEvent("beforeinput", {
        bubbles: true, inputType: "insertCompositionText", data: "할", isComposing: true,
      }));
      if (reason === "pointer") {
        expect(selection.focusNode).toBe(next);
        return;
      }
      expect(selection.anchorNode).toBe(text);
      expect(selection.toString()).toBe("한");
      text.replaceData(selection.anchorOffset, selection.toString().length, "할");
      selection.collapse(text, 4);
      compose("compositionend", "할");
    });
    if (reason !== "pointer") expect(editor.getText()).toBe("앞부분할 뒷부분\n\n다음 줄");
  });

  it.each(["insertParagraph", "insertLineBreak"])("ignores %s without an Enter press while composing", async (inputType) => {
    await startKoreanInput();
    const event = new InputEvent("beforeinput", { inputType, bubbles: true, cancelable: true });
    act(() => { editor.view.dom.dispatchEvent(event); });
    expect(event.defaultPrevented).toBe(true);
    expect(editor.state.selection.from).toBe(5);
    expect(editor.view.composing).toBe(true);
  });

  it.each(["paragraph", "br"])("ignores a %s splitting the composing text without a key or beforeinput", async (kind) => {
    const text = await startKoreanInput();
    const before = editor.getJSON();
    await act(async () => {
      const p = text.parentElement!;
      const tail = text.splitText(4);
      if (kind === "paragraph") {
        const extra = document.createElement("p");
        extra.appendChild(tail);
        p.after(extra);
      } else {
        tail.before(document.createElement("br"));
      }
      window.getSelection()!.collapse(tail, 0);
    });
    expect(editor.getJSON()).toEqual(before);
    expect(editor.view.dom.querySelectorAll("p")).toHaveLength(2);
    // The native composition range belongs to this exact text node. Replacing
    // it can make the IME commit the same syllable a second time.
    expect(editor.view.dom.querySelector("p")!.firstChild).toBe(text);
    expect(text.data).toBe("앞부분한 뒷부분");
    expect(window.getSelection()?.anchorNode).toBe(text);
    expect(window.getSelection()?.anchorOffset).toBe(4);
    expect(editor.state.selection.from).toBe(5);
  });

  it.each([false, true])("keeps an intentional Enter immediately after a syllable (shift=%s)", async (shiftKey) => {
    await startKoreanInput();
    act(() => {
      compose("compositionend", "한");
      editor.view.dom.dispatchEvent(new KeyboardEvent("keydown", {
        key: "Enter", keyCode: 13, shiftKey, bubbles: true, cancelable: true,
      }));
    });
    expect(editor.state.doc.childCount).toBe(shiftKey ? 2 : 3);
    if (shiftKey) expect(editor.state.doc.firstChild!.child(1).type.name).toBe("hardBreak");
  });

  it("keeps an explicit editor command immediately after composition", async () => {
    await startKoreanInput();
    act(() => {
      compose("compositionend", "한");
      editor.commands.enter();
    });
    expect(editor.state.doc.childCount).toBe(3);
  });

  it.each([
    { key: "Enter", keyCode: 229, isComposing: false },
    { key: "Tab", keyCode: 9, isComposing: true },
  ])("keeps IME confirmation from invoking $key in the editor or browser", async (key) => {
    await startKoreanInput();
    const event = new KeyboardEvent("keydown", { ...key, bubbles: true, cancelable: true });
    act(() => {
      if (!key.isComposing) compose("compositionend", "한");
      editor.view.dom.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
    expect(editor.state.doc.childCount).toBe(2);
    expect(editor.state.selection.from).toBe(5);
  });

  it.each(["pointer", "arrow", "IME arrow", "idle"])("respects a caret move after %s input", async (reason) => {
    await startKoreanInput();
    act(() => {
      if (reason === "pointer") editor.view.dom.dispatchEvent(new Event("pointerdown", { bubbles: true }));
      compose("compositionend", "한");
      if (reason === "arrow") {
        editor.view.dom.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", keyCode: 40, bubbles: true }));
      }
      if (reason === "IME arrow") {
        editor.view.dom.dispatchEvent(new KeyboardEvent("keydown", {
          key: "Process", code: "ArrowDown", keyCode: 229, bubbles: true,
        }));
      }
    });
    if (reason === "idle") await advance(1_000);
    act(() => { moveDomCaretToNextLine(); });
    expect(editor.state.selection.$head.parent.textContent).toBe("다음 줄");
  });

  it.each(["click away", "other control", "inactive window", "idle"])("does not reclaim focus after %s", async (reason) => {
    await startKoreanInput();
    const outside = document.createElement("input");
    container.appendChild(outside);
    act(() => {
      if (reason === "click away") document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
      compose("compositionend", "한");
    });
    if (reason === "idle") await advance(1_000);
    act(() => {
      editor.view.dom.blur();
      if (reason === "other control") outside.focus();
      if (reason === "inactive window") vi.mocked(document.hasFocus).mockReturnValue(false);
    });
    await advance(32);
    expect(document.activeElement).toBe(reason === "other control" ? outside : document.body);
  });

  // Each key is followed by an ordinary pause, longer than the old 150 ms settle delay.
  async function type(text: string) {
    for (const character of text) {
      await act(async () => {
        editor.view.dom.dispatchEvent(new KeyboardEvent("keydown", { key: character, bubbles: true }));
        editor.view.dispatch(editor.state.tr.insertText(character));
      });
      await advance(KEY_INTERVAL_MS);
    }
  }

  it("keeps the editor focused while typing continues across window notifications", async () => {
    await mountFocusedEditor();
    const blurs = vi.fn();
    editor.view.dom.addEventListener("blur", blurs);

    await type("가나");
    // tao reports this when Windows repositions the window without moving it.
    act(() => native.moved!({ payload: { x: 100, y: 100 } }));
    await type("다라");
    act(() => { window.dispatchEvent(new Event("resize")); });
    await type("마바");
    await advance(5_000);

    expect(blurs).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(editor.view.dom);
    expect(editor.view.hasFocus()).toBe(true);
    expect(editor.state.doc.textContent).toBe("메모가나다라마바 입력");
    expect(editor.state.selection.from).toBe(9);
  });

  it("still refreshes the IME anchor once after a real move while idle and keeps the selection", async () => {
    await mountFocusedEditor();
    await type("가");
    await advance(2_000);
    const { from, to } = editor.state.selection;
    const blurs = vi.fn();
    const focuses = vi.fn();
    editor.view.dom.addEventListener("blur", blurs);
    editor.view.dom.addEventListener("focus", focuses);

    act(() => native.moved!({ payload: { x: 1_920, y: 100 } }));
    await advance(200);

    expect(blurs).toHaveBeenCalledTimes(1);
    expect(focuses).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(editor.view.dom);
    expect(editor.state.selection.from).toBe(from);
    expect(editor.state.selection.to).toBe(to);
    await type("나");
    expect(editor.state.doc.textContent).toBe("메모가나 입력");
  });
});
