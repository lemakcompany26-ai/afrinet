
import { requireSupabase } from "./supabase";

import type {
  DeliveryDetails,
  TradeOrder,
  TradeProduct,
  TradeStore,
} from "../types/trade";

/**
 * Public marketplace:
 * Only approved, active products belonging to approved,
 * active stores with available stock are returned.
 */

export async function getTradeProducts(
  search = "",
  category = "",
  state = "",
  lga = ""
): Promise<TradeProduct[]> {
  const db = requireSupabase();

  let query = db
    .from("trade_products")
    .select(`
      *,
      trade_stores!inner (
        store_name,
        location,
        location_state,
        location_lga,
        location_area,
        street_address,
        gps_latitude,
        gps_longitude,
        location_sharing_enabled,
        is_active,
        verification_status
      )
    `)
    .eq("is_active", true)
    .eq("verification_status", "approved")
    .eq("trade_stores.is_active", true)
    .eq("trade_stores.verification_status", "approved")
    .gt("stock_quantity", 0)
    .order("created_at", { ascending: false });

  if (category && category !== "All") {
    query = query.eq("category", category);
  }

  if (search.trim()) {
    const term = search.trim().replace(/[,%()]/g, "");
    query = query.or(
      `title.ilike.%${term}%,description.ilike.%${term}%`
    );
  }

  if (state) query = query.eq("trade_stores.location_state", state);
  if (lga) query = query.eq("trade_stores.location_lga", lga);

  const { data, error } = await query.limit(100);
  if (error) throw error;

  return (data ?? []) as TradeProduct[];
}

/**
 * Retrieve one publicly available product.
 */
export async function getTradeProduct(
  id: string
): Promise<TradeProduct> {
  const db = requireSupabase();

  const { data, error } = await db
    .from("trade_products")
    .select(`
      *,
      trade_stores!inner (
        store_name,
        location,
        is_active,
        verification_status
      )
    `)
    .eq("id", id)
    .eq("is_active", true)
    .eq("verification_status", "approved")
    .eq("trade_stores.is_active", true)
    .eq("trade_stores.verification_status", "approved")
    .gt("stock_quantity", 0)
    .single();

  if (error) throw error;

  if (!data) {
    throw new Error("Product not found or no longer available.");
  }

  return data as TradeProduct;
}

/**
 * Retrieve the signed-in seller's store.
 */
export async function getMyTradeStore(): Promise<TradeStore | null> {
  const db = requireSupabase();

  const { data: auth, error: authError } =
    await db.auth.getUser();

  if (authError) throw authError;

  if (!auth.user) {
    throw new Error("Please sign in first.");
  }

  const { data, error } = await db
    .from("trade_stores")
    .select("*")
    .eq("owner_id", auth.user.id)
    .maybeSingle();

  if (error) throw error;

  return data as TradeStore | null;
}

/**
 * Create or update the signed-in seller's store.
 */
export async function saveTradeStore(input: {
  store_name: string;
  description: string;
  location: string;
  location_state?: string;
  location_lga?: string;
  location_area?: string;
  street_address?: string;
  gps_latitude?: number | null;
  gps_longitude?: number | null;
  location_sharing_enabled?: boolean;
}): Promise<TradeStore> {
  const db = requireSupabase();

  const { data: auth, error: authError } = await db.auth.getUser();

  if (authError) throw authError;
  if (!auth.user) throw new Error("Please sign in first.");

  const { data, error } = await db
    .from("trade_stores")
    .upsert(
      {
        ...input,
        owner_id: auth.user.id,
      },
      { onConflict: "owner_id" }
    )
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("Could not save your store.");

  return data as TradeStore;
}

/**
 * Retrieve all products belonging to the signed-in seller,
 * including pending and rejected listings.
 */
