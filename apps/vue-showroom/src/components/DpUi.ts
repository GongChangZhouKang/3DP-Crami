import {
  Alert,
  Breadcrumb,
  Button,
  Cascader,
  Checkbox,
  ConfigProvider,
  DatePicker,
  Drawer,
  Dropdown,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Pagination,
  Popover,
  Progress,
  Radio,
  Result,
  Segmented,
  Select,
  Skeleton,
  Spin,
  Steps,
  Switch,
  Table,
  Tabs,
  Tag,
  Timeline,
  TimePicker,
  Tooltip,
  Tree,
  TreeSelect,
  Upload,
  message,
  notification,
} from 'ant-design-vue';
import {
  defineComponent,
  h,
  nextTick,
  type Component,
  type PropType,
  watch,
} from 'vue';
import tokens from '../generated/tokens.json';

const px = (value: string) => Number.parseInt(value, 10);

const passThrough = (name: string, implementation: Component): any =>
  defineComponent({
    name,
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      return () => h(implementation as Component, attrs, slots);
    },
  });

const modelWrapper = (name: string, implementation: Component): any =>
  defineComponent({
    name,
    inheritAttrs: false,
    props: ['modelValue'],
    emits: ['update:modelValue'],
    setup(props: any, { attrs, slots, emit }) {
      return () => h(implementation as Component, {
        ...attrs,
        value: props.modelValue,
        'onUpdate:value': (value: unknown) => emit('update:modelValue', value),
      }, slots);
    },
  });

export const DpConfigProvider = defineComponent({
  name: 'DpConfigProvider',
  setup(_, { slots }) {
    return () => h(ConfigProvider, {
      componentSize: 'middle',
      theme: {
        token: {
          colorPrimary: tokens.palette.primary,
          colorInfo: tokens.palette.primary,
          colorSuccess: tokens.palette.success,
          colorWarning: tokens.palette.warning,
          colorError: tokens.palette.error,
          colorText: tokens.palette.text,
          colorTextSecondary: tokens.palette.textSecondary,
          colorBorder: tokens.palette.border,
          colorBgLayout: tokens.palette.page,
          borderRadius: px(tokens.radius.control),
          controlHeight: px(tokens.sizes.control),
          fontSize: px(tokens.typography.bodySize),
          lineHeight: px(tokens.typography.bodyLineHeight) / px(tokens.typography.bodySize),
          boxShadow: tokens.shadows.raised,
          boxShadowSecondary: tokens.shadows.overlay,
        },
        components: {
          Table: {
            headerBg: tokens.palette.header,
            headerColor: tokens.palette.textSecondary,
            rowHoverBg: tokens.palette.subtle,
            rowSelectedBg: tokens.palette.primarySelected,
            rowSelectedHoverBg: tokens.palette.primarySelected,
            cellPaddingBlock: px(tokens.spacing[1]),
          },
          Tree: {
            nodeHoverBg: tokens.palette.header,
            nodeSelectedBg: tokens.palette.primarySelected,
            titleHeight: px(tokens.sizes.treeNode),
          },
          Button: { primaryShadow: 'none', defaultShadow: 'none' },
        },
      } as any,
    }, slots);
  },
});

