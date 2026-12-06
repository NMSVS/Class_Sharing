
import { useParams, useNavigate } from "react-router-dom";
import {
  BookOpen,
  ArrowLeft,
  FileText,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  NotebookPen,
  Download,
} from "lucide-react";

import subjects from "../../data/subjects";
import subjectSyllabus from "../../data/subjectSyllabus";
import topicContent, { moduleNotes } from "../../data/topicContent";

import "../../styles/TopicLearningPage.css";

function TopicLearningPage() {
  const { subjectId, moduleIndex, topicIndex } = useParams();
  const navigate = useNavigate();

  const subject = subjects.find((item) => item.id === subjectId);
  const modules = subjectSyllabus[subjectId]?.modules || [];

  const mIndex = Number(moduleIndex);
  const tIndex = Number(topicIndex);

  const selectedModule = modules[mIndex];
  const selectedTopic = selectedModule?.topics?.[tIndex];

  const content = topicContent[subjectId]?.[mIndex]?.[tIndex];

  // Module-wise PDF notes
  const notes = moduleNotes[subjectId]?.[mIndex] || [];

  // All topics for Previous / Next navigation
  const allTopics = modules.flatMap((module, mi) =>
    (module.topics || []).map((topic, ti) => ({
      topic,
      moduleIndex: mi,
      topicIndex: ti,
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

    void navigate(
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

        {/* Module-wise Study Notes */}
        <section className="topic-section">
          <div className="topic-section-heading">
            <FileText size={22} />
            <h2>Module {mIndex + 1} Study Notes</h2>
          </div>

          {notes.length > 0 ? (
            <div className="topic-notes">
              {notes.map((note) => (
                <div className="topic-note-item" key={note.url || note.title}>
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
