import React, { useState } from "react";
import { dbFire } from "../firebase/config/firebase";
import { doc, getDoc } from "firebase/firestore";
import WeeklyScheduleTable from "../components/WeeklyScheduleTable";
import "../teacherSchedule.css";
import "../classSelect.css";

const schoolTypes = ["יסודי", "חטיבה", "תיכון"];

const gradesByType = {
  יסודי: ["א", "ב", "ג", "ד", "ה", "ו"],
  חטיבה: ["ז", "ח", "ט"],
  תיכון: ["י", "י״א", "י״ב"],
};

const classNumbers = [1, 2, 3, 4];

export default function ClassScheduleView() {
  const [schoolType, setSchoolType] = useState("יסודי");
  const [grade, setGrade] = useState("");
  const [classNumber, setClassNumber] = useState("");
  const [schedule, setSchedule] = useState([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const fullClassName =
    grade && classNumber ? `${grade} ${classNumber}` : "";

  const loadSchedule = async () => {
    setMsg("");

    if (!fullClassName) {
      setMsg("בחר סוג בית ספר, שכבה ומספר כיתה");
      setSchedule([]);
      return;
    }

    setLoading(true);
    try {
      const ref = doc(dbFire, "classSchedules", fullClassName);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        setSchedule([]);
        setMsg(`לא נמצאה מערכת לשבוע לכיתה ${fullClassName}.`);
      } else {
        const data = snap.data();
        setSchedule(data.schedule || []);
        setMsg(`מציג מערכת לכיתה ${fullClassName}.`);
      }
    } catch (err) {
      console.error(err);
      setMsg("שגיאה בטעינת המערכת.");
      setSchedule([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ts-wrapper">
      <div className="ts-card">
        <header className="ts-header">
          <div className="ts-icon">📅</div>
          <div>
            <h1 className="ts-title">צפייה במערכת שעות</h1>
            <p className="ts-subtitle">
              בחר כיתה כדי לראות את המערכת השבועית שלה
            </p>
          </div>
        </header>

        <div className="class-select-container">
          <div className="class-field">
            <label className="class-label">סוג בית ספר:</label>
            <select
              className="class-select"
              value={schoolType}
              onChange={(e) => {
                setSchoolType(e.target.value);
                setGrade("");
                setClassNumber("");
                setSchedule([]);
                setMsg("");
              }}
            >
              {schoolTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="class-field">
            <label className="class-label">שכבה:</label>
            <select
              className="class-select"
              value={grade}
              onChange={(e) => {
                setGrade(e.target.value);
                setClassNumber("");
                setSchedule([]);
                setMsg("");
              }}
            >
              <option value="">בחר שכבה</option>
              {gradesByType[schoolType].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </div>

          <div className="class-field">
            <label className="class-label">מספר כיתה:</label>
            <select
              className="class-select"
              value={classNumber}
              onChange={(e) => {
                setClassNumber(e.target.value);
                setSchedule([]);
                setMsg("");
              }}
            >
              <option value="">בחר מספר</option>
              {classNumbers.map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
          </div>
        </div>

        {fullClassName && (
          <p className="ts-current-class">
            כיתה נבחרת: <strong>{fullClassName}</strong> ({schoolType})
          </p>
        )}

        <button
          className="ts-btn ts-btn-primary"
          onClick={loadSchedule}
          disabled={loading}
        >
          {loading ? "טוען..." : "טען מערכת"}
        </button>

        {msg && (
          <p className="ts-empty" style={{ marginTop: 10 }}>
            {msg}
          </p>
        )}

        <section className="ts-section">
          <WeeklyScheduleTable schedule={schedule} />
        </section>
      </div>
    </div>
  );
}
