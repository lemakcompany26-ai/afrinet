
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { requireSupabase } from "../lib/supabase";
import {
  getMyConversations,
  getMessages,
} from "../lib/social";
import { OnlineAvatar } from "../components/OnlinePresenceProvider";
import type {
  Conversation,
  ChatMessage,
} from "../types/social";

type Person = {
  id: string;
  display_name: string;
  username: string | null;
  avatar_url: string | null;
  account_role: string;
};

type InboxItem = {
  conversation: Conversation;
  person: Person | null;
  latest: ChatMessage | null;
};

export default function InboxPage() {
  const [items, setItems] = useState<InboxItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const client = requireSupabase();

        const {
          data: { user },
          error: authError,
        } = await client.auth.getUser();

        if (authError) throw authError;
        if (!user) {
          throw new Error("Please sign in.");
        }

        const conversations = await getMyConversations();

        const results = await Promise.all(
          conversations.map(async (conversation) => {
            const otherId =
              conversation.participant_a === user.id
                ? conversation.participant_b
                : conversation.participant_a;

            const [profileResult, messages] =
              await Promise.all([
                client
                  .from("public_profile_cards")
                  .select(
                    "id,display_name,username,avatar_url,account_role"
                  )
                  .eq("id", otherId)
                  .maybeSingle(),
                getMessages(conversation.id),
              ]);

            if (profileResult.error) {
              throw profileResult.error;
            }

            return {
              conversation,
              person: profileResult.data as Person | null,
              latest:
                messages[messages.length - 1] || null,
            };
          })
        );

        if (active) {
          setItems(results);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load inbox."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="social-page">
        Loading your inbox...
      </div>
    );
  }

  return (
    <section className="social-page">
      <div className="social-page-heading">
        <div>
          <span className="social-eyebrow">
            AFRINET MESSAGES
          </span>
          <h1>Inbox</h1>
          <p>
            Connect with customers, professionals and sellers.
          </p>
        </div>

        <MessageCircle size={30} />
      </div>

      {error && (
        <p className="social-message">{error}</p>
      )}

      {items.length === 0 ? (
        <div className="social-empty">
          <MessageCircle size={35} />
          <h3>No conversations yet</h3>
          <p>
            When you contact someone on AFRINET, your
            conversation will appear here.
          </p>

          <Link
            to="/naijafix"
            className="primary-action"
          >
            Find professionals
          </Link>
        </div>
      ) : (
        <div className="social-inbox-list">
          {items.map(
            ({ conversation, person, latest }) => (
              <Link
                to={`/messages/${conversation.id}`}
                className="social-inbox-item"
                key={conversation.id}
              >
                <OnlineAvatar
                  userId={person?.id}
                  avatarUrl={person?.avatar_url}
                  displayName={person?.display_name}
                  size={48}
                />

                <div className="social-inbox-copy">
                  <strong>
                    {person?.display_name || "AFRINET user"}
                  </strong>
                  <p>
                    {latest?.body ||
                      "Start your conversation"}
                  </p>
                </div>

                <span className="social-inbox-date">
                  {latest
                    ? new Date(
                        latest.created_at
                      ).toLocaleDateString()
                    : ""}
                </span>
              </Link>
            )
          )}
        </div>
      )}
    </section>
  );
}
