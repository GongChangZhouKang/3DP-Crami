import { message } from 'ant-design-vue';

message.config({
  top: '20px',
  duration: 2,
  maxCount: 3,
});

export function showSuccessNotice(content: string) {
  void message.success({ content, duration: 2 });
}

export function showErrorNotice(content: string) {
  void message.error({ content, duration: 2 });
}
