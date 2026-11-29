import { BookOpen, MessageCircle, UsersRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

const copy = {
  en: {
    about: "About us",
    search: "Search the glossary",
    community: "Make it make sense.",
    introduction:
      "A community for understanding everyday terms, sharing clear explanations, and finding a professional when you need one.",
    aboutTitle: "Making the complicated simple.",
    mission:
      "A contract, a form, or a new term can leave you with more questions than answers. PlainSpeak gives you a place to understand the wording, hear how others explain it, and find someone with relevant expertise.",
    explore: "Explore the glossary",
    professionals: "Find professionals",
    communityLink: "Visit the community",
    details: [
      "Find plain-language definitions and examples.",
      "Read explanations and share what you know.",
      "Find a professional and request a consultation.",
    ],
  },
  ar: {
    about: "عنّا",
    search: "ابحث في المصطلحات",
    community: "خلّينا نبسّطها.",
    introduction:
      "مجتمع تفهم فيه المصطلحات اليومية، وتشارك شروحات واضحة، وتلاقي مختص لما تحتاجه.",
    aboutTitle: "نبسّط الكلام المعقّد.",
    mission:
      "عقد أو نموذج أو مصطلح جديد ممكن يترك عندك أسئلة كتير. على PlainSpeak بتقدر تفهم الصياغة، وتشوف كيف غيرك بشرحها، وتلاقي مختص بالمجال.",
    explore: "تصفّح المصطلحات",
    professionals: "ابحث عن مختص",
    communityLink: "تصفّح المجتمع",
    details: [
      "اقرأ تعريفات واضحة مع أمثلة.",
      "شوف شروحات المجتمع وشارك اللي بتعرفه.",
      "لاقِ مختص بالمجال وقدّم طلب استشارة.",
    ],
  },
  he: {
    about: "אודותינו",
    search: "חיפוש במילון המונחים",
    community: "בואו נעשה סדר.",
    introduction:
      "קהילה להבנת מונחים יומיומיים, לשיתוף הסברים ברורים ולמציאת אנשי מקצוע לפי הצורך.",
    aboutTitle: "הופכים את המורכב לפשוט.",
    mission:
      "חוזה, טופס או מונח חדש עלולים להשאיר יותר שאלות מתשובות. ב-PlainSpeak אפשר להבין את הניסוח, לקרוא הסברים של אחרים ולמצוא אנשי מקצוע בתחום.",
    explore: "למילון המונחים",
    professionals: "חיפוש אנשי מקצוע",
    communityLink: "לקהילה",
    details: [
      "הגדרות ודוגמאות בשפה פשוטה.",
      "קראו הסברים ושתפו את מה שאתם יודעים.",
      "מצאו אנשי מקצוע ובקשו ייעוץ.",
    ],
  },
};

export function useBrandCopy() {
  const { i18n } = useTranslation();
  return copy[i18n.resolvedLanguage] || copy.en;
}

export function CommunityIntro() {
  const words = useBrandCopy();
  return (
    <section
      className="ps-editorial ps-community-intro"
      aria-labelledby="community-intro-title"
    >
      <div>
        <h2 id="community-intro-title">{words.community}</h2>
        <p>{words.introduction}</p>
        <Link className="button primary" to="/terms">
          <BookOpen size={17} aria-hidden="true" />
          {words.explore}
        </Link>
      </div>
      <img src="/plainspeak-mark.svg" alt="" width="112" height="120" />
    </section>
  );
}

export default function About() {
  const words = useBrandCopy();
  const features = [
    ["/terms", words.explore, BookOpen],
    ["/", words.communityLink, MessageCircle],
    ["/professionals", words.professionals, UsersRound],
  ];

  return (
    <div className="ps-about">
      <section
        className="ps-editorial ps-about-hero"
        aria-labelledby="about-title"
      >
        <div>
          <p className="ps-about-label">{words.about}</p>
          <h1 id="about-title">{words.aboutTitle}</h1>
          <p>{words.mission}</p>
        </div>
        <img src="/plainspeak-mark.svg" alt="" width="112" height="120" />
      </section>
      <div className="ps-about-features">
        {features.map(([path, label, Icon], index) => (
          <article className="card" key={path}>
            <Icon size={24} aria-hidden="true" />
            <h2>
              <Link to={path}>{label}</Link>
            </h2>
            <p>{words.details[index]}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
