import Link from "next/link";

export const metadata = {
  title: "PrintCycleWorks - Custom 3D Printed Art",
  description:
    "Transform your photos into stunning multi-layered 3D printed artwork",
};

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Your Photos, 3D Printed to Life</h1>
          <p className="hero-subtitle">
            Custom 3D Printed Photos of Your Pets & Loved Ones
          </p>
          <p className="hero-description">
            I personally edit your photos and 3D print them layer by layer,
            creating stunning artwork with real depth and dimension. Each piece
            is hand-crafted using advanced HueForge techniques.
          </p>
          <div className="btn-group">
            <Link href="/order" className="btn btn-primary">
              Start Your Order
            </Link>
            <Link href="/store" className="btn btn-outline">
              Browse Store
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">How I Create Your 3D Photo</h2>
          <div className="steps-list">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Send Me Your Photo</h3>
                <p>
                  Upload a photo of your pet, family member, or anyone special.
                  I accept photos of dogs, cats, people - any subject you'd like
                  turned into 3D art.
                </p>
              </div>
            </div>

            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>I Edit & Design</h3>
                <p>
                  I personally edit your photo using HueForge software,
                  carefully creating depth layers and adjusting colors for the
                  perfect 3D effect.
                </p>
              </div>
            </div>

            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>You Approve the Preview</h3>
                <p>
                  I'll send you a digital preview of how your 3D print will
                  look. Once you approve, I start printing.
                </p>
              </div>
            </div>

            <div className="step">
              <div className="step-number">4</div>
              <div className="step-content">
                <h3>I Print & Ship</h3>
                <p>
                  Your photo is 3D printed layer by layer on my printer, then
                  carefully packaged and shipped to your door.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Placeholder */}
      <section className="section-gray">
        <div className="container">
          <h2 className="section-title">Recent 3D Prints</h2>
          <p className="gallery-description">
            Real photos I've transformed into 3D printed art for customers
          </p>
          <div className="gallery-grid">
            <div className="gallery-item">
              <img
                src="/Dog1.png"
                alt="3D printed dog portrait"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div className="gallery-item">
              <img
                src="/dogs.png"
                alt="Multiple dogs 3D print collage"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div className="gallery-item">
              <img
                src="/dog2.png"
                alt="3D printed dog portrait"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div className="gallery-item">
              <img
                src="/dogsbybed.png"
                alt="Dogs by bed 3D print"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          </div>
          <div style={{ textAlign: "center", marginTop: "var(--spacing-xl)" }}>
            <Link href="/store" className="btn btn-secondary">
              View All Examples
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section">
        <div className="container-narrow" style={{ textAlign: "center" }}>
          <h2 className="section-title">Ready to See Your Photo in 3D?</h2>
          <p
            style={{
              fontSize: "1.125rem",
              color: "var(--color-gray-600)",
              marginBottom: "var(--spacing-lg)",
            }}
          >
            Upload your favorite photo of your pet or loved one. I'll personally
            edit and 3D print it into a unique piece of art you can display
            proudly.
          </p>
          <Link href="/order" className="btn btn-primary btn-block">
            Start Your Order
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <p>&copy; 2026 PrintCycleWorks. All rights reserved.</p>
          <p style={{ fontSize: "0.875rem" }}>
            Hand-crafted 3D printed photos of pets and people
          </p>
        </div>
      </footer>
    </>
  );
}
