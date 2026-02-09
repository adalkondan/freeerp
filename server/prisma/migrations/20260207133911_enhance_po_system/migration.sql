-- AlterTable
ALTER TABLE "customer_purchase_orders" ADD COLUMN     "tax_amount" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "total_amount" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "transport_amount" DECIMAL(12,2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "vendor_purchase_order_items" ADD COLUMN     "drawing_no" TEXT,
ADD COLUMN     "uom" TEXT NOT NULL DEFAULT 'Nos';

-- AlterTable
ALTER TABLE "vendor_purchase_orders" ADD COLUMN     "amount_in_advance" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "customer_po_id" TEXT,
ADD COLUMN     "tax_amount" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "transport_amount" DECIMAL(12,2) NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "customer_purchase_order_items" (
    "id" TEXT NOT NULL,
    "po_id" TEXT NOT NULL,
    "product_id" TEXT,
    "description" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unit_price" DECIMAL(10,2) NOT NULL,
    "uom" TEXT NOT NULL DEFAULT 'Nos',
    "line_total" DECIMAL(12,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "customer_purchase_order_items_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "customer_purchase_order_items" ADD CONSTRAINT "customer_purchase_order_items_po_id_fkey" FOREIGN KEY ("po_id") REFERENCES "customer_purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_purchase_order_items" ADD CONSTRAINT "customer_purchase_order_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vendor_purchase_orders" ADD CONSTRAINT "vendor_purchase_orders_customer_po_id_fkey" FOREIGN KEY ("customer_po_id") REFERENCES "customer_purchase_orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;
