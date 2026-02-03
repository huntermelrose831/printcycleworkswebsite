"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "../../lib/cart";

// Store products
const PRODUCTS = [
  {
    id: "rose",
    name: "Rose Portrait",
    description: "Elegant 3D printed portrait with stunning detail",
    price: 2500,
    image: "/Rose.jpeg",
  },
  {
    id: "redtree",
    name: "Red Tree",
    description: "Vibrant autumn tree scene with rich colors",
    price: 2500,
    image: "/redtree.jpeg",
  },
  {
    id: "marco",
    name: "Marco Portrait",
    description: "Professional 3D printed portrait with depth",
    price: 2500,
    image: "/Marco.jpeg",
  },
  {
    id: "lion",
    name: "Majestic Lion",
    description: "Powerful lion portrait with incredible detail",
    price: 2500,
    image: "/lion.jpeg",
  },
  {
    id: "lilia",
    name: "Lilia Portrait",
    description: "Beautiful 3D printed portrait with depth and detail",
    price: 2500,
    image: "/Lilia.jpeg",
  },
  {
    id: "lighthouse",
    name: "Lighthouse Scene",
    description: "Stunning coastal lighthouse with layered depth",
    price: 2500,
    image: "/lighthouse.jpeg",
  },
];

export default function StorePage() {
  const { addToCart } = useCart();
  const [message, setMessage] = useState("");

  const handleAddToCart = (product) => {
    addToCart(product);
    setMessage(`Added ${product.name} to cart!`);
    setTimeout(() => setMessage(""), 3000);
  };

  return (
    <>
      {/* Header */}
      <section className="hero" style={{ minHeight: "300px" }}>
        <div className="hero-content">
          <h1 className="hero-title">Premade Print Store</h1>
          <p className="hero-subtitle">Ready-to-Ship 3D Printed Art Designs</p>
          <p className="hero-description">
            Browse our collection of premade HueForge designs. Order now and
            ship within 3 business days.
          </p>
        </div>
      </section>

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

      {/* Products Grid */}
      <section className="section">
        <div className="container">
          <div className="grid grid-3">
            {PRODUCTS.map((product) => (
              <div key={product.id} className="card">
                <Link href={`/store/${product.id}`}>
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="card-image"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        cursor: "pointer",
                      }}
                    />
                  ) : (
                    <div className="card-image">
                      <span>{product.name}</span>
                    </div>
                  )}
                </Link>
                <div className="card-content">
                  <h3 className="card-title">
                    <Link
                      href={`/store/${product.id}`}
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      {product.name}
                    </Link>
                  </h3>
                  <p className="card-description">{product.description}</p>
                  <div
                    className="card-price"
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: 700,
                      color: "var(--color-primary)",
                      marginBottom: "var(--spacing-sm)",
                    }}
                  >
                    ${(product.price / 100).toFixed(2)}
                  </div>
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="btn btn-primary"
                    style={{ width: "100%" }}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Custom Order CTA */}
      <section className="section-gray">
        <div className="container-narrow" style={{ textAlign: "center" }}>
          <h2 className="section-title">Want a Custom Design?</h2>
          <p
            style={{
              fontSize: "1.125rem",
              color: "var(--color-gray-600)",
              marginBottom: "var(--spacing-lg)",
            }}
          >
            Upload your own photo and we'll create a unique 3D print just for
            you.
          </p>
          <Link href="/order" className="btn btn-primary">
            Create Custom Order
          </Link>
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
