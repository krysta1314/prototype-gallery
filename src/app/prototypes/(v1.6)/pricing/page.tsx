'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Home as HomeIcon } from 'lucide-react';
import Link from 'next/link';
import { usePricingState } from './_src/hooks/usePricingState';
import { useUserRole } from './_src/hooks/useUserRole';
import { Header } from './_src/components/sections/Header';
import { PlanCards } from './_src/components/sections/PlanCards';
import { BusinessPlanCards, type SeatMap } from './_src/components/sections/BusinessPlanCards';
import { CompareFeatures } from './_src/components/sections/CompareFeatures';
import { BusinessCompareFeatures } from './_src/components/sections/BusinessCompareFeatures';
import { PlanGuide } from './_src/components/sections/PlanGuide';
import { BusinessPlanGuide } from './_src/components/sections/BusinessPlanGuide';
import { Faq } from './_src/components/sections/Faq';
import { FAQ_V15, FAQ_V15_LABELS, FAQ_V15_ORDER } from './_src/components/sections/faq-v15';
import { RolePicker, INDIVIDUAL_IDENTITIES, BUSINESS_IDENTITIES } from './_src/components/buzz-ui/RolePicker';
import { FeatureSectionsProvider } from './_src/lib/pricing/features-context';
import { V2_EXTRA_ROWS, V15_FEATURE_SECTIONS, V15_HIDDEN_ROWS, V15_NOTES } from './_src/lib/pricing/v15';
import {
  BUSINESS_PLANS,
  type BusinessPlanId,
  type PlanGroup,
} from './_src/lib/pricing/business';

const DEFAULT_SEATS: SeatMap = {
  team: BUSINESS_PLANS.team.pricingModel === 'per-seat' ? BUSINESS_PLANS.team.seats.default : 0,
  scale: BUSINESS_PLANS.scale.pricingModel === 'per-seat' ? BUSINESS_PLANS.scale.seats.default : 0,
  enterprise: 0,
};

export default function V5Page() {
  // useSearchParams 需要 Suspense 边界(Next 16),所以真正的页面下沉一层
  return (
    <Suspense fallback={null}>
      <PricingPage />
    </Suspense>
  );
}

function PricingPage() {
  const state = usePricingState();
  const { role, setRole, businessRole, setBusinessRole } = useUserRole();
  // 产品里的 Upgrade 带 ?group= 过来:个人账户落 Individual,团队账户落 Business
  const initialGroup: PlanGroup = useSearchParams().get('group') === 'business' ? 'business' : 'individual';
  const [group, setGroup] = useState<PlanGroup>(initialGroup);
  const [seats, setSeats] = useState<SeatMap>(DEFAULT_SEATS);

  const setSeatsFor = (plan: BusinessPlanId, n: number) =>
    setSeats(prev => ({ ...prev, [plan]: n }));

  const isBusiness = group === 'business';

  return (
    <FeatureSectionsProvider value={V15_FEATURE_SECTIONS}>
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
        <Header
          cycle={state.cards.cycle}
          onCycleChange={state.cards.setCycle}
          role={role}
          group={group}
          onGroupChange={setGroup}
          savingLabel="30% OFF"
        />
        <section id="plans">
          {isBusiness ? (
            <BusinessPlanCards
              cycle={state.cards.cycle}
              seats={seats}
              onSeatsChange={setSeatsFor}
              currentPlan={businessRole}
            />
          ) : (
            <PlanCards
              region={state.cards}
              role={role}
              showNoCardNote
              notes={V15_NOTES}
              monthlyCredits
            />
          )}
        </section>
        {isBusiness ? (
          <BusinessCompareFeatures
            cycle={state.cmp.cycle}
            onCycleChange={state.cmp.setCycle}
            savingLabel="30% OFF"
          />
        ) : (
          <CompareFeatures
            region={state.cmp}
            extraAvatarRows={V2_EXTRA_ROWS}
            showV13Models
            showV15Models
            hideRows={[...V15_HIDDEN_ROWS]}
            monthlyCredits
            mergeAvatarGroup
          />
        )}
        {/* 充值不在订阅页出现 —— 订阅页只卖套餐,top-up 是产品内的补货动作(身份菜单 Credits Top-up) */}
        {isBusiness ? <BusinessPlanGuide /> : <PlanGuide />}
        <Faq items={FAQ_V15} order={FAQ_V15_ORDER} labels={FAQ_V15_LABELS} />
      </main>
      {/* 身份预览跟随当前 tab —— Individual 看个人订阅态,Business 看团队订阅态 */}
      {isBusiness ? (
        <RolePicker
          role={businessRole}
          setRole={setBusinessRole}
          identities={BUSINESS_IDENTITIES}
          hint="Preview the page as a team on each business plan"
        />
      ) : (
        <RolePicker
          role={role}
          setRole={setRole}
          identities={INDIVIDUAL_IDENTITIES}
          hint="Preview the page as an individual on each plan"
        />
      )}

      <Link
        href="/"
        aria-label="Back to home"
        className="hidden md:flex fixed top-4 left-4 z-50 w-10 h-10 rounded-full bg-white border border-neutral-200 text-[#0a0a0a] shadow-md hover:scale-105 transition-transform items-center justify-center"
      >
        <HomeIcon className="w-4 h-4" />
      </Link>
    </FeatureSectionsProvider>
  );
}
