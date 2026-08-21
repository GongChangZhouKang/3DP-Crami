import { createApp, type ComponentPublicInstance } from 'vue';
import 'ant-design-vue/dist/reset.css';
import '../generated/tokens.css';
import '../styles.css';
import './foundation.css';
import FoundationApp from './FoundationApp.vue';
import type { FoundationHandle, FoundationMountOptions, FoundationState } from './types';

type FoundationInstance = ComponentPublicInstance & {
  navigate(patch: Partial<FoundationState>): void;
};

export function mountFoundation(target: HTMLElement, options: FoundationMountOptions): FoundationHandle {
  target.classList.add('dp-theme-root', 'fd-foundation-root');
  const app = createApp(FoundationApp, {
    initialState: options.initialState,
    mode: options.mode,
    onNavigate: options.onNavigate,
  });
  const instance = app.mount(target) as FoundationInstance;
  return {
    navigate(statePatch) { instance.navigate(statePatch); },
    unmount() {
      app.unmount();
      target.classList.remove('dp-theme-root', 'fd-foundation-root');
    },
  };
}

export type {
  FoundationArea,
  FoundationDesignPageId,
  FoundationExamplePageId,
  FoundationHandle,
  FoundationMountOptions,
  FoundationNavigationItem,
  FoundationPageId,
  FoundationState,
  FoundationTemplateKey,
  FoundationUtilityPageId,
} from './types';
