import { Toolbar } from '@base-ui/react/toolbar';
import type { JSONContent } from '@tiptap/core';
import { Placeholder } from '@tiptap/extensions';
import type { Editor } from '@tiptap/react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { css, cx } from 'styled-system/css';
import BoldIcon from '~icons/keyline-icons/bold';
import ChevronDownIcon from '~icons/keyline-icons/chevron-down';
import CodeIcon from '~icons/keyline-icons/code';
import CodeXmlIcon from '~icons/keyline-icons/code-xml';
import HighlighterIcon from '~icons/keyline-icons/highlighter';
import ImageIcon from '~icons/keyline-icons/image';
import InfoIcon from '~icons/keyline-icons/info';
import ItalicIcon from '~icons/keyline-icons/italic';
import LinkIcon from '~icons/keyline-icons/link';
import ListIcon from '~icons/keyline-icons/list';
import ListChecksIcon from '~icons/keyline-icons/list-checks';
import ListCollapseIcon from '~icons/keyline-icons/list-collapse';
import ListOrderedIcon from '~icons/keyline-icons/list-ordered';
import MinusIcon from '~icons/keyline-icons/minus';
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
import { EditorContextMenu, SelectionBubble } from './editor-menus';
import { AddressTool, hues, Tool, ToolMenu, toolStyles } from './editor-tools';
import { editorExtensions, NoteTitles } from './node-views';

const styles = {
  toolbar: css({
    '&::-webkit-scrollbar': { display: 'none' },
    insetBlockEnd: 'lg',
    marginInline: 'auto',
    maxWidth: 'full',
    overflowX: 'auto',
    position: 'sticky',
    scrollbarWidth: 'none',
    zIndex: 'raised',
  }),
};

