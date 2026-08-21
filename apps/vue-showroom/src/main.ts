import { mountFoundation } from './foundation/foundation';

const target = document.querySelector<HTMLElement>('#app');
if (!target) throw new Error('Foundation mount target was not found.');

mountFoundation(target, {
  mode: 'standalone',
  initialState: {
    page: 'home',
    activeMenuId: 'home',
    openTabs: ['home'],
    activeTabId: 'home',
  },
});
