import { useState, useEffect } from "react";
import { UserContext } from "./UserContext";

const API_url = import.meta.env.VITE_API_URL;

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState([]);

  // when the app loads for the first time, we ask to backend if someone´s logged in
  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch(`${API_url}/api/users/current`);

        if (response.ok) {
          const data = await response.json();
          // if the user is logged in, we update the user state
          setUser(data.user);
        }
      } catch (error) {
        console.error("Error checking session:", error);
      } finally {
        // in any case, we set the loading state to false
        setLoading(false);
      }
    };

    checkSession();
  }, []); // runs only once when the page first loads

  useEffect(() => {
    const readComments = async () => {
      try {
        const response = await fetch(`${API_url}/api/comments`);
        const data = await response.json();
        setComments(data.comments || data);
      } catch (error) {
        console.error("Error getting comments", error);
      }
    };
    readComments();
  }, []);

  // register a new user function
  const registerUser = async (username, password, avatarFile) => {
    try {
      // empty box to save the user files
      const formData = new FormData();
      // get the info from the "name = username" of the form input and asign it
      formData.append("username", username);
      formData.append("password", password);

      // if the user selected a file from their pc, we add it to the box
      // We MUST use "avatar" as the key name in FormData on the frontend
      // because the backend is expecting it in upload.single("avatar")
      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const response = await fetch(`${API_url}/api/users/register`, {
        // cause we´re gonna modify the info
        method: "POST",
        // body closes the box and send it to backend
        // since we're using FormData we don't need a Content-Type cause the nav does it automatically
        // the data that the endpoint needs to complete the task
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Error registering user");

      // if the user is registered, update the user state and auto they login
      setUser(data);
      // the info inside the return is for the other file. Like a green/red light so the form can know if it was a success or not
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // login a user function
  const login = async (username, password) => {
    try {
      const response = await fetch(`${API_url}/api/users/login`, {
        method: "POST",
        // because we´re using stringfy
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Error logging in user");

      setUser(data.user);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // logout a user
  const logout = async () => {
    try {
      await fetch(`${API_url}/api/users/logout`, {
        method: "POST",
      });
      setUser(null);
    } catch (error) {
      console.error("Error logging out user:", error);
    }
  };

  //create new comment
  const newComment = async (content, username, avatar) => {
    try {
      const response = await fetch(`${API_url}/api/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, username, avatar }),
      });

      if (!response.ok) {
        throw new Error("Error creating comment");
      }

      const data = await response.json();

      setComments((prevComments) => [...prevComments, data]);
    } catch (error) {
      console.error("Error creating comment", error);
    }
  };

  const handleVote = async (commentId, voteType) => {
    if (!user) return; //if there's no logged user, it does nothing
    try {
      const response = await fetch(`${API_url}/api/comments/${commentId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user.username, voteType }),
      });

      if (!response.ok) {
        throw new Error("Voting Error");
      }
      const data = await response.json(); //brings {success,score, userVote}
      //update the voted comment
      setComments((prevComments) =>
        prevComments.map((comment) => {
          if (comment.id === commentId) {
            return {
              ...comment,
              score: data.score,
              votedBy: {
                ...comment.votedBy,
                [user.username]: data.userVote,
              },
            };
          }
          return comment;
        }),
      );
    } catch (error) {
      console.error("Error voting for comment", error);
    }
  };

  const addReply = async (parentId, content, replyingTo) => {
    try {
      const response = await fetch(`${API_url}/api/comments/${parentId}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          replyingTo,
          username: user?.username,
          avatar: user?.avatar,
        }),
      });
      if (!response.ok) {
        throw new Error("Error creating new reply");
      }
      const { parentId: updatedParentId, reply } = await response.json();

      setComments((prevComments) =>
        prevComments.map((comment) =>
          comment.id === updatedParentId
            ? { ...comment, replies: [...(comment.replies || []), reply] }
            : comment,
        ),
      );
    } catch (error) {
      console.error("Error creating comment", error);
    }
  };

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        registerUser,
        login,
        logout,
        comments,
        newComment,
        handleVote,
        addReply,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
