import { Toolbar } from '@base-ui/react/toolbar';
import type { EditorState } from '@tiptap/pm/state';
import type { Editor } from '@tiptap/react';
import { useEditorState } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import type { MouseEvent, ReactNode } from 'react';
import { useState } from 'react';
import { css } from 'styled-system/css';
import BinIcon from '~icons/keyline-icons/bin';
import BoldIcon from '~icons/keyline-icons/bold';
import CheckIcon from '~icons/keyline-icons/check';
import CodeIcon from '~icons/keyline-icons/code';
import ExpandIcon from '~icons/keyline-icons/expand-horizontal';
import HighlighterIcon from '~icons/keyline-icons/highlighter';
import ImageWrapLeftIcon from '~icons/keyline-icons/image-wrap-left';
import ImageWrapRightIcon from '~icons/keyline-icons/image-wrap-right';
import ItalicIcon from '~icons/keyline-icons/italic';
import LinkIcon from '~icons/keyline-icons/link';
import PaletteIcon from '~icons/keyline-icons/palette';
import PanelTopIcon from '~icons/keyline-icons/panel-top';
import ReplaceIcon from '~icons/keyline-icons/replace';
import StrikethroughIcon from '~icons/keyline-icons/strikethrough';
import SubscriptIcon from '~icons/keyline-icons/subscript';
import SuperscriptIcon from '~icons/keyline-icons/superscript';
import CellsMergeIcon from '~icons/keyline-icons/table-cells-merge';
import CellsSplitIcon from '~icons/keyline-icons/table-cells-split';
import ColumnAfterIcon from '~icons/keyline-icons/table-columns-add-after';
import ColumnBeforeIcon from '~icons/keyline-icons/table-columns-add-before';
import ColumnRemoveIcon from '~icons/keyline-icons/table-columns-remove-after';
import RowAboveIcon from '~icons/keyline-icons/table-rows-add-above';
import RowBelowIcon from '~icons/keyline-icons/table-rows-add-below';
import RowRemoveIcon from '~icons/keyline-icons/table-rows-remove-below';
import TextAlignCenterIcon from '~icons/keyline-icons/text-align-center';
import { m } from '@/shared/i18n';
import type { FigureAlign } from '@/shared/lib/document';
import { ContextMenu, Menu } from '@/shared/ui/menu';
import type { Icon } from './editor-tools';
import { AddressTool, HighlightMenu, hues, Tool, ToolMenu, toolStyles } from './editor-tools';

const check = css({ marginInlineStart: 'auto' });

const aligns: { align: FigureAlign; icon: Icon; label: () => string }[] = [
  { align: 'center', icon: TextAlignCenterIcon, label: m.editor_align_center },
  { align: 'wide', icon: ExpandIcon, label: m.editor_align_wide },
  { align: 'left', icon: ImageWrapLeftIcon, label: m.editor_align_left },
  { align: 'right', icon: ImageWrapRightIcon, label: m.editor_align_right },
];

function imageSelected(editor: Editor) {
  return editor.isActive('image');
}

function alignOf(editor: Editor): FigureAlign | undefined {
  if (!editor.isActive('figure')) {
    return undefined;
  }
  const align: unknown = editor.getAttributes('figure')['align'];
  return aligns.find((item) => item.align === align)?.align ?? 'center';
}

function setAlign(editor: Editor, align: FigureAlign) {
  const chain = editor.chain().focus();
  if (editor.isActive('figure')) {
    chain.updateAttributes('figure', { align }).run();
  } else {
    chain.wrapIn('figure', { align, caption: null }).run();
  }
}

function removeImage(editor: Editor) {
  const chain = editor.chain().focus();
  if (editor.isActive('figure')) {
    chain.deleteNode('figure').run();
  } else {
    chain.deleteSelection().run();
  }
}

const bubbleOptions = { offset: 8, placement: 'top' } as const;

function showBubble({ editor, state: { doc, selection } }: { editor: Editor; state: EditorState }) {
  return (
    editor.isEditable &&
    !editor.isActive('codeBlock') &&
    (imageSelected(editor) || doc.textBetween(selection.from, selection.to) !== '')
  );
}

