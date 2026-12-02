import { ClientProduct } from "@/lib/types/product";

export interface DialogAddBuyTypes {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: ClientProduct | null;
  onConfirm: (street: string) => void;
}
