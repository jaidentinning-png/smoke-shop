import { Navbar } from "@/components/Shared/Navbar/Navbar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { db } from "@/lib/db";
import { OrderStatus } from "@prisma/client";
import { getStripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string; session_id?: string }>;
}) {
    const { order_id, session_id } = await searchParams;

    if (!order_id || !session_id) {
        return (
            <div>
                <Navbar />
                <div className="p-6 mx-auto max-w-7xl text-center">
                    <h1 className="text-2xl font-bold">Payment not verified</h1>
                    <p className="mt-2">We could not confirm this payment. Please contact the shop before placing another order.</p>
                </div>
            </div>
        );
    }

    let session;
    try {
      session = await getStripe().checkout.sessions.retrieve(session_id);
    } catch {
      return (
        <div>
          <Navbar />
          <div className="p-6 mx-auto max-w-7xl text-center">
            <h1 className="text-2xl font-bold">Payment verification unavailable</h1>
            <p className="mt-2">We could not verify this payment right now. Please contact the shop.</p>
          </div>
        </div>
      );
    }
    if (
        session.metadata?.orderId !== order_id ||
        session.payment_status !== "paid" ||
        session.currency !== "usd"
    ) {
        return (
            <div>
                <Navbar />
                <div className="p-6 mx-auto max-w-7xl text-center">
                    <h1 className="text-2xl font-bold">Payment not verified</h1>
                    <p className="mt-2">We could not confirm this payment. Please contact the shop before placing another order.</p>
                </div>
            </div>
        );
    }

    const order = await db.order.findUnique({
        where: { id: order_id },
        include: { items: true },
    });

    if (!order) throw new Error("Order not found");
    if (session.amount_total !== Math.round(Number(order.totalAmount) * 100)) {
        throw new Error("Stripe payment amount does not match the order total");
    }

    if (order.status !== OrderStatus.PAID) {
        await db.$transaction(async (tx) => {
            await tx.order.update({
                where: { id: order_id },
                data: { status: OrderStatus.PAID },
            });

            await tx.orderHistory.create({
                data: {
                    orderId: order_id,
                    changedById: null,
                    oldStatus: order.status,
                    newStatus: OrderStatus.PAID,
                    note: "Payment confirmed by Stripe",
                },
            });
        });
    }
    

    return (
         <div>
            <Navbar />
            <div className="p-6 mx-auto max-w-7xl">
                <div className="flex flex-col items-center justify-center gap-4 text-center">
                <h1 className="text-2xl font-bold">Thank you for your payment!</h1>
                <p>
                    You will receive all the order information shortly via email.
                </p>
                <p>
                    If you have any questions or need assistance, don&apos;t hesitate to contact us. We&apos;re here to help!
                </p>
                <Link href="/dashboard">
                    <Button>Back to Products</Button>
                </Link>
                </div>
        </div>
        </div>
    );
}
