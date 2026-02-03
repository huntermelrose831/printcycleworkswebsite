"use client";

import Link from "next/link";
import { useCart } from "../../lib/cart";

export default function CartPage() {
  const { cart, removeFromCart, clearCart, cartTotal } = useCart();

  if (cart.length === 0) {
    return (
      <div className="section">
        <div className="container-narrow" style={{ textAlign: "center" }}>
          <h1 className="section-title">Your Cart is Empty</h1>
          <p
            style={{
              fontSize: "1.125rem",
              color: "var(--color-gray-600)",
              marginBottom: "var(--spacing-lg)",
            }}
          >
            Add some beautiful 3D prints to your cart!
          </p>
          <Link href="/store" className="btn btn-primary">
            Browse Store
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <section className="section">
        <div className="container-narrow">
          <h1 className="section-title">Shopping Cart</h1>

          <div style={{ marginBottom: "var(--spacing-xl)" }}>
            {cart.map((item) => (
              <div
                key={item.cartId}
                style={{
                  display: "grid",
                  gridTemplateColumns: "100px 1fr auto",
                  gap: "var(--spacing-md)",
                  padding: "var(--spacing-md)",
                  background: "var(--color-white)",
                  borderRadius: "var(--radius-lg)",
                  boxShadow: "var(--shadow-sm)",
                  marginBottom: "var(--spacing-md)",
                  alignItems: "center",
                }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  style={{
                    width: "100px",
                    height: "100px",
                    objectFit: "cover",
                    borderRadius: "var(--radius-md)",
                  }}
                />
                <div>
                  <h3
                    style={{
                      fontWeight: 600,
                      marginBottom: "var(--spacing-xs)",
                    }}
                  >
                    {item.name}
                  </h3>
                  <p
                    style={{
                      color: "var(--color-gray-600)",
                      fontSize: "0.875rem",
                    }}
                  >
                    {item.description}
                  </p>
                  <p
                    style={{
                      fontWeight: 600,
                      color: "var(--color-primary)",
                      marginTop: "var(--spacing-xs)",
                    }}
                  >
                    ${(item.price / 100).toFixed(2)}
                  </p>
                </div>
                <button
                  onClick={() => removeFromCart(item.cartId)}
                  className="btn btn-secondary"
                  style={{ padding: "0.5rem 1rem" }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* Cart Summary */}
          <div
            style={{
              background: "var(--color-gray-50)",
              padding: "var(--spacing-lg)",
              borderRadius: "var(--radius-xl)",
              marginBottom: "var(--spacing-md)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "var(--spacing-md)",
              }}
            >
              <span style={{ fontSize: "1.125rem", fontWeight: 600 }}>
                Items: {cart.length}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                paddingTop: "var(--spacing-md)",
                borderTop: "2px solid var(--color-gray-300)",
              }}
            >
              <span style={{ fontSize: "1.5rem", fontWeight: 700 }}>
                Total:
              </span>
              <span
                style={{
                  fontSize: "1.5rem",
                  fontWeight: 700,
                  color: "var(--color-primary)",
                }}
              >
                ${(cartTotal / 100).toFixed(2)}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div
            style={{
              display: "flex",
              gap: "var(--spacing-sm)",
              flexDirection: "column",
            }}
          >
            <button className="btn btn-primary btn-block">
              Proceed to Checkout
            </button>
            <button onClick={clearCart} className="btn btn-secondary btn-block">
              Clear Cart
            </button>
            <Link
              href="/store"
              className="btn btn-outline btn-block"
              style={{ textAlign: "center" }}
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <p>&copy; 2026 PrintCycleWorks. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
