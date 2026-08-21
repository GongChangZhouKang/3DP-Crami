import { createApp, type ComponentPublicInstance } from 'vue';
import Antd from 'ant-design-vue';
import 'ant-design-vue/dist/reset.css';
import '../generated/tokens.css';
import '../styles.css';
import '../foundation/foundation.css';
import './styles.css';
import RequirementsPortalApp from './RequirementsPortalApp.vue';
import type { RequirementsPortalHandle, RequirementsPortalMountOptions, RequirementsPortalState } from './types';

type PortalInstance = ComponentPublicInstance & {
  navigate(patch: Partial<RequirementsPortalState>): void;
};

export function mountRequirementsPortal(target: HTMLElement, options: RequirementsPortalMountOptions): RequirementsPortalHandle {
  target.classList.add('dp-theme-root', 'rq-portal-root');
  const app = createApp(RequirementsPortalApp, {
    initialState: options.initialState,
    mode: options.mode,
    onNavigate: options.onNavigate,
  });
  app.use(Antd);
  const instance = app.mount(target) as PortalInstance;
  return {
    navigate(patch) { instance.navigate(patch); },
    unmount() {
      app.unmount();
      target.classList.remove('dp-theme-root', 'rq-portal-root');
    },
  };
}

export type {
  PortalPage,
  RequirementsPortalHandle,
  RequirementsPortalMountOptions,
  RequirementsPortalState,
} from './types';
