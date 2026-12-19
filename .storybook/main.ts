import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  addons: ['@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx'],
});
