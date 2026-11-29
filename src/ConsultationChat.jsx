import { useOutletContext } from "react-router-dom";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import * as api from "./services";
import { Avatar } from "./FeedPost";
import "./consultation-chat.css";
const labels = {
  ar: [
    "الرسائل والاستشارات",
    "اختر محادثة",
    "اكتب رسالة",
    "إرسال",
    "اقتراح موعد",
    "قبول الموعد",
    "طلب موعد آخر",
    "رفض الطلب",
    "إتمام الاستشارة",
    "التاريخ",
    "الوقت",
    "لا توجد محادثات",
    "بانتظار المختص",
    "موعد مقترح",
    "إعادة الجدولة",
    "مؤكد",
    "مرفوض",
    "مكتمل",
    "صورة البروفايل",
    "رفع الصورة",
    "إزالة الصورة",
    "اشرح طلب الاستشارة",
  ],
  he: [
    "הודעות וייעוץ",
    "בחרו שיחה",
    "כתבו הודעה",
    "שליחה",
    "הצעת מועד",
    "אישור מועד",
    "בקשת מועד אחר",
    "דחייה",
    "סיום ייעוץ",
    "תאריך",
    "שעה",
    "אין שיחות",
    "ממתין למומחה",
    "מועד מוצע",
    "תיאום מחדש",
    "מאושר",
    "נדחה",
    "הושלם",
    "תמונת פרופיל",
    "העלאת תמונה",
    "הסרת תמונה",
    "תארו את בקשת הייעוץ",
  ],
  en: [
    "Messages & consultations",
    "Select a conversation",
    "Write a message",
    "Send",
    "Propose appointment",
    "Accept appointment",
    "Request another time",
    "Decline",
    "Complete consultation",
    "Date",
    "Time",
    "No conversations",
    "Awaiting professional",
    "Proposed appointment",
    "Reschedule",
    "Confirmed",
    "Declined",
    "Completed",
    "Profile photo",
    "Upload photo",
    "Remove photo",
    "Describe your consultation request",
  ],
};
export const chatWords = (lang) => labels[lang] || labels.en;
const docs = {
  ar: ["مرفق الطلب (PDF)", "لا يوجد مرفق"],
  he: ["מסמך הבקשה (PDF)", "אין מסמך"],
  en: ["Request attachment (PDF)", "No attachment"],
};
const states = [
  "requested",
  "proposed",
  "reschedule",
  "accepted",
  "declined",
  "completed",
];
export default function ConsultationChat({ id }) {
  const { i18n } = useTranslation(),
    lang = i18n.resolvedLanguage,
    w = chatWords(lang),
    [threads, T] = useState([]),
    [selected, S] = useState(""),
    [messages, M] = useState([]),
    [error, E] = useState(""),
    [busy, B] = useState(false),
    [loading, L] = useState(true),
    [body, D] = useState(""),
    [day, Y] = useState(""),
    [time, H] = useState("");
  const notifications = useOutletContext(),
    [visible, V] = useState(!document.hidden);
  useEffect(() => {
    const change = () => V(!document.hidden);
    document.addEventListener("visibilitychange", change);
    return () => document.removeEventListener("visibilitychange", change);
  }, []);
  const current = threads.find((x) => x.id === selected),
    provider = current?.pro_id === id;
  async function refresh() {
    T(await api.myThreads());
  }
  useEffect(() => {
    let live = true;
    async function load() {
      try {
        const rows = await api.myThreads();
        if (live) {
          T(rows);
          L(false);
        }
      } catch (e) {
        if (live) {
          E(e.message);
          L(false);
        }
      }
    }
    load();
    const timer = setInterval(load, 5000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [id]);
  useEffect(() => {
    M([]);
    D("");
    Y("");
    H("");
    if (!selected) return;
    let live = true;
    async function load() {
      try {
        const rows = await api.threadMessages(selected);
        if (live) M(rows);
      } catch (e) {
        if (live) E(e.message);
      }
    }
    load();
    const unsubscribe = api.watchMessages(selected, load),
      timer = setInterval(load, 5000);
    return () => {
      live = false;
      unsubscribe();
      clearInterval(timer);
    };
  }, [selected]);
  useEffect(() => {
    if (!visible || !selected) return;
    const ids = messages
      .filter((m) => m.consultation_id === selected && m.sender_id !== id)
      .map((m) => m.id);
    if (ids.length)
      api
        .markMessagesRead(selected, ids)
        .then(() => window.dispatchEvent(new Event("ps-messages-read")))
        .catch((e) => E(e.message));
  }, [messages, selected, id, visible]);
  async function act(fn) {
    B(true);
    E("");
    try {
      await fn();
      await refresh();
    } catch (e) {
      E(e.message);
    } finally {
      B(false);
    }
  }
  async function openDocument() {
    const doc = await api.threadDocument(selected);
    if (!doc) return E((docs[lang] || docs.en)[1]);
    const bytes = Uint8Array.from(atob(doc.content), (c) => c.charCodeAt(0));
    const url = URL.createObjectURL(
      new Blob([bytes], { type: "application/pdf" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = doc.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  const state = (x) => w[12 + states.indexOf(x)] || x;
  return (
    <section className="page">
      <h1>{w[0]}</h1>
      {loading && <p role="status">…</p>}
      {error && (
        <p role="alert" className="notice error">
          {error}
        </p>
      )}
      <div className="ps-chat-layout">
        <aside className="card ps-chat-list">
          {!loading && !threads.length && <p>{w[11]}</p>}
          {threads.map((x) => (
            <button
              key={x.id}
              className={"ps-thread " + (selected === x.id ? "selected" : "")}
              onClick={() => S(x.id)}
            >
              <Avatar
                person={{
                  display_name: x.other_name,
                  avatar_path: x.avatar_path,
                }}
              />
              <span>
                <strong>{x.other_name}</strong>
                <small>{state(x.status)}</small>
              </span>
              {notifications?.counts?.[x.id] > 0 && (
                <span className="ps-unread">{notifications.counts[x.id]}</span>
              )}
            </button>
          ))}
        </aside>
        <article className="card ps-chat-main">
          {!current ? (
            <p>{w[1]}</p>
          ) : (
            <>
              <header>
                <strong>{current.other_name}</strong>
                <p>
                  {state(current.status)} · ₪{current.price_agorot / 100} ·{" "}
                  {current.duration_minutes} min
                </p>
                {current.date && (
                  <time>
                    {new Date(current.date).toLocaleString(lang, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </time>
                )}
              </header>
              {current.request_body && (
                <p className="ps-chat-request" dir="auto">
                  {current.request_body}
                </p>
              )}
              <button
                className="button secondary"
                disabled={busy}
                onClick={() => act(openDocument)}
              >
                {(docs[lang] || docs.en)[0]}
              </button>
              {provider &&
                ["requested", "reschedule", "proposed"].includes(
                  current.status,
                ) && (
                  <form
                    className="ps-schedule"
                    onSubmit={(e) => {
                      e.preventDefault();
                      act(() =>
                        api.scheduleBooking(
                          selected,
                          "propose",
                          new Date(day + "T" + time).toISOString(),
                        ),
                      );
                    }}
                  >
                    <label>
                      {w[9]}
                      <input
                        type="date"
                        required
                        value={day}
                        onChange={(e) => Y(e.target.value)}
                      />
                    </label>
                    <label>
                      {w[10]}
                      <select
                        required
                        value={time}
                        onChange={(e) => H(e.target.value)}
                      >
                        <option value="">—</option>
                        {Array.from(
                          { length: 48 },
                          (_, i) =>
                            `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`,
                        ).map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </label>
                    <button disabled={busy} className="button primary">
                      {w[4]}
                    </button>
                  </form>
                )}
              <div className="actions">
                {!provider && current.status === "proposed" && (
                  <>
                    <button
                      disabled={busy}
                      className="button primary"
                      onClick={() =>
                        act(() => api.scheduleBooking(selected, "accept"))
                      }
                    >
                      {w[5]}
                    </button>
                    <button
                      disabled={busy}
                      className="button secondary"
                      onClick={() =>
                        act(() => api.scheduleBooking(selected, "reschedule"))
                      }
                    >
                      {w[6]}
                    </button>
                  </>
                )}
                {["requested", "proposed", "reschedule"].includes(
                  current.status,
                ) && (
                  <button
                    disabled={busy}
                    className="button secondary"
                    onClick={() =>
                      act(() => api.scheduleBooking(selected, "decline"))
                    }
                  >
                    {w[7]}
                  </button>
                )}
                {provider && current.status === "accepted" && (
                  <button
                    disabled={busy}
                    className="button secondary"
                    onClick={() =>
                      act(() => api.scheduleBooking(selected, "complete"))
                    }
                  >
                    {w[8]}
                  </button>
                )}
              </div>
              <div className="ps-chat-messages" role="log">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={
                      "ps-chat-bubble " + (m.sender_id === id ? "own" : "")
                    }
                  >
                    <p dir="auto">{m.body}</p>
                    <small>
                      {new Date(m.created_at).toLocaleTimeString(lang, {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </small>
                  </div>
                ))}
              </div>
              <form
                className="ps-chat-compose"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (body.trim())
                    act(async () => {
                      await api.sendThreadMessage(selected, body.trim());
                      D("");
                      M(await api.threadMessages(selected));
                    });
                }}
              >
                <input
                  aria-label={w[2]}
                  placeholder={w[2]}
                  value={body}
                  maxLength={5000}
                  onChange={(e) => D(e.target.value)}
                />
                <button
                  className="button primary"
                  disabled={busy || !body.trim()}
                >
                  {w[3]}
                </button>
              </form>
            </>
          )}
        </article>
      </div>
    </section>
  );
}
export function PhotoSettings({ id }) {
  const { i18n } = useTranslation(),
    w = chatWords(i18n.resolvedLanguage),
    [person, P] = useState(null),
    [error, E] = useState(""),
    [busy, B] = useState(false);
  useEffect(() => {
    if (!api.demo)
      api
        .getCommunityProfile(id)
        .then(P)
        .catch((e) => E(e.message));
  }, [id]);
  if (api.demo) return null;
  async function change(file) {
    B(true);
    E("");
    try {
      await api.changeAvatar(id, file);
      P(await api.getCommunityProfile(id));
    } catch (e) {
      E(e.message);
    } finally {
      B(false);
    }
  }
  return (
    <section className="card form-card">
      <h2>{w[18]}</h2>
      <Avatar person={person} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          change(new FormData(e.currentTarget).get("photo"));
        }}
      >
        <input
          name="photo"
          aria-label={w[18]}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
        />
        <button className="button primary" disabled={busy || !person}>
          {w[19]}
        </button>
      </form>
      {person?.avatar_path && (
        <button
          className="button secondary"
          disabled={busy}
          onClick={() => change(null)}
        >
          {w[20]}
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
