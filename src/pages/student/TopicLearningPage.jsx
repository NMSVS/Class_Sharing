
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import {
  BookOpen,
  ArrowLeft,
  FileText,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  NotebookPen,
  Download,
  Save,
  Upload,
  Clock,
  CheckCircle,
  XCircle
} from "lucide-react";

import subjects from "../../data/subjects";
import subjectSyllabus from "../../data/subjectSyllabus";
import topicContent, { moduleNotes } from "../../data/topicContent";

import {
  getTopicNotes,
  saveTopicNotes
} from "../../services/notes";

import "../../styles/TopicLearningPage.css";

const API_URL = "https://class-sharing-1.onrender.com/api";

const getToken = () =>
  localStorage.getItem("classsharing_token");

function TopicLearningPage() {
  const { subjectId, moduleIndex, topicIndex } = useParams();
  const navigate = useNavigate();

  const [personalNotes, setPersonalNotes] = useState("");
  const [notesLoading, setNotesLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notesMessage, setNotesMessage] = useState("");
  const [notesError, setNotesError] = useState("");

  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDescription, setUploadDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadError, setUploadError] = useState("");

  const [myUploads, setMyUploads] = useState([]);
  const [sharedNotes, setSharedNotes] = useState([]);
  const [sharedLoading, setSharedLoading] = useState(true);

  const subject = subjects.find((item) => item.id === subjectId);
  const modules = subjectSyllabus[subjectId]?.modules || [];

  const mIndex = Number(moduleIndex);
  const tIndex = Number(topicIndex);

  const selectedModule = modules[mIndex];
  const selectedTopic = selectedModule?.topics?.[tIndex];

  const content = topicContent[subjectId]?.[mIndex]?.[tIndex];
  const notes = moduleNotes[subjectId]?.[mIndex] || [];

  // Match backend notes to the currently opened topic
  const matchesCurrentTopic = (note) =>
    String(note.subject_id) === String(subjectId) &&
    String(note.module_title || "").trim() ===
      String(selectedModule?.title || "").trim() &&
    String(note.topic_title || "").trim() ===
      String(selectedTopic || "").trim();

  // Load personal notes
  useEffect(() => {
    let cancelled = false;

    const loadNotes = async () => {
      setNotesLoading(true);
      setPersonalNotes("");
      setNotesMessage("");
      setNotesError("");

      try {
        const savedNotes = await getTopicNotes(
          subjectId,
          mIndex,
          tIndex
        );

        if (!cancelled) {
          setPersonalNotes(savedNotes);
        }
      } catch (error) {
        if (!cancelled) {
          setNotesError(error.message || "Unable to load notes.");
        }
      } finally {
        if (!cancelled) {
          setNotesLoading(false);
        }
      }
    };

    if (subject && selectedModule && selectedTopic) {
      loadNotes();
    } else {
      setNotesLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [subjectId, mIndex, tIndex]);

  // Load personal uploads and approved shared PDFs
  useEffect(() => {
    let cancelled = false;

    const loadSharedNotes = async () => {
      setSharedLoading(true);
      setUploadError("");

      try {
        const token = getToken();

        if (!token) {
          throw new Error("Please log in again.");
        }

        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [mineResponse, sharedResponse] = await Promise.all([
          fetch(`${API_URL}/shared-notes/mine`, { headers }),
          fetch(
            `${API_URL}/shared-notes?subjectId=${encodeURIComponent(subjectId)}`,
            { headers }
          )
        ]);

        const mineData = await mineResponse.json();
        const sharedData = await sharedResponse.json();

        if (!mineResponse.ok) {
          throw new Error(
            mineData.message || "Unable to load your uploads."
          );
        }

        if (!sharedResponse.ok) {
          throw new Error(
            sharedData.message || "Unable to load approved notes."
          );
        }

        const mine = Array.isArray(mineData)
          ? mineData
          : mineData.notes || [];

        const shared = Array.isArray(sharedData)
          ? sharedData
          : sharedData.notes || [];

        if (!cancelled) {
          // Match module and topic using actual backend response fields
          setMyUploads(mine.filter(matchesCurrentTopic));

          setSharedNotes(shared.filter(matchesCurrentTopic));
        }
      } catch (error) {
        if (!cancelled) {
          setUploadError(
            error.message || "Unable to load shared notes."
          );
        }
      } finally {
        if (!cancelled) {
          setSharedLoading(false);
        }
      }
    };

    if (subject && selectedModule && selectedTopic) {
      loadSharedNotes();
    } else {
      setSharedLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [subjectId, mIndex, tIndex]);

  // Save personal notes
  const handleSaveNotes = async () => {
    setSaving(true);
    setNotesMessage("");
    setNotesError("");

    try {
      await saveTopicNotes(
        subjectId,
        mIndex,
        tIndex,
        personalNotes
      );

      setNotesMessage("Your notes were saved successfully!");
    } catch (error) {
      setNotesError(error.message || "Unable to save notes.");
    } finally {
      setSaving(false);
    }
  };

  // Upload PDF
  const handleUpload = async (event) => {
    event.preventDefault();

    setUploadMessage("");
    setUploadError("");

    const token = getToken();

    if (!token) {
      setUploadError("Please log in again before uploading.");
      return;
    }

    if (!uploadTitle.trim()) {
      setUploadError("Please enter a title.");
      return;
    }

    if (!selectedFile) {
      setUploadError("Please select a PDF.");
      return;
    }

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setUploadError("Only PDF files are allowed.");
      return;
    }

    const formData = new FormData();

    formData.append("title", uploadTitle.trim());
    formData.append("description", uploadDescription);
    formData.append("subjectId", subjectId);
    formData.append("moduleIndex", String(mIndex));
    formData.append("topicIndex", String(tIndex));
    formData.append("file", selectedFile);

    setUploading(true);

    try {
      const response = await fetch(`${API_URL}/shared-notes`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "PDF upload failed.");
      }

      setUploadMessage(
        "PDF uploaded successfully! Waiting for admin approval."
      );

      setUploadTitle("");
      setUploadDescription("");
      setSelectedFile(null);

      const fileInput = document.getElementById("shared-pdf-file");
      if (fileInput) fileInput.value = "";

      await refreshMyUploads(token);
    } catch (error) {
      setUploadError(error.message || "Unable to upload PDF.");
    } finally {
      setUploading(false);
    }
  };

  // Refresh student uploads after uploading
  const refreshMyUploads = async (token = getToken()) => {
    try {
      const response = await fetch(
        `${API_URL}/shared-notes/mine`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to refresh uploads.");
      }

      const uploads = Array.isArray(data)
        ? data
        : data.notes || [];

      setMyUploads(uploads.filter(matchesCurrentTopic));
    } catch (error) {
      setUploadError(error.message);
    }
  };

  // Open an authenticated PDF
  const openSharedPDF = async (noteId) => {
    try {
      const token = getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/shared-notes/${noteId}/file`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Unable to open this PDF.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      window.open(url, "_blank");

      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (error) {
      setUploadError(error.message);
    }
  };

  // Previous and Next navigation
  const allTopics = modules.flatMap((module, mi) =>
    (module.topics || []).map((topic, ti) => ({
      topic,
      moduleIndex: mi,
      topicIndex: ti
    }))
  );

  const currentPosition = allTopics.findIndex(
    (item) =>
      item.moduleIndex === mIndex &&
      item.topicIndex === tIndex
  );

  const previousTopic =
    currentPosition > 0 ? allTopics[currentPosition - 1] : null;

  const nextTopic =
    currentPosition < allTopics.length - 1
      ? allTopics[currentPosition + 1]
      : null;

  const openTopic = (item) => {
    if (!item) return;

    navigate(
      `/subject/${subjectId}/module/${item.moduleIndex}/topic/${item.topicIndex}`
    );
  };

  if (!subject || !selectedModule || !selectedTopic) {
    return (
      <div className="topic-page">
        <h2>Topic not found</h2>
        <button onClick={() => navigate("/explore")}>
          Back to Explore
        </button>
      </div>
    );
  }

  return (
    <div className="topic-page">
      <header className="topic-navbar">
        <div className="topic-brand">
          <BookOpen size={25} />
          <span>ClassSharing</span>
        </div>

        <button
          className="topic-back-button"
          onClick={() => navigate(`/subject/${subjectId}`)}
        >
          <ArrowLeft size={18} />
          Back to Modules
        </button>
      </header>

      <main className="topic-content">
        <div className="topic-breadcrumb">
          {subject.name} / Module {mIndex + 1} / Topic {tIndex + 1}
        </div>

        <section className="topic-heading">
          <div className="topic-icon">
            <GraduationCap size={30} />
          </div>

          <span className="topic-label">
            MODULE {mIndex + 1}
          </span>

          <h1>{selectedTopic}</h1>
          <p>{selectedModule.title}</p>
        </section>

        {/* Topic Explanation */}
        <section className="topic-section">
          <div className="topic-section-heading">
            <BookOpen size={22} />
            <h2>Topic Explanation</h2>
          </div>

          {content?.explanation ? (
            <div className="topic-description">
              {content.explanation}
            </div>
          ) : (
            <p>Explanation for this topic is being prepared.</p>
          )}
        </section>

        {/* Important Points */}
        <section className="topic-section">
          <div className="topic-section-heading">
            <GraduationCap size={22} />
            <h2>Important Points</h2>
          </div>

          {content?.importantPoints?.length > 0 ? (
            <ul className="topic-points">
              {content.importantPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          ) : (
            <p>Important revision points will be added here.</p>
          )}
        </section>

        {/* Examples */}
        <section className="topic-section">
          <div className="topic-section-heading">
            <NotebookPen size={22} />
            <h2>Examples and Practice</h2>
          </div>

          {content?.examples?.length > 0 ? (
            content.examples.map((example) => (
              <div className="topic-example" key={example}>
                {example}
              </div>
            ))
          ) : (
            <p>Examples and practice questions will be added here.</p>
          )}
        </section>

        {/* Module Study Notes */}
        <section className="topic-section">
          <div className="topic-section-heading">
            <FileText size={22} />
            <h2>Module {mIndex + 1} Study Notes</h2>
          </div>

          {notes.length > 0 ? (
            <div className="topic-notes">
              {notes.map((note) => (
                <div
                  className="topic-note-item"
                  key={note.url || note.title}
                >
                  <FileText size={20} />
                  <span>{note.title}</span>

                  <a href={note.url} target="_blank" rel="noreferrer">
                    <Download size={18} />
                    View PDF
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p>Module study notes will be available here.</p>
          )}
        </section>

        {/* Upload Shared Notes */}
        <section className="topic-section">
          <div className="topic-section-heading">
            <Upload size={22} />
            <h2>Share Your Notes</h2>
          </div>

          <p>
            Upload your PDF notes. They will be visible to everyone
            after admin approval.
          </p>

          <form
            className="shared-upload-form"
            onSubmit={handleUpload}
          >
            <label>Note Title</label>

            <input
              type="text"
              value={uploadTitle}
              onChange={(e) => setUploadTitle(e.target.value)}
              placeholder="Enter your notes title"
              required
            />

            <label>Description</label>

            <textarea
              value={uploadDescription}
              onChange={(e) => setUploadDescription(e.target.value)}
              placeholder="Brief description"
              rows={3}
            />

            <label>Select PDF</label>

            <input
              id="shared-pdf-file"
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) =>
                setSelectedFile(e.target.files?.[0] || null)
              }
              required
            />

            <button
              type="submit"
              className="topic-nav-button"
              disabled={uploading}
            >
              <Upload size={18} />
              {uploading ? "Uploading..." : "Upload Notes"}
            </button>

            {uploadMessage && (
              <p className="upload-success" role="status">
                {uploadMessage}
              </p>
            )}

            {uploadError && (
              <p className="upload-error" role="alert">
                {uploadError}
              </p>
            )}
          </form>
        </section>

        {/* My Uploaded Notes */}
        <section className="topic-section">
          <div className="topic-section-heading">
            <Clock size={22} />
            <h2>My Uploaded Notes</h2>
          </div>

          {sharedLoading ? (
            <p>Loading your uploads...</p>
          ) : myUploads.length > 0 ? (
            <div className="topic-notes">
              {myUploads.map((note) => (
                <div className="topic-note-item" key={note.id}>
                  <FileText size={20} />
                  <span>
                    {note.title || note.original_name}
                  </span>

                  <span>
                    {note.status === "approved" ? (
                      <>
                        <CheckCircle size={16} /> Approved
                      </>
                    ) : note.status === "rejected" ? (
                      <>
                        <XCircle size={16} /> Rejected
                      </>
                    ) : (
                      <>
                        <Clock size={16} /> Pending
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p>You have not uploaded any notes for this topic yet.</p>
          )}
        </section>

        {/* Approved Shared Notes */}
        <section className="topic-section">
          <div className="topic-section-heading">
            <CheckCircle size={22} />
            <h2>Shared Notes from Students</h2>
          </div>

          {sharedLoading ? (
            <p>Loading shared notes...</p>
          ) : sharedNotes.length > 0 ? (
            <div className="topic-notes">
              {sharedNotes.map((note) => (
                <div className="topic-note-item" key={note.id}>
                  <FileText size={20} />

                  <span>
                    {note.title || note.original_name}
                  </span>

                  <button
                    type="button"
                    onClick={() => openSharedPDF(note.id)}
                  >
                    <Download size={17} />
                    View PDF
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p>No approved student notes are available for this topic yet.</p>
          )}
        </section>

        {/* Personal Notes */}
        <section className="topic-section">
          <div className="topic-section-heading">
            <NotebookPen size={22} />
            <h2>My Personal Notes</h2>
          </div>

          <p>Write and save your own private notes for this topic.</p>

          {notesLoading ? (
            <p>Loading your notes...</p>
          ) : (
            <>
              <textarea
                className="personal-notes-textarea"
                value={personalNotes}
                onChange={(e) => {
                  setPersonalNotes(e.target.value);
                  setNotesMessage("");
                  setNotesError("");
                }}
                placeholder="Write your personal notes here..."
                rows={8}
              />

              <button
                className="topic-nav-button"
                onClick={handleSaveNotes}
                disabled={saving}
              >
                <Save size={18} />
                {saving ? "Saving..." : "Save Notes"}
              </button>

              {notesMessage && <p role="status">{notesMessage}</p>}
              {notesError && <p role="alert">{notesError}</p>}
            </>
          )}
        </section>

        {/* Previous and Next */}
        <div className="topic-navigation">
          <button
            className="topic-nav-button"
            disabled={!previousTopic}
            onClick={() => openTopic(previousTopic)}
          >
            <ChevronLeft size={18} />
            Previous
          </button>

          <span>
            {currentPosition + 1} / {allTopics.length}
          </span>

          <button
            className="topic-nav-button"
            disabled={!nextTopic}
            onClick={() => openTopic(nextTopic)}
          >
            Next
            <ChevronRight size={18} />
          </button>
        </div>
      </main>
    </div>
  );
}

export default TopicLearningPage;
