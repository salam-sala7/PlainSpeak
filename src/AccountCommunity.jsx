import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { specialtyOptions, localSpecialty } from "./professionalLocalization";
import * as api from "./services";
export const words = (lang) =>
  ({
    ar: {
      member: "مستخدم عادي",
      professional: "مختص",
      graduate: "خريج جديد",
      type: "نوع الحساب",
      proof: "رفع إثبات المؤهلات",
      pending: "قيد المراجعة",
      approved: "تمت الموافقة",
      rejected: "مرفوض",
      private:
        "الوثيقة خاصة بالإدارة. بعد تأكيد البريد وتسجيل الدخول ارفع الشهادة أو الترخيص من الإعدادات.",
      settings: "إعدادات الحساب",
      edit: "تعديل",
      remove: "حذف",
      confirm: "تأكيد الحذف؟",
      edited: "تم التعديل",
      following: "يتابع",
      followers: "متابعون",
      media: "الوسائط",
      all: "الكل",
      newPost: "إضافة منشور",
      book: "احجز مع مختص",
      explore: "استكشف",
      premium: "اشتراك مهني مدفوع",
      myProfile: "بروفايلي",
      cancel: "إلغاء",
      save: "حفظ",
      finish: "أكمل إعداد حسابك",
    },
    he: {
      member: "משתמש רגיל",
      professional: "איש מקצוע",
      graduate: "בוגר חדש",
      type: "סוג חשבון",
      proof: "העלאת מסמך הסמכה",
      pending: "ממתין לבדיקה",
      approved: "אושר",
      rejected: "נדחה",
      private:
        "המסמך פרטי. לאחר אימות הדוא״ל והתחברות העלו תעודה או רישיון בהגדרות.",
      settings: "הגדרות חשבון",
      edit: "עריכה",
      remove: "מחיקה",
      confirm: "לאשר מחיקה?",
      edited: "נערך",
      following: "במעקב",
      followers: "עוקבים",
      media: "מדיה",
      all: "הכל",
      newPost: "פוסט חדש",
      book: "קביעת ייעוץ",
      explore: "גילוי",
      premium: "מנוי מקצועי בתשלום",
      myProfile: "הפרופיל שלי",
      cancel: "ביטול",
      save: "שמירה",
      finish: "השלמת פרופיל",
    },
    en: {
      member: "Member",
      professional: "Professional",
      graduate: "Recent graduate",
      type: "Account type",
      proof: "Upload credentials",
      pending: "Pending review",
      approved: "Approved",
      rejected: "Rejected",
      private:
        "Documents are private. After confirming email and signing in, upload your degree or license in settings.",
      settings: "Account settings",
      edit: "Edit",
      remove: "Delete",
      confirm: "Confirm deletion?",
      edited: "Edited",
      following: "Following",
      followers: "Followers",
      media: "Media",
      all: "All",
      newPost: "New post",
      book: "Book a professional",
      explore: "Explore",
      premium: "Paid professional membership",
      myProfile: "My profile",
      cancel: "Cancel",
      save: "Save",
      finish: "Complete your profile",
    },
  })[lang] || {};
