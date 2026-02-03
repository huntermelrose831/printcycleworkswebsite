"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "../../../lib/cart";
import { useState } from "react";

const PRODUCTS = {
  rose: {
    id: "rose",
    name: "Rose Portrait",
    description:
      "Elegant 3D printed portrait featuring Rose. This piece captures stunning detail and depth through multiple layers of precisely printed filament. Each layer creates subtle shadows and highlights that bring the portrait to life.",
    price: 2500,
    image: "/Rose.jpeg",
    details: [
      "Hand-edited HueForge design",
      "Multi-layer 3D printing",
      "Size: 8x10 inches",
      "Ready to frame",
      "Ships within 3 business days",
    ],
  },
  redtree: {
    id: "redtree",
    name: "Red Tree",
    description:
      "Vibrant autumn tree scene with rich red and orange colors. The layered printing technique creates amazing depth, making the branches appear to pop off the canvas. A stunning piece that captures the beauty of fall.",
    price: 2500,
    image: "/redtree.jpeg",
    details: [
      "Hand-edited HueForge design",
      "Multi-layer 3D printing",
      "Size: 8x10 inches",
      "Ready to frame",
      "Ships within 3 business days",
    ],
  },
  marco: {
    id: "marco",
    name: "Marco Portrait",
    description:
      "Professional 3D printed portrait of Marco with incredible depth and detail. The multi-layer technique brings out facial features and creates natural shadows, resulting in a lifelike three-dimensional effect.",
    price: 2500,
    image: "/Marco.jpeg",
    details: [
      "Hand-edited HueForge design",
      "Multi-layer 3D printing",
      "Size: 8x10 inches",
      "Ready to frame",
      "Ships within 3 business days",
    ],
  },
  lion: {
    id: "lion",
    name: "Majestic Lion",
    description:
      "Powerful lion portrait with incredible detail. The layered printing captures the texture of the mane and the intensity in the eyes. Each layer adds depth that makes this majestic creature appear almost alive.",
    price: 2500,
    image: "/lion.jpeg",
    details: [
      "Hand-edited HueForge design",
      "Multi-layer 3D printing",
      "Size: 8x10 inches",
      "Ready to frame",
      "Ships within 3 business days",
    ],
  },
  lilia: {
    id: "lilia",
    name: "Lilia Portrait",
    description:
      "Beautiful 3D printed portrait of Lilia with remarkable depth and detail. The multi-layer printing technique creates subtle shadows and highlights that enhance facial features and bring personality to life.",
    price: 2500,
    image: "/Lilia.jpeg",
    details: [
      "Hand-edited HueForge design",
      "Multi-layer 3D printing",
      "Size: 8x10 inches",
      "Ready to frame",
      "Ships within 3 business days",
    ],
  },
  lighthouse: {
    id: "lighthouse",
    name: "Lighthouse Scene",
    description:
      "Stunning coastal lighthouse with layered depth that creates a true three-dimensional scene. The sky, water, and lighthouse are printed in separate layers, creating amazing visual depth and a beautiful seascape.",
    price: 2500,
    image: "/lighthouse.jpeg",
    details: [
      "Hand-edited HueForge design",
      "Multi-layer 3D printing",
      "Size: 8x10 inches",
      "Ready to frame",
      "Ships within 3 business days",
    ],
  },
};

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const [message, setMessage] = useState("");

  const product = PRODUCTS[params.id];

  if (!product) {
    return (
      <div className="section">
        <div className="container-narrow" style={{ textAlign: "center" }}>
          <h1 className="section-title">Product Not Found</h1>
          <Link href="/store" className="btn btn-primary">
            Back to Store
          </Link>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product);
    setMessage("Added to cart!");
    setTimeout(() => setMessage(""), 3000);
  };

  return (
    <>
      {message && (
        <div
          style={{
            position: "fixed",
            top: "calc(var(--nav-height) + 1rem)",
            right: "1rem",
            background: "var(--color-success)",
            color: "white",
            padding: "1rem 1.5rem",
            borderRadius: "var(--radius-lg)",
            boxShadow: "var(--shadow-lg)",
            zIndex: 1000,
          }}
        >
          {message}
        </div>
      )}

      <section className="section">
        <div className="container">
          <Link
            href="/store"
            className="nav-link"
            style={{
              display: "inline-block",
              marginBottom: "var(--spacing-lg)",
            }}
          >
            ← Back to Store
          </Link>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "var(--spacing-xl)",
              alignItems: "start",
            }}
            className="product-detail-grid"
          >
            {/* Product Image */}
            <div>
              <img
                src={product.image}
                alt={product.name}
                style={{
                  width: "100%",
                  borderRadius: "var(--radius-xl)",
                  boxShadow: "var(--shadow-lg)",
                }}
              />
            </div>

            {/* Product Info */}
            <div>
              <h1
                style={{
                  fontSize: "2.5rem",
                  fontWeight: 700,
                  marginBottom: "var(--spacing-sm)",
                }}
              >
                {product.name}
              </h1>
              <div
                style={{
                  fontSize: "2rem",
                  fontWeight: 700,
                  color: "var(--color-primary)",
                  marginBottom: "var(--spacing-lg)",
                }}
              >
                ${(product.price / 100).toFixed(2)}
              </div>

              <p
                style={{
                  fontSize: "1.125rem",
                  lineHeight: 1.8,
                  color: "var(--color-gray-700)",
                  marginBottom: "var(--spacing-lg)",
                }}
              >
                {product.description}
              </p>

              <div style={{ marginBottom: "var(--spacing-lg)" }}>
                <h3
                  style={{
                    fontWeight: 600,
                    marginBottom: "var(--spacing-sm)",
                  }}
                >
                  Product Details:
                </h3>
                <ul
                  style={{
                    listStyle: "none",
                    padding: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: "var(--spacing-xs)",
                  }}
                >
                  {product.details.map((detail, index) => (
                    <li
                      key={index}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "var(--spacing-xs)",
                        color: "var(--color-gray-700)",
                      }}
                    >
                      <span style={{ color: "var(--color-success)" }}>✓</span>
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={handleAddToCart}
                className="btn btn-primary"
                style={{ width: "100%", fontSize: "1.125rem" }}
              >
                Add to Cart - ${(product.price / 100).toFixed(2)}
              </button>

              <div
                style={{
                  marginTop: "var(--spacing-lg)",
                  padding: "var(--spacing-md)",
                  background: "var(--color-gray-50)",
                  borderRadius: "var(--radius-lg)",
                }}
              >
                <p style={{ margin: 0, color: "var(--color-gray-700)" }}>
                  <strong>Note:</strong> Each print is made to order. Ships
                  within 3 business days.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <p>&copy; 2026 PrintCycleWorks. All rights reserved.</p>
        </div>
      </footer>

      <style jsx>{`
        @media (max-width: 768px) {
          .product-detail-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </>
  );
}
