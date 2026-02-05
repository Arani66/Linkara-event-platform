import { Routes, Route } from "react-router-dom";
import CreatePost from "./pages/CreatePost";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<CreatePost />} />
    </Routes>
  );
}
