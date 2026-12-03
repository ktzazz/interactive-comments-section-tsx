import { useContext, useState } from "react";
import { UserContext } from "./context/UserContext";

export const CommentReply = ({ parentId, replyingTo, onSuccess }) => {
  const { user, addReply } = useContext(UserContext);
  const [content, setContent] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() || sent) return;

    setSent(true);
    try {
      await addReply(parentId, content.trim(), replyingTo);
      setContent("");
      if (onSuccess) onSuccess();
    } finally {
      setSent(false);
    }
  };

  const choseAvatar = (avatarSrc) => {
    if (!avatarSrc) return "/images/avatars/image-default.png";
    if (avatarSrc.startsWith("/uploads")) {
      return `${import.meta.env.VITE_API_URL}${avatarSrc}`;
    }
    return avatarSrc;
  };

  return (
    <form onSubmit={handleSubmit} className='reply__form'>
      <img
        src={choseAvatar(user?.avatar)}
        alt={user?.username || "User profile picture"}
        className='reply__avatar'
      />
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={`Replying to @${replyingTo}...`}
        aria-label={`Reply to ${replyingTo}`}
      />
      <button type='submit' disabled={!content.trim() || sent}>
        Send{" "}
      </button>
    </form>
  );
};
