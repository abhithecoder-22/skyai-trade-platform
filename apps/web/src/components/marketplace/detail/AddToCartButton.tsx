"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import { Button } from "@/components/auth/shared";
import type { Product } from "@/models";

export function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleClick = () => {
    const result = addItem({
      productId: product.id,
      title: product.title,
      price: product.price,
      currency: product.currency,
      originCountry: product.originCountry,
      hsCode: product.hsCode,
      sellerId: product.sellerId,
    });
    setMessage(
      result.ok
        ? { type: "success", text: "Added to cart." }
        : { type: "error", text: result.error ?? "Couldn't add to cart." }
    );
  };

  return (
    <div className="space-y-2">
      <Button variant="secondary" className="w-full" onClick={handleClick}>
        Add to cart
      </Button>
      {message && (
        <p className={message.type === "success" ? "text-sm text-emerald-600" : "text-sm text-red-600"}>
          {message.text}
          {message.type === "success" && (
            <>
              {" "}
              <Link href="/cart" className="font-medium underline">
                View cart
              </Link>
            </>
          )}
        </p>
      )}
    </div>
  );
}
