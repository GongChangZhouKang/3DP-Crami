import { createApp, type ComponentPublicInstance, type Plugin } from 'vue';
import {
  Alert,
  Button,
  ConfigProvider,
  DatePicker,
  Drawer,
  HModal,
  Input,
  Select,
  Switch,
  Tag,
  ToolTip,
  message,
} from '@crami/ui';
import '@crami/ui/dist/CramiUI.css';
import '../generated/tokens.css';
import '../styles.css';
import '../foundation/foundation.css';
import './styles.css';
import RequirementsPortalApp from './RequirementsPortalApp.vue';
import type { RequirementsPortalHandle, RequirementsPortalMountOptions, RequirementsPortalState } from './types';

type PortalInstance = ComponentPublicInstance & {
  navigate(patch: Partial<RequirementsPortalState>): void;
};

const cramiPlugins: Plugin[] = [
  ConfigProvider,
  Button,
  Input,
  Select,
  DatePicker,
  HModal,
  Drawer,
  Alert,
  Switch,
  Tag,
  ToolTip,
];

function installCrami(app: ReturnType<typeof createApp>) {
  cramiPlugins.forEach((plugin) => {
    if (plugin && typeof (plugin as Plugin).install === 'function') {
      app.use(plugin);
    }
  });
  // Keep message API available the same way production pages typically use it.
  void message;
}

export function mountRequirementsPortal(target: HTMLElement, options: RequirementsPortalMountOptions): RequirementsPortalHandle {
  target.classList.add('dp-theme-root', 'rq-portal-root');
  const app = createApp(RequirementsPortalApp, {
    initialState: options.initialState,
    mode: options.mode,
    onNavigate: options.onNavigate,
  });
  installCrami(app);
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
