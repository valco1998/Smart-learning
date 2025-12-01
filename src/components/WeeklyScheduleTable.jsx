import React from "react";
import { subjects } from "../data/subjects";
import "../weeklyTable.css";

const days = [
  { key: "Sunday", label: "ראשון" },
  { key: "Monday", label: "שני" },
  { key: "Tuesday", label: "שלישי" },
  { key: "Wednesday", label: "רביעי" },
  { key: "Thursday", label: "חמישי" },
  { key: "Friday", label: "שישי" },
];

const getSubjectHe = (key) => {
  const sub = subjects.find((s) => s.key === key);
  return sub ? sub.titleHe : key;
};

const getSubjectImage = (key) => {
  const sub = subjects.find((s) => s.key === key);
  return sub ? sub.image : "";
};

export default function WeeklyScheduleTable({ schedule }) {
  const lessons = schedule || [];

  const timeSlots = [...new Set(lessons.map((l) => `${l.start}-${l.end}`))].sort();

  const table = {};
  days.forEach((d) => {
    table[d.key] = {};
    timeSlots.forEach((slot) => (table[d.key][slot] = null));
  });

  lessons.forEach((l) => {
    const slot = `${l.start}-${l.end}`;
    table[l.day][slot] = l;
  });

  if (timeSlots.length === 0) {
    return (
      <p className="ts-empty">
        עוד אין שיעורים להצגה במערכת השבועית.
      </p>
    );
  }

  return (
    <div className="weekly-table-wrapper">
      <table className="weekly-table">
        <thead>
          <tr>
            <th>שעות</th>
            {days.map((d) => (
              <th key={d.key}>{d.label}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {timeSlots.map((slot) => (
            <tr key={slot}>
              <td className="time-col">{slot}</td>

              {days.map((d) => {
                const lesson = table[d.key][slot];

                return (
                  <td key={d.key} className="lesson-cell">
                    {lesson ? (
                      <div
                        className="lesson-box"
                        style={{
                          backgroundImage: `url(${getSubjectImage(
                            lesson.subjectKey
                          )})`,
                        }}
                      >
                        <div className="lesson-title">
                          {getSubjectHe(lesson.subjectKey)}
                        </div>
                      </div>
                    ) : (
                      <div className="empty-cell" />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
