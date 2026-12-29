export type TradeCondition = 'new' | 'used' | 'refurbished';
export type TradeOrderStatus =
| 'pending'
| 'confirmed'
| 'processing'
| 'shipped'
| 'delivered'
| 'cancelled';

export interface TradeStore {
id: string;
owner_id: string;
store_name: string;
description: string;
location: string;
logo_url: string | null;
is_active: boolean;
created_at: string;
}

export interface TradeProduct {
id: string;
store_id: string;
seller_id: string;
title: string;
description: string;
category: string;
price: number;
stock_quantity: number;
image_url: string | null;
condition: TradeCondition;
is_active: boolean;
created_at: string;
trade_stores?: {
store_name: string;
location: string;
} | null;
}

export interface TradeOrderItem {
id: string;
order_id: string;
product_id: string;
seller_id: string;
product_title: string;
unit_price: number;
quantity: number;
line_total: number;
}

export interface TradeOrder {
id: string;
buyer_id: string;
total_amount: number;
status: TradeOrderStatus;
delivery_name: string;
delivery_phone: string;
delivery_address: string;
buyer_note: string;
created_at: string;
trade_order_items?: TradeOrderItem[];
}

export interface DeliveryDetails {
delivery_name: string;
delivery_phone: string;
delivery_address: string;
buyer_note?: string;
}

export async function getTradeSeller(
  sellerId: string
): Promise<TradeStore> {
  const db = requireSupabase();

  const { data: store, error: storeError } = await db
    .from("trade_stores")
    .select("*")
    .eq("owner_id", sellerId)
    .eq("is_active", true)
    .eq("verification_status", "approved")
    .single();

  if (storeError) throw storeError;
  if (!store) throw new Error("Seller storefront unavailable.");

  const [profileResult, productsResult] = await Promise.all([
    db
      .from("public_profile_cards")
      .select(
        "display_name,username,avatar_url,location,availability_status"
      )
      .eq("id", sellerId)
      .maybeSingle(),

    db
      .from("trade_products")
      .select("*")
      .eq("seller_id", sellerId)
      .eq("store_id", store.id)
      .eq("is_active", true)
      .eq("verification_status", "approved")
      .gt("stock_quantity", 0)
      .order("created_at", { ascending: false }),
  ]);

  if (profileResult.error) throw profileResult.error;
  if (productsResult.error) throw productsResult.error;

  return {
    ...store,
    seller_profile: profileResult.data ?? null,
    products: productsResult.data ?? [],
  } as TradeStore;
}
