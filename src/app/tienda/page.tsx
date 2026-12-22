import { Suspense } from "react";
import { Shop } from "./shop";

export const metadata = { title: "Tienda online" };
export default function ShopPage() {
  return <Suspense><Shop /></Suspense>;
}
