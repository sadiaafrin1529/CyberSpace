"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { useGetShopProductsQuery, type ShopQueryArgs } from "@/redux/fetchers/product/productApi";
import { FadeUp } from "@/components/Motion";
import ProductCard from "./ProductCard";
import ProductCardSkeleton from "./ProductCardSkeleton";

const LABELS: Record<Locale, { title: string; subtitle: string; prev: string; next: string }> = {
  en: {
    title: "Featured Products",
    subtitle: "Explore our latest IT products and solutions.",
    prev: "Previous products",
    next: "Next products",
  },
  az: {
    title: "Seçilmiş məhsullar",
    subtitle: "Ən yeni İT məhsulları və həlləri ilə tanış olun.",
    prev: "Əvvəlki məhsullar",
    next: "Növbəti məhsullar",
  },
  ru: {
    title: "Избранные товары",
    subtitle: "Ознакомьтесь с нашими новейшими IT-продуктами и решениями.",
    prev: "Предыдущие товары",
    next: "Следующие товары",
  },
};

/** Pointer travel (px) after which a mouse press counts as a drag instead of a click. */
const DRAG_THRESHOLD = 6;

/** How many of the newest products are shown while no product is selected. */
const FALLBACK_LIMIT = 12;

/**
 * Homepage carousel of the admin-selected products, loaded through the shop API.
 * Shows the newest products while nothing is selected.
 */
export default function FeaturedProductsSlider({ lang }: { lang: Locale }) {
  const L = LABELS[lang];
  const query: ShopQueryArgs = {
    category: [],
    brand: [],
    q: "",
    minPrice: null,
    maxPrice: null,
    sort: "relevance",
    page: 1,
    limit: FALLBACK_LIMIT,
    lang: lang.toUpperCase() as "EN" | "AZ" | "RU",
  };
  const selected = useGetShopProductsQuery({ ...query, featured: true, limit: 60 });
  const noneSelected = selected.data?.items.length === 0;
  const latest = useGetShopProductsQuery(query, { skip: !noneSelected });
  const { data, isLoading, isError } = noneSelected ? latest : selected;
  const products = data?.items ?? [];

  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, moved: false, startX: 0, startScroll: 0 });
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [edges, setEdges] = useState({ prev: false, next: false });

  const updateEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const prev = el.scrollLeft > 2;
    const next = el.scrollLeft < el.scrollWidth - el.clientWidth - 2;
    setEdges((e) => (e.prev === prev && e.next === next ? e : { prev, next }));
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateEdges();
    const observer = new ResizeObserver(updateEdges);
    observer.observe(el);
    return () => observer.disconnect();
  }, [products.length, updateEdges]);

  useEffect(() => () => clearTimeout(settle.current), []);

  /** Distance between the left edges of two neighbouring slides. */
  const stride = (el: HTMLDivElement) => {
    const [a, b] = el.children as unknown as HTMLElement[];
    return b ? b.offsetLeft - a.offsetLeft : el.clientWidth;
  };

  function page(direction: 1 | -1) {
    const el = trackRef.current;
    if (!el) return;
    const step = stride(el);
    const perPage = Math.max(1, Math.floor((el.clientWidth + 1) / step));
    const index = Math.round(el.scrollLeft / step) + direction * perPage;
    el.scrollTo({ left: index * step, behavior: "smooth" });
  }

  // Touch and trackpads scroll natively; only the mouse needs drag handling.
  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startScroll: e.currentTarget.scrollLeft,
    };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d.active) return;
    // The button was released outside the track before the drag started.
    if (!(e.buttons & 1)) return endDrag(e);
    const dx = e.clientX - d.startX;
    const el = e.currentTarget;
    if (!d.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      d.moved = true;
      clearTimeout(settle.current);
      el.setPointerCapture(e.pointerId);
      el.classList.add("is-dragging");
    }
    el.scrollLeft = d.startScroll - dx;
  }

  function endDrag(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    if (!d.moved) return;
    const el = e.currentTarget;
    const step = stride(el);
    const dx = e.clientX - d.startX;
    // A clear drag moves on to the next card in that direction; a tiny one snaps back.
    const round = Math.abs(dx) < step * 0.15 ? Math.round : dx < 0 ? Math.ceil : Math.floor;
    el.scrollTo({ left: round(el.scrollLeft / step) * step, behavior: "smooth" });
    // Scroll snapping stays off until the glide ends, otherwise the track would jump.
    settle.current = setTimeout(() => el.classList.remove("is-dragging"), 500);
  }

  // No products at all (or the API is unavailable): leave no empty block on the homepage.
  if (isError || (!isLoading && products.length === 0)) return null;

  const scrollable = edges.prev || edges.next;

  return (
    <section className="fslider" aria-labelledby="featured-products-title">
      <div className="container">
        <FadeUp className="cats-head">
          <div>
            <h2 id="featured-products-title" className="cats-title">
              {L.title}
            </h2>
            <p className="cats-subtitle">{L.subtitle}</p>
          </div>
          {scrollable && (
            <div className="fslider__nav">
              <button
                type="button"
                className="fslider__arrow"
                onClick={() => page(-1)}
                disabled={!edges.prev}
                aria-label={L.prev}
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="fslider__arrow"
                onClick={() => page(1)}
                disabled={!edges.next}
                aria-label={L.next}
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          )}
        </FadeUp>

        <div
          ref={trackRef}
          className="fslider__track"
          onScroll={updateEdges}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onDragStart={(e) => e.preventDefault()}
          onClickCapture={(e) => {
            // Releasing a drag over a card must not open it.
            if (!drag.current.moved) return;
            drag.current.moved = false;
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {isLoading
            ? Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="fslider__slide">
                  <ProductCardSkeleton />
                </div>
              ))
            : products.map((p) => (
                <div key={p.id} className="fslider__slide">
                  <ProductCard product={p} />
                </div>
              ))}
        </div>
      </div>
    </section>
  );
}
