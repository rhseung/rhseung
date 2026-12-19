import { expect, waitFor } from 'storybook/test';
import preview from '#.storybook/preview';
import { DocumentEditor } from './document-editor';

const withFootnote = {
  content: [
    {
      content: [
        { text: '각주가 달린 문단', type: 'text' },
        { attrs: { label: '1' }, type: 'footnoteReference' },
      ],
      type: 'paragraph',
    },
    {
      attrs: { label: '1' },
      content: [{ content: [{ text: '각주 내용', type: 'text' }], type: 'paragraph' }],
      type: 'footnoteDefinition',
    },
  ],
  type: 'doc',
};

const meta = preview.meta({
  args: {
    content: withFootnote,
    notes: new Map([['graph', '그래프 이론']]),
    onChange: () => undefined,
    onUploadError: () => undefined,
    status: null,
  },
  component: DocumentEditor,
});

export const Default = meta.story({});

export const EndsInFootnotes = meta.story({
  play: async ({ canvas, canvasElement, userEvent }) => {
    const paragraph = await canvas.findByText('각주가 달린 문단');
    await userEvent.click(paragraph);
    await userEvent.keyboard('abc');
    await waitFor(() =>
      expect(canvasElement.querySelectorAll('[data-type=footnoteDefinition]')).toHaveLength(1),
    );
  },
});

export const FootnoteNumberLeadsToNote = meta.story({
  play: async ({ canvas, canvasElement, userEvent }) => {
    await canvas.findByText('각주 내용');
    const reference = canvasElement.querySelector<HTMLElement>('.ProseMirror sup');
    if (!reference) {
      throw new Error('no footnote reference');
    }
    await userEvent.click(reference);
    await waitFor(() =>
      expect(
        globalThis
          .getSelection()
          ?.anchorNode?.parentElement?.closest('[data-type=footnoteDefinition]'),
      ).not.toBeNull(),
    );
  },
});

export const NoteNumberLeadsBack = meta.story({
  play: async ({ canvas, canvasElement, userEvent }) => {
    await canvas.findByText('각주 내용');
    const back = canvasElement.querySelector<HTMLElement>('[data-type=footnoteDefinition] button');
    if (!back) {
      throw new Error('no footnote label');
    }
    await userEvent.click(back);
    await waitFor(() =>
      expect(globalThis.getSelection()?.anchorNode?.textContent).toContain('각주가 달린 문단'),
    );
  },
});
