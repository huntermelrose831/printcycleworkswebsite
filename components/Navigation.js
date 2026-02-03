"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { useRouter } from "next/navigation";
import { useCart } from "../lib/cart";

export default function Navigation() {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { cartCount } = useCart();
  const router = useRouter();

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
    setMenuOpen(false);
  };

  return (
    <nav className="nav">
      <div className="nav-container">
        <Link href="/" className="nav-logo">
          PrintCycleWorks
        </Link>

        <button
          className="nav-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`nav-menu ${menuOpen ? "active" : ""}`}>
          <Link
            href="/store"
            className="nav-link"
            onClick={() => setMenuOpen(false)}
          >
            Store
          </Link>
          <Link
            href="/order"
            className="nav-link"
            onClick={() => setMenuOpen(false)}
          >
            Custom Order
          </Link>
          <Link
            href="/cart"
            className="nav-link"
            onClick={() => setMenuOpen(false)}
            style={{ position: "relative" }}
          >
            Cart
            {cartCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-5px",
                  right: "-10px",
                  background: "var(--color-secondary)",
                  color: "white",
                  borderRadius: "50%",
                  width: "20px",
                  height: "20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.75rem",
                  fontWeight: "bold",
                }}
              >
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <>
              <Link
                href="/account"
                className="nav-link"
                onClick={() => setMenuOpen(false)}
              >
                My Account
              </Link>
              <button onClick={handleSignOut} className="nav-link nav-button">
                Sign Out
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className="nav-link nav-cta"
              onClick={() => setMenuOpen(false)}
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
