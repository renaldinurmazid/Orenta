import { Link, usePage } from "@inertiajs/react";
import {
  BadgeCheck,
  Box,
  CalendarArrowDown,
  CalendarDays,
  CreditCard,
  LayoutGrid,
  PackagePlus,
  Settings,
  Shield,
  Sheet,
  Wrench,
} from "lucide-react";
import AppLogo from "@/components/app-logo";
import { NavFooter } from "@/components/nav-footer";
import { NavMain } from "@/components/nav-main";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { dashboard } from "@/routes";
import { index as tenantsIndex } from "@/routes/admin/tenants";
import { index as subscriptionsIndex } from "@/routes/admin/subscriptions";
import { index as addonsIndex } from "@/routes/addons";
import { index as billingIndex } from "@/routes/billing";
import { index as bookingsIndex } from "@/routes/bookings";
import { index as maintenanceIndex } from "@/routes/maintenance";
import { index as paymentMethodsIndex } from "@/routes/payment-methods";
import { index as vehiclesIndex } from "@/routes/vehicles";
import { calendar, finance } from "@/routes";
import { edit as storeEdit } from "@/routes/store";
import type { MerchantShared } from "@/types/domain";
import type { NavItem } from "@/types";

const mainNavItems: NavItem[] = [
  {
    title: "Dashboard",
    href: dashboard(),
    icon: LayoutGrid,
  },
  {
    title: "Kalender",
    href: calendar(),
    icon: CalendarDays,
  },
  {
    title: "Order Masuk",
    href: bookingsIndex(),
    icon: CalendarArrowDown,
  },
  {
    title: "Produk",
    href: vehiclesIndex(),
    icon: Box,
  },
];

const billingNavItem: NavItem = {
  title: "Langganan",
  href: billingIndex(),
  icon: BadgeCheck,
};

// Owner/admin only; the backend enforces the same rule.
const manageNavItems: NavItem[] = [
  {
    title: "Laporan",
    href: finance(),
    icon: Sheet,
  },
  {
    title: "Perawatan",
    href: maintenanceIndex(),
    icon: Wrench,
  },
  {
    title: "Add-on",
    href: addonsIndex(),
    icon: PackagePlus,
  },
  {
    title: "Metode Pembayaran",
    href: paymentMethodsIndex(),
    icon: CreditCard,
  },
  {
    title: "Pengaturan Toko",
    href: storeEdit(),
    icon: Settings,
  },
  billingNavItem,
];

const adminNavItems: NavItem[] = [
  {
    title: "Tenant",
    href: tenantsIndex(),
    icon: Shield,
  },
  {
    title: "Langganan",
    href: subscriptionsIndex(),
    icon: BadgeCheck,
  },
];

// const footerNavItems: NavItem[] = [
//     {
//         title: 'Repository',
//         href: 'https://github.com/laravel/react-starter-kit',
//         icon: FolderGit2,
//     },
//     {
//         title: 'Documentation',
//         href: 'https://laravel.com/docs/starter-kits#react',
//         icon: BookOpen,
//     },
// ];

export function AppSidebar() {
  const { merchant, auth } = usePage<{
    merchant?: MerchantShared;
    auth: { is_super_admin: boolean };
  }>().props;

  const primaryItems = merchant
    ? merchant.locked
      ? [billingNavItem]
      : mainNavItems
    : auth.is_super_admin
      ? adminNavItems
      : [];
  const secondaryItems =
    merchant?.can_manage && !merchant.locked ? manageNavItems : [];

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-[70px] justify-center px-3 py-0">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              className="h-12 justify-center rounded-md bg-white p-1 hover:bg-white group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:bg-transparent"
            >
              <Link href={dashboard()} prefetch>
                <AppLogo />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="pt-2">
        <NavMain items={primaryItems} label="Menu" />
        <NavMain items={secondaryItems} label="Kelola" />
      </SidebarContent>
    </Sidebar>
  );
}
