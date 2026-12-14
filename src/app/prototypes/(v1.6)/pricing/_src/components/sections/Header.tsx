'use client';

import { BillingToggle } from '../../components/buzz-ui/BillingToggle';
import { PlanControls } from '../../components/buzz-ui/PlanControls';
import { SubscriptionStatusCard } from './SubscriptionStatusCard';
import type { BillingCycle } from '../../lib/pricing/pricing';
import type { PlanGroup } from '../../lib/pricing/business';
import type { UserRole } from '../../hooks/useUserRole';

interface HeaderProps {
  cycle: BillingCycle;
  onCycleChange: (c: BillingCycle) => void;
  role: UserRole;
  /** v1.5 起：Individual / Business 切换。不传则不渲染（v1.2 – v1.4 行为不变） */
  group?: PlanGroup;
  onGroupChange?: (g: PlanGroup) => void;
  /** Yearly 标签上的折扣文案，Business 组用 "UP TO 30% OFF" */
  savingLabel?: string;
  /** 页面主标题。只在没有 group 切换时生效（v1.2 – v1.4） */
  title?: string;
  /** v1.7 起：副标题与计费切换之间的插槽，营销活动的配图放这里。不传则不渲染 */
  hero?: React.ReactNode;
  /** 产品里按原因弹 pricing 时覆盖副标题(如 Brand Kit 超出权益)。不传用默认 */
  subtitle?: string;
}

/**
 * 带 Individual / Business 切换时，标题和副标题跟着 tab 走。
 * 两个标题都以 "AI Ad Generator" + "Pricing" 开头，保证不管落在哪个 tab
 * 搜索引擎抓到的都是同一组核心关键词；business 再补 "Teams & Agencies"。
 */
const GROUP_TITLE: Record<PlanGroup, string> = {
  individual: 'AI Ad Generator Pricing & Plans',
  business: 'AI Ad Generator Pricing for Teams & Agencies',
};

const SUBTITLE: Record<PlanGroup, string> = {
  individual: 'Scale creativity with higher limits, priority access, and early features',
  // H1 已经点明 Teams & Agencies，副标题不再重复人群，收进一行不折行
  business: 'Per-seat plans with fixed credits per seat, shared brand assets, and a single invoice.',
};

export function Header({
  cycle,
  onCycleChange,
  role,
  group,
  onGroupChange,
  savingLabel,
  title = 'Choose a plan that fits your needs',
  hero,
  subtitle,
}: HeaderProps) {
  const isPaid = role !== 'free';
  const hasGroups = group !== undefined && onGroupChange !== undefined;
  const heading = hasGroups ? GROUP_TITLE[group] : title;
  return (
    <header className={`text-center ${hasGroups ? 'mb-6' : 'mb-10 sm:mb-14'}`}>
      <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-balance">
        {heading}
      </h1>
      {/* business 那句更长，容器放宽到 3xl 才能在桌面端单行显示 */}
      <p
        className={`mt-3 text-base text-neutral-500 mx-auto text-balance ${
          group === 'business' ? 'max-w-3xl' : 'max-w-2xl'
        }`}
      >
        {subtitle ?? SUBTITLE[group ?? 'individual']}
      </p>
      {isPaid && <SubscriptionStatusCard role={role} />}
      {hero}
      {hasGroups ? (
        <div className="mt-7">
          <PlanControls
            group={group}
            onGroupChange={onGroupChange}
            cycle={cycle}
            onCycleChange={onCycleChange}
            savingLabel={savingLabel}
          />
        </div>
      ) : (
        <div className="mt-7 inline-flex">
          <BillingToggle
            value={cycle}
            onChange={onCycleChange}
            ariaLabel="Plan cards billing cycle"
            savingLabel={savingLabel}
          />
        </div>
      )}
    </header>
  );
}
