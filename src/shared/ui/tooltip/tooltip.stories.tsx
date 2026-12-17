import { expect, screen, waitFor } from 'storybook/test';
import SearchIcon from '~icons/keyline-icons/search';
import preview from '#.storybook/preview';
import { IconButton } from '@/shared/ui/button';
import { Tooltip, TooltipProvider } from '.';

function Example() {
  return (
    <TooltipProvider>
      <Tooltip label="검색">
        <IconButton aria-label="검색">
          <SearchIcon aria-hidden />
        </IconButton>
      </Tooltip>
    </TooltipProvider>
  );
}

const meta = preview.meta({ component: Example });

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: '검색' }));
    await waitFor(() => expect(screen.getByText('검색', { selector: 'div' })).toBeVisible());
  },
});
