import { relevantOpportunity } from "./opportunityMatching";
import { CommunityDashboard, dashboardWords } from "./CommunityDashboard";
import { useCommunityFeed } from "./useCommunityFeed";
import {
  Search,
  SlidersHorizontal,
  Plus,
  CalendarDays,
  Compass,
} from "lucide-react";
import "./dashboard.css";
import { words } from "./AccountCommunity";
import FeedPost, { Avatar } from "./FeedPost";
import "./social-feed.css";
import { prioritize, activePromotion } from "./feedPriority";
import {
  MediaPicker,
  ContributionStats,
  PopularityFilter,
} from "./CommunityExtras";
import {
  localSpecialty,
  experienceLabel,
  localDate,
  specialtyOptions,
} from "./professionalLocalization";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import * as api from "./services";

export default function Community({ session }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage || "en";
  const { personId } = useParams();
  const [params, setParams] = useSearchParams();
  const w = words(lang);
  const [followList, setFollowList] = useState(""),
    [tab, setTab] = useState("all");
  const id = session?.user?.id;
  const { data, error: loadError, loading, refresh } = useCommunityFeed();
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const dw = dashboardWords(lang);
  const [mode, setMode] = useState("all"),
    [topic, setTopic] = useState("all"),
    [search, setSearch] = useState(""),
    [filtersOpen, setFiltersOpen] = useState(false);
  const [language, setLanguage] = useState("all"),
    [kind, setKind] = useState("all"),
    [popular, setPopular] = useState(false),
    [pickerKey, setPickerKey] = useState(0);
  const accountType = data?.people.find((p) => p.id === id)?.account_type;
  useEffect(() => {
    setMode(accountType && accountType !== "member" ? "open" : "all");
    setTab("all");
  }, [accountType, personId]);
  async function act(fn) {
    setBusy(true);
    setError("");
    try {
      await fn();
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (!data)
    return (
      <section className="page social-community">
        <h1 className="ps-visually-hidden">{t("Community")}</h1>
        {loading ? (
          <div
            className="ps-dash-skeleton"
            role="status"
            aria-label={t("Loading…")}
          >
            <i />
            <i />
            <i />
          </div>
        ) : (
          <div role="alert" className="card">
            <p>{loadError}</p>
            <button onClick={() => refresh().catch(() => {})}>
              {dw.retry}
            </button>
          </div>
        )}
      </section>
    );
  const person = data.people.find((p) => p.id === personId),
    me = data.people.find((p) => p.id === id);
  const rankedPosts =
    popular || mode === "popular"
      ? [...data.posts].sort(
          (a, b) =>
            data.likes.filter((l) => l.post_id === b.id).length -
            data.likes.filter((l) => l.post_id === a.id).length,
        )
      : data.posts;
  const visible = prioritize(
    rankedPosts.filter(
      (p) =>
        (!personId || p.author_id === personId) &&
        (tab !== "media" || Boolean(p.media_path)) &&
        (tab !== "following" ||
          data.follows.some(
            (f) => f.follower_id === id && f.following_id === p.author_id,
          )) &&
        (language === "all" || p.language === language) &&
        (kind === "all" || p.kind === kind) &&
        (personId ||
          ((mode !== "questions" || p.kind === "question") &&
            (mode !== "posts" || p.kind === "post") &&
            (mode !== "open" ||
              (p.kind === "question" &&
                !p.resolved_at &&
                !data.replies.some((r) => r.post_id === p.id) &&
                (!me?.specialty ||
                  relevantOpportunity(p.category, me.specialty)))) &&
            (mode !== "following" ||
              data.follows.some(
                (f) => f.follower_id === id && f.following_id === p.author_id,
              )) &&
            (topic === "all" || p.category === topic) &&
            (!search ||
              [
                p.title,
                p.body,
                p.category,
                data.people.find((a) => a.id === p.author_id)?.display_name,
              ]
                .join(" ")
                .toLowerCase()
                .includes(search.toLowerCase())))),
    ),
    lang,
    (p) => ({
      ...p,
      is_verified: data.people.find((a) => a.id === p.author_id)?.is_verified,
      premium_until: data.people.find((a) => a.id === p.author_id)
        ?.premium_until,
      sponsored:
        activePromotion(p, lang) ||
        activePromotion(
          data.people.find((a) => a.id === p.author_id),
          lang,
        ),
    }),
  );
  const author = (aid) => data.people.find((p) => p.id === aid);
  const label = (p) =>
    p
      ? p.account_type === "business"
        ? { ar: "مؤسسة", he: "ארגון", en: "Organization" }[lang]
        : t(p.account_type)
      : "";

  const suggestions = prioritize(
    data.people.filter((p) => p.account_type !== "member" && p.id !== id),
    lang,
  );
  const pro = me && me.account_type !== "member";
  const wrap = (children) =>
    personId ? (
      children
    ) : (
      <CommunityDashboard
        lang={lang}
        me={me}
        id={id}
        people={suggestions}
        onMode={(k) => {
          setMode(k);
          setTopic("all");
          setSearch("");
          setLanguage("all");
        }}
      >
        {children}
      </CommunityDashboard>
    );
  return (
    <section
      className={
        "page social-community " + (!personId ? "ps-dashboard-page" : "")
      }
    >
      {wrap(
        <>
          {personId ? (
            <div className="section-head">
              <h1>{person?.display_name || t("Community")}</h1>
              <Link to="/community">{t("All community posts")}</Link>
            </div>
          ) : (
            <h1 className="ps-visually-hidden">{t("Community")}</h1>
          )}
          {(error || loadError) && (
            <p role="alert" className="notice error">
              {error || loadError}{" "}
              <button onClick={() => refresh().catch(() => {})}>
                {dw.retry}
              </button>
            </p>
          )}
          {personId && !person && (
            <p>
              {t("Profile not found.")}{" "}
              {id === personId && <Link to="/profile">{w.finish}</Link>}
            </p>
          )}
          {person && (
            <article className="card ps-profile-head">
              <div className="ps-profile-cover" aria-hidden="true" />
              <Avatar person={person} />
              <h2>
                <bdi>{person.display_name}</bdi>
              </h2>
              <p>
                {[
                  localSpecialty(person.specialty, lang),
                  label(person),
                  person.account_type !== "member"
                    ? experienceLabel(person.experience_years, lang)
                    : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <p dir="auto" lang={person.language}>
                {person.bio}
              </p>
              <ContributionStats
                stats={data.stats.find((s) => s.id === person.id)}
              />
              <div className="social-quick">
                <button
                  className="button secondary"
                  onClick={() =>
                    setFollowList(followList === "followers" ? "" : "followers")
                  }
                >
                  {
                    data.follows.filter((f) => f.following_id === person.id)
                      .length
                  }{" "}
                  {w.followers}
                </button>
                <button
                  className="button secondary"
                  onClick={() =>
                    setFollowList(followList === "following" ? "" : "following")
                  }
                >
                  {
                    data.follows.filter((f) => f.follower_id === person.id)
                      .length
                  }{" "}
                  {w.following}
                </button>
                {id === person.id && <Link to="/profile">{w.settings}</Link>}
              </div>
              {followList && (
                <ul>
                  {data.follows
                    .filter((f) =>
                      followList === "followers"
                        ? f.following_id === person.id
                        : f.follower_id === person.id,
                    )
                    .map((f) => {
                      const a = author(
                        followList === "followers"
                          ? f.follower_id
                          : f.following_id,
                      );
                      return (
                        a && (
                          <li key={a.id}>
                            <Link to={"/community/" + a.id}>
                              {a.display_name}
                            </Link>
                          </li>
                        )
                      );
                    })}
                </ul>
              )}
              {me && id !== person.id && (
                <button
                  className="button secondary"
                  disabled={busy}
                  onClick={() =>
                    act(() =>
                      api.toggleCommunityFollow(
                        id,
                        person.id,
                        data.follows.some(
                          (f) =>
                            f.follower_id === id &&
                            f.following_id === person.id,
                        ),
                      ),
                    )
                  }
                >
                  {data.follows.some(
                    (f) => f.follower_id === id && f.following_id === person.id,
                  )
                    ? t("Unfollow")
                    : t("Follow")}
                </button>
              )}
            </article>
          )}
          {!personId && (
            <>
              {!id && (
                <div className="ps-community-login">
                  <div className="ps-community-login-copy">
                    <strong>{t("Join our community")}</strong>
                    <span>{t("Log in to participate")}</span>
                  </div>
                  <Link
                    className="ps-community-login-button"
                    to="/login"
                    state={{ from: "/community" }}
                  >
                    {t("Log in")}
                  </Link>
                </div>
              )}
              {id && !me && <Link to="/profile">{w.finish}</Link>}
              <nav className="social-quick ps-dash-quick">
                <Link
                  className="button primary"
                  to={id ? (me ? "/?compose=1" : "/profile") : "/login"}
                >
                  <Plus size={17} />
                  {pro ? dw.newPost : dw.ask}
                </Link>
                <Link className="button secondary" to="/professionals">
                  <CalendarDays size={17} />
                  {w.book}
                </Link>
                <Link className="button secondary" to="/terms">
                  <Compass size={17} />
                  {w.explore}
                </Link>
              </nav>
              {me && params.get("compose") === "1" && (
                <form
                  className="card form-card social-composer"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    const f = Object.fromEntries(new FormData(form));
                    act(async () => {
                      await api.publishCommunityPost(id, f);
                      form.reset();
                      setPickerKey((k) => k + 1);
                      setParams({});
                    });
                  }}
                >
                  <h2>{t("Share knowledge or ask")}</h2>
                  <label>
                    {t("Type")}
                    <select
                      name="kind"
                      defaultValue={pro ? "post" : "question"}
                    >
                      <option value="question">{t("Question")}</option>
                      <option value="post">{t("Post")}</option>
                    </select>
                  </label>
                  <label>
                    {t("Title")}
                    <input name="title" required maxLength={200} />
                  </label>
                  <label>
                    {t("Content")}
                    <textarea name="body" maxLength={5000} />
                  </label>
                  <label>
                    {t("Topic")}
                    <select name="category">
                      {[
                        "Contracts",
                        "Employment",
                        "Housing",
                        "Privacy",
                        "Finance",
                        "Health",
                        "Engineering",
                        "Other",
                      ].map((x) => (
                        <option key={x} value={x}>
                          {t(x)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t("Language")}
                    <select name="language" defaultValue={me.language}>
                      <option value="ar">العربية</option>
                      <option value="he">עברית</option>
                      <option value="en">English</option>
                    </select>
                  </label>
                  <MediaPicker key={pickerKey} />
                  <button disabled={busy} className="button primary">
                    {t("Publish")}
                  </button>
                </form>
              )}
            </>
          )}
          <div className="social-feed">
            {personId ? (
              <div className="social-quick">
                <button
                  className="button secondary"
                  aria-pressed={tab === "all"}
                  onClick={() => setTab("all")}
                >
                  {w.all}
                </button>
                <button
                  className="button secondary"
                  aria-pressed={tab === "media"}
                  onClick={() => setTab("media")}
                >
                  {w.media}
                </button>
              </div>
            ) : (
              <div className="ps-dash-panel ps-dash-filters">
                <div className="ps-dash-tabs">
                  {(pro
                    ? [
                        "open",
                        "all",
                        "questions",
                        "posts",
                        "following",
                        "popular",
                      ]
                    : ["all", "following", "popular", "questions", "posts"]
                  )
                    .filter((k) => k !== "following" || id)
                    .map((k) => (
                      <button
                        type="button"
                        key={k}
                        className="ps-dash-pill"
                        aria-pressed={mode === k}
                        onClick={() => setMode(k)}
                      >
                        {dw[k]}
                      </button>
                    ))}
                </div>
                <div className="ps-dash-search">
                  <Search size={18} aria-hidden="true" />
                  <input
                    type="search"
                    aria-label={dw.search}
                    placeholder={dw.search}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <button
                    className="ps-dash-pill"
                    type="button"
                    aria-expanded={filtersOpen}
                    onClick={() => setFiltersOpen((x) => !x)}
                  >
                    <SlidersHorizontal size={16} />
                    {dw.filters}
                  </button>
                </div>
                {filtersOpen && (
                  <div className="ps-dash-filter-fields">
                    <label>
                      {dw.topic}
                      <select
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                      >
                        <option value="all">{dw.any}</option>
                        {[
                          "Contracts",
                          "Employment",
                          "Housing",
                          "Privacy",
                          "Finance",
                          "Health",
                          "Engineering",
                          "Other",
                        ].map((x) => (
                          <option key={x} value={x}>
                            {t(x)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {dw.language}
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                      >
                        <option value="all">{dw.any}</option>
                        <option value="ar">العربية</option>
                        <option value="he">עברית</option>
                        <option value="en">English</option>
                      </select>
                    </label>
                  </div>
                )}
              </div>
            )}
            {visible.map((p) => (
              <FeedPost
                key={p.id}
                post={p}
                author={author(p.author_id)}
                replies={data.replies.filter((r) => r.post_id === p.id)}
                liked={data.likes.some(
                  (l) => l.user_id === id && l.post_id === p.id,
                )}
                likeCount={data.likes.filter((l) => l.post_id === p.id).length}
                me={me}
                id={id}
                busy={busy}
                act={act}
                findAuthor={author}
              />
            ))}
            {!visible.length && (
              <div className="ps-dash-panel" role="status">
                {dw.empty}
              </div>
            )}
          </div>
        </>,
      )}
      <p className="ps-dash-disclaimer">
        {t(
          "Questions, professional explanations and discussion · Demo content is fictional.",
        )}
      </p>
    </section>
  );
}
