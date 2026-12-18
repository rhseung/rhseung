import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
  useLocation,
} from '@tanstack/react-router';
import { expect, screen, waitFor } from 'storybook/test';
import BookIcon from '~icons/keyline-icons/book-open';
import FolderIcon from '~icons/keyline-icons/folder';
import HomeIcon from '~icons/keyline-icons/home';
import preview from '#.storybook/preview';
import type { DialItem } from '.';
import { SectionDial } from '.';

const items: DialItem[] = [
  { icon: HomeIcon, id: 'home', label: () => '홈', path: '/' },
  { hue: 'blue', icon: FolderIcon, id: 'projects', label: () => '프로젝트', path: '/projects' },
  { hue: 'violet', icon: BookIcon, id: 'notes', label: () => '노트', path: '/notes' },
];

function Shell() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const active = items.find((item) => item.path === pathname)?.id ?? 'home';
  return (
    <div style={{ padding: '140px 24px' }}>
      <SectionDial active={active} sections={items} />
      <p data-testid="path">{pathname}</p>
      <Outlet />
    </div>
  );
}

function Example() {
  const root = createRootRoute({ component: Shell });
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ['/projects'] }),
    routeTree: root.addChildren(
      items.map((item) => createRoute({ getParentRoute: () => root, path: item.path })),
    ),
  });
  return <RouterProvider router={router} />;
}

const meta = preview.meta({ component: Example });

export const Default = meta.story({});

export const PicksFromTheUnfoldedList = meta.story({
  play: async ({ canvas, userEvent }) => {
    const dial = await canvas.findByRole('combobox', { name: /프로젝트/ });
    const shell = dial.nextElementSibling ?? dial;
    await userEvent.click(shell);
    await waitFor(() => expect(dial).toHaveAttribute('aria-expanded', 'true'));
    await Promise.all(shell.getAnimations({ subtree: true }).map(async (each) => each.finished));
    await userEvent.click(screen.getByRole('option', { name: '노트' }));
    await waitFor(() => expect(canvas.getByTestId('path')).toHaveTextContent('/notes'));
    await waitFor(() => expect(dial).toHaveAttribute('aria-expanded', 'false'));
  },
});

export const PicksWithKeys = meta.story({
  play: async ({ canvas, userEvent }) => {
    const dial = await canvas.findByRole('combobox', { name: /프로젝트/ });
    dial.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(dial).toHaveAttribute('aria-expanded', 'true'));
    await userEvent.keyboard('{ArrowUp}{Enter}');
    await waitFor(() => expect(canvas.getByTestId('path')).toHaveTextContent(/^\/$/));
  },
});
