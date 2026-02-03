"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AuthPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setMessage("");

      let result;
      if (isSignUp) {
        result = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/account`,
          },
        });
        if (result.error) throw result.error;
        setMessage("Check your email for the confirmation link!");
      } else {
        result = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (result.error) throw result.error;
        router.push("/account");
      }
    } catch (error) {
      setMessage(error.message || "Error with authentication");
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthSignIn = async () => {
    try {
      setLoading(true);
      setMessage("");

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/account`,
        },
      });

      if (error) throw error;
    } catch (error) {
      setMessage(error.message || "Error signing in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section">
      <div className="container-narrow">
        <div style={{ maxWidth: "400px", margin: "0 auto" }}>
          <h1 className="section-title">
            {isSignUp ? "Create Account" : "Sign In"}
          </h1>
          <p
            className="text-center mb-4"
            style={{ color: "var(--color-gray-600)" }}
          >
            {isSignUp
              ? "Create an account to track orders and save preferences"
              : "Sign in to track your orders and save your preferences"}
          </p>

          {message && (
            <div
              style={{
                padding: "var(--spacing-sm)",
                background: message.includes("Check your email")
                  ? "var(--color-success-light)"
                  : "var(--color-gray-100)",
                borderRadius: "var(--radius-lg)",
                marginBottom: "var(--spacing-md)",
                textAlign: "center",
                color: message.includes("Check your email")
                  ? "var(--color-success-dark)"
                  : "inherit",
              }}
            >
              {message}
            </div>
          )}

          {/* Email/Password Form */}
          <form
            onSubmit={handleEmailAuth}
            style={{ marginBottom: "var(--spacing-lg)" }}
          >
            <div style={{ marginBottom: "var(--spacing-md)" }}>
              <label
                htmlFor="email"
                style={{
                  display: "block",
                  marginBottom: "var(--spacing-xs)",
                  fontWeight: 500,
                }}
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                style={{
                  width: "100%",
                  padding: "var(--spacing-sm)",
                  border: "1px solid var(--color-gray-300)",
                  borderRadius: "var(--radius-md)",
                  fontSize: "1rem",
                }}
              />
            </div>

            <div style={{ marginBottom: "var(--spacing-md)" }}>
              <label
                htmlFor="password"
                style={{
                  display: "block",
                  marginBottom: "var(--spacing-xs)",
                  fontWeight: 500,
                }}
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder={
                  isSignUp ? "At least 6 characters" : "Enter your password"
                }
                minLength={6}
                style={{
                  width: "100%",
                  padding: "var(--spacing-sm)",
                  border: "1px solid var(--color-gray-300)",
                  borderRadius: "var(--radius-md)",
                  fontSize: "1rem",
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: "100%", marginBottom: "var(--spacing-sm)" }}
            >
              {loading ? "Loading..." : isSignUp ? "Create Account" : "Sign In"}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setMessage("");
              }}
              className="btn btn-text"
              style={{ width: "100%", fontSize: "0.875rem" }}
            >
              {isSignUp
                ? "Already have an account? Sign in"
                : "Don't have an account? Sign up"}
            </button>
          </form>

          {/* Divider */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--spacing-sm)",
              marginBottom: "var(--spacing-md)",
            }}
          >
            <div
              style={{
                flex: 1,
                height: "1px",
                background: "var(--color-gray-300)",
              }}
            />
            <span
              style={{ color: "var(--color-gray-600)", fontSize: "0.875rem" }}
            >
              or
            </span>
            <div
              style={{
                flex: 1,
                height: "1px",
                background: "var(--color-gray-300)",
              }}
            />
          </div>

          {/* Google OAuth */}
          <button
            onClick={handleOAuthSignIn}
            disabled={loading}
            className="btn btn-secondary"
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "var(--spacing-sm)",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </button>

          <p
            className="text-center mt-4"
            style={{ fontSize: "0.875rem", color: "var(--color-gray-600)" }}
          >
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>

          <div className="text-center mt-4">
            <Link
              href="/"
              className="nav-link"
              style={{ display: "inline-block" }}
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
