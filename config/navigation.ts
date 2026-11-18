import type { NavGroup } from "@/types";
import {
  Calendar,
  CalendarDays,
  FileText,
  FormInput,
  HelpCircle,
  LayoutDashboard,
  Lock,
  Mail,
  Map,
  MessageSquare,
  PieChart,
  Rocket,
  Share2,
  ShoppingCart,
  Table,
  User,
} from "lucide-react";

export const navigation: NavGroup[] = [
  {
    label: "Main",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Application",
    items: [
      { title: "Calendar", href: "/app/calendar", icon: Calendar },
      { title: "Chat", href: "/app/chat", icon: MessageSquare },
      {
        title: "Email",
        href: "/app/email",
        icon: Mail,
        children: [
          { title: "Inbox", href: "/app/email/inbox" },
          { title: "Email Detail", href: "/app/email/detail" },
          { title: "Compose", href: "/app/email/compose" },
        ],
      },
      {
        title: "Events",
        href: "/app/events",
        icon: CalendarDays,
        children: [
          { title: "Create an Event", href: "/app/events/create" },
          { title: "Event Detail", href: "/app/events/detail" },
          { title: "Event List", href: "/app/events/list" },
        ],
      },
      {
        title: "E-commerce",
        href: "/app/ecommerce",
        icon: ShoppingCart,
        children: [
          { title: "Product List", href: "/app/ecommerce/products" },
          { title: "Product Grid", href: "/app/ecommerce/products/grid" },
          { title: "Product Details", href: "/app/ecommerce/products/details" },
          { title: "Add Product", href: "/app/ecommerce/products/new" },
          { title: "Order List", href: "/app/ecommerce/orders" },
          { title: "Order Details", href: "/app/ecommerce/orders/details" },
          { title: "Customers", href: "/app/ecommerce/customers" },
          { title: "Customer Details", href: "/app/ecommerce/customers/details" },
          { title: "Shopping Cart", href: "/app/ecommerce/cart" },
          { title: "Checkout", href: "/app/ecommerce/checkout" },
          { title: "Billing", href: "/app/ecommerce/billing" },
          { title: "Invoice", href: "/app/ecommerce/invoice" },
        ],
      },
      {
        title: "Social",
        href: "/app/social",
        icon: Share2,
        children: [
          { title: "Activity Log", href: "/app/social/activity-log" },
          { title: "Notifications", href: "/app/social/notifications" },
        ],
      },
    ],
  },
  {
    label: "Pages",
    items: [
      { title: "Starter", href: "/pages/starter", icon: FileText },
      { title: "Landing", href: "/pages/landing", icon: Rocket },
      {
        title: "Authentication",
        href: "/auth",
        icon: Lock,
        children: [
          { title: "Login", href: "/auth/login" },
          { title: "Register", href: "/auth/register" },
          { title: "Forgot Password", href: "/auth/forgot-password" },
          { title: "Confirm Mail", href: "/auth/confirm-mail" },
          { title: "Reset Password", href: "/auth/reset-password" },
          { title: "Lock Screen", href: "/auth/lock-screen" },
        ],
      },
      {
        title: "User",
        href: "/pages/user",
        icon: User,
        children: [
          { title: "Profile", href: "/pages/user/profile" },
          { title: "Settings", href: "/pages/user/settings" },
        ],
      },
      {
        title: "FAQ",
        href: "/pages/faq",
        icon: HelpCircle,
        children: [
          { title: "FAQ Basic", href: "/pages/faq" },
          { title: "FAQ Alt", href: "/pages/faq/alt" },
          { title: "FAQ Accordion", href: "/pages/faq/accordion" },
        ],
      },
    ],
  },
  {
    label: "Modules",
    items: [
      {
        title: "Forms",
        href: "/modules/forms",
        icon: FormInput,
        children: [
          { title: "Basic", href: "/modules/forms/basic" },
          { title: "Advance", href: "/modules/forms/advance" },
          { title: "Floating Labels", href: "/modules/forms/floating-labels" },
          { title: "Wizard", href: "/modules/forms/wizard" },
          { title: "Validation", href: "/modules/forms/validation" },
        ],
      },
      {
        title: "Tables",
        href: "/modules/tables",
        icon: Table,
        children: [
          { title: "Basic Tables", href: "/modules/tables/basic" },
          { title: "Advance Tables", href: "/modules/tables/advance" },
          { title: "Bulk Select", href: "/modules/tables/bulk-select" },
        ],
      },
      {
        title: "Charts",
        href: "/modules/charts/recharts",
        icon: PieChart,
      },
      { title: "Maps", href: "/modules/maps", icon: Map },
    ],
  },
];
