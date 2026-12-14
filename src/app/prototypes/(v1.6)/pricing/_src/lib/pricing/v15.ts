// v1.5 起的定价页数据(权益行、备注)。页面和别的原型里的 pricing 弹窗共用(如 v1.12.1 super-agent-brand-kit)
import { FEATURE_SECTIONS } from './features-v2';

export const V2_EXTRA_ROWS = [
  { label: 'Web Explore', values: ['✗', '✓', '✓', '✓'] as [string, string, string, string] },
  { label: 'Parallel Generations', values: ['1 at a time', 'Up to 4', 'Up to 8', 'Up to 12'] as [string, string, string, string] },
  { label: 'Processing Speed', values: ['Standard', 'Fast', 'Fast', 'Fast'] as [string, string, string, string] },
];

type RowValues = typeof FEATURE_SECTIONS[number]['rows'][number]['values'];

// 模型行用 kind: 'full' → 渲染成绿色 Unlimited 徽章，跟同栏其它模型一致
/** Free 不可用，付费套餐 Unlimited */
const MODEL_PAID_ONLY: RowValues = {
  free: { kind: 'no' },
  starter: { kind: 'full' },
  pro: { kind: 'full' },
  ultra: { kind: 'full' },
};
/** Free / Starter 不可用，Pro 起 Unlimited */
const MODEL_PRO_AND_UP: RowValues = {
  free: { kind: 'no' },
  starter: { kind: 'no' },
  pro: { kind: 'full' },
  ultra: { kind: 'full' },
};

/**
 * 在某一行后面插入新行。不传 values 时沿用相邻行的权益（v1.3 那批模型就是这么加的）。
 */
function insertAfter(
  rows: typeof FEATURE_SECTIONS[number]['rows'],
  afterLabel: string,
  newLabel: string,
  values?: RowValues,
) {
  const i = rows.findIndex(r => r.label === afterLabel);
  const anchor = i >= 0 ? i : rows.length - 1;
  rows.splice(anchor + 1, 0, { label: newLabel, values: values ?? rows[anchor].values });
}
// v1.5 隐藏这几行（其余版本保留）
export const V15_HIDDEN_ROWS = new Set([
  'Long Video Generation (Early Access)',
  'Character Customization (Seedance 2.0)',
]);

export const V15_FEATURE_SECTIONS = FEATURE_SECTIONS.map(section => ({
  ...section,
  rows: section.rows.filter(r => !V15_HIDDEN_ROWS.has(r.label)),
})).map(section => {
  // v1.5 新增 Web Explore，放在 Parallel Generations 之前
  if (section.title === 'Key Features') {
    const rows = [...section.rows];
    const i = rows.findIndex(r => r.label === 'Parallel Generations');
    rows.splice(i < 0 ? rows.length : i, 0, {
      label: 'Web Explore',
      values: {
        free: { kind: 'no' },
        starter: { kind: 'yes' },
        pro: { kind: 'yes' },
        ultra: { kind: 'yes' },
      },
    });
    return { ...section, rows };
  }
  if (section.title === 'Image Models') {
    const rows = [...section.rows];
    insertAfter(rows, 'Nano Banana 2', 'Nano Banana 2 Lite');
    // v1.5 新增：Free 不可用，其余套餐可用
    insertAfter(rows, 'Seedream 5.0 Lite', 'Seedream 5.0 Pro', MODEL_PAID_ONLY);
    return { ...section, rows };
  }
  if (section.title === 'Video Models') {
    const rows = [...section.rows];
    insertAfter(rows, 'Seedance 2.0 Fast', 'Seedance 2.0 Mini');
    insertAfter(rows, 'Kling 3.0', 'Gemini Omni Flash');
    // v1.5 新增：Free / Starter 不可用，Pro 和 Ultra 可用
    insertAfter(rows, 'Seedance 2.0 Mini', 'Seedance 2.5', MODEL_PRO_AND_UP);
    return { ...section, rows };
  }
  return section;
});

export const V15_NOTES = [
  'Credits are issued monthly on all plans, whether billed monthly or annually.',
  'Credits reset at the beginning of each monthly cycle.',
  'All models consume credits. Credit cost per generation varies by model and output settings.',
];

