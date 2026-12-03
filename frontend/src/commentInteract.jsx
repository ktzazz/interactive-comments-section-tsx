import { useContext } from "react";
import { UserContext } from "./context/UserContext";

export const CommentInteract = ({ comment }) => {
  const { user, handleVote } = useContext(UserContext);

  //make sure if the user already voted on the comment
  const currentVote = user ? comment.votedBy?.[user.username] : null;
  return (
    <div className='vote__container'>
      <button
        onClick={() => handleVote(comment.id, "up")}
        className={currentVote === "up" ? "voted" : ""}
      >
        +
      </button>

      <span>{comment.score}</span>

      <button
        onClick={() => handleVote(comment.id, "down")}
        className={currentVote === "down" ? "voted" : ""}
      >
        -
      </button>
    </div>
  );
};
