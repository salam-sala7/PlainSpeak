import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "./community-extras.css";
const words = {
  en: [
    "Back",
    "Attachment (optional)",
    "Describe the image or provide a full video transcript",
    "Remove attachment",
    "Contributions",
    "Posts",
    "Questions",
    "Answers",
    "Comments",
    "Likes received",
    "Followers",
    "Most liked",
    "Default order",
    "Media description",
    "Select an image or MP4/WebM video up to 20 MB.",
  ],
  ar: [
    "رجوع",
    "مرفق (اختياري)",
    "وصف الصورة أو نص الفيديو الكامل",
    "إزالة المرفق",
    "المساهمات",
    "منشورات",
    "أسئلة",
    "إجابات",
    "تعليقات",
    "إعجابات مستلمة",
    "متابعون",
    "الأكثر إعجاباً",
    "الترتيب الافتراضي",
    "وصف الوسائط",
    "اختر صورة أو فيديو MP4/WebM حتى 20 MB.",
  ],
  he: [
    "חזרה",
    "קובץ מצורף (אופציונלי)",
    "תיאור התמונה או תמלול מלא של הסרטון",
    "הסרת קובץ",
    "תרומות לקהילה",
    "פוסטים",
    "שאלות",
    "תשובות",
    "תגובות",
    "לייקים שהתקבלו",
    "עוקבים",
    "הכי אהובים",
    "סדר ברירת מחדל",
    "תיאור המדיה",
    "בחרו תמונה או סרטון MP4/WebM עד 20 MB.",
  ],
};
export function useExtraWords() {
  const { i18n } = useTranslation();
  return words[i18n.resolvedLanguage?.split("-")[0]] || words.en;
}
export function BackButton() {
  const nav = useNavigate(),
    loc = useLocation(),
    w = useExtraWords();
  if (loc.pathname === "/") return null;
  return (
    <button
      type="button"
      className="ps-back button secondary"
      onClick={() => (window.history.state?.idx > 0 ? nav(-1) : nav("/"))}
    >
      <span aria-hidden="true" className="ps-back-arrow">
        ←
      </span>{" "}
      {w[0]}
    </button>
  );
}
export function MediaPicker() {
  const w = useExtraWords(),
    [file, setFile] = useState(null),
    [preview, setPreview] = useState("");
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const u = URL.createObjectURL(file);
    setPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return (
    <fieldset className="ps-media-picker">
      <legend>{w[1]}</legend>
      <input
        aria-label={w[1]}
        name="mediaFile"
        type="file"
        accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (
            f &&
            (![
              "image/jpeg",
              "image/png",
              "image/webp",
              "video/mp4",
              "video/webm",
            ].includes(f.type) ||
              f.size > 20971520)
          ) {
            e.target.value = "";
            setFile(null);
            e.target.setCustomValidity(w[14]);
            e.target.reportValidity();
            e.target.setCustomValidity("");
            return;
          }
          setFile(f || null);
        }}
      />
      {file && (
        <>
          {file.type.startsWith("image/") ? (
            <img src={preview} alt="" />
          ) : (
            <video src={preview} controls preload="metadata" playsInline />
          )}
          <label>
            {w[2]}
            <textarea name="media_description" required maxLength={3000} />
          </label>
          <button
            type="button"
            className="button secondary"
            onClick={(e) => {
              e.currentTarget.closest("fieldset").querySelector("input").value =
                "";
              setFile(null);
            }}
          >
            {w[3]}
          </button>
        </>
      )}
    </fieldset>
  );
}
export function PostMedia({ post, url }) {
  const w = useExtraWords();
  if (!post.media_path || !url) return null;
  return (
    <figure className="ps-post-media" lang={post.language} dir="auto">
      {post.media_type === "image" ? (
        <img loading="lazy" src={url} alt={post.media_description} />
      ) : (
        <video
          src={url}
          controls
          playsInline
          preload="metadata"
          aria-label={post.title}
        />
      )}{" "}
      {post.media_type === "video" && (
        <details>
          <summary>{w[13]}</summary>
          <p>{post.media_description}</p>
        </details>
      )}
    </figure>
  );
}
export function ContributionStats({ stats }) {
  const w = useExtraWords();
  const s = stats || {};
  const fmt = (n) => new Intl.NumberFormat().format(Number(n) || 0);
  return (
    <section className="ps-stats" aria-label={w[4]}>
      <strong>
        {w[4]}:{" "}
        {fmt(
          ["posts", "questions", "answers", "comments"].reduce(
            (a, k) => a + Number(s[k] || 0),
            0,
          ),
        )}
      </strong>
      <dl>
        {[
          "posts",
          "questions",
          "answers",
          "comments",
          "likes",
          "followers",
        ].map((k, i) => (
          <div key={k}>
            <dt>{w[5 + i]}</dt>
            <dd>{fmt(s[k])}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
export function PopularityFilter({ popular, setPopular }) {
  const w = useExtraWords();
  return (
    <label>
      {w[11]}{" "}
      <select
        value={popular ? "popular" : "default"}
        onChange={(e) => setPopular(e.target.value === "popular")}
      >
        <option value="default">{w[12]}</option>
        <option value="popular">{w[11]}</option>
      </select>
    </label>
  );
}
