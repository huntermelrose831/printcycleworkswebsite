-- PrintCycleWorks Database Schema

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Customer Information
  customer_email TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  
  -- Order Details
  status TEXT NOT NULL DEFAULT 'pending_payment' CHECK (
    status IN (
      'pending_payment',
      'payment_received', 
      'processing',
      'preview_ready',
      'preview_approved',
      'printing',
      'shipped',
      'delivered',
      'cancelled',
      'refunded'
    )
  ),
  
  -- Photo & Style
  photo_url TEXT NOT NULL,
  photo_filename TEXT,
  print_style TEXT NOT NULL CHECK (print_style IN ('realistic', 'artistic', 'monochrome')),
  print_size TEXT NOT NULL,
  
  -- Color preferences (optional)
  color_preference TEXT CHECK (color_preference IN ('warm', 'cool', 'natural', 'bold', 'none')),
  customer_notes TEXT,
  
  -- Preview & Approval
  preview_url TEXT,
  preview_sent_at TIMESTAMPTZ,
  preview_approved_at TIMESTAMPTZ,
  approval_notes TEXT,
  
  -- Payment Details
  stripe_session_id TEXT UNIQUE,
  stripe_payment_intent_id TEXT,
  amount_cents INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'usd',
  
  -- Shipping
  shipping_address JSONB NOT NULL,
  tracking_number TEXT,
  shipped_at TIMESTAMPTZ,
  
  -- Metadata
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index on status for quick filtering
CREATE INDEX idx_orders_status ON orders(status);

-- Create index on customer email for lookups
CREATE INDEX idx_orders_customer_email ON orders(customer_email);

-- Create index on created_at for chronological sorting
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);

-- Create index on stripe_session_id for webhook lookups
CREATE INDEX idx_orders_stripe_session_id ON orders(stripe_session_id);

-- Create order_history table for audit trail
CREATE TABLE IF NOT EXISTS order_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  note TEXT,
  created_by TEXT, -- 'system', 'admin', or admin email
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index on order_id for history lookups
CREATE INDEX idx_order_history_order_id ON order_history(order_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to log order status changes
CREATE OR REPLACE FUNCTION log_order_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status) THEN
    INSERT INTO order_history (order_id, status, note, created_by)
    VALUES (NEW.id, NEW.status, 'Status changed from ' || OLD.status || ' to ' || NEW.status, 'system');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically log status changes
CREATE TRIGGER log_order_status_changes
  AFTER UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION log_order_status_change();

-- Enable Row Level Security (RLS)
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_history ENABLE ROW LEVEL SECURITY;

-- Create policy to allow service role full access
CREATE POLICY "Service role can do everything on orders"
  ON orders
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can do everything on order_history"
  ON order_history
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Storage buckets setup instructions:
-- 1. Create bucket: customer-uploads (public: false)
-- 2. Create bucket: approval-previews (public: false)
-- 3. Set up storage policies for authenticated uploads
