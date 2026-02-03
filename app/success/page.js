"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function SuccessPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrder() {
      if (!sessionId) {
        setError("No session ID provided");
        setLoading(false);
        return;
      }

      try {
        // Fetch order by Stripe session ID
        const { data, error: fetchError } = await supabase
          .from("orders")
          .select("*")
          .eq("stripe_session_id", sessionId)
          .single();

        if (fetchError || !data) {
          throw new Error("Order not found");
        }

        setOrder(data);
      } catch (err) {
        console.error("Error fetching order:", err);
        setError("Could not load order details");
      } finally {
        setLoading(false);
      }
    }

    fetchOrder();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="success-page">
        <div className="container">
          <div className="loading-spinner">Loading...</div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="success-page">
        <div className="container">
          <div className="success-card">
            <div className="error-icon">⚠️</div>
            <h1>Something Went Wrong</h1>
            <p>{error || "Could not find your order"}</p>
            <Link href="/" className="btn btn-primary">
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="success-page">
      <div className="container">
        <div className="success-card">
          <div className="success-icon">✓</div>
          <h1>Order Confirmed!</h1>
          <p className="success-subtitle">
            Thank you for your order, {order.customer_name}!
          </p>

          <div className="order-info">
            <div className="info-row">
              <span className="info-label">Order ID:</span>
              <span className="info-value">
                {order.id.slice(0, 8).toUpperCase()}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">Email:</span>
              <span className="info-value">{order.customer_email}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Print Size:</span>
              <span className="info-value">{order.print_size}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Style:</span>
              <span className="info-value">
                {order.print_style.charAt(0).toUpperCase() +
                  order.print_style.slice(1)}
              </span>
            </div>
            <div className="info-row total">
              <span className="info-label">Total Paid:</span>
              <span className="info-value">
                ${(order.amount_cents / 100).toFixed(2)}
              </span>
            </div>
          </div>

          <div className="next-steps">
            <h2>What Happens Next?</h2>
            <ol>
              <li>
                <strong>Design Creation</strong>
                <p>Our artist will create your custom HueForge design</p>
              </li>
              <li>
                <strong>Preview Approval</strong>
                <p>You'll receive a preview email in 3-5 business days</p>
              </li>
              <li>
                <strong>Printing & Shipping</strong>
                <p>Once approved, we'll print and ship your artwork</p>
              </li>
            </ol>
          </div>

          <div className="confirmation-note">
            <p>
              📧 A confirmation email has been sent to{" "}
              <strong>{order.customer_email}</strong>
            </p>
            <p>
              Check your spam folder if you don't see it within a few minutes.
            </p>
          </div>

          <Link href="/" className="btn btn-primary">
            Return Home
          </Link>
        </div>
      </div>

      <style jsx>{`
        .success-page {
          min-height: 100vh;
          padding: 2rem 0;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
        }

        .success-card {
          background: var(--color-white);
          padding: 3rem 2rem;
          border-radius: var(--border-radius-lg);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          text-align: center;
          max-width: 600px;
          margin: 0 auto;
        }

        .success-icon {
          width: 80px;
          height: 80px;
          background: #10b981;
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 3rem;
          margin: 0 auto 1.5rem;
          animation: scaleIn 0.5s ease-out;
        }

        .error-icon {
          font-size: 4rem;
          margin-bottom: 1rem;
        }

        @keyframes scaleIn {
          from {
            transform: scale(0);
          }
          to {
            transform: scale(1);
          }
        }

        .success-card h1 {
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
          color: var(--color-gray-900);
        }

        .success-subtitle {
          font-size: 1.125rem;
          color: var(--color-gray-600);
          margin-bottom: 2rem;
        }

        .order-info {
          background: var(--color-gray-50);
          padding: 1.5rem;
          border-radius: var(--border-radius);
          margin: 2rem 0;
          text-align: left;
        }

        .info-row {
          display: flex;
          justify-content: space-between;
          padding: 0.75rem 0;
          border-bottom: 1px solid var(--color-gray-300);
        }

        .info-row:last-child {
          border-bottom: none;
        }

        .info-row.total {
          border-top: 2px solid var(--color-gray-400);
          margin-top: 0.5rem;
          padding-top: 1rem;
          font-weight: 700;
          font-size: 1.125rem;
        }

        .info-label {
          color: var(--color-gray-600);
          font-weight: 600;
        }

        .info-value {
          color: var(--color-gray-900);
        }

        .next-steps {
          text-align: left;
          margin: 2rem 0;
        }

        .next-steps h2 {
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: 1rem;
          text-align: center;
        }

        .next-steps ol {
          list-style: none;
          counter-reset: steps;
          padding: 0;
        }

        .next-steps li {
          counter-increment: steps;
          position: relative;
          padding-left: 3rem;
          margin-bottom: 1.5rem;
        }

        .next-steps li::before {
          content: counter(steps);
          position: absolute;
          left: 0;
          top: 0;
          width: 2rem;
          height: 2rem;
          background: var(--color-primary);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
        }

        .next-steps strong {
          display: block;
          margin-bottom: 0.25rem;
          color: var(--color-gray-900);
        }

        .next-steps p {
          color: var(--color-gray-600);
          margin: 0;
          font-size: 0.875rem;
        }

        .confirmation-note {
          background: #dbeafe;
          border: 1px solid #93c5fd;
          padding: 1rem;
          border-radius: var(--border-radius);
          margin: 2rem 0;
          font-size: 0.875rem;
        }

        .confirmation-note p {
          margin: 0.5rem 0;
        }

        .loading-spinner {
          text-align: center;
          padding: 4rem 0;
          font-size: 1.25rem;
          color: white;
        }

        @media (max-width: 768px) {
          .success-card {
            padding: 2rem 1.5rem;
          }

          .success-card h1 {
            font-size: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
}
