/*
  # Add Purchase Orders and Payment Tracking

  ## Overview
  This migration adds comprehensive purchase order and payment tracking capabilities
  to the ERP system, including customer POs, vendor POs, and payment status tracking.

  ## New Tables

  ### 1. customer_purchase_orders
  Tracks purchase orders received from customers
  - id (uuid, primary key)
  - po_number (text, unique) - Customer PO reference number
  - client_id (uuid) - Links to clients table
  - po_date (date) - Date of the purchase order
  - due_date (date) - Delivery/fulfillment due date
  - amount (decimal) - Total PO amount
  - status (text) - Status: Pending, Confirmed, Processing, Shipped, Delivered, Cancelled
  - description (text) - PO description/notes
  - user_id (uuid) - User who created/owns the PO
  - created_at (timestamptz)
  - updated_at (timestamptz)

  ### 2. vendor_purchase_orders
  Tracks purchase orders sent to vendors
  - id (uuid, primary key)
  - po_number (text, unique) - Vendor PO reference number
  - vendor_id (uuid) - Links to vendors table
  - po_date (date) - Date PO was issued
  - expected_delivery_date (date) - Expected delivery date
  - total_amount (decimal) - Total PO amount
  - status (text) - Status: Draft, Submitted, Acknowledged, Partial Delivered, Delivered, Cancelled
  - approval_status (text) - Approval status: Pending, Approved, Rejected
  - notes (text) - PO notes and special instructions
  - user_id (uuid) - User who created the PO
  - created_at (timestamptz)
  - updated_at (timestamptz)

  ### 3. vendor_purchase_order_items
  Line items for vendor purchase orders
  - id (uuid, primary key)
  - po_id (uuid) - Links to vendor_purchase_orders
  - product_id (uuid) - Links to products table
  - quantity (integer) - Quantity ordered
  - unit_price (decimal) - Price per unit
  - line_total (decimal) - quantity * unit_price
  - received_quantity (integer, default 0) - Quantity received so far
  - created_at (timestamptz)

  ### 4. payments
  Tracks all payments for transactions
  - id (uuid, primary key)
  - transaction_id (uuid) - Links to transactions table
  - customer_po_id (uuid, optional) - Links to customer_purchase_orders
  - payment_date (date) - Date payment was made
  - amount (decimal) - Payment amount
  - payment_method (text) - Method: Credit Card, Bank Transfer, Check, Cash, Other
  - status (text) - Status: Pending, Processing, Completed, Failed, Refunded
  - reference_number (text) - Payment reference/confirmation number
  - due_date (date) - Payment due date
  - outstanding_balance (decimal) - Remaining balance
  - notes (text) - Payment notes
  - user_id (uuid) - User who recorded the payment
  - created_at (timestamptz)
  - updated_at (timestamptz)

  ### 5. payment_history
  Audit trail for payment status changes
  - id (uuid, primary key)
  - payment_id (uuid) - Links to payments table
  - old_status (text) - Previous status
  - new_status (text) - Updated status
  - change_reason (text) - Reason for status change
  - changed_by (uuid) - User who made the change
  - created_at (timestamptz)

  ## Security
  - Row Level Security (RLS) enabled on all new tables
  - Users can only access their own payment and PO data
  - Policies enforce user ownership and data isolation

  ## Performance
  - Indexes on foreign keys and frequently queried columns
  - Indexes on date ranges for reporting
*/

-- Customer Purchase Orders Table
CREATE TABLE IF NOT EXISTS customer_purchase_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  po_number text UNIQUE NOT NULL,
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE NOT NULL,
  po_date date NOT NULL,
  due_date date,
  amount decimal(12,2) NOT NULL,
  status text DEFAULT 'Pending',
  description text,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Vendor Purchase Orders Table
CREATE TABLE IF NOT EXISTS vendor_purchase_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  po_number text UNIQUE NOT NULL,
  vendor_id uuid REFERENCES vendors(id) ON DELETE CASCADE NOT NULL,
  po_date date NOT NULL,
  expected_delivery_date date,
  total_amount decimal(12,2) NOT NULL,
  status text DEFAULT 'Draft',
  approval_status text DEFAULT 'Pending',
  notes text,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Vendor Purchase Order Items Table
