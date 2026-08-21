import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const dir = 'src/resources/execution/workbench/sources/prd-fetch';
fs.mkdirSync(dir, { recursive: true });

const docs = [
  { n: 'weihao', u: 'https://www.feishu.cn/docx/GrhBdXZWLoa0pixxH9dcKuuOnLh' },
  { n: 'xingpu-query', u: 'https://www.feishu.cn/docx/OWAYdaMOdoYL72xUIBccDh6Andf' },
  { n: 'plm-2026', u: 'https://www.feishu.cn/docx/TNDNdJL7bopIfsxE5StcYdr5nLc' },
  { n: 'plmbase', u: 'https://www.feishu.cn/docx/QAyXdrc4uo4MT2xq3xSckVHEntl' },
  { n: 'plmbase-2025', u: 'https://www.feishu.cn/docx/NIyAdv1NDoAAolxDL6Wcd1KVnrg' },
  { n: 'batch-download', u: 'https://www.feishu.cn/docx/L3crd0LTJo1YPzxrrlJc7JBQnwf' },
  { n: 'copy-paste', u: 'https://www.feishu.cn/docx/GMTld04lLoC17gx9Me7csLadnMf' },
];

for (const d of docs) {
  const out = execFileSync('C:\\Users\\Puck\\AppData\\Roaming\\npm\\lark-cli.cmd', [
    'docs', '+fetch', '--as', 'user', '--doc', d.u,
    '--doc-format', 'markdown', '--scope', 'keyword',
    '--keyword', '功能性需求设计|系统概述|需求列表',
    '--format', 'json',
  ], {
    encoding: 'utf8',
    env: {
      ...process.env,
      LARKSUITE_CLI_NO_UPDATE_NOTIFIER: '1',
      LARKSUITE_CLI_NO_SKILLS_NOTIFIER: '1',
    },
    maxBuffer: 20 * 1024 * 1024,
  });
  fs.writeFileSync(path.join(dir, `${d.n}-keyword.json`), out, 'utf8');
  const json = JSON.parse(out);
  const content = json?.data?.document?.content || json?.error || 'fetch failed';
  fs.writeFileSync(path.join(dir, `${d.n}-keyword.md`), typeof content === 'string' ? content : JSON.stringify(content, null, 2), 'utf8');
  console.log(d.n, json.ok ? `rev ${json.data?.document?.revision_id} chars ${String(content).length}` : json.error?.message);
}
