import { NextResponse } from "next/server";
import Stripe from "stripe";
import { supabaseAdmin } from "../../../../lib/supabase-admin";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

const PRINT_SIZES = {
  "8x10": { label: '8" × 10"', price: 2900 },
  "11x14": { label: '11" × 14"', price: 3900 },
  "16x20": { label: '16" × 20"', price: 5900 },
};

export async function POST(request) {
  try {
    const { orderId, customerEmail, printSize, printStyle, amount } =
      await request.json();

    if (!orderId || !customerEmail || !printSize || !amount) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Verify order exists
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .single();

    if (orderError || !order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Get size info
    const sizeInfo = PRINT_SIZES[printSize];
    if (!sizeInfo) {
      return NextResponse.json(
        { error: "Invalid print size" },
        { status: 400 },
      );
    }

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Custom ${printStyle.charAt(0).toUpperCase() + printStyle.slice(1)} Print - ${sizeInfo.label}`,
              description: "Custom 3D printed artwork from PrintCycleWorks",
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/order`,
      customer_email: customerEmail,
      metadata: {
        order_id: orderId,
        print_size: printSize,
        print_style: printStyle,
      },
    });

    // Update order with Stripe session ID
    const { error: updateError } = await supabaseAdmin
      .from("orders")
      .update({
        stripe_session_id: session.id,
      })
      .eq("id", orderId);

    if (updateError) {
      console.error("Failed to update order with session ID:", updateError);
    }

    return NextResponse.json({ sessionId: session.id });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create checkout session" },
      { status: 500 },
    );
  }
}
