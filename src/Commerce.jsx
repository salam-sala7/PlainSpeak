import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { BadgeCheck, Building2, Crown, Megaphone } from "lucide-react";
import { Link } from "react-router-dom";
import * as api from "./services";
import "./commerce.css";
const labels = {
  ar: [
    "الخدمات المدفوعة",
    "دفع تجريبي — لا يتم خصم أموال",
    "التوثيق المهني المجاني",
    "وثّق حسابك (Premium)",
    "روّج حسابك",
    "اشتراك المؤسسات",
    "روّج المنشور",
    "مدة الحملة (أيام)",
    "الميزانية اليومية (₪)",
    "تأكيد العملية التجريبية",
    "تم تسجيل العملية",
    "إدارة الاستشارات",
    "السعر (₪)",
    "المدة (دقيقة)",
    "حفظ",
    "حجوزاتي كمختص",
    "الأرباح التجريبية بعد العمولة",
    "حذف الحساب",
    "حذف نهائي للبيانات والمنشورات والمرفقات والحساب. لا يمكن التراجع.",
    "كلمة المرور للتأكيد",
    "أؤكد الحذف النهائي",
    "إلغاء",
    "سجل العمليات",
    "قبول",
    "رفض",
    "مكتملة",
    "بانتظار التوثيق المهني",
    "العمولة 15%",
    "الجمهور (اللغة)",
    "الكل",
  ],
  he: [
    "שירותים בתשלום",
    "תשלום הדגמה — ללא חיוב אמיתי",
    "אימות מקצועי חינם",
    "אימות פרימיום",
    "קידום חשבון",
    "מנוי עסקי",
    "קידום פוסט",
    "משך הקמפיין (ימים)",
    "תקציב יומי (₪)",
    "אישור עסקת הדגמה",
    "העסקה נרשמה",
    "ניהול ייעוצים",
    "מחיר (₪)",
    "משך (דקות)",
    "שמירה",
    "הייעוצים שלי כספק",
    "הכנסה מדומה לאחר עמלה",
    "מחיקת חשבון",
    "מחיקה סופית של החשבון, הנתונים, הפוסטים והקבצים. לא ניתן לבטל.",
    "סיסמה לאישור",
    "אני מאשר מחיקה סופית",
    "ביטול",
    "היסטוריית עסקאות",
    "אישור",
    "דחייה",
    "הושלם",
    "נדרש אימות מקצועי",
    "עמלה 15%",
    "קהל (שפה)",
    "הכל",
  ],
  en: [
    "Paid services",
    "Simulated payment — no real charge",
    "Free professional verification",
    "Verify account (Premium)",
    "Promote account",
    "Business subscription",
    "Promote post",
    "Campaign duration (days)",
    "Daily budget (₪)",
    "Confirm simulated purchase",
    "Purchase recorded",
    "Manage consultations",
    "Price (₪)",
    "Duration (minutes)",
    "Save",
    "My provider bookings",
    "Simulated earnings after commission",
    "Delete account",
    "Permanently delete account, data, posts and attachments. This cannot be undone.",
    "Password to confirm",
    "I confirm permanent deletion",
    "Cancel",
    "Transaction history",
    "Accept",
    "Decline",
    "Completed",
    "Professional approval required",
    "15% commission",
    "Audience (language)",
    "All",
  ],
};
export function commerceWords(l) {
  return labels[l] || labels.en;
}
export function Campaign({ kind, post, onDone }) {
  const { i18n } = useTranslation(),
    w = commerceWords(i18n.resolvedLanguage);
  const [days, D] = useState(7),
    [daily, B] = useState(5),
    [aud, A] = useState("all"),
    [busy, S] = useState(false),
    [msg, M] = useState("");
  const amount = Math.max(kind === "account" ? 19 : 0, days * daily);
  return (
    <form
      className="ps-commerce-form"
      onSubmit={async (e) => {
        e.preventDefault();
        S(true);
        M("");
        try {
          await api.commercialCheckout(kind, post, days, daily, aud);
          M(w[10]);
          onDone?.();
        } catch (x) {
          M(x.message);
        } finally {
          S(false);
        }
      }}
    >
      <label>
        {w[7]}
        <select value={days} onChange={(e) => D(+e.target.value)}>
          {[3, 7, 14].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <label>
        {w[8]}
        <input
          type="number"
          min="5"
          max="100"
          required
          value={daily}
          onChange={(e) => B(+e.target.value)}
        />
      </label>
      <label>
        {w[28]}
        <select value={aud} onChange={(e) => A(e.target.value)}>
          <option value="all">{w[29]}</option>
          <option value="ar">العربية</option>
          <option value="he">עברית</option>
          <option value="en">English</option>
        </select>
      </label>
      <strong>₪{amount}</strong>
      <p>{w[1]}</p>
      <button className="button primary" disabled={busy}>
        {w[9]}
      </button>
      <p role="status">{msg}</p>
    </form>
  );
}
const planCopy = {
  en: [
    "Plans and services",
    "Premium membership",
    "per 30 days",
    "Approve your professional credentials for free.",
    "Available after professional approval.",
    "For approved office and business accounts.",
    "Reach more people with an account promotion.",
  ],
  ar: [
    "الاشتراكات والخدمات",
    "اشتراك بريميوم",
    "لكل ٣٠ يوم",
    "قدّم مؤهلاتك للمراجعة والتوثيق مجانًا.",
    "متاح بعد اعتماد التوثيق المهني.",
    "مخصّص لحسابات المكاتب والمؤسسات المعتمدة.",
    "وصّل حسابك لناس أكتر عن طريق الترويج.",
  ],
  he: [
    "מנויים ושירותים",
    "מנוי פרימיום",
    "ל־30 ימים",
    "שליחת תעודות מקצועיות לאימות בחינם.",
    "זמין לאחר אישור מקצועי.",
    "לחשבונות עסקיים ומשרדים מאומתים.",
    "הגיעו ליותר אנשים באמצעות קידום החשבון.",
  ],
};

export function BusinessPlans({ session }) {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const w = commerceWords(language);
  const [
    heading,
    premium,
    period,
    verificationText,
    premiumText,
    businessText,
    promotionText,
  ] = planCopy[language] || planCopy.en;
  const [data, setData] = useState(null);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const id = session?.user.id;

  async function load() {
    if (!id || api.demo) return;
    const feed = await api.communityFeed();
    setData(feed.people.find((person) => person.id === id) || null);
    setOrders(await api.commercialOrders());
  }

  useEffect(() => {
    load().catch((error) => setMessage(error.message));
  }, [id]);

  async function buy(kind) {
    setBusy(true);
    try {
      await api.commercialCheckout(kind);
      await load();
      setMessage(w[10]);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="page ps-plans">
      <div className="ps-editorial ps-plans-head">
        <div>
          <h1>{heading}</h1>
          <p>{w[1]}</p>
        </div>
        <Crown size={50} aria-hidden="true" />
      </div>
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
      <div className="ps-plan-grid">
        <article className="card ps-plan">
          <BadgeCheck aria-hidden="true" />
          <h2>{w[2]}</h2>
          <p>{verificationText}</p>
          <strong className="ps-plan-price">
            <bdi>₪0</bdi>
          </strong>
          <Link className="button secondary" to={id ? "/profile" : "/register"}>
            {w[2]}
          </Link>
        </article>
        <article className="card ps-plan ps-plan-premium">
          <Crown aria-hidden="true" />
          <h2>{premium}</h2>
          <p>{premiumText}</p>
          <strong className="ps-plan-price">
            <bdi>₪29</bdi>
            <small>{period}</small>
          </strong>
          {id ? (
            <button
              className="button primary"
              disabled={!data?.is_verified || busy}
              onClick={() => buy("premium")}
            >
              {premium}
            </button>
          ) : (
            <Link className="button primary" to="/login">
              {premium}
            </Link>
          )}
        </article>
        <article className="card ps-plan">
          <Building2 aria-hidden="true" />
          <h2>{w[5]}</h2>
          <p>{businessText}</p>
          <strong className="ps-plan-price">
            <bdi>₪99</bdi>
            <small>{period}</small>
          </strong>
          {id ? (
            <button
              className="button primary"
              disabled={
                !data?.is_verified || data.account_type !== "business" || busy
              }
              onClick={() => buy("business")}
            >
              {w[5]}
            </button>
          ) : (
            <Link className="button secondary" to="/login">
              {w[5]}
            </Link>
          )}
        </article>
        <article className="card ps-plan ps-plan-promotion">
          <Megaphone aria-hidden="true" />
          <h2>{w[4]}</h2>
          <p>{promotionText}</p>
          {data?.is_verified ? (
            <Campaign
              kind="account"
              onDone={() => load().catch((error) => setMessage(error.message))}
            />
          ) : (
            <Link className="button secondary" to={id ? "/profile" : "/login"}>
              {w[26]}
            </Link>
          )}
        </article>
      </div>
      {id && (
        <section className="card ps-plan-history">
          <h2>{w[22]}</h2>
          {orders.map((order) => (
            <p key={order.id}>
              {w[{ premium: 3, business: 5, account: 4, post: 6 }[order.kind]]}{" "}
              · <bdi>₪{order.amount_agorot / 100}</bdi> ·{" "}
              {new Date(order.expires_at).toLocaleDateString(language)}
            </p>
          ))}
        </section>
      )}
    </section>
  );
}

export function ProviderPanel({ id }) {
  const { i18n } = useTranslation(),
    w = commerceWords(i18n.resolvedLanguage),
    [person, P] = useState(null),
    [bookings, B] = useState([]),
    [msg, M] = useState("");
  async function load() {
    const rows = await api.listProfessionals(new AbortController().signal);
    P(rows.find((x) => x.id === id && x.is_verified && !x.is_demo) || null);
    B(await api.providerBookings());
  }
  useEffect(() => {
    if (!api.demo) load().catch((e) => M(e.message));
  }, [id]);
  if (!person) return null;
  return (
    <section className="card">
      <h2>{w[11]}</h2>
      <form
        className="ps-commerce-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          try {
            await api.setConsultationRate(+f.get("price"), +f.get("minutes"));
            await load();
            M(w[14]);
          } catch (x) {
            M(x.message);
          }
        }}
      >
        <label>
          {w[12]}
          <input
            type="number"
            name="price"
            min="0"
            max="100000"
            required
            defaultValue={person.consultation_price}
          />
        </label>
        <label>
          {w[13]}
          <input
            type="number"
            name="minutes"
            min="5"
            max="240"
            required
            defaultValue={person.consultation_minutes}
          />
        </label>
        <button className="button primary">{w[14]}</button>
      </form>
      <h3>{w[15]}</h3>
      <p>
        {w[16]}: ₪
        {bookings
          .filter((b) => b.status === "completed")
          .reduce((s, b) => s + b.price_agorot - b.commission_agorot, 0) / 100}
      </p>
      <p>{w[27]}</p>
      {bookings.map((b) => (
        <div key={b.id}>
          <p>
            {b.date
              ? new Date(b.date).toLocaleString(i18n.resolvedLanguage)
              : "—"}{" "}
            · ₪{b.price_agorot / 100} · {b.status}
          </p>
        </div>
      ))}
      <p role="status">{msg}</p>
    </section>
  );
}
export function DeleteAccount({ onDone }) {
  const { i18n } = useTranslation(),
    w = commerceWords(i18n.resolvedLanguage),
    [open, O] = useState(false),
    [busy, B] = useState(false),
    [error, E] = useState("");
  return (
    <section className="card ps-danger-zone">
      <h2>{w[17]}</h2>
      {!open ? (
        <button className="button ps-danger" onClick={() => O(true)}>
          {w[17]}
        </button>
      ) : (
        <form
          className="ps-commerce-form"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            B(true);
            E("");
            try {
              await api.deleteMyAccount(f.get("password"));
              onDone();
            } catch (x) {
              E(x.message);
            } finally {
              B(false);
            }
          }}
        >
          <p>{w[18]}</p>
          {!api.demo && (
            <label>
              {w[19]}
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                required
              />
            </label>
          )}
          <label>
            <input type="checkbox" required /> {w[20]}
          </label>
          <button className="button ps-danger" disabled={busy}>
            {w[17]}
          </button>
          <button
            type="button"
            className="button secondary"
            disabled={busy}
            onClick={() => O(false)}
          >
            {w[21]}
          </button>
          <p role="alert">{error}</p>
        </form>
      )}
    </section>
  );
}