export function SelectionBubble({ editor }: { editor: Editor }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      align: alignOf(current),
      bold: current.isActive('bold'),
      code: current.isActive('code'),
      highlight: current.isActive('highlight'),
      href: String(current.getAttributes('link')['href'] ?? ''),
      image: imageSelected(current),
      italic: current.isActive('italic'),
      link: current.isActive('link'),
      strike: current.isActive('strike'),
      subscript: current.isActive('subscript'),
      superscript: current.isActive('superscript'),
    }),
  });
  const chain = () => editor.chain().focus();
  return (
    <BubbleMenu editor={editor} options={bubbleOptions} shouldShow={showBubble}>
      <Toolbar.Root aria-label={m.editor_format()} className={toolStyles.bar}>
        {state.image ? (
          <>
            {aligns.map(({ align, icon, label }) => (
              <Tool
                active={state.align === align}
                icon={icon}
                key={align}
                label={label()}
                onClick={() => setAlign(editor, align)}
              />
            ))}
            <Toolbar.Separator className={toolStyles.separator} />
            <Tool icon={BinIcon} label={m.editor_delete()} onClick={() => removeImage(editor)} />
          </>
        ) : (
          <>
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
              active={state.subscript}
              icon={SubscriptIcon}
              label={m.editor_subscript()}
              onClick={() => chain().toggleSubscript().run()}
            />
            <Tool
              active={state.superscript}
              icon={SuperscriptIcon}
              label={m.editor_superscript()}
              onClick={() => chain().toggleSuperscript().run()}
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
          </>
        )}
      </Toolbar.Root>
    </BubbleMenu>
  );
}

type Target = 'image' | 'table' | 'text';

function pointAt(editor: Editor, event: MouseEvent): Target {
  const { view } = editor;
  const hit = view.posAtCoords({ left: event.clientX, top: event.clientY });
  if (!hit) {
    return 'text';
  }
  const node = hit.inside >= 0 ? view.state.doc.nodeAt(hit.inside) : null;
  if (node?.type.name === 'image') {
    editor.chain().focus().setNodeSelection(hit.inside).run();
    return 'image';
  }
  const { from, to } = view.state.selection;
  if (hit.pos < from || hit.pos > to) {
    editor.chain().focus().setTextSelection(hit.pos).run();
  } else {
    editor.commands.focus();
  }
  return editor.isActive('table') ? 'table' : 'text';
}

function TextItems({ editor }: { editor: Editor }) {
  const chain = () => editor.chain().focus();
  const { empty } = editor.state.selection;
  return (
    <>
      {empty ? null : (
        <>
          <ContextMenu.Item onClick={() => chain().toggleBold().run()}>
            <BoldIcon aria-hidden />
            {m.editor_bold()}
          </ContextMenu.Item>
          <ContextMenu.Item onClick={() => chain().toggleItalic().run()}>
            <ItalicIcon aria-hidden />
            {m.editor_italic()}
          </ContextMenu.Item>
          <ContextMenu.Item onClick={() => chain().toggleCode().run()}>
            <CodeIcon aria-hidden />
            {m.editor_code()}
          </ContextMenu.Item>
          <ContextMenu.Item onClick={() => chain().toggleSubscript().run()}>
            <SubscriptIcon aria-hidden />
            {m.editor_subscript()}
          </ContextMenu.Item>
          <ContextMenu.Item onClick={() => chain().toggleSuperscript().run()}>
            <SuperscriptIcon aria-hidden />
            {m.editor_superscript()}
          </ContextMenu.Item>
          <ContextMenu.Item onClick={() => chain().toggleHighlight().run()}>
            <HighlighterIcon aria-hidden />
            {m.editor_highlight()}
          </ContextMenu.Item>
          <ContextMenu.Separator />
        </>
      )}
      <ContextMenu.SubmenuRoot>
        <ContextMenu.SubmenuTrigger>
          <ReplaceIcon aria-hidden />
          {m.editor_turn_into()}
        </ContextMenu.SubmenuTrigger>
        <Menu.Popup>
          <ContextMenu.Item onClick={() => chain().setParagraph().run()}>
            {m.editor_paragraph()}
          </ContextMenu.Item>
          {([2, 3, 4] as const).map((level) => (
            <ContextMenu.Item key={level} onClick={() => chain().setHeading({ level }).run()}>
              {m.editor_heading({ level })}
            </ContextMenu.Item>
          ))}
          <ContextMenu.Separator />
          <ContextMenu.Item onClick={() => chain().toggleBulletList().run()}>
            {m.editor_bullet_list()}
          </ContextMenu.Item>
          <ContextMenu.Item onClick={() => chain().toggleOrderedList().run()}>
            {m.editor_ordered_list()}
          </ContextMenu.Item>
          <ContextMenu.Item onClick={() => chain().toggleTaskList().run()}>
            {m.editor_task_list()}
          </ContextMenu.Item>
          <ContextMenu.Item onClick={() => chain().toggleBlockquote().run()}>
            {m.editor_quote()}
          </ContextMenu.Item>
          <ContextMenu.Item onClick={() => chain().toggleCodeBlock().run()}>
            {m.editor_code_block()}
          </ContextMenu.Item>
        </Menu.Popup>
      </ContextMenu.SubmenuRoot>
    </>
  );
}

