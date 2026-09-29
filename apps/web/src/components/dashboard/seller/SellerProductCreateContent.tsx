"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { DashboardShell } from "@/components/dashboard/shared";
import { ProductForm } from "./ProductForm";

export function SellerProductCreateContent() {
  const { user, isLoading: authLoading } = useAuth("SELLER");
  const router = useRouter();

  if (authLoading || !user) return null;

  return (
    <DashboardShell role="SELLER" userName={user.fullName} title="New listing">
      <ProductForm onDone={() => router.push("/dashboard/seller/products")} />
    </DashboardShell>
  );
}
