import { activePromotion } from "./feedPriority";
import { Campaign, commerceWords } from "./Commerce";
import { words as uiWords } from "./AccountCommunity";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Heart,
  MessageCircle,
  BadgeCheck,
  Megaphone,
  Send,
  MoreHorizontal,
} from "lucide-react";
import { PostMedia } from "./CommunityExtras";
import {
  localSpecialty,
  experienceLabel,
  localDate,
} from "./professionalLocalization";
import * as api from "./services";
const oldMedia = new Set(
  [
    "contract.png",
    "doctor.mp4",
    "salary.png",
    "budget.png",
    "password.mp4",
    "energy.png",
  ].map((x) => "demo/" + x),
);
export function Avatar({ person, small = false }) {
  const [failed, F] = useState("");
  const initials = (person?.display_name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => Array.from(x)[0])
    .join("");
  const path = person?.avatar_path;
  return (
    <span
      className={"social-avatar" + (small ? " small" : "")}
      aria-hidden="true"
    >
      {path && failed !== path && api.avatarUrl(path) ? (
        <img src={api.avatarUrl(path)} alt="" onError={() => F(path)} />
      ) : (
        initials
      )}
    </span>
  );
}
export default function FeedPost({
  post: p,
  author: a,
  replies,
  liked,
  likeCount,
  me,
  id,
  busy,
  act,
  findAuthor,
}) {
  const { t, i18n } = useTranslation(),
    lang = i18n.resolvedLanguage || "en",
    [expanded, setExpanded] = useState(false);
  const words = {
    ar: [
      "عرض كل التعليقات",
      "إخفاء التعليقات",
      "اكتب تعليقاً…",
      "إعجابات",
      "عرض كل الإجابات",
      "بيانات عرض توضيحية",
    ],
    he: [
      "כל התגובות",
      "הסתר תגובות",
      "כתבו תגובה…",
      "לייקים",
      "כל התשובות",
      "נתוני המחשה",
    ],
    en: [
      "View all comments",
      "Hide comments",
      "Write a comment…",
      "likes",
      "View all answers",
      "Sample data",
    ],
  }[lang] || [
    "View all comments",
    "Hide comments",
    "Write a comment…",
    "likes",
    "View all answers",
    "Sample data",
  ];
  const w = uiWords(lang),
    [editing, setEditing] = useState(false),
    [replyEdit, setReplyEdit] = useState(null);
  const fmt = (n) => new Intl.NumberFormat(lang).format(n);
  const solvedWords = {
    ar: ["تم حل السؤال", "تحديد كمحلول", "إعادة فتح السؤال"],
    he: ["השאלה נפתרה", "סימון כנפתרה", "פתיחה מחדש"],
    en: ["Resolved", "Mark as resolved", "Reopen question"],
  }[lang] || ["Resolved", "Mark as resolved", "Reopen question"];
  const discussion = p.kind === "question" ? t("Answers") : t("Comments");
  return (
    <article className="card social-post" aria-labelledby={"post-" + p.id}>
      <header className="social-post-head">
        <Avatar person={a} />
        <div className="social-byline">
          <Link to={"/community/" + p.author_id}>
            <bdi>{a?.display_name || t("Member")}</bdi>
          </Link>
          {a?.is_verified && !a?.is_demo && (
            <BadgeCheck
              style={{
                color:
                  Date.parse(a.premium_until) > Date.now()
                    ? "#1877F2"
                    : undefined,
              }}
              size={18}
              aria-label={t("Verified professional")}
              role="img"
            />
          )}
          <small>
            {[
              localSpecialty(a?.specialty, lang),
              a && a.account_type !== "member"
                ? experienceLabel(a.experience_years, lang)
                : "",
            ]
              .filter(Boolean)
              .join(" · ")}
          </small>
          <small>
            <time dateTime={p.created_at}>{localDate(p.created_at, lang)}</time>{" "}
            · {t(p.category)}
          </small>
        </div>
        {(activePromotion(p, lang) || activePromotion(a, lang)) && (
          <span className="social-sponsored">
            <Megaphone size={15} aria-hidden="true" />
            {t("Sponsored")}
          </span>
        )}
        {id === p.author_id && (
          <details className="social-menu">
            <summary aria-label={w.edit}>
              <MoreHorizontal size={20} />
            </summary>
            <button onClick={() => setEditing(true)}>{w.edit}</button>
            <button
              onClick={() =>
                window.confirm(w.confirm) &&
                act(() => api.deleteCommunityPost(id, p.id))
              }
            >
              {w.remove}
            </button>
          </details>
        )}
      </header>
      {editing ? (
        <form
          className="social-copy"
          onSubmit={(e) => {
            e.preventDefault();
            const f = Object.fromEntries(new FormData(e.currentTarget));
            act(async () => {
              await api.editCommunityPost(id, p.id, f);
              setEditing(false);
            });
          }}
        >
          <label>
            {t("Title")}
            <input
              name="title"
              defaultValue={p.title}
              required
              maxLength={200}
            />
          </label>
          <label>
            {t("Content")}
            <textarea name="body" defaultValue={p.body} maxLength={5000} />
          </label>
          <button>{w.save}</button>
          <button type="button" onClick={() => setEditing(false)}>
            {w.cancel}
          </button>
        </form>
      ) : (
        <div className="social-copy" lang={p.language} dir="auto">
          <h2 id={"post-" + p.id}>{p.title}</h2>
          {p.body && <p>{p.body}</p>}
          {p.edited_at && <small>{w.edited}</small>}
        </div>
      )}
      {!oldMedia.has(p.media_path) && (
        <PostMedia post={p} url={api.communityMediaUrl(p.media_path)} />
      )}
      {id === p.author_id && a?.is_verified && !a.is_demo && (
        <details className="ps-promotion">
          <summary>{commerceWords(lang)[6]}</summary>
          <Campaign
            kind="post"
            post={p.id}
            onDone={() => act(async () => {})}
          />
        </details>
      )}
      {p.kind === "question" && (p.resolved_at || id === p.author_id) && (
        <div className="ps-solution-state">
          {p.resolved_at && <span>{solvedWords[0]}</span>}
          {id === p.author_id && (
            <button
              className="ps-dash-pill"
              disabled={busy}
              onClick={() =>
                act(() => api.setQuestionResolved(p.id, !p.resolved_at))
              }
            >
              {p.resolved_at ? solvedWords[2] : solvedWords[1]}
            </button>
          )}
        </div>
      )}
      <div className="social-actions">
        <button
          type="button"
          aria-label={liked ? t("Unlike") : t("Like")}
          aria-pressed={liked}
          disabled={!me || busy}
          onClick={() => act(() => api.toggleCommunityLike(id, p.id, liked))}
        >
          <Heart
            size={19}
            fill={liked ? "currentColor" : "none"}
            aria-hidden="true"
          />
          {fmt(likeCount)}
        </button>
        <button
          type="button"
          aria-label={discussion}
          aria-expanded={expanded}
          aria-controls={"discussion-" + p.id}
          onClick={() => setExpanded((x) => !x)}
        >
          <MessageCircle size={19} aria-hidden="true" />
          {fmt(replies.length)}
        </button>
      </div>
      <div id={"discussion-" + p.id} className="social-discussion">
        {(expanded ? replies : replies.slice(0, 2)).map((r) => {
          const person = findAuthor(r.author_id);
          return (
            <div className="social-reply" key={r.id}>
              <Avatar person={person} small />
              <div className="social-bubble">
                <Link to={"/community/" + r.author_id}>
                  <bdi>{person?.display_name || t("Member")}</bdi>
                </Link>
                {replyEdit === r.id ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const body = new FormData(e.currentTarget)
                        .get("body")
                        .trim();
                      if (body)
                        act(async () => {
                          await api.editCommunityReply(id, r.id, body);
                          setReplyEdit(null);
                        });
                    }}
                  >
                    <textarea
                      name="body"
                      aria-label={w.edit}
                      defaultValue={r.body}
                      required
                      maxLength={5000}
                    />
                    <button>{w.save}</button>
                    <button type="button" onClick={() => setReplyEdit(null)}>
                      {w.cancel}
                    </button>
                  </form>
                ) : (
                  <p dir="auto" lang={person?.language}>
                    {r.body}
                  </p>
                )}
                {r.edited_at && <small>{w.edited}</small>}
                {id === r.author_id && (
                  <details className="social-menu">
                    <summary aria-label={w.edit}>
                      <MoreHorizontal size={18} />
                    </summary>
                    <button onClick={() => setReplyEdit(r.id)}>{w.edit}</button>
                    <button
                      onClick={() =>
                        window.confirm(w.confirm) &&
                        act(() => api.deleteCommunityReply(id, r.id))
                      }
                    >
                      {w.remove}
                    </button>
                  </details>
                )}
              </div>
            </div>
          );
        })}
        {replies.length > 2 && (
          <button
            className="social-more"
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((x) => !x)}
          >
            {expanded ? words[1] : p.kind === "question" ? words[4] : words[0]}
          </button>
        )}
        {expanded &&
          (me ? (
            <form
              className="social-reply-form"
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const body = new FormData(form).get("body").trim();
                if (body)
                  act(async () => {
                    await api.publishCommunityReply(id, p.id, body);
                    form.reset();
                  });
              }}
            >
              <label className="ps-sr-only" htmlFor={"reply-" + p.id}>
                {words[2]}
              </label>
              <textarea
                id={"reply-" + p.id}
                name="body"
                required
                maxLength={5000}
                placeholder={words[2]}
                dir="auto"
              />
              <button className="button primary" disabled={busy}>
                <Send size={17} aria-hidden="true" />
                {t("Send")}
              </button>
            </form>
          ) : (
            <Link to="/login" state={{ from: "/community" }}>
              {t("Log in to participate")}
            </Link>
          ))}
      </div>
    </article>
  );
}
