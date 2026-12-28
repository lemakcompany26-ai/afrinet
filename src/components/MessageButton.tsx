import { useNavigate } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { getOrCreateConversation } from '../lib/social';

type Props = {
  userId: string;
  contextType?: string;
  contextId?: string | null;
  label?: string;
};

export default function MessageButton({
  userId,
  contextType = 'general',
  contextId = null,
  label = 'Message',
}: Props) {
  const navigate = useNavigate();

  async function openChat() {
    try {
      const conversation = await getOrCreateConversation(
        userId,
        contextType,
        contextId,
      );
      navigate(`/messages/${conversation.id}`);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to start conversation.');
    }
  }

  return (
    <button className="social-primary-button" onClick={openChat}>
      <MessageCircle size={17} /> {label}
    </button>
  );
}
