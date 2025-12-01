import React from "react";
import "../../src/home.css"; // אם הקובץ במקום אחר – עדכן את הנתיב

const subjects = [
  {
    key: "tanach",
    titleHe: "תנ״ך",
    titleEn: "Bible Studies",
    image: "/subjects/tanach.jpg",
  },
  {
    key: "ivrit",
    titleHe: "עברית",
    titleEn: "Hebrew Language",
    image: "/subjects/ivrit.jpg",
  },
  {
    key: "safrut",
    titleHe: "ספרות",
    titleEn: "Literature",
    image: "/subjects/safrut.jpg",
  },
  {
    key: "math",
    titleHe: "מתמטיקה",
    titleEn: "Mathematics",
    image: "/subjects/math.jpg",
  },
  {
    key: "english",
    titleHe: "אנגלית",
    titleEn: "English",
    image: "/subjects/english.jpg",
  },
  {
    key: "history",
    titleHe: "היסטוריה",
    titleEn: "History",
    image: "/subjects/history.jpg",
  },
  {
    key: "geo",
    titleHe: "גאוגרפיה",
    titleEn: "Geography",
    image: "/subjects/geo.jpg",
  },
  {
    key: "science",
    titleHe: "מדעים",
    titleEn: "Science",
    image: "/subjects/science.jpg",
  },
  {
    key: "cs",
    titleHe: "מחשבים",
    titleEn: "Computer Science",
    image: "/subjects/cs.jpg",
  },
  {
    key: "sport",
    titleHe: "חינוך גופני",
    titleEn: "Physical Education",
    image: "/subjects/sport.jpg",
  },
  {
    key: "phys",
    titleHe: "פיזיקה",
    titleEn: "Physics",
    image: "/subjects/phys.jpg",
  },
  {
    key: "chem",
    titleHe: "כימיה",
    titleEn: "Chemistry",
    image: "/subjects/chem.jpg",
  },
  {
    key: "biology",
    titleHe: "ביולוגיה",
    titleEn: "Biology",
    image: "/subjects/biology.avif",
  },
  {
    key: "civics",
    titleHe: "אזרחות",
    titleEn: "Civics",
    image: "/subjects/civics.jpg",
  },
  {
    key: "art",
    titleHe: "אמנות",
    titleEn: "Art",
    image: "/subjects/art.jpeg",
  },
];

export default function Home() {
  return (
    <div className="subjects-root">
      <div className="subjects-orbit subjects-orbit-1" />
      <div className="subjects-orbit subjects-orbit-2" />

      <div className="container subjects-container">
        <header className="subjects-hero">
          <h1 className="subjects-title">
             <span>המקצועות</span>  
          </h1>
          <p className="subjects-sub">
            מערכת שעות חכמה .
          </p>
        </header>

        <section className="subjects-grid">
          {subjects.map((s) => (
            <article key={s.key} className="subject-card">
              <div className="subject-card-media">
                <img
                  src={s.image}
                  alt={s.titleEn}
                  className="subject-card-img"
                />
                <div className="subject-card-media-overlay" />
              </div>

              <div className="subject-card-content">
                <h2 className="subject-title-he">{s.titleHe}</h2>
                <p className="subject-title-en">{s.titleEn}</p>

                <div className="subject-footer">
                  <span className="subject-chip">EXPLORE</span>
                  <span className="subject-dot">•</span>
                  <span className="subject-chip-outline">OPEN CLASS</span>
                </div>
              </div>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}