export const DpButton = passThrough('DpButton', Button);
export const DpIconButton = defineComponent({
  name: 'DpIconButton',
  inheritAttrs: false,
  props: { label: { type: String, required: true } },
  setup(props, { attrs, slots }) {
    return () => h(Tooltip, { title: props.label }, {
      default: () => h(Button, { ...attrs, 'aria-label': props.label, class: ['dp-icon-button', attrs.class] }, slots),
    });
  },
});
export const DpInput = modelWrapper('DpInput', Input);
export const DpTextarea = modelWrapper('DpTextarea', Input.TextArea);
export const DpSearch = modelWrapper('DpSearch', Input.Search);
export const DpInputNumber = modelWrapper('DpInputNumber', InputNumber);
export const DpSelect = modelWrapper('DpSelect', Select);
export const DpCascader = modelWrapper('DpCascader', Cascader);
export const DpTreeSelect = modelWrapper('DpTreeSelect', TreeSelect);
export const DpDatePicker = modelWrapper('DpDatePicker', DatePicker);
export const DpRangePicker = modelWrapper('DpRangePicker', DatePicker.RangePicker);
export const DpTimePicker = modelWrapper('DpTimePicker', TimePicker);
export const DpCheckbox = passThrough('DpCheckbox', Checkbox);
export const DpCheckboxGroup = passThrough('DpCheckboxGroup', Checkbox.Group);
export const DpRadio = passThrough('DpRadio', Radio);
export const DpRadioGroup = passThrough('DpRadioGroup', Radio.Group);
export const DpSwitch = passThrough('DpSwitch', Switch);
export const DpSegmented = modelWrapper('DpSegmented', Segmented);
export const DpTabs = passThrough('DpTabs', Tabs);
export const DpTag = passThrough('DpTag', Tag);
export const DpPagination = passThrough('DpPagination', Pagination);
export const DpBreadcrumb = passThrough('DpBreadcrumb', Breadcrumb);
export const DpTable = passThrough('DpTable', Table);
export const DpTreeTable = passThrough('DpTreeTable', Table);
export const DpTree = passThrough('DpTree', Tree);
export const DpTooltip = passThrough('DpTooltip', Tooltip);
export const DpDropdown = passThrough('DpDropdown', Dropdown);
export const DpPopover = passThrough('DpPopover', Popover);
export const DpAlert = passThrough('DpAlert', Alert);
export const DpSteps = passThrough('DpSteps', Steps);
export const DpTimeline = passThrough('DpTimeline', Timeline);
export const DpTimelineItem = passThrough('DpTimelineItem', Timeline.Item);
export const DpProgress = passThrough('DpProgress', Progress);
export const DpUpload = passThrough('DpUpload', Upload);
export const DpDialog = defineComponent({
  name: 'DpDialog',
  inheritAttrs: false,
  props: { open: { type: Boolean, default: false } },
  emits: ['update:open'],
  setup(props, { attrs, slots, emit }) {
    let returnFocus: HTMLElement | null = null;
    watch(() => props.open, (open, wasOpen) => {
      if (open) returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (!open && wasOpen && returnFocus) void nextTick(() => returnFocus?.focus());
    });
    return () => h(Modal, {
      ...attrs,
      okText: attrs.okText ?? '确定',
      cancelText: attrs.cancelText ?? '取消',
      open: props.open,
      'onUpdate:open': (open: boolean) => emit('update:open', open),
    }, slots);
  },
});
export const DpDrawer = defineComponent({
  name: 'DpDrawer',
  inheritAttrs: false,
  props: { open: { type: Boolean, default: false } },
  emits: ['update:open'],
  setup(props, { attrs, slots, emit }) {
    let returnFocus: HTMLElement | null = null;
    watch(() => props.open, (open, wasOpen) => {
      if (open) returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (!open && wasOpen && returnFocus) void nextTick(() => returnFocus?.focus());
    });
    return () => h(Drawer, {
      ...attrs,
      open: props.open,
      'onUpdate:open': (open: boolean) => emit('update:open', open),
    }, slots);
  },
});
export const DpSpin = passThrough('DpSpin', Spin);
export const DpSkeleton = passThrough('DpSkeleton', Skeleton);
export const DpEmpty = passThrough('DpEmpty', Empty);
export const DpResult = passThrough('DpResult', Result);
export const DpForm = passThrough('DpForm', Form);
export const DpFormItem = passThrough('DpFormItem', Form.Item);

export const DpMessage = defineComponent({
  name: 'DpMessage',
  props: {
    tone: { type: String as PropType<'info' | 'success' | 'warning' | 'error' | 'loading'>, default: 'info' },
    text: { type: String, required: true },
  },
  setup(props) {
    return () => h('div', { class: ['dp-inline-message', `is-${props.tone}`], role: 'status' }, props.text);
  },
});

export const DpNotification = defineComponent({
  name: 'DpNotification',
  props: {
    title: { type: String, required: true },
    description: { type: String, required: true },
  },
  setup(props) {
    return () => h('section', { class: 'dp-notification-sample', role: 'status' }, [
      h('strong', props.title),
      h('p', props.description),
    ]);
  },
});

export const dpMessage = {
  success: (content: string) => message.success(content),
  info: (content: string) => message.info(content),
  warning: (content: string) => message.warning(content),
  error: (content: string) => message.error(content),
  loading: (content: string) => message.loading(content),
};

export const dpNotification = {
  success: (title: string, description: string) => notification.success({ message: title, description }),
  warning: (title: string, description: string) => notification.warning({ message: title, description }),
  error: (title: string, description: string) => notification.error({ message: title, description }),
};

export async function dpCopyText(value: string): Promise<boolean> {
  try {
    if (globalThis.navigator?.clipboard?.writeText) {
      await globalThis.navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Continue to the selection-based fallback for restricted preview frames.
  }

  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  textarea.remove();
  return copied;
}

export function dpConfirm(options: {
  title: string;
  content: string;
  danger?: boolean;
  okText?: string;
}): Promise<boolean> {
  return new Promise((resolve) => {
    Modal.confirm({
      title: options.title,
      content: options.content,
      okText: options.okText ?? '确认',
      cancelText: '取消',
      okButtonProps: { danger: options.danger },
      onOk: () => resolve(true),
      onCancel: () => resolve(false),
    });
  });
}

// Capitalized public alias keeps the Dp* surface consistent while retaining an
// imperative Promise API for confirmation flows.
export const DpConfirm = dpConfirm;
