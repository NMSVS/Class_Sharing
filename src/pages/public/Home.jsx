
import { Link } from "react-router-dom";
import {
  BookOpen,
  Brain,
  Upload,
  Search,
  Users,
  ArrowRight
} from "lucide-react";

import Navbar from "../../components/Navbar";
import "../../styles/Home.css";

function Home() {
  return (
    <>
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="hero">
          <div className="hero-content">

            <span className="hero-tag">
              YOUR ACADEMIC LEARNING COMMUNITY
            </span>

            <h1>
              Learn Better.
              <br />
              <span>Share Smarter.</span>
            </h1>

            <p>
              Discover study materials, share your knowledge,
              and make learning easier with ClassSharing.
            </p>

            <div className="hero-buttons">
              <Link to="/explore" className="primary-btn">
                Explore Notes <ArrowRight size={18} />
              </Link>

              <Link to="/signup" className="secondary-btn">
                Join Community
              </Link>
            </div>

            <div className="hero-trust">
              <Users size={18} />
              <span>Learn together. Grow together.</span>
            </div>

          </div>

          <div className="hero-visual">
            <div className="hero-circle">
              <BookOpen size={100} />
            </div>

            <div className="floating-card">
              <Brain size={25} />
              <span>AI Study Assistant</span>
            </div>

            <div className="floating-card second-card">
              <Upload size={23} />
              <span>Share Your Notes</span>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="features">

          <div className="section-heading">
            <span>WHAT YOU CAN DO</span>

            <h2>Everything You Need to Learn</h2>

            <p>
              One smart platform for your academic journey.
            </p>
          </div>

          <div className="feature-grid">

            <div className="feature-card">
              <div className="feature-icon">
                <Search size={30} />
              </div>

              <h3>Explore Notes</h3>

              <p>
                Discover useful study materials across
                subjects and semesters.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <Upload size={30} />
              </div>

              <h3>Share Resources</h3>

              <p>
                Upload and share your academic notes
                with other students.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <Brain size={30} />
              </div>

              <h3>AI Study Assistant</h3>

              <p>
                Summarize study materials and
                generate practice questions.
              </p>
            </div>

          </div>
        </section>

        {/* Call To Action */}
        <section className="home-cta">
          <h2>Make Learning a Shared Experience</h2>

          <p>
            Join ClassSharing and start learning
            smarter with your community.
          </p>

          <Link to="/explore" className="primary-btn">
            Start Exploring <ArrowRight size={18} />
          </Link>
        </section>

      </main>
    </>
  );
}

export default Home;