const surface = css({
  '& .is-editor-empty:first-child::before': {
    color: 'text.neutral',
    content: 'attr(data-placeholder)',
    float: 'left',
    height: 'zero',
    pointerEvents: 'none',
  },
  '& .selectedCell': { bg: 'text.neutral.strong/7' },
  '& [data-equation]': { overflowX: 'auto', textAlign: 'center' },
  '& [data-hue=blue]': { color: 'text.blue' },
  '& [data-hue=green]': { color: 'text.green' },
  '& [data-hue=orange]': { color: 'text.orange' },
  '& [data-hue=red]': { color: 'text.red' },
  '& [data-hue=violet]': { color: 'text.violet' },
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
  '& [data-stat] > b': { color: 'text.neutral.strong', textStyle: 'headline.h3' },
  '& [data-stat] > span': { color: 'text.neutral', textStyle: 'meta.c1' },
  '& [data-token=comment], & [data-token=punctuation]': { color: 'text.neutral' },
  '& [data-token=function]': { color: 'text.code.function' },
  '& [data-token=keyword]': { color: 'text.code.keyword' },
  '& [data-token=number]': { color: 'text.code.number' },
  '& [data-token=string]': { color: 'text.code.string' },
  '& [data-token=type]': { color: 'text.code.type' },
  '& [data-type=callout]': {
    bg: 'bg.blue.soft',
    borderRadius: 'lg',
    color: 'text.on.blue.soft',
    paddingBlock: 'stack',
    paddingInline: 'md',
  },
  '& [data-type=callout][data-tone=caution]': { bg: 'bg.red.soft', color: 'text.on.red.soft' },
  '& [data-type=callout][data-tone=important]': {
    bg: 'bg.violet.soft',
    color: 'text.on.violet.soft',
  },
  '& [data-type=callout][data-tone=tip]': { bg: 'bg.green.soft', color: 'text.on.green.soft' },
  '& [data-type=callout][data-tone=warning]': {
    bg: 'bg.orange.soft',
    color: 'text.on.orange.soft',
  },
  '& [data-type=details]': {
    borderBlockColor: 'border.neutral',
    borderBlockWidth: 'hairline',
    display: 'flex',
    gap: 'sm',
    paddingBlock: 'sm',
  },
  '& [data-type=details].is-open > button::before': { content: '"▾"' },
  '& [data-type=details] > button': { color: 'text.neutral', cursor: 'pointer', flex: 'none' },
  '& [data-type=details] > button::before': { content: '"▸"' },
  '& [data-type=details] > div': { flex: '1' },
  '& [data-type=detailsContent][hidden]': { display: 'none' },
  '& [data-type=detailsSummary]': { fontWeight: 'medium' },
  '& [data-type=stats]': {
    display: 'grid',
    gap: 'md',
    gridTemplateColumns: '[repeat(auto-fit, minmax(120px, 1fr))]',
  },
  '& [data-type=step]': { paddingInlineStart: 'lg', position: 'relative' },
  '& [data-type=step]::before': {
    color: 'text.neutral.strong',
    content: 'attr(data-title)',
    display: 'block',
    fontWeight: 'semibold',
  },
  '& [data-type=steps]': { display: 'flex', flexDirection: 'column', gap: 'md' },
  '& img:not(.ProseMirror-separator)': { borderRadius: 'lg', display: 'block', maxWidth: 'full' },
  '& mark': { bg: 'bg.yellow.soft', borderRadius: 'xs', color: 'inherit' },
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

function EditorToolbar({ editor, status }: { editor: Editor; status: ReactNode }) {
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
    <Toolbar.Root aria-label={m.editor_format()} className={cx(toolStyles.bar, styles.toolbar)}>
      {status}
      <Toolbar.Separator className={toolStyles.separator} />
      <Tool
        disabled={!state.canUndo}
        icon={UndoIcon}
        label={m.editor_undo()}
        onClick={() => chain().undo().run()}
      />
      <Tool
        disabled={!state.canRedo}
        icon={RedoIcon}
        label={m.editor_redo()}
        onClick={() => chain().redo().run()}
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
      <Tool
        active={state.highlight}
        icon={HighlighterIcon}
        label={m.editor_highlight()}
        onClick={() => chain().toggleHighlight().run()}
      />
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
        onSubmit={(src) =>
          insert({
            attrs: { align: 'center', caption: null },
            content: [{ content: [{ attrs: { alt: '', src }, type: 'image' }], type: 'paragraph' }],
            type: 'figure',
          })
        }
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
          <ListCollapseIcon aria-hidden />
          {m.editor_details()}
        </Menu.Item>
        <Menu.Item onClick={() => chain().setHorizontalRule().run()}>
          <MinusIcon aria-hidden />
          {m.editor_divider()}
        </Menu.Item>
      </ToolMenu>
    </Toolbar.Root>
  );
}

export interface EditorHeading {
  depth: number;
  pos: number;
  text: string;
}

function jump(editor: Editor, pos: number) {
  editor
    .chain()
    .focus()
    .setTextSelection(pos + 1)
    .scrollIntoView()
    .run();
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
  notes,
  onChange,
  onHeadings,
  status,
}: {
  content: JSONContent | undefined;
  notes: ReadonlyMap<string, string>;
  onChange: (content: JSONContent) => void;
  onHeadings?: (headings: EditorHeading[], jump: (pos: number) => void) => void;
  status: ReactNode;
}) {
  const editor = useEditor({
    content: content ?? { content: [{ type: 'paragraph' }], type: 'doc' },
    editorProps: {
      attributes: {
        'aria-label': m.editor_paragraph(),
        class: cx(prose, surface),
        spellcheck: 'false',
      },
    },
    extensions: [
      ...editorExtensions,
      Placeholder.configure({ placeholder: m.editor_placeholder() }),
    ],
    immediatelyRender: false,
    injectCSS: false,
    onCreate: ({ editor: created }) =>
      onHeadings?.(headingsOf(created), (pos) => jump(created, pos)),
    onUpdate: ({ editor: updated }) => {
      onChange(updated.getJSON());
      onHeadings?.(headingsOf(updated), (pos) => jump(updated, pos));
    },
  });
  useHistoryShortcuts(editor);
  if (!editor) {
    return null;
  }
  return (
    <NoteTitles.Provider value={notes}>
      <EditorContextMenu editor={editor}>
        <EditorContent editor={editor} />
      </EditorContextMenu>
      <SelectionBubble editor={editor} />
      <EditorToolbar editor={editor} status={status} />
    </NoteTitles.Provider>
  );
}
