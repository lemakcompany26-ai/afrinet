import { requireSupabase } from "./supabase";
import type {
  DeliveryDetails,
  TradeOrder,
  TradeProduct,
  TradeStore,
} from "../types/trade";

export async function getTradeProducts(
  search = "",
  category = ""
): Promise<TradeProduct[]> {
  const db = requireSupabase();

  let query = db
    .from("trade_products")
    .select("*, trade_stores(store_name, location)")
    .eq("is_active", true)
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

  const { data, error } = await query;

  if (error) throw error;

  return (data ?? []) as TradeProduct[];
}

export async function getTradeProduct(
  id: string
): Promise<TradeProduct> {
  const db = requireSupabase();

  const { data, error } = await db
    .from("trade_products")
    .select("*, trade_stores(store_name, location)")
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (error) throw error;
  if (!data) throw new Error("Product not found.");

  return data as TradeProduct;
}

export async function getMyTradeStore(): Promise<TradeStore | null> {
  const db = requireSupabase();

  const { data: auth, error: authError } = await db.auth.getUser();

  if (authError) throw authError;
  if (!auth.user) throw new Error("Please sign in first.");

  const { data, error } = await db
    .from("trade_stores")
    .select("*")
    .eq("owner_id", auth.user.id)
    .maybeSingle();

  if (error) throw error;

  return data as TradeStore | null;
}

export async function saveTradeStore(input: {
  store_name: string;
  description: string;
  location: string;
}): Promise<TradeStore> {
  const db = requireSupabase();

  const { data: auth, error: authError } = await db.auth.getUser();

  if (authError) throw authError;
  if (!auth.user) throw new Error("Please sign in first.");

  const { data, error } = await db
    .from("trade_stores")
    .upsert(
      { ...input, owner_id: auth.user.id },
      { onConflict: "owner_id" }
    )
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("Could not save your store.");

  return data as TradeStore;
}

export async function getMyTradeProducts(): Promise<TradeProduct[]> {
  const db = requireSupabase();

  const { data: auth, error: authError } = await db.auth.getUser();

  if (authError) throw authError;
  if (!auth.user) throw new Error("Please sign in first.");

  const { data, error } = await db
    .from("trade_products")
    .select("*")
    .eq("seller_id", auth.user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as TradeProduct[];
}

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

  const { data: auth, error: authError } = await db.auth.getUser();

  if (authError) throw authError;
  if (!auth.user) throw new Error("Please sign in first.");

  const { data, error } = await db
    .from("trade_products")
    .insert({
      ...input,
      seller_id: auth.user.id,
    })
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error("Could not create your product.");

  return data as TradeProduct;
}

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
  if (!data) throw new Error("Could not update your product.");

  return data as TradeProduct;
}

export async function placeTradeOrder(
  product: TradeProduct,
  quantity: number,
  delivery: DeliveryDetails
): Promise<TradeOrder> {
  const db = requireSupabase();

  const { data: auth, error: authError } = await db.auth.getUser();

  if (authError) throw authError;
  if (!auth.user) throw new Error("Please sign in first.");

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
  if (!order) throw new Error("Could not create your order.");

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
  if (!savedOrder) throw new Error("Could not retrieve your order.");

  return savedOrder as TradeOrder;
}

export async function getTradeOrders(): Promise<TradeOrder[]> {
  const db = requireSupabase();

  const { data, error } = await db
    .from("trade_orders")
    .select("*, trade_order_items(*)")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as TradeOrder[];
}

export async function getTradeOrder(id: string): Promise<TradeOrder> {
  const db = requireSupabase();

  const { data, error } = await db
    .from("trade_orders")
    .select("*, trade_order_items(*)")
    .eq("id", id)
    .single();

  if (error) throw error;
  if (!data) throw new Error("Order not found.");

  return data as TradeOrder;
}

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
  if (!data) throw new Error("Could not update the order.");

  return data as TradeOrder;
}
