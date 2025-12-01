import React, { useRef, useState } from "react";
import { auth } from "../firebase/config/firebase";
import { useSignupFire } from "../firebase/hooks/fireAuthHooks";

const schoolTypes = ["יסודי", "חטיבה", "תיכון"];

const gradesByType = {
  יסודי: ["א", "ב", "ג", "ד", "ה", "ו"],
  חטיבה: ["ז", "ח", "ט"],
  תיכון: ["י", "י״א", "י״ב"],
};

const classNumbers = [1, 2, 3, 4];

export default function Signup() {
  const mailRef = useRef();
  const passRef = useRef();
  const fullNameRef = useRef();

  const [role, setRole] = useState("student"); // student / teacher
  const [schoolCity, setSchoolCity] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [schoolType, setSchoolType] = useState("תיכון");
  const [grade, setGrade] = useState("");
  const [classNumber, setClassNumber] = useState("");

  const { error, signup } = useSignupFire(auth);

  const onSub = async (e) => {
    e.preventDefault();
    const email = mailRef.current.value;
    const pass = passRef.current.value;
    const fullName = fullNameRef.current.value;

    // בדיקות בסיס
    if (!email || !pass || !fullName) {
      alert("חייב למלא אימייל, סיסמה ושם מלא");
      return;
    }

    if (!schoolCity || !schoolName) {
      alert("חייב למלא עיר ובית ספר");
      return;
    }

    // בניית אובייקט מידע נוסף ששומרים ב-Firestore
    let extraData = {
      role, // "student" או "teacher"
      schoolCity,
      schoolName,
      schoolType,
    };

    if (role === "student") {
      if (!grade || !classNumber) {
        alert("לתלמיד חובה לבחור שכבה ומספר כיתה");
        return;
      }

      const requestedClassName = `${grade} ${classNumber}`;

      extraData = {
        ...extraData,
        requestedGrade: grade,
        requestedClassNumber: Number(classNumber),
        requestedClassName,
        requestStatus: "pending", // ממתין לאישור מורה
        className: null, // יתמלא רק אחרי אישור
        approvedBy: null,
      };
    }

    try {
      const data = await signup(email, pass, fullName, extraData);
      if (data?.email) {
        if (role === "student") {
          alert("נרשמת! הבקשה שלך תמתין לאישור מהמורה.");
        } else {
          alert("נרשמת כמורה, עכשיו אפשר להתחבר.");
        }
      }
      console.log(data);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Sign up new user</h2>
      <form onSubmit={onSub} className="col-md-6">
        <label>Email:</label>
        <input ref={mailRef} type="email" className="form-control" />

        <label>Full name:</label>
        <input ref={fullNameRef} type="text" className="form-control" />

        <label>Password:</label>
        <input ref={passRef} type="password" className="form-control" />

        <label className="mt-3">Role:</label>
        <select
          className="form-control"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="student">Student (תלמיד)</option>
          <option value="teacher">Teacher (מורה)</option>
        </select>

        <label className="mt-3">עיר:</label>
        <input
          type="text"
          className="form-control"
          placeholder="לדוגמה: חולון"
          value={schoolCity}
          onChange={(e) => setSchoolCity(e.target.value)}
        />

        <label className="mt-2">בית ספר:</label>
        <input
          type="text"
          className="form-control"
          placeholder="לדוגמה: תיכון קוגל"
          value={schoolName}
          onChange={(e) => setSchoolName(e.target.value)}
        />

        {role === "student" && (
          <>
            <label className="mt-3">סוג בית ספר:</label>
            <select
              className="form-control"
              value={schoolType}
              onChange={(e) => {
                setSchoolType(e.target.value);
                setGrade("");
                setClassNumber("");
              }}
            >
              {schoolTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>

            <label className="mt-2">שכבה:</label>
            <select
              className="form-control"
              value={grade}
              onChange={(e) => {
                setGrade(e.target.value);
                setClassNumber("");
              }}
            >
              <option value="">בחר שכבה</option>
              {gradesByType[schoolType].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>

            <label className="mt-2">מספר כיתה:</label>
            <select
              className="form-control"
              value={classNumber}
              onChange={(e) => setClassNumber(e.target.value)}
            >
              <option value="">בחר מספר</option>
              {classNumbers.map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
          </>
        )}

        <h3 className="text-danger mt-3">{error}</h3>
        <button className="btn btn-info mt-3">Sign up</button>
      </form>
    </div>
  );
}
