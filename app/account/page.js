"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AccountPage() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push("/auth");
      return;
    }

    setUser(session.user);
    await fetchOrders(session.user.email);
    setLoading(false);
  };

  const fetchOrders = async (email) => {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("customer_email", email)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setOrders(data);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  if (loading) {
    return (
      <div className="section">
        <div className="container text-center">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="container">
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "var(--spacing-xl)",
            }}
          >
            <div>
              <h1
                style={{
                  fontSize: "2rem",
                  fontWeight: "700",
                  marginBottom: "var(--spacing-xs)",
                }}
              >
                My Account
              </h1>
              <p style={{ color: "var(--color-gray-600)" }}>{user?.email}</p>
            </div>
            <button onClick={handleSignOut} className="btn btn-secondary">
              Sign Out
            </button>
          </div>

          <div style={{ marginBottom: "var(--spacing-xl)" }}>
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: "700",
                marginBottom: "var(--spacing-md)",
              }}
            >
              My Orders
            </h2>

            {orders.length === 0 ? (
              <div className="card">
                <div className="card-content text-center">
                  <p
                    style={{
                      color: "var(--color-gray-600)",
                      marginBottom: "var(--spacing-md)",
                    }}
                  >
                    You haven't placed any orders yet.
                  </p>
                  <Link href="/order" className="btn btn-primary">
                    Create Custom Order
                  </Link>
                  <Link
                    href="/store"
                    className="btn btn-outline"
                    style={{ marginLeft: "var(--spacing-sm)" }}
                  >
                    Browse Store
                  </Link>
                </div>
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "var(--spacing-md)",
                }}
              >
                {orders.map((order) => (
                  <div key={order.id} className="card">
                    <div className="card-content">
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          marginBottom: "var(--spacing-sm)",
                        }}
                      >
                        <div>
                          <strong style={{ fontSize: "1.125rem" }}>
                            Order #{order.id.slice(0, 8).toUpperCase()}
                          </strong>
                          <p
                            style={{
                              fontSize: "0.875rem",
                              color: "var(--color-gray-600)",
                            }}
                          >
                            {new Date(order.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <span
                          style={{
                            padding: "0.375rem 0.75rem",
                            borderRadius: "var(--radius-full)",
                            fontSize: "0.875rem",
                            fontWeight: "600",
                            background:
                              order.status === "delivered"
                                ? "var(--color-success)"
                                : "var(--color-primary)",
                            color: "white",
                          }}
                        >
                          {order.status.replace("_", " ")}
                        </span>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(2, 1fr)",
                          gap: "var(--spacing-sm)",
                          marginTop: "var(--spacing-md)",
                        }}
                      >
                        <div>
                          <p
                            style={{
                              fontSize: "0.875rem",
                              color: "var(--color-gray-600)",
                            }}
                          >
                            Style
                          </p>
                          <p style={{ fontWeight: "600" }}>
                            {order.print_style}
                          </p>
                        </div>
                        <div>
                          <p
                            style={{
                              fontSize: "0.875rem",
                              color: "var(--color-gray-600)",
                            }}
                          >
                            Size
                          </p>
                          <p style={{ fontWeight: "600" }}>
                            {order.print_size}
                          </p>
                        </div>
                        <div>
                          <p
                            style={{
                              fontSize: "0.875rem",
                              color: "var(--color-gray-600)",
                            }}
                          >
                            Total
                          </p>
                          <p
                            style={{
                              fontWeight: "700",
                              color: "var(--color-primary)",
                            }}
                          >
                            ${(order.amount_cents / 100).toFixed(2)}
                          </p>
                        </div>
                        {order.tracking_number && (
                          <div>
                            <p
                              style={{
                                fontSize: "0.875rem",
                                color: "var(--color-gray-600)",
                              }}
                            >
                              Tracking
                            </p>
                            <p style={{ fontWeight: "600" }}>
                              {order.tracking_number}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-content">
              <h3
                style={{
                  fontSize: "1.25rem",
                  fontWeight: "600",
                  marginBottom: "var(--spacing-md)",
                }}
              >
                Account Actions
              </h3>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "var(--spacing-sm)",
                }}
              >
                <Link
                  href="/order"
                  className="btn btn-outline"
                  style={{ textAlign: "left" }}
                >
                  Place New Order
                </Link>
                <Link
                  href="/store"
                  className="btn btn-outline"
                  style={{ textAlign: "left" }}
                >
                  Browse Store
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
