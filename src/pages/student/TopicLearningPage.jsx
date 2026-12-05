
import { useParams, useNavigate } from "react-router-dom";
import {
  BookOpen,
  ArrowLeft,
  FileText,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  NotebookPen,
} from "lucide-react";

import subjects from "../../data/subjects";
import subjectSyllabus from "../../data/subjectSyllabus";
import "../../styles/TopicLearningPage.css";

function TopicLearningPage() {
  const { subjectId, moduleIndex, topicIndex } = useParams();
  const navigate = useNavigate();

  const subject = subjects.find(
    (item) => item.id === subjectId
  );

  const modules =
    subjectSyllabus[subjectId]?.modules || [];

  const selectedModuleIndex = Number(moduleIndex);
  const selectedTopicIndex = Number(topicIndex);

  const selectedModule = modules[selectedModuleIndex];

  const selectedTopic =
    selectedModule?.topics?.[selectedTopicIndex];

  // Create a list of all topics in this subject
  const allTopics = modules.flatMap((module, mIndex) =>
    (module.topics || []).map((topic, tIndex) => ({
      topic,
      moduleIndex: mIndex,
      topicIndex: tIndex,
      moduleTitle: module.title,
    }))
  );

  const currentTopicPosition = allTopics.findIndex(
    (item) =>
      item.moduleIndex === selectedModuleIndex &&
      item.topicIndex === selectedTopicIndex
  );

  const previousTopic =
    currentTopicPosition > 0
      ? allTopics[currentTopicPosition - 1]
      : null;

  const nextTopic =
    currentTopicPosition < allTopics.length - 1
      ? allTopics[currentTopicPosition + 1]
      : null;

  const openTopic = (item) => {
    void navigate(
      `/subject/${subjectId}/module/${item.moduleIndex}/topic/${item.topicIndex}`
    );
  };

  if (!subject || !selectedModule || !selectedTopic) {
    return (
      <div className="topic-page">
        <h2>Topic not found</h2>
        <button onClick={() => navigate(`/subject/${subjectId}`)}>
          Back to Modules
        </button>
      </div>
    );
  }

  return (
    <div className="topic-page">

      {/* Navbar */}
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

        {/* Breadcrumb */}
        <div className="topic-breadcrumb">
          <span>{subject.name}</span>
          <ChevronRight size={15} />
          <span>Module {selectedModuleIndex + 1}</span>
          <ChevronRight size={15} />
          <span>Topic {selectedTopicIndex + 1}</span>
        </div>

        {/* Topic Heading */}
        <section className="topic-heading">

          <div className="topic-icon">
            <GraduationCap size={30} />
          </div>

          <span className="topic-label">
            MODULE {selectedModuleIndex + 1}
          </span>

          <h1>{selectedTopic}</h1>

          <p>{selectedModule.title}</p>

        </section>

        {/* Topic Overview */}
        <section className="topic-section">

          <div className="topic-section-heading">
            <BookOpen size={22} />
            <h2>Topic Overview</h2>
          </div>

          <p>
            This section is reserved for the explanation
            of this topic. Topic-specific learning content
            can be added here.
          </p>

        </section>

        {/* Study Notes */}
        <section className="topic-section">

          <div className="topic-section-heading">
            <NotebookPen size={22} />
            <h2>Study Notes</h2>
          </div>

          <div className="topic-empty">
            <FileText size={32} />

            <h3>Study materials coming soon</h3>

            <p>
              Handwritten notes, PDF files and other
              study materials for this topic will appear here.
            </p>
          </div>

        </section>

        {/* Navigation */}
        <div className="topic-navigation">

          <button
            className="topic-nav-button"
            disabled={!previousTopic}
            onClick={() => openTopic(previousTopic)}
          >
            <ChevronLeft size={18} />
            Previous Topic
          </button>

          <span>
            Topic {currentTopicPosition + 1} of {allTopics.length}
          </span>

          <button
            className="topic-nav-button"
            disabled={!nextTopic}
            onClick={() => openTopic(nextTopic)}
          >
            Next Topic
            <ChevronRight size={18} />
          </button>

        </div>

      </main>
    </div>
  );
}

export default TopicLearningPage;
