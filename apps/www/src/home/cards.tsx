import { AccountAccess } from "./cards/account-access";
import { AnalyticsCard } from "./cards/analytics-card";
import { ClaimableBalance } from "./cards/claimable-balance";
import { ContributionHistory } from "./cards/contribution-history";
import { DividendIncome } from "./cards/dividend-income";
import { EmptyDistributeTrack } from "./cards/empty-distribute-track";
import { NewMilestone } from "./cards/new-milestone";
import { NotificationSettings } from "./cards/notification-settings";
import { Payments } from "./cards/payments";
import { PowerUsage } from "./cards/power-usage";
import { QrConnect } from "./cards/qr-connect";
import { SavingsTargets } from "./cards/savings-targets";
import { AccountAccess as SkeletonAccountAccess } from "./skeletons/account-access";
import { AnalyticsCard as SkeletonAnalyticsCard } from "./skeletons/analytics-card";
import { ClaimableBalance as SkeletonClaimableBalance } from "./skeletons/claimable-balance";
import { PayoutThreshold } from "./cards/payout-threshold";
import { SidebarNav } from "./cards/sidebar-nav";
import { TransferFunds } from "./cards/transfer-funds";
import { UIElements } from "./cards/ui-elements";
import { ContributionHistory as SkeletonContributionHistory } from "./skeletons/contribution-history";
import { DividendIncome as SkeletonDividendIncome } from "./skeletons/dividend-income";
import { EmptyDistributeTrack as SkeletonEmptyDistributeTrack } from "./skeletons/empty-distribute-track";
import { NewMilestone as SkeletonNewMilestone } from "./skeletons/new-milestone";
import { NotificationSettings as SkeletonNotificationSettings } from "./skeletons/notification-settings";
import { Payments as SkeletonPayments } from "./skeletons/payments";
import { PayoutThreshold as SkeletonPayoutThreshold } from "./skeletons/payout-threshold";
import { PowerUsage as SkeletonPowerUsage } from "./skeletons/power-usage";
import { QrConnect as SkeletonQrConnect } from "./skeletons/qr-connect";
import { SavingsTargets as SkeletonSavingsTargets } from "./skeletons/savings-targets";
import { TransferFunds as SkeletonTransferFunds } from "./skeletons/transfer-funds";
import { UIElements as SkeletonUIElements } from "./skeletons/ui-elements";

const Rails = () => (
  <div
    aria-hidden="true"
    class="pointer-events-none absolute inset-x-0 top-12 z-10 hidden min-[2200px]:block [&_[data-slot=skeleton]:nth-child(even)]:hidden"
  >
    <div class="absolute top-0 start-[calc(50%-950px-var(--rail-width)-var(--gap))] grid w-(--rail-width) grid-cols-[repeat(2,var(--rail-column))] gap-(--gap) opacity-50 [--rail-column:20rem] [--rail-width:calc(var(--rail-column)*2+var(--gap))]">
      <div class="flex flex-col gap-(--gap)">
        <SkeletonContributionHistory />
        <SkeletonClaimableBalance />
        <SkeletonDividendIncome />
        <SkeletonPayoutThreshold />
      </div>
      <div class="flex flex-col gap-(--gap)">
        <SkeletonUIElements />
        <SkeletonSavingsTargets />
        <SkeletonNewMilestone />
        <SkeletonPayoutThreshold />
        <SkeletonAccountAccess />
      </div>
    </div>
    <div class="absolute top-0 end-[calc(50%-950px-var(--rail-width)-var(--gap))] grid w-(--rail-width) grid-cols-[repeat(2,var(--rail-column))] gap-(--gap) opacity-50 [--rail-column:20rem] [--rail-width:calc(var(--rail-column)*2+var(--gap))]">
      <div class="flex flex-col gap-(--gap)">
        <SkeletonNewMilestone />
        <SkeletonPayoutThreshold />
        <SkeletonAccountAccess />
        <SkeletonQrConnect />
        <SkeletonTransferFunds />
        <SkeletonPayments />
        <SkeletonEmptyDistributeTrack />
      </div>
      <div class="flex flex-col gap-(--gap)">
        <SkeletonQrConnect />
        <SkeletonTransferFunds />
        <SkeletonPayments />
        <SkeletonEmptyDistributeTrack />
        <SkeletonAnalyticsCard />
        <SkeletonNotificationSettings />
        <SkeletonPowerUsage />
      </div>
    </div>
  </div>
);

export const Cards = () => (
  <div
    data-slot="demo"
    class="style-rhea theme-neutral relative flex w-full max-w-none flex-col gap-(--gap) overflow-hidden bg-muted p-12 pb-0! [--gap:--spacing(8)] 3xl:[--gap:--spacing(8)] min-[1900px]:p-12 min-[1900px]:[--gap:--spacing(10)]! lg:p-6 lg:[--gap:--spacing(6)] dark:bg-background"
  >
    <Rails />
    <div class="relative z-10 mx-auto grid gap-(--gap) **:data-[slot=card]:w-full min-[1400px]:grid-cols-4! min-[1900px]:grid-cols-5! md:max-w-3xl md:grid-cols-2 lg:max-w-none lg:grid-cols-3 xl:max-w-[1600px] 2xl:max-w-[1900px]">
      <div class="flex flex-col items-start gap-(--gap)">
        <UIElements />
        <SidebarNav />
        <SavingsTargets />
      </div>
      <div class="hidden flex-col gap-(--gap) lg:flex">
        <ContributionHistory />
        <ClaimableBalance />
        <DividendIncome />
      </div>
      <div class="hidden flex-col gap-(--gap) min-[1400px]:flex">
        <NewMilestone />
        <PayoutThreshold />
        <AccountAccess />
      </div>
      <div class="hidden flex-col gap-(--gap) md:flex">
        <QrConnect />
        <TransferFunds />
        <Payments />
      </div>
      <div class="hidden flex-col gap-(--gap) min-[1900px]:flex">
        <EmptyDistributeTrack />
        <AnalyticsCard />
        <NotificationSettings />
        <PowerUsage />
      </div>
    </div>
    <div class="absolute inset-x-0 top-0 z-1 h-120 bg-linear-to-b from-background via-muted to-transparent dark:hidden" />
    <div class="absolute inset-x-0 bottom-0 z-20 h-48 bg-linear-to-t from-background via-muted/80 to-transparent lg:h-80 xl:h-64 dark:via-background/80" />
  </div>
);
