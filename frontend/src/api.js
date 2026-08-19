const API_url = import.meta.env.VITE_API_URL;

export const getComments = async () => {
  const response = await fetch(`${API_url}/api/comments`);
  if (!response.ok) throw new Error("Error loading comments");
  return await response.json();
};

export const createComments = async (newComment) => {
  const response = await fetch(`${API_url}/api/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newComment),
  });
  if (!response.ok) throw new Error("Error saving new comment");
  return await response.json();
};

export const editComments = async (commentId, editedComment) => {
  const response = await fetch(`${API_url}/api/comments/${commentId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(editedComment),
  });
  if (!response.ok) throw new Error("Error saving updated comment");
  return await response.json();
};

export const deleteComments = async (commentId) => {
  const response = await fetch(`${API_url}/api/comments/${commentId}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Could not delete comment");
  return await response.json();
};
