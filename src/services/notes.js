const API_URL = "https://class-sharing-1.onrender.com/api";

const getHeaders = () => {
  const token = localStorage.getItem("classsharing_token");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };
};

export const getTopicNotes = async (
  subjectId,
  moduleIndex,
  topicIndex
) => {
  const response = await fetch(
    `${API_URL}/${encodeURIComponent(subjectId)}/${moduleIndex}/${topicIndex}`,
    {
      method: "GET",
      headers: getHeaders()
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to load notes");
  }

  return data.content || "";
};

export const saveTopicNotes = async (
  subjectId,
  moduleIndex,
  topicIndex,
  content
) => {
  const response = await fetch(
    `${API_URL}/${encodeURIComponent(subjectId)}/${moduleIndex}/${topicIndex}`,
    {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify({ content })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to save notes");
  }

  return data;
};