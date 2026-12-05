
import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";

import {
  BookOpen,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  FileText,
} from "lucide-react";

import subjects from "../../data/subjects";
import subjectSyllabus from "../../data/subjectSyllabus";
import "../../styles/SubjectModules.css";

function SubjectModules() {
  const { subjectId } = useParams();
  const navigate = useNavigate();

  const [expandedModule, setExpandedModule] = useState(null);

  const subject = subjects.find(
    (item) => item.id === subjectId
  );

  const modules =
    subjectSyllabus[subjectId]?.modules || [];

  if (!subject) {
    return (
      <div className="modules-page">
        <h2>Subject not found</h2>
        <button onClick={() => navigate("/explore")}>
          Back to Semesters
        </button>
      </div>
    );
  }

  const toggleModule = (moduleKey) => {
    setExpandedModule((previousModule) =>
      previousModule === moduleKey ? null : moduleKey
    );
  };

  // Open selected topic learning page
  const openTopic = (moduleIndex, topicIndex) => {
    void navigate(
      `/subject/${subjectId}/module/${moduleIndex}/topic/${topicIndex}`
    );
  };

  return (
    <div className="modules-page">

      {/* Navbar */}
      <header className="modules-navbar">
        <div className="modules-brand">
          <BookOpen size={25} />
          <span>ClassSharing</span>
        </div>

        <button
          className="modules-back"
          onClick={() =>
            navigate(`/subjects/${subject.semesterId}`)
          }
        >
          <ArrowLeft size={18} />
          Back to Subjects
        </button>
      </header>

      <main className="modules-content">

        {/* Subject Heading */}
        <div className="modules-heading">
          <span className="modules-label">
            Subject Learning Area
          </span>

          <h1>{subject.name}</h1>

          <p>Subject Code: {subject.code}</p>

          <div className="modules-count">
            {modules.length} Modules
          </div>
        </div>

        {/* Module Index */}
        <h2 className="module-section-title">
          <FileText size={22} />
          Subject Module Index
        </h2>

        {modules.length > 0 ? (
          <section className="module-list">

            {modules.map((module, index) => {
              const moduleKey = module.id ?? index;

              const isExpanded =
                expandedModule === moduleKey;

              return (
                <div
                  className="module-card"
                  key={moduleKey}
                >

                  {/* Module Button */}
                  <button
                    className="module-card-button"
                    onClick={() =>
                      toggleModule(moduleKey)
                    }
                    aria-expanded={isExpanded}
                  >
                    <div className="module-number">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="module-info">
                      <span>MODULE {index + 1}</span>
                      <h3>{module.title}</h3>
                    </div>

                    {isExpanded ? (
                      <ChevronUp />
                    ) : (
                      <ChevronDown />
                    )}
                  </button>

                  {/* Selected Module Topics */}
                  {isExpanded && (
                    <div className="module-topics">

                      {module.topics?.length > 0 ? (
                        module.topics.map(
                          (topic, topicIndex) => (
                            <button
                              className="topic-row"
                              key={topic.id ?? topic}
                              onClick={() =>
                                openTopic(index, topicIndex)
                              }
                              type="button"
                            >
                              <FileText size={17} />
                              <span>{topic}</span>
                              <span className="topic-open-arrow">
                                →
                              </span>
                            </button>
                          )
                        )
                      ) : (
                        <p>
                          Topics and learning materials
                          will be added from the university syllabus.
                        </p>
                      )}

                    </div>
                  )}

                </div>
              );
            })}

          </section>
        ) : (
          <div className="module-empty">
            <BookOpen size={38} />
            <h3>Syllabus is being added</h3>
            <p>
              The module index for this subject will
              appear here after its syllabus is added.
            </p>
          </div>
        )}

      </main>
    </div>
  );
}

export default SubjectModules;
