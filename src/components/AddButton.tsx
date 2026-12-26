"use client";

import { toggleCart, useCart } from "@/lib/cart";

export default function AddButton({ slug, name }: { slug: string; name: string }) {
  const on = useCart().includes(slug);
  return (
    <button type="button" className="add" aria-pressed={on} aria-label={`${name} 담기`} onClick={() => toggleCart(slug)}>
      {on ? "담았어" : "담기"}
    </button>
  );
}
