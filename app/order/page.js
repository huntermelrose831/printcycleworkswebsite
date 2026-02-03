"use client";

import { useState, useRef } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

const PRINT_SIZES = [
  { id: "8x10", label: '8" × 10"', price: 2900 },
  { id: "11x14", label: '11" × 14"', price: 3900 },
  { id: "16x20", label: '16" × 20"', price: 5900 },
];

const PRINT_STYLES = [
  {
    id: "realistic",
    label: "Realistic",
    description: "Full detail with natural colors (3-4 layers)",
  },
  {
    id: "artistic",
    label: "Artistic",
    description: "Bold, high-contrast style (2-3 layers)",
  },
  {
    id: "monochrome",
    label: "Monochrome",
    description: "Grayscale or single color gradient",
  },
];

const COLOR_PREFERENCES = [
  { id: "none", label: "Surprise Me", description: "Let the artist choose" },
  { id: "natural", label: "Natural", description: "True to original colors" },
  { id: "warm", label: "Warm Tones", description: "Reds, oranges, yellows" },
  { id: "cool", label: "Cool Tones", description: "Blues, greens, purples" },
  { id: "bold", label: "Bold Colors", description: "High contrast, vibrant" },
];

export default function OrderPage() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [printSize, setPrintSize] = useState(PRINT_SIZES[0].id);
  const [printStyle, setPrintStyle] = useState("realistic");
  const [colorPreference, setColorPreference] = useState("none");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [address, setAddress] = useState({
    line1: "",
    line2: "",
    city: "",
    state: "",
    zip: "",
    country: "US",
  });
  const [notes, setNotes] = useState("");

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be less than 5MB");
      return;
    }

    setPhotoFile(file);
    setError("");

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      const fakeEvent = { target: { files: [file] } };
      handleFileSelect(fakeEvent);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const validateStep = (stepNumber) => {
    setError("");

    switch (stepNumber) {
      case 1:
        if (!photoFile) {
          setError("Please upload a photo");
          return false;
        }
        return true;

      case 2:
        return true; // Style and size are always valid (have defaults)

      case 3:
        if (!customerName.trim()) {
          setError("Please enter your name");
          return false;
        }
        if (!customerEmail.trim() || !customerEmail.includes("@")) {
          setError("Please enter a valid email");
          return false;
        }
        if (
          !address.line1.trim() ||
          !address.city.trim() ||
          !address.state.trim() ||
          !address.zip.trim()
        ) {
          setError("Please complete all address fields");
          return false;
        }
        return true;

      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep(step + 1);
      window.scrollTo(0, 0);
    }
  };

  const prevStep = () => {
    setStep(step - 1);
    setError("");
    window.scrollTo(0, 0);
  };

  const uploadPhoto = async () => {
    if (!photoFile) return null;

    const fileExt = photoFile.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    const { data, error } = await supabase.storage
      .from("customer-uploads")
      .upload(filePath, photoFile);

    if (error) {
      console.error("Upload error:", error);
      throw new Error("Failed to upload photo");
    }

    return filePath;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateStep(3)) return;

    setLoading(true);
    setError("");

    try {
      // Upload photo to Supabase Storage
      const photoPath = await uploadPhoto();
      if (!photoPath) {
        throw new Error("Failed to upload photo");
      }

      // Get selected size price
      const selectedSize = PRINT_SIZES.find((s) => s.id === printSize);

      // Create order in database
      const { data: order, error: dbError } = await supabase
        .from("orders")
        .insert({
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone || null,
          photo_url: photoPath,
          photo_filename: photoFile.name,
          print_style: printStyle,
          print_size: printSize,
          color_preference: colorPreference,
          customer_notes: notes || null,
          amount_cents: selectedSize.price,
          currency: "usd",
          status: "pending_payment",
          shipping_address: address,
        })
        .select()
        .single();

      if (dbError) {
        console.error("Database error:", dbError);
        throw new Error("Failed to create order");
      }

      // Redirect to checkout
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          customerEmail: customerEmail,
          printSize: printSize,
          printStyle: printStyle,
          amount: selectedSize.price,
        }),
      });

      const { sessionId, error: checkoutError } = await response.json();

      if (checkoutError) {
        throw new Error(checkoutError);
      }

      // Load Stripe and redirect
      const stripe = await import("@stripe/stripe-js").then((m) =>
        m.loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY),
      );

      const stripeInstance = await stripe;
      await stripeInstance.redirectToCheckout({ sessionId });
    } catch (err) {
      console.error("Order error:", err);
      setError(err.message || "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const selectedSizeObj = PRINT_SIZES.find((s) => s.id === printSize);
  const totalPrice = selectedSizeObj ? selectedSizeObj.price / 100 : 0;

  return (
    <div className="order-page">
      <div className="container">
        <div className="order-header">
          <h1>Create Your Order</h1>
          <div className="order-steps">
            <div className={`order-step ${step >= 1 ? "active" : ""}`}>
              1. Photo
            </div>
            <div className={`order-step ${step >= 2 ? "active" : ""}`}>
              2. Style
            </div>
            <div className={`order-step ${step >= 3 ? "active" : ""}`}>
              3. Details
            </div>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Step 1: Upload Photo */}
          {step === 1 && (
            <div className="order-step-content">
              <h2>Upload Your Photo</h2>
              <p className="step-description">
                Choose a high-resolution photo for the best results. JPG, PNG,
                or HEIC accepted.
              </p>

              <div
                className="upload-area"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => fileInputRef.current?.click()}
              >
                {photoPreview ? (
                  <div className="upload-preview">
                    <img src={photoPreview} alt="Preview" />
                    <button
                      type="button"
                      className="upload-change-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPhotoFile(null);
                        setPhotoPreview("");
                      }}
                    >
                      Change Photo
                    </button>
                  </div>
                ) : (
                  <div className="upload-placeholder">
                    <svg
                      width="48"
                      height="48"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <p>Click or drag photo here</p>
                    <span>Max 5MB • JPG, PNG, HEIC</span>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  style={{ display: "none" }}
                />
              </div>

              <button
                type="button"
                onClick={nextStep}
                className="btn btn-primary btn-block"
              >
                Continue
              </button>
            </div>
          )}

          {/* Step 2: Select Style & Size */}
          {step === 2 && (
            <div className="order-step-content">
              <h2>Choose Your Style</h2>

              <div className="style-options">
                {PRINT_STYLES.map((style) => (
                  <label key={style.id} className="style-option">
                    <input
                      type="radio"
                      name="style"
                      value={style.id}
                      checked={printStyle === style.id}
                      onChange={(e) => setPrintStyle(e.target.value)}
                    />
                    <div className="style-option-content">
                      <strong>{style.label}</strong>
                      <span>{style.description}</span>
                    </div>
                  </label>
                ))}
              </div>

              <h3>Color Preference (Optional)</h3>
              <div className="color-options">
                {COLOR_PREFERENCES.map((pref) => (
                  <label key={pref.id} className="color-option">
                    <input
                      type="radio"
                      name="color"
                      value={pref.id}
                      checked={colorPreference === pref.id}
                      onChange={(e) => setColorPreference(e.target.value)}
                    />
                    <div className="color-option-content">
                      <strong>{pref.label}</strong>
                      <span>{pref.description}</span>
                    </div>
                  </label>
                ))}
              </div>

              <h3>Select Size</h3>
              <div className="size-options">
                {PRINT_SIZES.map((size) => (
                  <label key={size.id} className="size-option">
                    <input
                      type="radio"
                      name="size"
                      value={size.id}
                      checked={printSize === size.id}
                      onChange={(e) => setPrintSize(e.target.value)}
                    />
                    <div className="size-option-content">
                      <strong>{size.label}</strong>
                      <span>${(size.price / 100).toFixed(2)}</span>
                    </div>
                  </label>
                ))}
              </div>

              <div className="step-buttons">
                <button
                  type="button"
                  onClick={prevStep}
                  className="btn btn-secondary"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={nextStep}
                  className="btn btn-primary"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Customer Details */}
          {step === 3 && (
            <div className="order-step-content">
              <h2>Your Details</h2>

              <div className="form-group">
                <label htmlFor="name">Full Name *</label>
                <input
                  id="name"
                  type="text"
                  className="input-field"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input
                  id="email"
                  type="email"
                  className="input-field"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone (Optional)</label>
                <input
                  id="phone"
                  type="tel"
                  className="input-field"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>

              <h3>Shipping Address</h3>

              <div className="form-group">
                <label htmlFor="line1">Address Line 1 *</label>
                <input
                  id="line1"
                  type="text"
                  className="input-field"
                  value={address.line1}
                  onChange={(e) =>
                    setAddress({ ...address, line1: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="line2">Address Line 2</label>
                <input
                  id="line2"
                  type="text"
                  className="input-field"
                  value={address.line2}
                  onChange={(e) =>
                    setAddress({ ...address, line2: e.target.value })
                  }
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="city">City *</label>
                  <input
                    id="city"
                    type="text"
                    className="input-field"
                    value={address.city}
                    onChange={(e) =>
                      setAddress({ ...address, city: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="state">State *</label>
                  <input
                    id="state"
                    type="text"
                    className="input-field"
                    value={address.state}
                    onChange={(e) =>
                      setAddress({ ...address, state: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="zip">ZIP Code *</label>
                  <input
                    id="zip"
                    type="text"
                    className="input-field"
                    value={address.zip}
                    onChange={(e) =>
                      setAddress({ ...address, zip: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="country">Country</label>
                  <select
                    id="country"
                    className="input-field"
                    value={address.country}
                    onChange={(e) =>
                      setAddress({ ...address, country: e.target.value })
                    }
                  >
                    <option value="US">United States</option>
                    <option value="CA">Canada</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="notes">Special Notes (Optional)</label>
                <textarea
                  id="notes"
                  className="input-field"
                  rows="3"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any special requests or details..."
                />
              </div>

              <div className="order-summary">
                <h3>Order Summary</h3>
                <div className="summary-row">
                  <span>Print Size:</span>
                  <span>{selectedSizeObj?.label}</span>
                </div>
                <div className="summary-row">
                  <span>Style:</span>
                  <span>
                    {PRINT_STYLES.find((s) => s.id === printStyle)?.label}
                  </span>
                </div>
                <div className="summary-row total">
                  <span>Total:</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
              </div>

              <div className="step-buttons">
                <button
                  type="button"
                  onClick={prevStep}
                  className="btn btn-secondary"
                  disabled={loading}
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? "Processing..." : "Proceed to Payment"}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>

      <style jsx>{`
        .order-page {
          min-height: 100vh;
          padding: 2rem 0;
          background-color: var(--color-gray-50);
        }

        .order-header {
          margin-bottom: 2rem;
        }

        .order-header h1 {
          font-size: 2rem;
          font-weight: 700;
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .order-steps {
          display: flex;
          justify-content: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .order-step {
          padding: 0.5rem 1rem;
          background-color: var(--color-gray-300);
          border-radius: var(--border-radius);
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--color-gray-600);
        }

        .order-step.active {
          background-color: var(--color-primary);
          color: var(--color-white);
        }

        .order-step-content {
          background: var(--color-white);
          padding: 2rem;
          border-radius: var(--border-radius-lg);
          box-shadow: var(--shadow-sm);
        }

        .order-step-content h2 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .order-step-content h3 {
          font-size: 1.25rem;
          font-weight: 600;
          margin: 2rem 0 1rem;
        }

        .step-description {
          color: var(--color-gray-600);
          margin-bottom: 2rem;
        }

        .error-message {
          background-color: #fee;
          border: 1px solid #fcc;
          color: #c33;
          padding: 1rem;
          border-radius: var(--border-radius);
          margin-bottom: 1rem;
        }

        .upload-area {
          border: 2px dashed var(--color-gray-300);
          border-radius: var(--border-radius-lg);
          padding: 3rem 2rem;
          text-align: center;
          cursor: pointer;
          transition: border-color var(--transition-fast);
          margin-bottom: 2rem;
        }

        .upload-area:hover {
          border-color: var(--color-primary);
        }

        .upload-placeholder svg {
          color: var(--color-gray-400);
          margin-bottom: 1rem;
        }

        .upload-placeholder p {
          font-weight: 600;
          color: var(--color-gray-900);
          margin-bottom: 0.5rem;
        }

        .upload-placeholder span {
          font-size: 0.875rem;
          color: var(--color-gray-600);
        }

        .upload-preview {
          position: relative;
        }

        .upload-preview img {
          max-width: 100%;
          max-height: 400px;
          border-radius: var(--border-radius);
        }

        .upload-change-btn {
          margin-top: 1rem;
          padding: 0.5rem 1rem;
          background: var(--color-gray-900);
          color: var(--color-white);
          border: none;
          border-radius: var(--border-radius);
          cursor: pointer;
          font-weight: 600;
        }

        .style-options,
        .color-options,
        .size-options {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 2rem;
        }

        .style-option,
        .color-option,
        .size-option {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 1rem;
          border: 2px solid var(--color-gray-300);
          border-radius: var(--border-radius);
          cursor: pointer;
          transition: border-color var(--transition-fast);
        }

        .style-option:has(input:checked),
        .color-option:has(input:checked),
        .size-option:has(input:checked) {
          border-color: var(--color-primary);
          background-color: rgba(37, 99, 235, 0.05);
        }

        .style-option input,
        .color-option input,
        .size-option input {
          margin-top: 0.25rem;
        }

        .style-option-content,
        .color-option-content,
        .size-option-content {
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .style-option-content span,
        .color-option-content span {
          font-size: 0.875rem;
          color: var(--color-gray-600);
        }

        .size-option-content {
          flex-direction: row;
          justify-content: space-between;
          align-items: center;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group label {
          display: block;
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: var(--color-gray-900);
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        textarea.input-field {
          resize: vertical;
          font-family: inherit;
        }

        .order-summary {
          background-color: var(--color-gray-50);
          padding: 1.5rem;
          border-radius: var(--border-radius);
          margin: 2rem 0;
        }

        .order-summary h3 {
          margin: 0 0 1rem 0;
          font-size: 1.125rem;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          padding: 0.5rem 0;
        }

        .summary-row.total {
          border-top: 2px solid var(--color-gray-300);
          margin-top: 0.5rem;
          padding-top: 1rem;
          font-weight: 700;
          font-size: 1.25rem;
        }

        .step-buttons {
          display: flex;
          gap: 1rem;
          margin-top: 2rem;
        }

        .step-buttons button {
          flex: 1;
        }

        .btn-block {
          width: 100%;
        }

        @media (max-width: 768px) {
          .form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
