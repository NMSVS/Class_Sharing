
import { useParams, useNavigate } from "react-router-dom";
import { BookOpen, ArrowLeft, ChevronRight } from "lucide-react";
import subjects from "../../data/subjects";
import "../../styles/SubjectList.css";

function SubjectList() {
  const { semesterId } = useParams();
  const navigate = useNavigate();

  const selectedSubjects = subjects.filter(
    (subject) => subject.semesterId === Number(semesterId)
  );

  const semesterNames = {
    1: "1-1",
    2: "1-2",
    3: "2-1",
    4: "2-2",
    5: "3-1",
    6: "3-2",
    7: "4-1",
    8: "4-2",
  };

  const semesterName = semesterNames[semesterId];

  return (
    <div className="subjects-page">
      <header className="subjects-navbar">
        <div className="subjects-brand">
          <BookOpen size={26} />
          <span>ClassSharing</span>
        </div>

        <button
          className="back-button"
          onClick={() => navigate("/explore")}
        >
          <ArrowLeft size={18} />
          Back to Semesters
        </button>
      </header>

      <main className="subjects-content">
        <div className="subjects-heading">
          <span className="subjects-label">
            B.Tech Learning Portal
          </span>

          <h1>{semesterName} Semester Subjects</h1>

          <p>
            Select a subject to explore its modules, topics,
            notes and learning materials.
          </p>

          <div className="subject-count">
            {selectedSubjects.length} Subjects Available
          </div>
        </div>

        <section className="subjects-grid">
          {selectedSubjects.length > 0 ? (
            selectedSubjects.map((subject, index) => (
              <button
                className="subject-card"
                key={subject.id}
                onClick={() =>
                  navigate(`/subject/${subject.id}`)
                }
              >
                <div className="subject-number">
                  {String(index + 1).padStart(2, "0")}
                </div>

                <div className="subject-icon">
                  <BookOpen size={25} />
                </div>

                <div className="subject-details">
                  <span>{subject.code}</span>
                  <h2>{subject.name}</h2>
                  <p>View Modules and Topics</p>
                </div>

                <ChevronRight className="subject-arrow" />
              </button>
            ))
          ) : (
            <div className="no-subjects">
              <BookOpen size={35} />
              <h2>No subjects added yet</h2>
              <p>Subjects for this semester will appear here.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default SubjectList;
