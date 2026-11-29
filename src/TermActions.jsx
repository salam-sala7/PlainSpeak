import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pencil, Trash2 } from "lucide-react";
import * as api from "./services";
import "./term-actions.css";
const labels = {
  ar: {
    edit: "تعديل الشرح",
    remove: "حذف الشرح",
    cancel: "إلغاء",
    save: "حفظ التغييرات",
    confirm: "هل تريد حذف هذا الشرح نهائياً؟",
    busy: "جارٍ التنفيذ…",
    invalid: "أدخل المصطلح والشرح.",
  },
  he: {
    edit: "עריכת ההסבר",
    remove: "מחיקת ההסבר",
    cancel: "ביטול",
    save: "שמירת שינויים",
    confirm: "למחוק את ההסבר לצמיתות?",
    busy: "ממתינים…",
    invalid: "יש להזין מונח והסבר.",
  },
  en: {
    edit: "Edit explanation",
    remove: "Delete explanation",
    cancel: "Cancel",
    save: "Save changes",
    confirm: "Permanently delete this explanation?",
    busy: "Working…",
    invalid: "Enter a term and an explanation.",
  },
};
export default function TermActions({ term, userId, onChanged }) {
  const { t, i18n } = useTranslation();
  const w = labels[i18n.resolvedLanguage?.split("-")[0]] || labels.en;
  const [editing, setEditing] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function save(e) {
    e.preventDefault();
    const fields = Object.fromEntries(
      [...new FormData(e.currentTarget)].map(([k, v]) => [k, v.trim()]),
    );
    if (!fields.jargon || !fields.translation) {
      setError(w.invalid);
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api.updateTerm(userId, term.id, fields);
      setEditing(false);
      onChanged(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!window.confirm(w.confirm)) return;
    setBusy(true);
    setError("");
    try {
      await api.deleteTerm(userId, term.id);
      onChanged(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="ps-term-owner">
      {editing ? (
        <form onSubmit={save} className="ps-term-edit">
          <label>
            {t("Term")}
            <input
              dir="auto"
              name="jargon"
              defaultValue={term.jargon}
              maxLength={160}
              required
            />
          </label>
          <label>
            {t("Category")}
            <select name="category" defaultValue={term.category} required>
              {api.categories.map((c) => (
                <option key={c} value={c}>
                  {t(c)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("In plain language")}
            <textarea
              dir="auto"
              name="translation"
              defaultValue={term.translation}
              maxLength={1500}
              required
            />
          </label>
          <label>
            {t("Example (optional)")}
            <textarea
              dir="auto"
              name="analogy"
              defaultValue={term.analogy || ""}
              maxLength={1500}
            />
          </label>
          <div className="ps-term-buttons">
            <button className="button primary" disabled={busy}>
              {busy ? w.busy : w.save}
            </button>
            <button
              type="button"
              className="button secondary"
              disabled={busy}
              onClick={() => {
                setEditing(false);
                setError("");
              }}
            >
              {w.cancel}
            </button>
          </div>
        </form>
      ) : (
        <div className="ps-term-buttons">
          <button
            type="button"
            className="ps-term-action"
            disabled={busy}
            onClick={() => setEditing(true)}
          >
            <Pencil size={16} aria-hidden="true" />
            {w.edit}
          </button>
          <button
            type="button"
            className="ps-term-action ps-term-delete"
            disabled={busy}
            onClick={remove}
          >
            <Trash2 size={16} aria-hidden="true" />
            {busy ? w.busy : w.remove}
          </button>
        </div>
      )}
      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
