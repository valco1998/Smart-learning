import { BrowserRouter, Routes, Route } from "react-router-dom";
import './App.css';
import Home from "./pages/Home";
import About from "./pages/About";
import Header1 from "./components/Header1";
import Page404 from "./pages/Page404";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import AuthProvider from "./firebase/FireAuthContext";
import { auth } from "./firebase/config/firebase";
import TeacherScheduleForm from "./pages/TeacherScheduleForm";
import ClassScheduleView from "./pages/ClassScheduleView";


function App() {
  return (
    <AuthProvider auth={auth}>
      <BrowserRouter>
        <Header1 />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Page404 />} />
          <Route path="teacherscheduleform" element={<TeacherScheduleForm />} />
          <Route path="/class-schedule" element={<ClassScheduleView />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
