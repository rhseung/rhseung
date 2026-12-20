import { Toolbar } from '@base-ui/react/toolbar';
import type { JSONContent } from '@tiptap/core';
import { Placeholder } from '@tiptap/extensions';
import { closeHistory, isHistoryTransaction, undoDepth } from '@tiptap/pm/history';
import type { Node as ProseNode } from '@tiptap/pm/model';
import type { EditorState } from '@tiptap/pm/state';
import type { Editor } from '@tiptap/react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { css, cx } from 'styled-system/css';
import AsteriskIcon from '~icons/keyline-icons/asterisk';
import BoldIcon from '~icons/keyline-icons/bold';
import ChevronDownIcon from '~icons/keyline-icons/chevron-down';
import ChevronRightIcon from '~icons/keyline-icons/chevron-right';
import CodeIcon from '~icons/keyline-icons/code';
import CodeXmlIcon from '~icons/keyline-icons/code-xml';
import ImageIcon from '~icons/keyline-icons/image';
import InfoIcon from '~icons/keyline-icons/info';
import ItalicIcon from '~icons/keyline-icons/italic';
import KeyboardIcon from '~icons/keyline-icons/keyboard';
import LinkIcon from '~icons/keyline-icons/link';
import ListIcon from '~icons/keyline-icons/list';
import ListChecksIcon from '~icons/keyline-icons/list-checks';
import ListOrderedIcon from '~icons/keyline-icons/list-ordered';
import MinusIcon from '~icons/keyline-icons/minus';
import NotebookPenIcon from '~icons/keyline-icons/notebook-pen';
import PaletteIcon from '~icons/keyline-icons/palette';
import PlusIcon from '~icons/keyline-icons/plus';
import QuoteIcon from '~icons/keyline-icons/quote';
import RedoIcon from '~icons/keyline-icons/redo';
import SigmaIcon from '~icons/keyline-icons/sigma';
import StrikethroughIcon from '~icons/keyline-icons/strikethrough';
import TableIcon from '~icons/keyline-icons/table';
import UndoIcon from '~icons/keyline-icons/undo';
import { m } from '@/shared/i18n';
import { prose } from '@/shared/ui/markdown';
import { Menu } from '@/shared/ui/menu';
import type { HistoryLink } from './edit-history';
import { EditorContextMenu, SelectionBubble } from './editor-menus';
import { AddressTool, HighlightMenu, hues, Tool, ToolMenu, toolStyles } from './editor-tools';
import { insertFootnote } from './footnotes';
import type { PromptKind } from './insert-prompt';
import { InsertPrompt } from './insert-prompt';
import { editorExtensions, NoteTitles } from './node-views';
import { imageFiles, uploadImage } from './upload-image';

const styles = {
  toolbar: css({
    '&::-webkit-scrollbar': { display: 'none' },
    insetBlockEnd: 'lg',
    marginInline: 'auto',
    maxWidth: 'full',
    overflowX: 'auto',
    position: 'sticky',
    scrollbarWidth: 'none',
    xlDown: {
      marginInlineStart: 'none',
      maxWidth: '[calc(100% - var(--sizes-control-touch) - var(--spacing-sm))]',
    },
    zIndex: 'raised',
  }),
};