export async function getMyTradeProducts(): Promise<TradeProduct[]> {
  const db = requireSupabase();

  const { data: auth, error: authError } =
    await db.auth.getUser();

  if (authError) throw authError;

  if (!auth.user) {
    throw new Error("Please sign in first.");
  }

  const { data, error } = await db
    .from("trade_products")
    .select("*")
    .eq("seller_id", auth.user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  if (!data?.length) {
    return [];
  }

  const sellerIds = [
    ...new Set(data.map((item: any) => item.seller_id)),
  ];

  const { data: profiles, error: profileError } = await db
    .from("public_profile_cards")
    .select("id,display_name,username,avatar_url,bio")
    .in("id", sellerIds);

  if (profileError) throw profileError;

  const profileMap = new Map(
    (profiles ?? []).map((profile: any) => [profile.id, profile])
  );

  return data.map((product: any) => ({
    ...product,
    seller_profile: profileMap.get(product.seller_id) ?? null,
  })) as TradeProduct[];
}

/**
 * Submit a new product.
 * Database triggers should force new listings to pending
 * and inactive until an administrator approves them.
 */
export async function createTradeProduct(input: {
  store_id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  stock_quantity: number;
  image_url?: string;
  condition: "new" | "used" | "refurbished";
}): Promise<TradeProduct> {
  const db = requireSupabase();

  const { data: auth, error: authError } =
    await db.auth.getUser();

  if (authError) throw authError;

  if (!auth.user) {
    throw new Error("Please sign in first.");
  }

  if (!input.title.trim()) {
    throw new Error("Enter a product name.");
  }

  if (!Number.isFinite(input.price) || input.price <= 0) {
    throw new Error("Enter a valid product price.");
  }

  if (
    !Number.isInteger(input.stock_quantity) ||
    input.stock_quantity < 0
  ) {
    throw new Error("Enter a valid stock quantity.");
  }

  const { data, error } = await db
    .from("trade_products")
    .insert({
      ...input,
      title: input.title.trim(),
      seller_id: auth.user.id,
    })
    .select()
    .single();

  if (error) throw error;

  if (!data) {
    throw new Error("Could not create your product.");
  }

  return data as TradeProduct;
}

/**
 * Update a seller's product.
 */
export async function updateTradeProduct(
  id: string,
  input: Partial<
    Pick<
      TradeProduct,
      | "title"
      | "description"
      | "category"
      | "price"
      | "stock_quantity"
      | "image_url"
      | "condition"
      | "is_active"
    >
  >
): Promise<TradeProduct> {
  const db = requireSupabase();

  const { data, error } = await db
    .from("trade_products")
    .update(input)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  if (!data) {
    throw new Error("Could not update your product.");
  }

  return data as TradeProduct;
}

/**
 * Create a trade order and its item.
 *
 * This creates an order record only.
 * It does not debit a wallet or create escrow.
 */
export async function placeTradeOrder(
  product: TradeProduct,
  quantity: number,
  delivery: DeliveryDetails
): Promise<TradeOrder> {
  const db = requireSupabase();

  const { data: auth, error: authError } =
    await db.auth.getUser();

  if (authError) throw authError;

  if (!auth.user) {
    throw new Error("Please sign in first.");
  }

  if (product.seller_id === auth.user.id) {
    throw new Error("You cannot order your own product.");
  }

  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > product.stock_quantity
  ) {
    throw new Error("Please choose a valid quantity.");
  }

  if (
    !product.is_active ||
    product.stock_quantity < 1
  ) {
    throw new Error("This product is no longer available.");
  }

  const { data: order, error: orderError } = await db
    .from("trade_orders")
    .insert({
      buyer_id: auth.user.id,
      delivery_name: delivery.delivery_name.trim(),
      delivery_phone: delivery.delivery_phone.trim(),
      delivery_address: delivery.delivery_address.trim(),
      buyer_note: delivery.buyer_note?.trim() ?? "",
    })
    .select()
    .single();

  if (orderError) throw orderError;

  if (!order) {
    throw new Error("Could not create your order.");
  }

  const { error: itemError } = await db
    .from("trade_order_items")
    .insert({
      order_id: order.id,
      product_id: product.id,
      seller_id: product.seller_id,
      product_title: product.title,
      unit_price: product.price,
      quantity,
      line_total: product.price * quantity,
    });

  if (itemError) {
    await db
      .from("trade_orders")
      .update({ status: "cancelled" })
      .eq("id", order.id);

    throw itemError;
  }

  const { data: savedOrder, error: readError } = await db
    .from("trade_orders")
    .select("*, trade_order_items(*)")
    .eq("id", order.id)
    .single();

  if (readError) throw readError;

  if (!savedOrder) {
    throw new Error("Could not retrieve your order.");
  }

  return savedOrder as TradeOrder;
}

/**
 * Retrieve orders visible to the signed-in user.
 * Supabase RLS must restrict records to the buyer/seller.
 */
export async function getTradeOrders(): Promise<TradeOrder[]> {
  const db = requireSupabase();

  const { data, error } = await db
    .from("trade_orders")
    .select("*, trade_order_items(*)")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as TradeOrder[];
}

/**
 * Retrieve one order.
 */
export async function getTradeOrder(
  id: string
): Promise<TradeOrder> {
  const db = requireSupabase();

  const { data, error } = await db
    .from("trade_orders")
    .select("*, trade_order_items(*)")
    .eq("id", id)
    .single();

  if (error) throw error;

  if (!data) {
    throw new Error("Order not found.");
  }

  return data as TradeOrder;
}

/**
 * Update an order's status.
 */
export async function updateTradeOrderStatus(
  id: string,
  status: TradeOrder["status"]
): Promise<TradeOrder> {
  const db = requireSupabase();

  const { data, error } = await db
    .from("trade_orders")
    .update({ status })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  if (!data) {
    throw new Error("Could not update the order.");
  }

  return data as TradeOrder;
}

/**
 * Retrieve an approved seller storefront and its public products.
 */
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

  if (!store) {
    throw new Error("Seller storefront unavailable.");
  }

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
