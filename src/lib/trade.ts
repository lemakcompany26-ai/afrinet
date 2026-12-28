import { supabase } from './supabase';
import type {
DeliveryDetails,
TradeOrder,
TradeProduct,
TradeStore,
} from '../types/trade';

function requireData<T>(data: T | null, error: { message: string } | null): T {
if (error) throw new Error(error.message);
if (!data) throw new Error('No data was returned.');
return data;
}

export async function getTradeProducts(search = '', category = '') {
let query = supabase
.from('trade_products')
.select('*, trade_stores(store_name, location)')
.eq('is_active', true)
.gt('stock_quantity', 0)
.order('created_at', { ascending: false });

if (category && category !== 'All') query = query.eq('category', category);
if (search.trim()) {
const term = search.trim().replace(/[,%()]/g, '');
query = query.or("title.ilike.%${term}%,description.ilike.%${term}%");
}

const { data, error } = await query;
if (error) throw new Error(error.message);
return (data ?? []) as TradeProduct[];
}

export async function getTradeProduct(id: string) {
const { data, error } = await supabase
.from('trade_products')
.select('*, trade_stores(store_name, location)')
.eq('id', id)
.eq('is_active', true)
.single();

return requireData(data as TradeProduct | null, error);
}

export async function getMyTradeStore() {
const { data: auth } = await supabase.auth.getUser();
if (!auth.user) throw new Error('Please sign in first.');

const { data, error } = await supabase
.from('trade_stores')
.select('*')
.eq('owner_id', auth.user.id)
.maybeSingle();

if (error) throw new Error(error.message);
return data as TradeStore | null;
}

export async function saveTradeStore(input: {
store_name: string;
description: string;
location: string;
}) {
const { data: auth } = await supabase.auth.getUser();
if (!auth.user) throw new Error('Please sign in first.');

const { data, error } = await supabase
.from('trade_stores')
.upsert(
{ ...input, owner_id: auth.user.id },
{ onConflict: 'owner_id' },
)
.select()
.single();

return requireData(data as TradeStore | null, error);
}

export async function getMyTradeProducts() {
const { data: auth } = await supabase.auth.getUser();
if (!auth.user) throw new Error('Please sign in first.');

const { data, error } = await supabase
.from('trade_products')
.select('*')
.eq('seller_id', auth.user.id)
.order('created_at', { ascending: false });

if (error) throw new Error(error.message);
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
condition: 'new' | 'used' | 'refurbished';
}) {
const { data: auth } = await supabase.auth.getUser();
if (!auth.user) throw new Error('Please sign in first.');

const { data, error } = await supabase
.from('trade_products')
.insert({ ...input, seller_id: auth.user.id })
.select()
.single();

return requireData(data as TradeProduct | null, error);
}

export async function updateTradeProduct(
id: string,
input: Partial<Pick<TradeProduct, 'title' | 'description' | 'category' | 'price' | 'stock_quantity' | 'image_url' | 'condition' | 'is_active'>>,
) {
const { data, error } = await supabase
.from('trade_products')
.update(input)
.eq('id', id)
.select()
.single();

return requireData(data as TradeProduct | null, error);
}

export async function placeTradeOrder(
product: TradeProduct,
quantity: number,
delivery: DeliveryDetails,
) {
const { data: auth } = await supabase.auth.getUser();
if (!auth.user) throw new Error('Please sign in first.');
if (product.seller_id === auth.user.id) {
throw new Error('You cannot order your own product.');
}
if (!Number.isInteger(quantity) || quantity < 1 || quantity > product.stock_quantity) {
throw new Error('Please choose a valid quantity.');
}

const { data: order, error: orderError } = await supabase
.from('trade_orders')
.insert({
buyer_id: auth.user.id,
delivery_name: delivery.delivery_name.trim(),
delivery_phone: delivery.delivery_phone.trim(),
delivery_address: delivery.delivery_address.trim(),
buyer_note: delivery.buyer_note?.trim() ?? '',
})
.select()
.single();

if (orderError || !order) {
throw new Error(orderError?.message ?? 'Could not create your order.');
}

const { error: itemError } = await supabase
.from('trade_order_items')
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
await supabase
.from('trade_orders')
.update({ status: 'cancelled' })
.eq('id', order.id);
throw new Error(itemError.message);
}

const { data: savedOrder, error: readError } = await supabase
.from('trade_orders')
.select(', trade_order_items()')
.eq('id', order.id)
.single();

return requireData(savedOrder as TradeOrder | null, readError);
}

export async function getTradeOrders() {
const { data, error } = await supabase
.from('trade_orders')
.select(', trade_order_items()')
.order('created_at', { ascending: false });

if (error) throw new Error(error.message);
return (data ?? []) as TradeOrder[];
}

export async function getTradeOrder(id: string) {
const { data, error } = await supabase
.from('trade_orders')
.select(', trade_order_items()')
.eq('id', id)
.single();

return requireData(data as TradeOrder | null, error);
}

export async function updateTradeOrderStatus(
id: string,
status: TradeOrder['status'],
) {
const { data, error } = await supabase
.from('trade_orders')
.update({ status })
.eq('id', id)
.select()
.single();

return requireData(data, error);
}