function TableItems({ editor }: { editor: Editor }) {
  const chain = () => editor.chain().focus();
  const can = editor.can();
  return (
    <>
      <ContextMenu.Item onClick={() => chain().addRowBefore().run()}>
        <RowAboveIcon aria-hidden />
        {m.editor_row_above()}
      </ContextMenu.Item>
      <ContextMenu.Item onClick={() => chain().addRowAfter().run()}>
        <RowBelowIcon aria-hidden />
        {m.editor_row_below()}
      </ContextMenu.Item>
      <ContextMenu.Item onClick={() => chain().addColumnBefore().run()}>
        <ColumnBeforeIcon aria-hidden />
        {m.editor_column_left()}
      </ContextMenu.Item>
      <ContextMenu.Item onClick={() => chain().addColumnAfter().run()}>
        <ColumnAfterIcon aria-hidden />
        {m.editor_column_right()}
      </ContextMenu.Item>
      <ContextMenu.Separator />
      {can.mergeCells() ? (
        <ContextMenu.Item onClick={() => chain().mergeCells().run()}>
          <CellsMergeIcon aria-hidden />
          {m.editor_cells_merge()}
        </ContextMenu.Item>
      ) : null}
      {can.splitCell() ? (
        <ContextMenu.Item onClick={() => chain().splitCell().run()}>
          <CellsSplitIcon aria-hidden />
          {m.editor_cell_split()}
        </ContextMenu.Item>
      ) : null}
      <ContextMenu.Item onClick={() => chain().toggleHeaderRow().run()}>
        <PanelTopIcon aria-hidden />
        {m.editor_header_row()}
      </ContextMenu.Item>
      <ContextMenu.Separator />
      <ContextMenu.Item onClick={() => chain().deleteRow().run()}>
        <RowRemoveIcon aria-hidden />
        {m.editor_row_delete()}
      </ContextMenu.Item>
      <ContextMenu.Item onClick={() => chain().deleteColumn().run()}>
        <ColumnRemoveIcon aria-hidden />
        {m.editor_column_delete()}
      </ContextMenu.Item>
      <ContextMenu.Item onClick={() => chain().deleteTable().run()}>
        <BinIcon aria-hidden />
        {m.editor_table_delete()}
      </ContextMenu.Item>
    </>
  );
}

function ImageItems({ editor }: { editor: Editor }) {
  const current = alignOf(editor);
  return (
    <>
      {aligns.map(({ align, icon: Glyph, label }) => (
        <ContextMenu.Item key={align} onClick={() => setAlign(editor, align)}>
          <Glyph aria-hidden />
          {label()}
          {current === align ? <CheckIcon aria-hidden className={check} /> : null}
        </ContextMenu.Item>
      ))}
      <ContextMenu.Separator />
      <ContextMenu.Item onClick={() => removeImage(editor)}>
        <BinIcon aria-hidden />
        {m.editor_image_delete()}
      </ContextMenu.Item>
    </>
  );
}

export function EditorContextMenu({ children, editor }: { children: ReactNode; editor: Editor }) {
  const [target, setTarget] = useState<Target>('text');
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger onContextMenu={(event) => setTarget(pointAt(editor, event))}>
        {children}
      </ContextMenu.Trigger>
      <ContextMenu.Popup>
        {target === 'image' ? <ImageItems editor={editor} /> : null}
        {target === 'table' ? <TableItems editor={editor} /> : null}
        {target === 'text' ? <TextItems editor={editor} /> : null}
      </ContextMenu.Popup>
    </ContextMenu.Root>
  );
}