const surface = css({
  '& :not([data-type=footnoteDefinition]) + [data-type=footnoteDefinition]': {
    borderBlockStartColor: 'border.neutral',
    borderBlockStartWidth: 'hairline',
    paddingBlockStart: 'md',
  },
  '& .is-editor-empty:first-child::before': {
    color: 'text.placeholder',
    content: 'attr(data-placeholder)',
    float: 'left',
    height: 'zero',
    pointerEvents: 'none',
  },
  '& .selectedCell': { bg: 'text.neutral.strong/7' },
  '& [data-equation]': { overflowX: 'auto', textAlign: 'center' },
  '& [data-missing]': { textDecorationStyle: 'dashed' },
  '& [data-resize-container]:hover [data-resize-handle], & .ProseMirror-selectednode [data-resize-handle], & [data-resize-state=true] [data-resize-handle]':
    { visibility: 'visible' },
  '& [data-resize-container].ProseMirror-selectednode img': { boxShadow: 'ring' },
  '& [data-resize-handle]': {
    _hover: { bg: 'text.neutral' },
    bg: 'border.neutral.strong',
    cursor: 'nwse-resize',
    height: 'resize.handle',
    maskImage:
      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M30 4V15A15 15 0 0 1 15 30H4' fill='none' stroke='black' stroke-width='4' stroke-linecap='round'/%3E%3C/svg%3E\")",
    transitionDuration: 'fast',
    transitionProperty: 'background-color',
    translate: '[8px 8px]',
    visibility: 'hidden',
    width: 'resize.handle',
  },
  '& [data-resize-state=true] [data-resize-handle]': { bg: 'text.neutral' },
  '& [data-resize-wrapper]': { maxWidth: 'full' },
  '& [data-token=comment], & [data-token=punctuation]': { color: 'text.neutral' },
  '& [data-token=function]': { color: 'text.code.function' },
  '& [data-token=keyword]': { color: 'text.code.keyword' },
  '& [data-token=number]': { color: 'text.code.number' },
  '& [data-token=string]': { color: 'text.code.string' },
  '& [data-token=type]': { color: 'text.code.type' },
  '& [data-type=details]': { position: 'relative' },
  '& [data-type=details].is-open > button::after': { transform: 'rotate(90deg)' },
  '& [data-type=details] > button': {
    _hover: { color: 'text.neutral.strong' },
    '&::after': {
      bg: 'currentColor',
      content: '""',
      height: 'icon',
      maskImage:
        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 6 6 6-6 6'/%3E%3C/svg%3E\")",
      maskSize: 'contain',
      transitionDuration: 'normal',
      transitionProperty: 'transform',
      transitionTimingFunction: 'out',
      width: 'icon',
    },
    alignItems: 'center',
    color: 'text.neutral',
    cursor: 'pointer',
    display: 'flex',
    height: '[1lh]',
    insetBlockStart: 'xs',
    insetInlineStart: 'none',
    justifyContent: 'center',
    position: 'absolute',
    width: 'icon',
  },
  '& [data-type=details] summary': {
    color: 'text.neutral.strong',
    display: 'block',
    fontWeight: 'medium',
    paddingBlock: 'xs',
    paddingInlineStart: 'lg',
  },
  '& [data-type=detailsContent]': {
    '& > * + *': { marginBlockStart: 'sm' },
    marginBlockStart: 'xs',
    paddingInlineStart: 'lg',
  },
  '& [data-type=detailsContent][hidden]': { display: 'none' },
  '& [data-type=footnoteDefinition]': {
    color: 'text.neutral',
    display: 'flex',
    gap: 'sm',
    textStyle: 'block.note',
  },
  '& [data-type=footnoteDefinition] + [data-type=footnoteDefinition]': { marginBlockStart: 'xs' },
  '& [data-type=footnoteDefinition] > p': { flex: '1', marginBlock: 'none' },
  '& img:not(.ProseMirror-separator, [data-favicon])': {
    borderRadius: 'lg',
    display: 'block',
    maxWidth: 'full',
  },
  '& pre': { color: 'text.neutral.strong', textStyle: 'block.code', whiteSpace: 'pre' },
  '& pre code': { bg: 'transparent', padding: 'none' },
  minHeight: '[60dvh]',
  outline: 'none',
  paddingBlockEnd: 'xl',
});

function blockLabel(editor: Editor) {
  for (const level of [2, 3, 4] as const) {
    if (editor.isActive('heading', { level })) {
      return m.editor_heading({ level });
    }
  }
  return m.editor_paragraph();
}

function insertMath(editor: Editor, type: 'mathBlock' | 'mathInline') {
  editor
    .chain()
    .focus()
    .insertContent({ attrs: { tex: '' }, type })
    .run();
  let found: number | undefined;
  editor.state.doc.descendants((node, pos) => {
    if (found === undefined && node.type.name === type && node.attrs['tex'] === '') {
      found = pos;
    }
    return found === undefined;
  });
  if (found !== undefined) {
    editor.commands.setNodeSelection(found);
  }
}

function figure(src: string): JSONContent {
  return {
    attrs: { align: 'center', caption: null },
    content: [{ content: [{ attrs: { alt: '', src }, type: 'image' }], type: 'paragraph' }],
    type: 'figure',
  };
}

function insertFigure(editor: Editor, src: string, at?: number) {
  if (at === undefined) {
    editor.chain().focus().insertContent(figure(src)).run();
  } else {
    editor.chain().insertContentAt(at, figure(src)).run();
  }
}

