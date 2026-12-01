
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/public/Home";
import ExploreNotes from "./pages/public/ExploreNotes";
import Login from "./pages/public/Login";
import Signup from "./pages/public/Signup";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/explore" element={<ExploreNotes />} />

        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
