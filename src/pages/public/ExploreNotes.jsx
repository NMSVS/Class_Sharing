
import { useState } from "react";
import {
  Search,
  BookOpen,
  Download,
  FileText
} from "lucide-react";

import Navbar from "../../components/Navbar";
import "../../styles/ExploreNotes.css";

const notes = [
  {
    id: 1,
    title: "Python Programming Notes",
    subject: "Python",
    semester: "Semester 1",
    description:
      "Learn Python basics, variables, loops, functions and programming examples."
  },
  {
    id: 2,
    title: "Data Structures Notes",
    subject: "DSA",
    semester: "Semester 2",
    description:
      "Study arrays, linked lists, stacks, queues and trees."
  },
  {
    id: 3,
    title: "Database Management Systems",
    subject: "DBMS",
    semester: "Semester 3",
    description:
      "Understand SQL, normalization, database design and queries."
  },
  {
    id: 4,
    title: "Operating Systems Notes",
    subject: "OS",
    semester: "Semester 3",
    description:
      "Explore processes, threads, scheduling and memory management."
  },
  {
    id: 5,
    title: "Java Programming Notes",
    subject: "Java",
    semester: "Semester 2",
    description:
      "Learn Java syntax, object-oriented programming and collections."
  },
  {
    id: 6,
    title: "Computer Networks Notes",
    subject: "CN",
    semester: "Semester 4",
    description:
      "Understand networking concepts, protocols and communication."
  }
];

function ExploreNotes() {
  const [search, setSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("All");

  const subjects = [
    "All",
    "Python",
    "DSA",
    "DBMS",
    "OS",
    "Java",
    "CN"
  ];

  const filteredNotes = notes.filter((note) => {
    const matchesSearch =
      note.title.toLowerCase().includes(search.toLowerCase()) ||
      note.subject.toLowerCase().includes(search.toLowerCase()) ||
      note.description.toLowerCase().includes(search.toLowerCase());

    const matchesSubject =
      selectedSubject === "All" ||
      note.subject === selectedSubject;

    return matchesSearch && matchesSubject;
  });

  const handleDownload = () => {
    alert("Please login to download study materials.");
  };

  return (
    <>
      <Navbar />

      <main className="explore-page">

        {/* Page Heading */}
        <section className="explore-heading">
          <span className="explore-tag">
            LEARN • SHARE • GROW
          </span>

          <h1>
            Explore Study <span>Resources</span>
          </h1>

          <p>
            Find notes, discover new subjects and learn
            together with your academic community.
          </p>

          {/* Search Bar */}
          <div className="search-box">
            <Search size={21} />

            <input
              type="text"
              placeholder="Search notes, subjects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </section>

        {/* Subject Filters */}
        <section className="subject-filters">
          {subjects.map((subject) => (
            <button
              key={subject}
              className={
                selectedSubject === subject ? "filter-btn active" : "filter-btn"
              }
              onClick={() => setSelectedSubject(subject)}
            >
              {subject}
            </button>
          ))}
        </section>

        {/* Notes List */}
        <section className="notes-section">

          <div className="notes-heading">
            <div>
              <h2>Study Materials</h2>
              <p>Explore resources shared by students.</p>
            </div>

            <span className="resource-count">
              {filteredNotes.length} Resources
            </span>
          </div>

          <div className="notes-grid">

            {filteredNotes.map((note) => (
              <article className="note-card" key={note.id}>

                <div className="note-card-top">
                  <div className="note-icon">
                    <BookOpen size={27} />
                  </div>

                  <span className="subject-tag">
                    {note.subject}
                  </span>
                </div>

                <span className="semester-tag">
                  {note.semester}
                </span>

                <h3>{note.title}</h3>

                <p>{note.description}</p>

                <div className="note-card-footer">
                  <span>
                    <FileText size={16} />
                    Study Notes
                  </span>

                  <button
                    className="download-btn"
                    onClick={handleDownload}
                  >
                    <Download size={16} />
                    Download
                  </button>
                </div>

              </article>
            ))}

          </div>

          {filteredNotes.length === 0 && (
            <div className="empty-state">
              <Search size={35} />
              <h3>No resources found</h3>
              <p>Try another keyword or subject.</p>
            </div>
          )}

        </section>
      </main>
    </>
  );
}

export default ExploreNotes;