function EditorToolbar({
  editor,
  history,
  notes,
  onFiles,
  status,
  uploading,
}: {
  editor: Editor;
  history: HistoryLink | undefined;
  notes: { slug: string; title: string }[];
  onFiles: (files: File[]) => void;
  status: ReactNode;
  uploading: boolean;
}) {
  const bar = useRef<HTMLDivElement>(null);
  const [prompt, setPrompt] = useState<null | PromptKind>(null);
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      block: blockLabel(current),
      bold: current.isActive('bold'),
      bullet: current.isActive('bulletList'),
      canRedo: current.can().redo(),
      canUndo: current.can().undo(),
      code: current.isActive('code'),
      highlight: current.isActive('highlight'),
      href: String(current.getAttributes('link')['href'] ?? ''),
      italic: current.isActive('italic'),
      link: current.isActive('link'),
      ordered: current.isActive('orderedList'),
      strike: current.isActive('strike'),
      task: current.isActive('taskList'),
    }),
  });
  const chain = () => editor.chain().focus();
  const insert = (content: JSONContent) => chain().insertContent(content).run();
  return (
    <Toolbar.Root
      aria-label={m.editor_format()}
      className={cx(toolStyles.bar, styles.toolbar)}
      ref={bar}
    >
      {status}
      <Toolbar.Separator className={toolStyles.separator} />
      <Tool
        disabled={!(history ? history.canUndo : state.canUndo)}
        icon={UndoIcon}
        label={m.editor_undo()}
        onClick={() => (history ? history.undo() : chain().undo().run())}
      />
      <Tool
        disabled={!(history ? history.canRedo : state.canRedo)}
        icon={RedoIcon}
        label={m.editor_redo()}
        onClick={() => (history ? history.redo() : chain().redo().run())}
      />
      <Toolbar.Separator className={toolStyles.separator} />
      <ToolMenu
        trigger={
          <>
            {state.block}
            <ChevronDownIcon aria-hidden />
          </>
        }
      >
        <Menu.Item onClick={() => chain().setParagraph().run()}>{m.editor_paragraph()}</Menu.Item>
        {([2, 3, 4] as const).map((level) => (
          <Menu.Item key={level} onClick={() => chain().setHeading({ level }).run()}>
            {m.editor_heading({ level })}
          </Menu.Item>
        ))}
      </ToolMenu>
      <Toolbar.Separator className={toolStyles.separator} />
      <Tool
        active={state.bold}
        icon={BoldIcon}
        label={m.editor_bold()}
        onClick={() => chain().toggleBold().run()}
      />
      <Tool
        active={state.italic}
        icon={ItalicIcon}
        label={m.editor_italic()}
        onClick={() => chain().toggleItalic().run()}
      />
      <Tool
        active={state.strike}
        icon={StrikethroughIcon}
        label={m.editor_strike()}
        onClick={() => chain().toggleStrike().run()}
      />
      <Tool
        active={state.code}
        icon={CodeIcon}
        label={m.editor_code()}
        onClick={() => chain().toggleCode().run()}
      />
      <HighlightMenu editor={editor} />
      <ToolMenu trigger={<PaletteIcon aria-label={m.editor_color()} />}>
        {hues.map(({ hue, label }) => (
          <Menu.Item key={hue} onClick={() => chain().setMark('color', { hue }).run()}>
            <span aria-hidden className={toolStyles.swatch} data-scheme={hue} />
            {label()}
          </Menu.Item>
        ))}
        <Menu.Separator />
        <Menu.Item onClick={() => chain().unsetMark('color').run()}>
          {m.editor_color_clear()}
        </Menu.Item>
      </ToolMenu>
      <AddressTool
        {...(state.link ? { current: state.href } : null)}
        icon={LinkIcon}
        label={m.editor_link_url()}
        onRemove={() => chain().extendMarkRange('link').unsetLink().run()}
        onSubmit={(href) => chain().extendMarkRange('link').setLink({ href }).run()}
      />
      <AddressTool
        icon={ImageIcon}
        label={m.editor_image_url()}
        onFiles={onFiles}
        onSubmit={(src) => insertFigure(editor, src)}
        pending={uploading}
      />
      <Toolbar.Separator className={toolStyles.separator} />
      <Tool
        active={state.bullet}
        icon={ListIcon}
        label={m.editor_bullet_list()}
        onClick={() => chain().toggleBulletList().run()}
      />
      <Tool
        active={state.ordered}
        icon={ListOrderedIcon}
        label={m.editor_ordered_list()}
        onClick={() => chain().toggleOrderedList().run()}
      />
      <Tool
        active={state.task}
        icon={ListChecksIcon}
        label={m.editor_task_list()}
        onClick={() => chain().toggleTaskList().run()}
      />
      <Toolbar.Separator className={toolStyles.separator} />
      <ToolMenu
        trigger={
          <>
            <PlusIcon aria-hidden />
            {m.editor_insert()}
          </>
        }
      >
        <Menu.Item onClick={() => chain().toggleBlockquote().run()}>
          <QuoteIcon aria-hidden />
          {m.editor_quote()}
        </Menu.Item>
        <Menu.Item onClick={() => chain().toggleCodeBlock().run()}>
          <CodeXmlIcon aria-hidden />
          {m.editor_code_block()}
        </Menu.Item>
        <Menu.Item
          onClick={() =>
            insert({ attrs: { tone: 'note' }, content: [{ type: 'paragraph' }], type: 'callout' })
          }
        >
          <InfoIcon aria-hidden />
          {m.editor_callout()}
        </Menu.Item>
        <Menu.Item
          onClick={() => chain().insertTable({ cols: 3, rows: 3, withHeaderRow: true }).run()}
        >
          <TableIcon aria-hidden />
          {m.editor_table()}
        </Menu.Item>
        <Menu.Item onClick={() => insertMath(editor, 'mathBlock')}>
          <SigmaIcon aria-hidden />
          {m.editor_math()}
        </Menu.Item>
        <Menu.Item onClick={() => insertMath(editor, 'mathInline')}>
          <SigmaIcon aria-hidden />
          {m.editor_math_inline()}
        </Menu.Item>
        <Menu.Item onClick={() => chain().setDetails().run()}>
          <ChevronRightIcon aria-hidden />
          {m.editor_details()}
        </Menu.Item>
        <Menu.Item onClick={() => chain().setHorizontalRule().run()}>
          <MinusIcon aria-hidden />
          {m.editor_divider()}
        </Menu.Item>
        <Menu.Separator />
        <Menu.Item onClick={() => insertFootnote(editor)}>
          <AsteriskIcon aria-hidden />
          {m.editor_footnote()}
        </Menu.Item>
        <Menu.Item onClick={() => setPrompt('note')}>
          <NotebookPenIcon aria-hidden />
          {m.editor_note_link()}
        </Menu.Item>
        <Menu.Item onClick={() => setPrompt('keys')}>
          <KeyboardIcon aria-hidden />
          {m.editor_keys()}
        </Menu.Item>
      </ToolMenu>
      <InsertPrompt
        anchor={bar}
        editor={editor}
        kind={prompt}
        notes={notes}
        onClose={() => setPrompt(null)}
      />
    </Toolbar.Root>
  );
}

