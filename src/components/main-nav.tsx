'use client';

import { usePathname } from 'next/navigation';
import { Stethoscope, FileText, Hospital } from 'lucide-react';
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import Link from 'next/link';

const menuItems = [
  {
    href: '/symptom-checker',
    label: 'Symptom Checker',
    icon: Stethoscope,
  },
  {
    href: '/lab-report',
    label: 'Lab Report Explainer',
    icon: FileText,
  },
  {
    href: '/hospitals',
    label: 'Nearby Hospitals',
    icon: Hospital,
  },
];

export function MainNav() {
  const pathname = usePathname();

  return (
    <SidebarMenu>
      {menuItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname === item.href}
            tooltip={item.label}
          >
            <Link href={item.href}>
              <item.icon />
              <span>{item.label}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