CREATE TABLE IF NOT EXISTS vendor_purchase_order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  po_id uuid REFERENCES vendor_purchase_orders(id) ON DELETE CASCADE NOT NULL,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  quantity integer NOT NULL,
  unit_price decimal(10,2) NOT NULL,
  line_total decimal(12,2) NOT NULL,
  received_quantity integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Payments Table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id uuid REFERENCES transactions(id) ON DELETE SET NULL,
  customer_po_id uuid REFERENCES customer_purchase_orders(id) ON DELETE SET NULL,
  payment_date date NOT NULL,
  amount decimal(12,2) NOT NULL,
  payment_method text DEFAULT 'Credit Card',
  status text DEFAULT 'Pending',
  reference_number text,
  due_date date,
  outstanding_balance decimal(12,2) DEFAULT 0,
  notes text,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Payment History (Audit Trail) Table
CREATE TABLE IF NOT EXISTS payment_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid REFERENCES payments(id) ON DELETE CASCADE NOT NULL,
  old_status text,
  new_status text NOT NULL,
  change_reason text,
  changed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Create Indexes for Better Performance
CREATE INDEX IF NOT EXISTS idx_customer_po_user_id ON customer_purchase_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_customer_po_client_id ON customer_purchase_orders(client_id);
CREATE INDEX IF NOT EXISTS idx_customer_po_date ON customer_purchase_orders(po_date);
CREATE INDEX IF NOT EXISTS idx_customer_po_status ON customer_purchase_orders(status);

CREATE INDEX IF NOT EXISTS idx_vendor_po_user_id ON vendor_purchase_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_vendor_po_vendor_id ON vendor_purchase_orders(vendor_id);
CREATE INDEX IF NOT EXISTS idx_vendor_po_date ON vendor_purchase_orders(po_date);
CREATE INDEX IF NOT EXISTS idx_vendor_po_status ON vendor_purchase_orders(status);
CREATE INDEX IF NOT EXISTS idx_vendor_po_approval ON vendor_purchase_orders(approval_status);

CREATE INDEX IF NOT EXISTS idx_po_items_po_id ON vendor_purchase_order_items(po_id);
CREATE INDEX IF NOT EXISTS idx_po_items_product_id ON vendor_purchase_order_items(product_id);

CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_transaction_id ON payments(transaction_id);
CREATE INDEX IF NOT EXISTS idx_payments_customer_po_id ON payments(customer_po_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_date ON payments(payment_date);

CREATE INDEX IF NOT EXISTS idx_payment_history_payment_id ON payment_history(payment_id);
CREATE INDEX IF NOT EXISTS idx_payment_history_date ON payment_history(created_at);

-- Enable Row Level Security
ALTER TABLE customer_purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_purchase_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Customer Purchase Orders
CREATE POLICY "Users can view own customer POs"
  ON customer_purchase_orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own customer POs"
  ON customer_purchase_orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own customer POs"
  ON customer_purchase_orders FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own customer POs"
  ON customer_purchase_orders FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for Vendor Purchase Orders
CREATE POLICY "Users can view own vendor POs"
  ON vendor_purchase_orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own vendor POs"
  ON vendor_purchase_orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own vendor POs"
  ON vendor_purchase_orders FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own vendor POs"
  ON vendor_purchase_orders FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for Vendor PO Items
CREATE POLICY "Users can view own PO items"
  ON vendor_purchase_order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM vendor_purchase_orders
      WHERE vendor_purchase_orders.id = vendor_purchase_order_items.po_id
      AND vendor_purchase_orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own PO items"
  ON vendor_purchase_order_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM vendor_purchase_orders
      WHERE vendor_purchase_orders.id = po_id
      AND vendor_purchase_orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own PO items"
  ON vendor_purchase_order_items FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM vendor_purchase_orders
      WHERE vendor_purchase_orders.id = vendor_purchase_order_items.po_id
      AND vendor_purchase_orders.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM vendor_purchase_orders
      WHERE vendor_purchase_orders.id = po_id
      AND vendor_purchase_orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own PO items"
  ON vendor_purchase_order_items FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM vendor_purchase_orders
      WHERE vendor_purchase_orders.id = vendor_purchase_order_items.po_id
      AND vendor_purchase_orders.user_id = auth.uid()
    )
  );

-- RLS Policies for Payments
CREATE POLICY "Users can view own payments"
  ON payments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own payments"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own payments"
  ON payments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own payments"
  ON payments FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for Payment History
CREATE POLICY "Users can view own payment history"
  ON payment_history FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM payments
      WHERE payments.id = payment_history.payment_id
      AND payments.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert payment history"
  ON payment_history FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM payments
      WHERE payments.id = payment_id
      AND payments.user_id = auth.uid()
    )
  );

-- Create update triggers for updated_at columns
CREATE TRIGGER update_customer_po_updated_at BEFORE UPDATE ON customer_purchase_orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_vendor_po_updated_at BEFORE UPDATE ON vendor_purchase_orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();