export function SignupFields() {
  const { t, i18n } = useTranslation(),
    lang = i18n.resolvedLanguage,
    w = words(lang),
    [type, setType] = useState("member"),
    [query, Q] = useState(""),
    [selected, S] = useState("");
  const norm = (x) =>
    String(x || "")
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase();
  const matches = specialtyOptions.filter((x) =>
    ["ar", "he", "en"].some((l) =>
      norm(localSpecialty(x, l)).includes(norm(query)),
    ),
  );
  return (
    <fieldset>
      <legend>{w.type}</legend>
      <label>
        {w.type}
        <select
          name="account_type"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          {["member", "graduate", "professional", "business"].map((x) => (
            <option key={x} value={x}>
              {w[x] ||
                {
                  ar: "مكتب / مؤسسة",
                  he: "משרד / ארגון",
                  en: "Office / organization",
                }[lang]}
            </option>
          ))}
        </select>
      </label>
      {type !== "member" && (
        <>
          <label className="ps-specialty-search">
            {
              {
                ar: "ابحث عن تخصص",
                he: "חיפוש התמחות",
                en: "Search specialty",
              }[lang]
            }
            <input
              type="search"
              value={query}
              onChange={(e) => Q(e.target.value)}
            />
          </label>
          <label>
            {t("Specialty")}
            <select
              name="specialty"
              required
              value={selected}
              onChange={(e) => S(e.target.value)}
            >
              <option value="">{t("Choose specialty")}</option>
              {[...new Set([...matches, ...(selected ? [selected] : [])])].map(
                (x) => (
                  <option key={x} value={x}>
                    {localSpecialty(x, lang)}
                  </option>
                ),
              )}
            </select>
          </label>
          <label>
            {t("Experience years")}
            <input
              name="experience_years"
              type="number"
              min="0"
              max="99"
              defaultValue="0"
              required
            />
          </label>
          <p>{w.private}</p>
        </>
      )}
      <input type="hidden" name="language" value={lang} />
    </fieldset>
  );
}
export function AccountCommunity({ id, username, bio = "", onChange }) {
  const { t, i18n } = useTranslation(),
    w = words(i18n.resolvedLanguage),
    [data, setData] = useState(null),
    [status, setStatus] = useState([]),
    [message, setMessage] = useState("");
  async function refresh() {
    setData((await api.getCommunityProfile(id)) || false);
    setStatus(await api.verificationStatus(id));
  }
  useEffect(() => {
    if (!api.demo) refresh().catch((e) => setMessage(e.message));
  }, [id]);
  if (api.demo) return null;
  return (
    <section className="card form-card">
      <h2>{t("Personal information")}</h2>
      {message && <p role="status">{message}</p>}
      {data === false ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const f = Object.fromEntries(new FormData(e.currentTarget));
            try {
              await api.publishCommunityProfile(
                id,
                {
                  display_name: username,
                  bio,
                  account_type: f.account_type,
                  specialty: f.specialty || "",
                  experience_years: Number(f.experience_years || 0),
                  language: f.language,
                },
                false,
              );
              await refresh();
            } catch (e) {
              setMessage(e.message);
            }
          }}
        >
          <SignupFields />
          <button className="button primary">{w.finish}</button>
        </form>
      ) : (
        data && (
          <>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const f = Object.fromEntries(new FormData(e.currentTarget));
                  f.display_name = f.display_name.trim();
                  f.bio = f.bio.trim();
                  if (!f.display_name) throw new Error(t("Enter a username."));
                  await api.publishCommunityProfile(id, f, true);
                  await api.updateProfile(id, {
                    username: f.display_name.slice(0, 50),
                    bio: f.bio,
                  });
                  onChange?.();
                  await refresh();
                  setMessage(t("Profile saved."));
                } catch (e) {
                  setMessage(e.message);
                }
              }}
            >
              <label>
                {t("Name")}
                <input
                  name="display_name"
                  defaultValue={data.display_name}
                  required
                  maxLength={100}
                />
              </label>
              <label>
                {t("Bio")}
                <textarea name="bio" defaultValue={data.bio} maxLength={1000} />
              </label>
              <button className="button secondary">{w.save}</button>
            </form>
            {data.account_type !== "member" && !data.is_verified && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  try {
                    await api.submitProof(id, new FormData(form).get("proof"));
                    form.reset();
                    await refresh();
                  } catch (e) {
                    setMessage(e.message);
                  }
                }}
              >
                <h3>{w.proof}</h3>
                <p>{w.private}</p>
                {status[0] && <p>{w[status[0].status]}</p>}
                {status[0]?.status !== "pending" && (
                  <>
                    <input
                      name="proof"
                      aria-label={w.proof}
                      type="file"
                      accept="application/pdf,image/jpeg,image/png"
                      required
                    />
                    <button className="button primary">{w.proof}</button>
                  </>
                )}
              </form>
            )}
            {data.is_verified && (
              <p>
                {t("Verified professional")} · {w.premium}
              </p>
            )}
          </>
        )
      )}
    </section>
  );
}