export interface EditorHeading {
  depth: 2 | 3;
  pos: number;
  text: string;
}

export interface EditorNav {
  jump: (pos: number) => void;
  locate: (pos: number) => Element | null;
}

function isElement(node: Node | null): node is Element {
  return node?.nodeType === Node.ELEMENT_NODE;
}

const navs = new WeakMap<Editor, EditorNav>();

function navOf(editor: Editor) {
  const known = navs.get(editor);
  if (known) {
    return known;
  }
  const nav: EditorNav = {
    jump: (pos) => {
      editor
        .chain()
        .focus()
        .setTextSelection(pos + 1)
        .scrollIntoView()
        .run();
    },
    locate: (pos) => {
      const dom = pos < editor.state.doc.content.size ? editor.view.nodeDOM(pos) : null;
      return isElement(dom) ? dom : null;
    },
  };
  navs.set(editor, nav);
  return nav;
}

function headingsOf(editor: Editor): EditorHeading[] {
  const found: EditorHeading[] = [];
  editor.state.doc.descendants((node, pos) => {
    const level: unknown = node.attrs['level'];
    if (node.type.name === 'heading' && (level === 2 || level === 3)) {
      found.push({ depth: level, pos, text: node.textContent });
    }
    return node.isBlock;
  });
  return found;
}

function depthOf(state: EditorState) {
  const depth: unknown = undoDepth(state);
  return typeof depth === 'number' ? depth : 0;
}

function focusEditsText() {
  return Boolean(
    document.activeElement?.closest('input, textarea, select, [contenteditable="true"]'),
  );
}

