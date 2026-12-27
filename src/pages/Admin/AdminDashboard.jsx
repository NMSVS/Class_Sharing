
import { useEffect, useState } from "react";
import {
  CheckCircle,
  XCircle,
  FileText,
  RefreshCw,
  Eye,
  ShieldCheck
} from "lucide-react";
import "../../styles/AdminDashboard.css";

const API_URL = "https://class-sharing-1.onrender.com/api";

function AdminDashboard() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [processingId, setProcessingId] = useState(null);

 const token = localStorage.getItem("classsharing_token");
  const loadPendingNotes = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/shared-notes/pending`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load pending notes.");
      }

      setNotes(Array.isArray(data) ? data : data.notes || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPendingNotes();
  }, []);

  const previewPDF = async (noteId) => {
    try {
      const response = await fetch(
        `${API_URL}/shared-notes/${noteId}/file`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Unable to open PDF.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");

      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      setError(err.message);
    }
  };

  const approveNote = async (id) => {
    setProcessingId(id);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/shared-notes/${id}/approve`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Approval failed.");
      }

      setNotes((previous) => previous.filter((note) => note.id !== id));
      setMessage("Note approved successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  const rejectNote = async (id) => {
    const reason = window.prompt("Enter the reason for rejecting this note:");

    if (reason === null) return;

    setProcessingId(id);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/shared-notes/${id}/reject`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ reason })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Rejection failed.");
      }

      setNotes((previous) => previous.filter((note) => note.id !== id));
      setMessage("Note rejected successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div className="admin-brand">
          <ShieldCheck size={27} />
          <div>
            <h2>ClassSharing Admin</h2>
            <p>Manage student contributions</p>
          </div>
        </div>

        <button
          className="admin-refresh"
          onClick={loadPendingNotes}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </header>

      <main className="admin-container">
        <section className="admin-welcome">
          <h1>Pending Notes Approval</h1>
          <p>
            Review student-uploaded notes before making them
            available to everyone.
          </p>
          <div className="admin-count">
            <FileText size={20} />
            {notes.length} Pending Uploads
          </div>
        </section>

        {message && <p className="admin-success">{message}</p>}
        {error && <p className="admin-error">{error}</p>}

        {loading ? (
          <p className="admin-loading">Loading submissions...</p>
        ) : notes.length === 0 ? (
          <div className="admin-empty">
            <CheckCircle size={42} />
            <h3>All caught up!</h3>
            <p>There are no pending notes to review.</p>
          </div>
        ) : (
          <div className="admin-notes-list">
            {notes.map((note) => {
              const id = note.id;

              return (
                <article className="admin-note-card" key={id}>
                  <div className="admin-note-info">
                    <div className="admin-file-icon">
                      <FileText size={25} />
                    </div>

                    <div>
                      <h3>{note.title || note.file_name || "Untitled Note"}</h3>

                      <p>
                        Subject: {note.subject_name || note.subject_id || "N/A"}
                      </p>

                      <p>
                        Module: {note.module_title || "N/A"}
                      </p>

                      <p>
                        Topic: {note.topic_title || "N/A"}
                      </p>

                      <p>
                        Uploaded by: {note.uploader_name || note.user_name || note.email || "Student"}
                      </p>

                      {note.description && (
                        <p className="admin-description">
                          {note.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="admin-note-actions">
                    <button
                      className="admin-preview"
                      onClick={() => previewPDF(id)}
                    >
                      <Eye size={17} />
                      Preview PDF
                    </button>

                    <button
                      className="admin-approve"
                      disabled={processingId === id}
                      onClick={() => approveNote(id)}
                    >
                      <CheckCircle size={17} />
                      Approve
                    </button>

                    <button
                      className="admin-reject"
                      disabled={processingId === id}
                      onClick={() => rejectNote(id)}
                    >
                      <XCircle size={17} />
                      Reject
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
