import { NextResponse } from "next/server";
import Stripe from "stripe";
import { supabaseAdmin } from "../../../../lib/supabase-admin";
import { Resend } from "resend";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return NextResponse.json(
      { error: `Webhook Error: ${err.message}` },
      { status: 400 },
    );
  }

  // Handle the event
  try {
    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object;
        await handleCheckoutCompleted(session);
        break;

      case "payment_intent.succeeded":
        const paymentIntent = event.data.object;
        console.log("PaymentIntent succeeded:", paymentIntent.id);
        break;

      case "payment_intent.payment_failed":
        const failedPayment = event.data.object;
        console.error("Payment failed:", failedPayment.id);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook handler error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 },
    );
  }
}

async function handleCheckoutCompleted(session) {
  const orderId = session.metadata.order_id;

  if (!orderId) {
    console.error("No order_id in session metadata");
    return;
  }

  // Update order status
  const { data: order, error: updateError } = await supabaseAdmin
    .from("orders")
    .update({
      status: "payment_received",
      stripe_payment_intent_id: session.payment_intent,
    })
    .eq("id", orderId)
    .select()
    .single();

  if (updateError) {
    console.error("Failed to update order:", updateError);
    return;
  }

  console.log("Order updated:", order.id);

  // Send confirmation email
  try {
    await sendOrderConfirmationEmail(order);
  } catch (emailError) {
    console.error("Failed to send confirmation email:", emailError);
    // Don't fail the webhook if email fails
  }
}

async function sendOrderConfirmationEmail(order) {
  const emailHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
          .content { background: #f9fafb; padding: 20px; }
          .order-details { background: white; padding: 15px; margin: 20px 0; border-radius: 8px; }
          .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
          .btn { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Order Confirmed! 🎉</h1>
          </div>
          <div class="content">
            <p>Hi ${order.customer_name},</p>
            <p>Thank you for your order! We've received your payment and we're excited to create your custom print.</p>
            
            <div class="order-details">
              <h2>Order Details</h2>
              <div class="detail-row">
                <strong>Order ID:</strong>
                <span>${order.id}</span>
              </div>
              <div class="detail-row">
                <strong>Print Size:</strong>
                <span>${order.print_size}</span>
              </div>
              <div class="detail-row">
                <strong>Style:</strong>
                <span>${order.print_style}</span>
              </div>
              <div class="detail-row">
                <strong>Amount Paid:</strong>
                <span>$${(order.amount_cents / 100).toFixed(2)}</span>
              </div>
            </div>

            <h3>What's Next?</h3>
            <ol>
              <li><strong>Design Creation</strong> - Our artist will create your custom design</li>
              <li><strong>Preview Approval</strong> - You'll receive a preview for approval (usually within 3-5 business days)</li>
              <li><strong>Printing</strong> - Once approved, we'll 3D print your artwork</li>
              <li><strong>Shipping</strong> - Your print will be carefully packaged and shipped</li>
            </ol>

            <p>We'll send you an email when your preview is ready. If you have any questions, just reply to this email.</p>
          </div>
          <div class="footer">
            <p>© 2025 PrintCycleWorks<br>Made with ❤️ in Santa Cruz, CA</p>
          </div>
        </div>
      </body>
    </html>
  `;

  await resend.emails.send({
    from: "PrintCycleWorks <orders@printcycleworks.com>",
    to: order.customer_email,
    subject: `Order Confirmed - #${order.id.slice(0, 8)}`,
    html: emailHtml,
  });
}
