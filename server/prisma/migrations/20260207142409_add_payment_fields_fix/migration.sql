-- AlterTable
ALTER TABLE "payments" ADD COLUMN     "client_id" TEXT,
ADD COLUMN     "invoice_number" TEXT;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE SET NULL ON UPDATE CASCADE;
