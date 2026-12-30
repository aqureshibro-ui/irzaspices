"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Badge,
  Button,
  Divider,
  Icon,
  Roll,
  Row,
  Stage,
  Text,
  Toast,
  Window,
  type Layout,
} from "./kit";
import "./kit/stageshow.css";
import "./order-demo.css";

// The store's own ordering flow, shown rather than described. The window is the
// IRZA shop; the cart drawer comes over its right column and leaves again once
// the order lands. Every control is real: add a spice, open the cart, place the
// order — the same buttons a visitor would press on the shop page.

type Product = { slug: string; name: string; price: string; note: string };

const PRODUCTS: Product[] = [
  { slug: "garam-masala", name: "Garam Masala", price: "PKR 490", note: "Blend of 9 · fine grind" },
  { slug: "turmeric-powder", name: "Turmeric Powder", price: "PKR 390", note: "Punjab · fine grind" },
  { slug: "black-pepper", name: "Black Pepper", price: "PKR 590", note: "Sindh · coarse grind" },
];

// The row below the crop: places further down the same shelf
const SHELF = ["red-chilli-powder", "coriander-powder", "cumin-powder"];

type S = {
  /** The garam masala tile is in the cart */
  added: boolean;
  /** The cart drawer is open */
  cart: boolean;
  count: number;
  /** The order's progress, carried by the one button */
  order: "idle" | "placing" | "placed";
  toast: boolean;
};

const initial: S = { added: false, cart: false, count: 0, order: "idle", toast: false };

const ORDER_LABEL = { idle: "Place order", placing: "Placing order", placed: "Order placed" } as const;

/** Enter or Space on a role="button" span, so the demo works from the keyboard. */
function activate(run: () => void) {
  return (e: { key: string; preventDefault: () => void }) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      run();
    }
  };
}

function Shop({
  s,
  layout,
  onAdd,
  onCart,
}: {
  s: S;
  layout: Layout;
  onAdd: () => void;
  onCart: () => void;
}) {
  const products = layout === "compact" ? PRODUCTS.slice(0, 2) : PRODUCTS;
  const shelf = layout === "compact" ? SHELF.slice(0, 2) : SHELF;
  return (
    <div className="od-shop">
      <div className="od-head">
        <div>
          <Text className="od-title">Shop all</Text>
          <Text className="od-sub">Eight spices, ground this week</Text>
        </div>
        <div
          className="od-cart"
          role="button"
          tabIndex={0}
          aria-label="Open cart"
          aria-expanded={s.cart}
          onClick={onCart}
          onKeyDown={activate(onCart)}
        >
          <Text className="od-cart__label">Cart</Text>
          <span className="od-count">
            <Roll align="start">{String(s.count)}</Roll>
          </span>
        </div>
      </div>

      <div className="od-grid">
        {products.map((p) => (
          <article className="od-tile" key={p.slug}>
            <div className="od-shot">
              <Image
                src={`/products/${p.slug}-studio.jpg`}
                alt={p.name}
                width={240}
                height={240}
                sizes="180px"
                className="od-img"
              />
            </div>
            <div className="od-tile__row">
              <Text className="od-name">{p.name}</Text>
              <Text className="od-price">{p.price}</Text>
            </div>
            <Text className="od-note">{p.note}</Text>
            {p.slug === "garam-masala" ? (
              <Button
                size="small"
                variant={s.added ? "secondary" : "primary"}
                className="od-add"
                tabIndex={0}
                aria-label={s.added ? "Garam Masala is in the cart" : "Add Garam Masala to the cart"}
                onClick={onAdd}
                onKeyDown={activate(onAdd)}
              >
                {s.added ? "In cart" : "Add"}
              </Button>
            ) : null}
          </article>
        ))}
        {/* The next shelf down, cut by the window's foot: photos only, no words
            to slice */}
        {shelf.map((slug) => (
          <article className="od-tile" key={slug} aria-hidden>
            <div className="od-shot">
              <Image
                src={`/products/${slug}-studio.jpg`}
                alt={slug.replace(/-/g, " ")}
                width={240}
                height={240}
                sizes="180px"
                className="od-img"
              />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function OrderDemo() {
  const [s, setS] = useState<S>(initial);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const add = () => setS((p) => (p.added ? p : { ...p, added: true, count: 1 }));
  const openCart = () => setS((p) => ({ ...p, cart: true }));
  const place = () => {
    if (s.order !== "idle") return;
    setS((p) => ({ ...p, order: "placing" }));
    later(800, () => setS((p) => ({ ...p, order: "placed" })));
    later(1400, () => setS((p) => ({ ...p, cart: false, toast: true })));
    later(2100, () => setS((p) => ({ ...p, added: false, count: 0 })));
    later(3400, () => setS((p) => ({ ...p, toast: false })));
    later(3900, () => setS((p) => ({ ...p, order: "idle" })));
  };

  return (
    <Stage<S>
      width={720}
      height={470}
      compact={{ below: 620, width: 358, height: 430 }}
      initial={initial}
      accent="#1e4d3b"
      className="od"
      tokens={{ "--ss-font": "var(--font-sans)" }}
    >
      {(state, _rect, layout) => (
        <>
          <Window
            url="irza.pk/shop"
            urlShape="pill"
            className="od-window"
            body={{ className: "od-body" }}
          >
            <Shop s={state} layout={layout} onAdd={add} onCart={openCart} />

            <aside
              className="od-drawer"
              data-open={state.cart || undefined}
              aria-hidden={!state.cart}
              inert={!state.cart}
            >
              <div className="od-drawer__head">
                <Text className="od-drawer__title">Your cart</Text>
                <span className="od-drawer__close" aria-hidden>
                  <Icon name="close" size={13} stroke={1.8} />
                </span>
              </div>

              <Row
                pad={0}
                className="od-line"
                lead={
                  <span className="od-thumb">
                    <Image
                      src="/products/garam-masala-studio.jpg"
                      alt="Garam Masala"
                      width={68}
                      height={68}
                      sizes="34px"
                      className="od-img"
                    />
                  </span>
                }
                title={<Text className="od-item">Garam Masala</Text>}
                subtitle={<Text className="od-item__sub">250g pouch</Text>}
                meta={<Text className="od-item__sub">1</Text>}
              />

              <Divider />

              <div className="od-line-2">
                <Text className="od-muted">Delivery</Text>
                <Text className="od-muted">Free</Text>
              </div>
              <div className="od-total">
                <Text className="od-total__label">Total</Text>
                <span className="od-amount">
                  <Text className="od-amount__cur">PKR</Text>
                  <Text className="od-amount__val">490</Text>
                </span>
              </div>

              <div className="od-pay">
                <Badge tone="neutral" dot>
                  Cash on delivery
                </Badge>
                <Text className="od-item__sub">Pay the rider at your door</Text>
              </div>

              <Button
                variant="primary"
                size="large"
                className="od-place"
                tabIndex={0}
                onClick={place}
                onKeyDown={activate(place)}
              >
                {ORDER_LABEL[state.order]}
              </Button>
            </aside>
          </Window>

          <Toast show={state.toast} className="od-toast">
            Order placed · arriving in 2–4 days
          </Toast>
        </>
      )}
    </Stage>
  );
}

export default OrderDemo;
