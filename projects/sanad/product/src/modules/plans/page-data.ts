import 'server-only';
import { getEntitlements, getGroupPageData, getUsage } from './service';
import { loadPlanTexts, loadPlansConfig } from './limits';
import type { Entitlements, UsageItem } from './types';

export type PlanCardView = {
  id: string;
  sort: number;
  price: null;
  limits: Record<string, number>;
  texts: {
    en: { name: string; description: string; forWhom: string };
    ar: { name: string; description: string; forWhom: string };
  };
};

export type GroupPayload = Awaited<ReturnType<typeof getGroupPageData>>;

export type PlansPagePayload = {
  entitlements: Entitlements;
  usage: UsageItem[];
  group: GroupPayload;
  plans: PlanCardView[];
};

export async function getPlansPagePayload(userId: string): Promise<PlansPagePayload> {
  const [entitlements, usage, group] = await Promise.all([
    getEntitlements(userId),
    getUsage(userId),
    getGroupPageData(userId),
  ]);
  const config = loadPlansConfig();
  const en = loadPlanTexts('en');
  const ar = loadPlanTexts('ar');
  const plans: PlanCardView[] = [...config.plans]
    .sort((a, b) => a.sort - b.sort)
    .map((plan) => ({
      id: plan.id,
      sort: plan.sort,
      price: null,
      limits: plan.limits as unknown as Record<string, number>,
      texts: { en: en.plans[plan.id], ar: ar.plans[plan.id] },
    }));
  return { entitlements, usage, group, plans };
}
