import React, { useState, useMemo } from "react";
import { dbFire } from "../firebase/config/firebase";
import {
  collection,
  query,
  where,
  getDocs,
  writeBatch,
  doc,
  setDoc,
} from "firebase/firestore";
import { subjects } from "../data/subjects";
import WeeklyScheduleTable from "../components/WeeklyScheduleTable";
import "../teacherSchedule.css";
import "../classSelect.css";

const days = [
  { key: "Sunday", label: "ראשון" },
  { key: "Monday", label: "שני" },
  { key: "Tuesday", label: "שלישי" },
  { key: "Wednesday", label: "רביעי" },
  { key: "Thursday", label: "חמישי" },
  { key: "Friday", label: "שישי" },
];

const schoolTypes = ["יסודי", "חטיבה", "תיכון"];

const gradesByType = {
  יסודי: ["א", "ב", "ג", "ד", "ה", "ו"],
  חטיבה: ["ז", "ח", "ט"],
  תיכון: ["י", "י״א", "י״ב"],
};

const classNumbers = [1, 2, 3, 4];

export default function TeacherScheduleForm() {
  const [schoolType, setSchoolType] = useState("יסודי");
  const [grade, setGrade] = useState("");
  const [classNumber, setClassNumber] = useState("");

  const [day, setDay] = useState("");
  const [subjectKey, setSubjectKey] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [room, setRoom] = useState("");

  const [lessons, setLessons] = useState([]);

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const fullClassName =
    grade && classNumber ? `${grade} ${classNumber}` : "";

  const showMessage = (type, text) => setMsg({ type, text });

  const resetLessonFields = () => {
    setDay("");
    setSubjectKey("");
    setStartTime("");
    setEndTime("");
    setRoom("");
  };

  const handleAddLesson = () => {
    showMessage("", "");

    if (!day || !subjectKey || !startTime || !endTime) {
      showMessage("error", "חסר מידע: יום / מקצוע / שעות");
      return;
    }

    if (endTime <= startTime) {
      showMessage("error", "שעת סיום חייבת להיות אחרי שעת התחלה");
      return;
    }

    const newLesson = {
      id: Date.now(),
      day,
      subjectKey,
      start: startTime,
      end: endTime,
      room: room.trim(),
    };

    setLessons((prev) => [...prev, newLesson]);
    resetLessonFields();
  };

  const handleDeleteLesson = (id) => {
    setLessons((prev) => prev.filter((l) => l.id !== id));
  };

  const lessonsByDay = useMemo(() => {
    const map = {};
    days.forEach((d) => (map[d.key] = []));
    lessons.forEach((l) => map[l.day].push(l));
    Object.values(map).forEach((arr) =>
      arr.sort((a, b) => a.start.localeCompare(b.start))
    );
    return map;
  }, [lessons]);

  const getSubjectTitleHe = (key) => {
    const sub = subjects.find((s) => s.key === key);
    return sub ? sub.titleHe : key;
  };

  const saveSchedule = async () => {
    showMessage("", "");

    if (!fullClassName) {
      showMessage("error", "בחר סוג בית ספר, שכבה ומספר כיתה");
      return;
    }

    if (lessons.length === 0) {
      showMessage("error", "אין שיעורים במערכת לשמירה");
      return;
    }

    setSaving(true);
    try {
      // 1. תמיד שומר בטבלת classSchedules (מערכת לפי כיתה)
      const classDocRef = doc(dbFire, "classSchedules", fullClassName);
      const schedulePayload = lessons.map((l) => ({
        day: l.day,
        subjectKey: l.subjectKey,
        start: l.start,
        end: l.end,
        room: l.room,
      }));

      await setDoc(classDocRef, {
        className: fullClassName,
        schoolType,
        schedule: schedulePayload,
      });

      // 2. מנסה לעדכן גם את התלמידים (אם קיימים)
      const usersRef = collection(dbFire, "users");
      const q = query(usersRef, where("className", "==", fullClassName));
      const snap = await getDocs(q);

      if (snap.empty) {
        showMessage(
          "success",
          `המערכת נשמרה עבור כיתה ${fullClassName} (אין עדיין תלמידים בכיתה).`
        );
      } else {
        const batch = writeBatch(dbFire);

        snap.forEach((docSnap) => {
          batch.update(docSnap.ref, {
            className: fullClassName,
            schoolType,
            schedule: schedulePayload,
          });
        });

        await batch.commit();
        showMessage(
          "success",
          `המערכת נשמרה ונשלחה לכל תלמידי כיתה ${fullClassName} ✔`
        );
      }
    } catch (err) {
      console.error(err);
      showMessage("error", "אירעה שגיאה בשמירה");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ts-wrapper">
      <div className="ts-card">
        <header className="ts-header">
          <div className="ts-icon">📚</div>
          <div>
            <h1 className="ts-title">מערכת שעות — מורה</h1>
            <p className="ts-subtitle">
              בנה מערכת שעות חכמה לפי שכבה, כיתה ומקצועות
            </p>
          </div>
        </header>

        {/* בחירת כיתה */}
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
              onChange={(e) => setClassNumber(e.target.value)}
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
            כיתה נוכחית: <strong>{fullClassName}</strong> ({schoolType})
          </p>
        )}

        {/* טופס הוספת שיעור */}
        <section className="ts-section">
          <h2 className="ts-section-title">הוספת שיעור</h2>
          <div className="ts-row ts-row-grid">
            <div className="ts-field">
              <label>יום:</label>
              <select
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="ts-input"
              >
                <option value="">בחר</option>
                {days.map((d) => (
                  <option key={d.key} value={d.key}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="ts-field">
              <label>מקצוע:</label>
              <select
                value={subjectKey}
                onChange={(e) => setSubjectKey(e.target.value)}
                className="ts-input"
              >
                <option value="">בחר מקצוע</option>
                {subjects.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.titleHe}
                  </option>
                ))}
              </select>
            </div>

            <div className="ts-field">
              <label>משעה:</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="ts-input"
              />
            </div>

            <div className="ts-field">
              <label>עד שעה:</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="ts-input"
              />
            </div>

            <div className="ts-field">
              <label>חדר (לא חובה):</label>
              <input
                type="text"
                placeholder="205 / מעבדה"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="ts-input"
              />
            </div>
          </div>

          <button className="ts-btn ts-btn-primary" onClick={handleAddLesson}>
            ➕ הוסף שיעור
          </button>
        </section>

        {/* הודעות */}
        {msg.text && (
          <div
            className={
              msg.type === "error"
                ? "ts-alert ts-alert-error"
                : "ts-alert ts-alert-success"
            }
          >
            {msg.text}
          </div>
        )}

        {/* רשימת שיעורים */}
        <section className="ts-section">
          <h2 className="ts-section-title">שיעורים שנוספו:</h2>
          {Object.entries(lessonsByDay).every(
            ([, list]) => list.length === 0
          ) && <p className="ts-empty">עוד לא נוספו שיעורים.</p>}

          {Object.entries(lessonsByDay).map(([dayKey, list]) =>
            list.length > 0 ? (
              <div key={dayKey} className="ts-day-block">
                <h3>{days.find((d) => d.key === dayKey)?.label}</h3>
                <ul>
                  {list.map((l) => (
                    <li key={l.id} className="ts-lesson-row">
                      <span>
                        {l.start}–{l.end} • {getSubjectTitleHe(l.subjectKey)}
                        {l.room && ` • חדר ${l.room}`}
                      </span>
                      <button
                        className="ts-lesson-delete"
                        onClick={() => handleDeleteLesson(l.id)}
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null
          )}
        </section>

        {/* טבלת מערכת שבועית */}
        <section className="ts-section">
          <h2 className="ts-section-title">מערכת שבועית</h2>
          <WeeklyScheduleTable schedule={lessons} />
        </section>

        {/* כפתור שמירה */}
        <footer className="ts-footer">
          <button
            className="ts-btn ts-btn-success"
            onClick={saveSchedule}
            disabled={saving}
          >
            {saving ? "שומר..." : "💾 שמור מערכת לכיתה"}
          </button>
        </footer>
      </div>
    </div>
  );
}
