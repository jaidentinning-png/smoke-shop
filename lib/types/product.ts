import { Product } from "@prisma/client";

export type ClientProduct = Omit<
  Product,
  "price" | "cost" | "createdAt" | "updatedAt"
> & {
  price: number;
  cost: number | null;
  createdAt: string;
  updatedAt: string;
};
