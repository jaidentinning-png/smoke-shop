import { Navbar } from "@/components/Shared/Navbar/Navbar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { db } from "@/lib/db";
import { OrderStatus } from "@prisma/client";
import { stripe } from "@/lib/stripe";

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

    const session = await stripe.checkout.sessions.retrieve(session_id);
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
                    If you have any questions or need assistance, don't hesitate to contact us. We're here to help!
                </p>
                <Link href="/dashboard">
                    <Button>Back to Products</Button>
                </Link>
                </div>
        </div>
        </div>
    );
}
