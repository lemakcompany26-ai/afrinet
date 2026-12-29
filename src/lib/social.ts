import { supabase } from './supabase';
import type {
  UserProfile,
  Conversation,
  ChatMessage,
  AppNotification,
} from '../types/social';

function db() {
  if (!supabase) throw new Error('Supabase is not configured. Check your environment variables.');
  return supabase;
}

export async function getMyProfile(): Promise<UserProfile | null> {
  const client = db();
  const { data: { user } } = await client.auth.getUser();
  if (!user) throw new Error('Please sign in.');

  const { data, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (error) throw error;
  return data as UserProfile | null;
}

export async function getPublicProfile(id: string): Promise<UserProfile | null> {
  const { data, error } = await db()
    .from('profiles')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data as UserProfile | null;
}

export async function saveMyProfile(
  values: Partial<UserProfile>,
): Promise<UserProfile> {
  const client = db();
  const { data: { user } } = await client.auth.getUser();
  if (!user) throw new Error('Please sign in.');

  const allowed = {
    display_name: values.display_name?.trim(),
    username: values.username?.trim().toLowerCase() || null,
    avatar_url: values.avatar_url?.trim() || null,
    bio: values.bio?.trim() || '',
    location: values.location?.trim() || '',
    account_type: values.account_type,
    updated_at: new Date().toISOString(),
    location_state: values.location_state || null,
location_lga: values.location_lga || null,
location_area: values.location_area || null,
street_address: values.street_address || null,
gps_latitude: values.gps_latitude ?? null,
gps_longitude: values.gps_longitude ?? null,
  };

  const { data, error } = await client
    .from('profiles')
    .upsert({ id: user.id, ...allowed }, { onConflict: 'id' })
    .select()
    .single();

  if (error) throw error;
  return data as UserProfile;
}

export async function getOrCreateConversation(
  otherUserId: string,
  contextType = 'general',
  contextId: string | null = null,
): Promise<Conversation> {
  const client = db();
  const { data: { user } } = await client.auth.getUser();
  if (!user) throw new Error('Please sign in.');
  if (otherUserId === user.id) throw new Error('You cannot message yourself.');

  const { data: existing, error: lookupError } = await client
    .from('conversations')
    .select('*')
    .or(
      `and(participant_a.eq.${user.id},participant_b.eq.${otherUserId}),and(participant_a.eq.${otherUserId},participant_b.eq.${user.id})`,
    )
    .limit(1)
    .maybeSingle();

  if (lookupError) throw lookupError;
  if (existing) return existing as Conversation;

  const { data, error } = await client
    .from('conversations')
    .insert({
      participant_a: user.id,
      participant_b: otherUserId,
      context_type: contextType,
      context_id: contextId,
    })
    .select()
    .single();

  if (error) {
    // A concurrent request may have created the conversation.
    const { data: retry } = await client
      .from('conversations')
      .select('*')
      .or(
        `and(participant_a.eq.${user.id},participant_b.eq.${otherUserId}),and(participant_a.eq.${otherUserId},participant_b.eq.${user.id})`,
      )
      .limit(1)
      .maybeSingle();

    if (retry) return retry as Conversation;
    throw error;
  }

  return data as Conversation;
}

export async function getMyConversations(): Promise<Conversation[]> {
  const client = db();
  const { data: { user } } = await client.auth.getUser();
  if (!user) throw new Error('Please sign in.');

  const { data, error } = await client
    .from('conversations')
    .select('*')
    .or(`participant_a.eq.${user.id},participant_b.eq.${user.id}`)
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return (data || []) as Conversation[];
}

export async function getMessages(
  conversationId: string,
): Promise<ChatMessage[]> {
  const { data, error } = await db()
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
    .limit(200);

  if (error) throw error;
  return (data || []) as ChatMessage[];
}

export async function sendMessage(
  conversationId: string,
  body: string,
): Promise<ChatMessage> {
  const client = db();
  const { data: { user } } = await client.auth.getUser();
  if (!user) throw new Error('Please sign in.');

  const cleanBody = body.trim();
  if (!cleanBody) throw new Error('Write a message first.');
  if (cleanBody.length > 5000) throw new Error('Message is too long.');

  const { data, error } = await client
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: user.id,
      body: cleanBody,
    })
    .select()
    .single();

  if (error) throw error;
  return data as ChatMessage;
}

export async function markMessagesRead(
  conversationId: string,
): Promise<void> {
  const client = db();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return;

  const { error } = await client
    .from('messages')
    .update({ read_at: new Date().toISOString() })
    .eq('conversation_id', conversationId)
    .neq('sender_id', user.id)
    .is('read_at', null);

  if (error) throw error;
}

export async function getNotifications(): Promise<AppNotification[]> {
  const client = db();
  const { data: { user } } = await client.auth.getUser();
  if (!user) throw new Error('Please sign in.');

  const { data, error } = await client
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) throw error;
  return (data || []) as AppNotification[];
}

export async function markNotificationRead(id: string): Promise<void> {
  const { error } = await db()
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', id);

  if (error) throw error;
}

export async function markAllNotificationsRead(): Promise<void> {
  const client = db();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return;

  const { error } = await client
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('user_id', user.id)
    .is('read_at', null);

  if (error) throw error;
}
