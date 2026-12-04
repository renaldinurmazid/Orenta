import { AppContent } from "@/components/app-content";
import { AppShell } from "@/components/app-shell";
import { AppSidebar } from "@/components/app-sidebar";
import { AppSidebarHeader } from "@/components/app-sidebar-header";
import { SubscriptionBanner } from "@/components/subscription-banner";
import type { AppLayoutProps } from "@/types";

export default function AppSidebarLayout({
  children,
  breadcrumbs = [],
}: AppLayoutProps) {
  return (
    <AppShell variant="sidebar">
      <AppSidebar />
      <AppContent
        variant="sidebar"
        className="min-w-0 overflow-x-clip bg-page!"
      >
        <AppSidebarHeader breadcrumbs={breadcrumbs} />
        <SubscriptionBanner />
        <div className="px-4 py-5 sm:px-6 sm:py-6">
          {children}
        </div>
      </AppContent>
    </AppShell>
  );
}
