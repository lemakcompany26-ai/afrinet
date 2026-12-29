
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Send,
  Paperclip,
  Mic,
  Phone,
  Video,
  PhoneOff,
  MicOff,
  VideoOff,
  X,
  Check,
  Image as ImageIcon,
  LoaderCircle,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import {
  getMessages,
  markMessagesRead,
} from "../lib/social";
import type {
  ChatMessage,
  MessageType,
} from "../types/social";

type PublicPerson = {
  id: string;
  display_name: string | null;
  username: string | null;
  avatar_url: string | null;
  account_role?: string | null;
};

type SignalPayload = {
  type: "offer" | "answer" | "ice" | "end" | "reject";
  from: string;
  to: string;
  call_type?: "audio" | "video";
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
};

type CallState = "idle" | "calling" | "incoming" | "connected";

const BUCKET = "afrinet-public-media";
const MAX_UPLOAD_SIZE = 50 * 1024 * 1024;

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatBytes(value?: number | null) {
  if (!value) return "";
  if (value < 1024 * 1024) return `${Math.round(value / 1024)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

function getMessageType(file: File): MessageType | null {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("audio/")) return "audio";
  return null;
}

export default function MessagePage() {
  const { id = "" } = useParams();
  const { user } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [person, setPerson] = useState<PublicPerson | null>(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [typing, setTyping] = useState(false);

  const [callState, setCallState] = useState<CallState>("idle");
  const [callType, setCallType] = useState<"audio" | "video">("audio");
  const [callMuted, setCallMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordingChunksRef = useRef<Blob[]>([]);
  const recordingRef = useRef(false);

  const channelRef = useRef<any>(null);
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);
  const pendingOfferRef = useRef<RTCSessionDescriptionInit | null>(null);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const otherUserIdRef = useRef<string | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const addMessage = useCallback((message: ChatMessage) => {
    setMessages((current) => {
      if (current.some((item) => item.id === message.id)) {
        return current;
      }

      return [...current, message].sort(
        (a, b) =>
          new Date(a.created_at).getTime() -
          new Date(b.created_at).getTime()
      );
    });
  }, []);

  const sendBroadcast = useCallback(
    async (event: string, payload: Record<string, unknown>) => {
      const channel = channelRef.current;
      if (!channel) return;

      try {
        await channel.send({
          type: "broadcast",
          event,
          payload,
        });
      } catch (err) {
        console.error("Realtime broadcast failed:", err);
      }
    },
    []
  );

  const sendSignal = useCallback(
    async (payload: SignalPayload) => {
      await sendBroadcast("signal", payload as unknown as Record<string, unknown>);
    },
    [sendBroadcast]
  );

  const stopCall = useCallback(
    async (notify = true) => {
      if (notify && user && otherUserIdRef.current) {
        await sendSignal({
          type: "end",
          from: user.id,
          to: otherUserIdRef.current,
        });
      }

      if (callTimeoutRef.current) {
        clearTimeout(callTimeoutRef.current);
        callTimeoutRef.current = null;
      }

      peerRef.current?.close();
      peerRef.current = null;

      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;

      remoteStreamRef.current?.getTracks().forEach((track) => track.stop());
      remoteStreamRef.current = null;

      pendingIceRef.current = [];
      pendingOfferRef.current = null;

      if (localVideoRef.current) localVideoRef.current.srcObject = null;
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;

      setCallState("idle");
      setCallMuted(false);
      setCameraOff(false);
    },
    [sendSignal, user]
  );

  const createPeer = useCallback(() => {
    if (peerRef.current) return peerRef.current;

    const peer = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
      ],
    });

    peer.onicecandidate = (event) => {
      if (event.candidate && user && otherUserIdRef.current) {
        void sendSignal({
          type: "ice",
          from: user.id,
          to: otherUserIdRef.current,
          candidate: event.candidate.toJSON(),
        });
      }
    };

    peer.ontrack = (event) => {
      const stream = event.streams[0];
      if (!stream) return;

      remoteStreamRef.current = stream;

      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
      }

      setCallState("connected");
    };

    peer.onconnectionstatechange = () => {
      if (
        peer.connectionState === "failed" ||
        peer.connectionState === "closed" ||
        peer.connectionState === "disconnected"
      ) {
        if (peer.connectionState !== "disconnected") {
          void stopCall(false);
        }
      }
    };

    peerRef.current = peer;
    return peer;
  }, [sendSignal, stopCall, user]);

  const getLocalMedia = useCallback(
    async (type: "audio" | "video") => {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Your browser does not support audio/video calls.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: type === "video",
      });

      localStreamRef.current = stream;

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      return stream;
    },
    []
  );

  const startCall = useCallback(
    async (type: "audio" | "video") => {
      if (!user || !otherUserIdRef.current) return;

      try {
        setError("");
        setCallType(type);
        setCallState("calling");

        const stream = await getLocalMedia(type);
        const peer = createPeer();

        stream.getTracks().forEach((track) => {
          peer.addTrack(track, stream);
        });

        const offer = await peer.createOffer();
        await peer.setLocalDescription(offer);

        await sendSignal({
          type: "offer",
          from: user.id,
          to: otherUserIdRef.current,
          call_type: type,
          sdp: offer,
        });

        callTimeoutRef.current = setTimeout(() => {
          if (peer.connectionState !== "connected") {
            void stopCall(true);
          }
        }, 45000);
      } catch (err) {
        await stopCall(false);
        setError(
          err instanceof Error
            ? err.message
            : "Could not start the call. Check your microphone and camera permissions."
        );
      }
    },
    [createPeer, getLocalMedia, sendSignal, stopCall, user]
  );

  const acceptCall = useCallback(async () => {
    if (!user || !otherUserIdRef.current || !pendingOfferRef.current) return;

    try {
      const stream = await getLocalMedia(callType);
      const peer = createPeer();

      stream.getTracks().forEach((track) => {
        peer.addTrack(track, stream);
      });

      await peer.setRemoteDescription(
        new RTCSessionDescription(pendingOfferRef.current)
      );

      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);

      await sendSignal({
        type: "answer",
        from: user.id,
        to: otherUserIdRef.current,
        sdp: answer,
      });

      pendingOfferRef.current = null;

      for (const candidate of pendingIceRef.current) {
        await peer.addIceCandidate(new RTCIceCandidate(candidate));
      }

      pendingIceRef.current = [];
      setCallState("connected");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to accept this call."
      );
      await stopCall(false);
    }
  }, [callType, createPeer, getLocalMedia, sendSignal, stopCall, user]);

  const handleSignal = useCallback(
    async (payload: SignalPayload) => {
      if (!user || payload.to !== user.id) return;

      if (payload.type === "offer") {
        if (callState !== "idle") return;

        otherUserIdRef.current = payload.from;
        pendingOfferRef.current = payload.sdp ?? null;
        setCallType(payload.call_type ?? "audio");
        setCallState("incoming");
        return;
      }

      if (payload.type === "reject" || payload.type === "end") {
        await stopCall(false);
        return;
      }

      if (payload.type === "answer" && payload.sdp && peerRef.current) {
        await peerRef.current.setRemoteDescription(
          new RTCSessionDescription(payload.sdp)
        );

        for (const candidate of pendingIceRef.current) {
          await peerRef.current.addIceCandidate(
            new RTCIceCandidate(candidate)
          );
        }

        pendingIceRef.current = [];
        setCallState("connected");
        return;
      }

      if (payload.type === "ice" && payload.candidate) {
        if (peerRef.current?.remoteDescription) {
          await peerRef.current.addIceCandidate(
            new RTCIceCandidate(payload.candidate)
          );
        } else {
          pendingIceRef.current.push(payload.candidate);
        }
      }
    },
    [callState, stopCall, user]
  );

  useEffect(() => {
    if (!supabase || !user || !id) return;

    let active = true;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    async function loadConversation() {
      setLoading(true);
      setError("");

      try {
        const { data: conversation, error: conversationError } =
          await supabase!
            .from("conversations")
            .select("*")
            .eq("id", id)
            .maybeSingle();

        if (conversationError) throw conversationError;
        if (!conversation) throw new Error("Conversation not found.");

        const isParticipant =
          conversation.participant_a === user!.id ||
          conversation.participant_b === user!.id;

        if (!isParticipant) {
          throw new Error("You do not have access to this conversation.");
        }

        const otherId =
          conversation.participant_a === user!.id
            ? conversation.participant_b
            : conversation.participant_a;

        otherUserIdRef.current = otherId;

        const [profileResult, messageResult] = await Promise.all([
          supabase!
            .from("public_profile_cards")
            .select("id,display_name,username,avatar_url,account_role")
            .eq("id", otherId)
            .maybeSingle(),
          getMessages(id),
        ]);

        if (profileResult.error) throw profileResult.error;

        if (!active) return;

        setPerson(profileResult.data as PublicPerson | null);
        setMessages(messageResult);

        await markMessagesRead(id);

        const { data: sessionData } = await supabase!.auth.getSession();

        if (!sessionData.session || !active) return;

        supabase!.realtime.setAuth(sessionData.session.access_token);

        channel = supabase!.channel(`conversation:${id}`, {
          config: { private: true },
        });

        channel
          .on(
            "postgres_changes",
            {
              event: "INSERT",
              schema: "public",
              table: "messages",
              filter: `conversation_id=eq.${id}`,
            },
            (event) => {
              const incoming = event.new as ChatMessage;
              addMessage(incoming);

              if (incoming.sender_id !== user!.id) {
                void markMessagesRead(id);
              }
            }
          )
          .on("broadcast", { event: "typing" }, ({ payload }) => {
            if (payload?.sender_id === otherId) {
              setTyping(Boolean(payload.typing));

              if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
              }

              if (payload.typing) {
                typingTimeoutRef.current = setTimeout(
                  () => setTyping(false),
                  3000
                );
              }
            }
          })
          .on("broadcast", { event: "signal" }, ({ payload }) => {
            void handleSignal(payload as SignalPayload);
          })
          .subscribe((status) => {
            if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
              setError("Live connection interrupted. Refresh this conversation.");
            }
          });
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to open conversation."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadConversation();

    return () => {
      active = false;

      if (channel && supabase) {
        void supabase.removeChannel(channel);
      }

      channelRef.current = null;

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      void stopCall(false);
    };
  }, [id, user?.id, addMessage, handleSignal, stopCall]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    if (!supabase || !id || !user) return;

    let active = true;
    let localChannel: ReturnType<typeof supabase.channel> | null = null;

    async function subscribe() {
      const { data } = await supabase!.auth.getSession();
      if (!data.session || !active) return;

      supabase!.realtime.setAuth(data.session.access_token);

      localChannel = supabase!.channel(`conversation:${id}`, {
        config: { private: true },
      });

      localChannel.subscribe((status) => {
        if (status === "SUBSCRIBED" && active) {
          channelRef.current = localChannel;
        }
      });
    }

    void subscribe();

    return () => {
      active = false;
      if (localChannel) void supabase!.removeChannel(localChannel);
      channelRef.current = null;
    };
  }, [id, user?.id]);

  async function submitMessage(event: FormEvent) {
    event.preventDefault();

    if (!supabase || !user || !id || !text.trim() || sending) return;

    const body = text.trim();
    setSending(true);
    setText("");

    try {
      const { data, error: insertError } = await supabase
        .from("messages")
        .insert({
          conversation_id: id,
          sender_id: user.id,
          body,
          message_type: "text",
        })
        .select()
        .single();

      if (insertError) throw insertError;

      addMessage(data as ChatMessage);
      await sendBroadcast("typing", {
        sender_id: user.id,
        typing: false,
      });
    } catch (err) {
      setText(body);
      setError(err instanceof Error ? err.message : "Message could not be sent.");
    } finally {
      setSending(false);
    }
  }

  function handleTyping(value: string) {
    setText(value);

    if (!user) return;

    void sendBroadcast("typing", {
      sender_id: user.id,
      typing: value.trim().length > 0,
    });
  }

  async function uploadFile(file: File, forcedType?: MessageType) {
    if (!supabase || !user || !id) return;

    const type = forcedType ?? getMessageType(file);

    if (!type) {
      setError("Choose an image, video or audio file.");
      return;
    }

    if (file.size > MAX_UPLOAD_SIZE) {
      setError("Files must be 50 MB or smaller.");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "bin";
      const path = `${user.id}/${id}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, {
          contentType: file.type || "application/octet-stream",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(path);

      const { data, error: messageError } = await supabase
        .from("messages")
        .insert({
          conversation_id: id,
          sender_id: user.id,
          body: "",
          message_type: type,
          media_url: urlData.publicUrl,
          media_name: file.name,
          media_mime_type: file.type,
          media_size_bytes: file.size,
        })
        .select()
        .single();

      if (messageError) throw messageError;

      addMessage(data as ChatMessage);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "File could not be uploaded."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (file) await uploadFile(file);
    event.target.value = "";
  }

  async function startVoiceNote() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Your browser does not support voice recording.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      const preferredType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "";

      const recorder = new MediaRecorder(
        stream,
        preferredType ? { mimeType: preferredType } : undefined
      );

      recordingChunksRef.current = [];
      recorderRef.current = recorder;
      recordingRef.current = true;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordingChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        recordingRef.current = false;
        stream.getTracks().forEach((track) => track.stop());

        const blob = new Blob(recordingChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        if (blob.size > 0) {
          const extension = blob.type.includes("mp4") ? "mp4" : "webm";
          const file = new File(
            [blob],
            `voice-note-${Date.now()}.${extension}`,
            { type: blob.type }
          );

          await uploadFile(file, "voice");
        }
      };

      recorder.start();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Microphone permission was denied."
      );
    }
  }

  function stopVoiceNote() {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
  }

  function renderMessage(message: ChatMessage) {
    const mine = message.sender_id === user?.id;
    const type = message.message_type || "text";

    return (
      <div
        key={message.id}
        className={`chat-message-row ${mine ? "mine" : "theirs"}`}
      >
        <div className="chat-bubble">
          {type === "image" && message.media_url && (
            <a href={message.media_url} target="_blank" rel="noreferrer">
              <img
                className="chat-media"
                src={message.media_url}
                alt={message.media_name || "Shared image"}
                loading="lazy"
              />
            </a>
          )}

          {type === "video" && message.media_url && (
            <video
              className="chat-media"
              src={message.media_url}
              controls
              playsInline
            />
          )}

          {(type === "audio" || type === "voice") && message.media_url && (
            <div className="chat-audio-message">
              <audio
                className="chat-audio-player"
                src={message.media_url}
                controls
              />
              <small>{message.media_name || "Voice message"}</small>
            </div>
          )}

          {message.body && <p>{message.body}</p>}

          <span className="chat-message-time">
            {formatTime(message.created_at)}
            {mine && message.read_at ? " · Read" : ""}
          </span>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <main className="social-page">
        <p>Opening your conversation...</p>
      </main>
    );
  }

  if (error && !person) {
    return (
      <main className="social-page">
        <p className="social-message">{error}</p>
        <Link to="/inbox">Back to inbox</Link>
      </main>
    );
  }

  return (
    <main className="social-page message-page">
      <section className="chat-page">
        <header className="chat-header">
          <Link to="/inbox" className="chat-icon-button" aria-label="Back">
            <ArrowLeft size={19} />
          </Link>

          <span className="online-avatar">
            {person?.avatar_url ? (
              <img src={person.avatar_url} alt="" />
            ) : (
              <span className="online-avatar-fallback">
                {(person?.display_name || "A").slice(0, 1).toUpperCase()}
              </span>
            )}
          </span>

          <div className="chat-header-person">
            <strong>{person?.display_name || "AFRINET member"}</strong>
            <small>{typing ? "Typing..." : "AFRINET conversation"}</small>
          </div>

          <div className="chat-header-actions">
            <button
              className="chat-icon-button"
              title="Audio call"
              onClick={() => void startCall("audio")}
              disabled={callState !== "idle"}
            >
              <Phone size={17} />
            </button>

            <button
              className="chat-icon-button"
              title="Video call"
              onClick={() => void startCall("video")}
              disabled={callState !== "idle"}
            >
              <Video size={17} />
            </button>
          </div>
        </header>

        {error && <p className="social-message">{error}</p>}

        <div className="chat-messages">
          {messages.length === 0 && (
            <div className="social-empty">
              <ImageIcon size={30} />
              <h3>Start the conversation</h3>
              <p>Send a message, image, video or voice note.</p>
            </div>
          )}

          {messages.map(renderMessage)}

          {typing && (
            <div className="chat-typing" aria-label="Typing">
              <span />
              <span />
              <span />
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form className="chat-composer" onSubmit={submitMessage}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*,audio/*"
            hidden
            onChange={handleFileChange}
          />

          <button
            type="button"
            className="chat-attachment-button"
            title="Attach image, video or audio"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? (
              <LoaderCircle className="spin" size={18} />
            ) : (
              <Paperclip size={18} />
            )}
          </button>

          <textarea
            value={text}
            onChange={(event) => handleTyping(event.target.value)}
            placeholder="Write a message..."
            rows={1}
            maxLength={5000}
          />

          <button
            type="button"
            className="chat-attachment-button"
            title={recordingRef.current ? "Stop voice note" : "Record voice note"}
            onClick={() =>
              recordingRef.current ? stopVoiceNote() : void startVoiceNote()
            }
          >
            {recordingRef.current ? <X size={18} /> : <Mic size={18} />}
          </button>

          <button
            type="submit"
            className="chat-send-button"
            disabled={!text.trim() || sending}
            aria-label="Send message"
          >
            <Send size={18} />
          </button>
        </form>
      </section>

      {callState !== "idle" && (
        <div className="call-overlay">
          <section className="call-panel">
            {callState === "incoming" ? (
              <>
                <h2>Incoming {callType} call</h2>
                <p>{person?.display_name || "AFRINET member"} is calling you.</p>
                <div className="call-controls">
                  <button
                    className="call-control accept-call"
                    onClick={() => void acceptCall()}
                    aria-label="Accept call"
                  >
                    <Phone size={21} />
                  </button>
                  <button
                    className="call-control end-call"
                    onClick={() => {
                      if (user && otherUserIdRef.current) {
                        void sendSignal({
                          type: "reject",
                          from: user.id,
                          to: otherUserIdRef.current,
                        });
                      }
                      void stopCall(false);
                    }}
                    aria-label="Reject call"
                  >
                    <PhoneOff size={21} />
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2>
                  {callState === "calling"
                    ? "Calling..."
                    : "Call connected"}
                </h2>
                <p>{person?.display_name || "AFRINET member"}</p>

                {callType === "video" && (
                  <div className="call-video-grid">
                    <video
                      ref={remoteVideoRef}
                      className="call-video"
                      autoPlay
                      playsInline
                    />
                    <video
                      ref={localVideoRef}
                      className="call-video call-local-video"
                      autoPlay
                      muted
                      playsInline
                    />
                  </div>
                )}

                {callType === "audio" && (
                  <div className="call-audio-avatar">
                    {(person?.display_name || "A").slice(0, 1).toUpperCase()}
                  </div>
                )}

                <div className="call-controls">
                  <button
                    className="call-control"
                    onClick={() => {
                      const tracks = localStreamRef.current?.getAudioTracks() || [];
                      const next = !callMuted;
                      tracks.forEach((track) => (track.enabled = !next));
                      setCallMuted(next);
                    }}
                    aria-label="Toggle microphone"
                  >
                    {callMuted ? <MicOff size={20} /> : <Mic size={20} />}
                  </button>

                  {callType === "video" && (
                    <button
                      className="call-control"
                      onClick={() => {
                        const tracks = localStreamRef.current?.getVideoTracks() || [];
                        const next = !cameraOff;
                        tracks.forEach((track) => (track.enabled = !next));
                        setCameraOff(next);
                      }}
                      aria-label="Toggle camera"
                    >
                      {cameraOff ? <VideoOff size={20} /> : <Video size={20} />}
                    </button>
                  )}

                  <button
                    className="call-control end-call"
                    onClick={() => void stopCall(true)}
                    aria-label="End call"
                  >
                    <PhoneOff size={20} />
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
