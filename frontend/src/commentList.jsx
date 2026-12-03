import { useContext } from "react";
import { UserContext } from "./context/UserContext";
import { CommentInteract } from "./commentInteract";

export const CommentList = () => {
  const { comments = [] } = useContext(UserContext);

  const choseAvatar = (avatarSrc) => {
    if (!avatarSrc) return "/images/avatars/image-default.png";
    if (avatarSrc.startsWith("/uploads")) {
      return `${import.meta.env.VITE_API_URL}${avatarSrc}`;
    }
    return avatarSrc;
  };
  if (!comments.length) {
    return <p>No comments</p>;
  }

  return (
    <div>
      {comments.map((comment, index) => (
        <div className='comment__container' key={comment.id ?? index}>
          <div className='comment__vote__container'>
            <CommentInteract comment={comment} />
          </div>
          <div>
            <img
              src={choseAvatar(comment.avatar)}
              alt={`${comment.username}'s profile picture`}
              className='comment__avatar'
            />
            <span>{comment.username}</span>
          </div>
          <p>{comment.content}</p>
        </div>
      ))}
    </div>
  );
};