function useHistoryShortcuts(editor: Editor | null) {
  useEffect(() => {
    if (!editor) {
      return undefined;
    }
    const onKey = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();
      if (!mod || (key !== 'z' && key !== 'y') || focusEditsText()) {
        return;
      }
      event.preventDefault();
      if (key === 'y' || event.shiftKey) {
        editor.commands.redo();
      } else {
        editor.commands.undo();
      }
    };
    const onInput = (event: InputEvent) => {
      if (focusEditsText()) {
        return;
      }
      if (event.inputType === 'historyUndo') {
        event.preventDefault();
        editor.commands.undo();
      } else if (event.inputType === 'historyRedo') {
        event.preventDefault();
        editor.commands.redo();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('beforeinput', onInput);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('beforeinput', onInput);
    };
  }, [editor]);
}

export function DocumentEditor({
  content,
  history,
  notes,
  onChange,
  onHeadings,
  onUploadError,
  status,
}: {
  content: JSONContent | undefined;
  history?: HistoryLink;
  notes: ReadonlyMap<string, string>;
  onChange: (content: JSONContent) => void;
  onHeadings?: (headings: EditorHeading[], nav: EditorNav) => void;
  onUploadError: () => void;
  status: ReactNode;
}) {
  const [uploads, setUploads] = useState(0);
  const emitted = useRef<ProseNode>(undefined);
  const link = useRef(history);
  const depth = useRef(0);
  const quiet = useRef(false);
  const upload = async (target: Editor, files: File[], at?: number) => {
    setUploads((count) => count + files.length);
    let position = at;
    for (const file of files) {
      try {
        const src = await uploadImage(file);
        insertFigure(target, src, position);
        position = undefined;
      } catch {
        onUploadError();
      } finally {
        setUploads((count) => count - 1);
      }
    }
  };
  const editor = useEditor({
    content: content ?? { content: [{ type: 'paragraph' }], type: 'doc' },
    editorProps: {
      attributes: {
        'aria-label': m.editor_paragraph(),
        class: cx(prose, surface),
        spellcheck: 'false',
      },
      handleDrop: (view, event, _slice, moved) => {
        const files = imageFiles(event.dataTransfer?.files);
        if (moved || files.length === 0 || !editorRef.current) {
          return false;
        }
        event.preventDefault();
        const at = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
        void upload(editorRef.current, files, at);
        return true;
      },
      handlePaste: (_view, event) => {
        const files = imageFiles(event.clipboardData?.files);
        if (files.length === 0 || !editorRef.current) {
          return false;
        }
        event.preventDefault();
        void upload(editorRef.current, files);
        return true;
      },
    },
    extensions: [
      ...editorExtensions,
      Placeholder.configure({ placeholder: m.editor_placeholder() }),
    ],
    immediatelyRender: false,
    injectCSS: false,
    onCreate: ({ editor: created }) => {
      depth.current = depthOf(created.state);
      emitted.current = created.state.doc;
      onHeadings?.(headingsOf(created), navOf(created));
    },
    onTransaction: ({ editor: current, transaction }) => {
      const next = depthOf(current.state);
      const before = depth.current;
      depth.current = next;
      if (quiet.current || next === before) {
        return;
      }
      link.current?.onBody(
        next < before ? 'undo' : isHistoryTransaction(transaction) ? 'redo' : 'new',
      );
    },
    onUpdate: ({ editor: updated }) => {
      if (emitted.current?.eq(updated.state.doc)) {
        return;
      }
      emitted.current = updated.state.doc;
      onChange(updated.getJSON());
      onHeadings?.(headingsOf(updated), navOf(updated));
    },
  });
  const editorRef = useRef(editor);
  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);
  useEffect(() => {
    link.current = history;
  }, [history]);
  const linked = history !== undefined;
  useEffect(() => {
    if (!editor || !linked) {
      return undefined;
    }
    const quietly = (run: () => void) => {
      quiet.current = true;
      run();
      quiet.current = false;
    };
    link.current?.bind({
      close: () => quietly(() => editor.view.dispatch(closeHistory(editor.state.tr))),
      redo: () => quietly(() => editor.commands.redo()),
      undo: () => quietly(() => editor.commands.undo()),
    });
    return () => link.current?.bind(null);
  }, [editor, linked]);
  useHistoryShortcuts(linked ? null : editor);
  if (!editor) {
    return null;
  }
  return (
    <NoteTitles.Provider value={notes}>
      <EditorContextMenu editor={editor}>
        <EditorContent editor={editor} />
      </EditorContextMenu>
      <SelectionBubble editor={editor} />
      <EditorToolbar
        editor={editor}
        history={history}
        notes={[...notes].map(([slug, title]) => ({ slug, title }))}
        onFiles={(files) => void upload(editor, files)}
        status={status}
        uploading={uploads > 0}
      />
    </NoteTitles.Provider>
  );
}
