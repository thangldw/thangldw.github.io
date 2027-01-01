import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Moku } from "./art";
import { Guide } from "./components/Guide";
import { LanguageMenu } from "./components/LanguageMenu";
import { Past } from "./components/Past";
import { Prepare } from "./components/Prepare";
import { QuestionList } from "./components/QuestionList";
import { ScorePanel, Warnings } from "./components/parts";
import { choose, chooseUniversity, emptyAnswers, markSeen, pastAnswers, pastMissing, pastOverride, pointsOf, questionsFor, sampleAnswers, scoreOf } from "./domain/answers";
import { GOALS, pastCheck, referenceFor, resolveWay, verdictFor } from "./domain/goals";
import { ASSESSMENT_DATE } from "./domain/historical";
import { SOURCES } from "./domain/policy";
import { compareFiling, EMPTY_FACTS, requirementsFor } from "./domain/requirements";
import { addressOf, detectLanguage, languageOf } from "./i18n";

const preferred = () => navigator.languages ?? [navigator.language];
const STEPS = ["score", "past", "prepare"];
const isForeignHash = () => window.location.hash.length > 1 && !STEPS.includes(window.location.hash.slice(1));
const stepFromHash = () => STEPS.find((step) => `#${step}` === window.location.hash) || "score";
const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const nextUnseen = (questions, seen, after) => {
  const rest = questions.map(({ id }) => id).filter((id) => !seen.includes(id));
  const order = questions.map(({ id }) => id);
  return rest.find((id) => order.indexOf(id) > order.indexOf(after)) ?? rest[0] ?? null;
};
const toggled = (set, id) => { const next = new Set(set); if (!next.delete(id)) next.add(id); return next; };

/** What Moku says after an answer: [mood, key in copy.say, argument]. */
function reaction(goal, question, before, answers, result) {
  const points = pointsOf(question, result);
  if (question.id === "income" && result.hardStops.length) return ["sad", "lowPay"];
  if (goal === "pr" && before < 80 && result.score >= 80) return ["cheer", "reach80"];
  if (before < 70 && result.score >= 70) return ["cheer", goal === "pr" ? "reach70pr" : "reach70"];
  if (question.id === "activity") return ["happy", "activity"];
  if (!points) return ["think", "zero"];
  return ["cheer", points >= 20 ? "many" : "points", points];
}

export function App() {
  const [lang, setLang] = useState(() => detectLanguage(window.location.search, preferred(), window.location.pathname));
  const [goal, setGoal] = useState("k1");
  const [hashStep, setHashStep] = useState(stepFromHash);
  const [answers, setAnswers] = useState(emptyAnswers);
  const [isSample, setIsSample] = useState(false);
  const [open, setOpen] = useState("activity");
  const [pastOpen, setPastOpen] = useState(null);
  const [stamped, setStamped] = useState(null);
  const [say, setSay] = useState(["happy", "hello"]);
  const [chosenWay, setChosenWay] = useState(null);
  const [overrides, setOverrides] = useState({});
  const [between, setBetween] = useState(() => new Set());
  const [filing, setFiling] = useState(ASSESSMENT_DATE);
  const [abroad, setAbroad] = useState(false);
  const [ready, setReady] = useState(() => new Set());
  const [met, setMet] = useState(() => new Set());
  const [facts, setFacts] = useState(EMPTY_FACTS);
  const timer = useRef(0);
  const root = useRef(null);
  const heading = useRef(null);

  const { copy, htmlLang } = languageOf(lang);
  const step = hashStep === "past" && goal !== "pr" ? "prepare" : hashStep;
  const questions = useMemo(() => questionsFor(answers.activity), [answers.activity]);
  const rawResult = useMemo(() => scoreOf(answers), [answers]);
  // An unanswered salary is not the same as a salary below the minimum.
  const result = useMemo(() => (answers.seen.includes("income") ? rawResult : { ...rawResult, hardStops: [] }), [answers.seen, rawResult]);
  const verdict = verdictFor(goal, result);
  const way = resolveWay(result, chosenWay);
  const canChooseWay = result.score >= 80 && !result.hardStops.length;
  const reference = referenceFor(way, filing);
  const past = useMemo(() => pastAnswers(answers, overrides[way]), [answers, overrides, way]);
  const pastResult = useMemo(() => scoreOf(past), [past]);
  const pastState = pastCheck(way, pastResult, pastMissing(past));

  const points = !answers.seen.length ? "unanswered"
    : verdict.kind === "stop" || verdict.kind === "short" ? "missing"
    : { met: "ok", incomplete: "unanswered" }[pastState] ?? "missing";
  const requirements = requirementsFor({ filing, points, way, facts });
  const changes = compareFiling({ points, way, facts });

  useEffect(() => {
    document.documentElement.lang = htmlLang;
    document.title = copy.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", copy.meta.description);
    // Keep the address on the page of the language shown. English shares its page with first visits, so it is named only when the device prefers another language.
    const address = addressOf(lang);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", `https://thangldw.github.io${address}`);
    window.history.replaceState(null, "", `${address}${lang === "en" && detectLanguage("", preferred()) !== "en" ? "?lang=en" : ""}${window.location.hash}`);
  }, [copy, htmlLang, lang]);

  useEffect(() => {
    const onHash = () => {
      // The skip link also changes the hash; it must not leave the current stage.
      if (isForeignHash()) return;
      window.clearTimeout(timer.current);
      setStamped(null);
      setHashStep(stepFromHash());
      window.scrollTo?.({ top: 0, behavior: "instant" });
      window.requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    };
    window.addEventListener("hashchange", onHash);
    return () => { window.clearTimeout(timer.current); window.removeEventListener("hashchange", onHash); };
  }, []);

  const go = (next) => { window.location.hash = next; };

  const focusQuestion = useCallback((id) => {
    window.requestAnimationFrame(() => {
      const row = root.current?.querySelector(id ? `[data-question="${id}"]` : ".primary");
      const target = id ? row?.querySelector(".question-head") : row;
      target?.focus({ preventScroll: true });
      row?.scrollIntoView?.({ block: id && window.innerWidth <= 860 ? "start" : id ? "nearest" : "center", behavior: calm() ? "auto" : "smooth" });
    });
  }, []);

  /** The same answering rules serve today's list and the past list. */
  function listFor({ list, current, commit, setOpenId, speak }) {
    const after = (question, next, { stamp, advance }) => {
      window.clearTimeout(timer.current);
      commit(next);
      if (speak) setSay(reaction(goal, question, scoreOf(current).score, next, scoreOf(next)));
      setStamped(stamp ? question.id : null);
      if (!advance) return;
      const target = nextUnseen(questionsFor(next.activity).filter(({ id }) => list.includes(id)), next.seen, question.id);
      const move = () => {
        setStamped(null);
        setOpenId(target);
        if (!target && speak) setSay(["cheer", "all"]);
        focusQuestion(target);
      };
      if (advance === "now") move();
      else timer.current = window.setTimeout(move, calm() ? 350 : 800);
    };
    return {
      stamped,
      onOpen: (id) => { window.clearTimeout(timer.current); setStamped(null); setOpenId(id); },
      onPick: (question, option) => after(question, choose(current, question, option), { stamp: !question.many, advance: question.many ? null : "soon" }),
      onUniversity: (name) => {
        const question = questionsFor(current.activity).find(({ id }) => id === "uni");
        after(question, chooseUniversity(current, name), {});
        if (!name && speak) setSay(["happy", "again"]);
      },
      onDone: (question) => after(question, markSeen(current, question.id), { advance: "now" }),
    };
  }

  // Ticks and answers about a date are no longer true once that date moves.
  const forget = (...ids) => { setReady((set) => new Set([...set].filter((id) => !ids.includes(id)))); setBetween(new Set()); };
  const changeFiling = (date) => { setFiling(date); setOverrides({}); forget("pointsNow", "pointsPast"); };
  const changeWay = (next) => { setChosenWay(next); setPastOpen(null); forget("pointsPast"); };

  function loadSample() { setAnswers(sampleAnswers()); setOverrides({}); setIsSample(true); setOpen(null); setSay(["cheer", goal === "pr" ? "reach70pr" : "reach70"]); }
  function clearAll() {
    window.clearTimeout(timer.current);
    setAnswers(emptyAnswers()); setOverrides({}); setChosenWay(null); setBetween(new Set()); setReady(new Set()); setMet(new Set()); setFacts(EMPTY_FACTS);
    setIsSample(false); setStamped(null); setOpen("activity"); setPastOpen(null); setSay(["happy", "hello"]);
    focusQuestion("activity");
  }

  const pr = goal === "pr";
  const near = verdict.kind === "stop" ? copy.near.stop
    : !answers.seen.length ? copy.ui.startClimb
    : verdict.kind === "short" ? copy.near.short(verdict.need, copy.goals[goal].short)
    : verdict.kind === "ok" ? copy.near.enough(copy.goals[goal].short)
    : verdict.kind === "pr1" ? copy.near.pr1 : copy.near.pr3(verdict.need);
  const speech = step === "score" ? say
    : step === "past" ? { incomplete: ["happy", "past"], met: ["cheer", "pastMet"] }[pastState] ?? ["think", "pastMissed"]
    : { stop: ["sad", "stop"], short: ["think", "short"] }[verdict.kind] ?? ["cheer", "ok"];
  const said = copy.say[speech[1]];
  const steps = pr ? STEPS : STEPS.filter((id) => id !== "past");
  const nextStep = pr ? "past" : "prepare";
  const nextLabel = pr ? copy.ui.seePast : copy.ui.seePapers;

  const currentList = listFor({ list: questions.map(({ id }) => id), current: answers, commit: (next) => { setAnswers(next); }, setOpenId: setOpen, speak: true });
  const pastList = listFor({ list: ["age", "experience", "income"], current: past, commit: (next) => setOverrides((all) => ({ ...all, [way]: pastOverride(answers, next) })), setOpenId: setPastOpen });
  const shared = { answers, copy, filing, lang, mood: speech[0], onFiling: changeFiling, onWay: changeWay, canChooseWay, reference, way };

  return (
    <div className="moku-app" ref={root}>
      <LanguageMenu label={copy.ui.language} lang={lang} onChange={setLang} />
      <div className="page-top">
        <header className="hero">
          {step === "score" ? null : <button className="plain" onClick={() => go("score")} type="button">{copy.ui.backToScore}</button>}
          <h1 className="page-title" ref={heading} tabIndex={-1}>{step === "score" ? copy.ui.heading : copy.steps[step]}</h1>
          <div className="speech"><Moku mood={speech[0]} /><p className="page-lead" role="status">{typeof said === "function" ? said(speech[1] === "reach70" ? copy.goals[goal].short : speech[2]) : said}</p></div>
        </header>
        <div aria-label={copy.ui.goalAsk} className="goals" role="group">
          <b>{copy.ui.goalAsk}</b>
          <div>{GOALS.map((id) => <button aria-pressed={id === goal} key={id} onClick={() => setGoal(id)} type="button"><span>{copy.goals[id].name}<small>{copy.goals[id].sub}</small></span></button>)}</div>
        </div>
      </div>
      <nav aria-label={copy.ui.steps} className="stages"><ol>{steps.map((id) => <li key={id}><a aria-current={id === step ? "step" : undefined} href={`#${id}`}>{copy.steps[id]}</a></li>)}</ol></nav>

      {step === "score" ? (
        <section className="layout">
          <div className="card questions">
            {isSample ? <p className="note cool">{copy.ui.sampleNote}</p> : null}
            <QuestionList {...currentList} answers={answers} copy={copy} lang={lang} open={open} questions={questions} result={result} />
          </div>
          <div className="column side">
            <ScorePanel copy={copy} mood={speech[0]} near={near} pr={pr} score={result.score}>
              <Warnings copy={copy} result={result} />
              <button className="primary" onClick={() => go(nextStep)} type="button">{nextLabel}</button>
              {answers.seen.length ? <button className="plain" onClick={clearAll} type="button">{copy.ui.clear}</button> : <button className="plain" onClick={loadSample} type="button">{copy.ui.sample}</button>}
            </ScorePanel>
          </div>
        </section>
      ) : null}

      {step === "past" ? (
        <Past {...shared} between={between} currentResult={result} list={{ ...pastList, open: pastOpen }} onBetween={(id) => setBetween((set) => toggled(set, id))} onNext={() => go("prepare")} past={past} pastResult={pastResult} state={pastState} />
      ) : null}

      {step === "prepare" ? (
        <Prepare {...shared} abroad={abroad} goal={goal} met={met} onAbroad={setAbroad} onMet={(id) => setMet((set) => toggled(set, id))} onReady={(id) => setReady((set) => toggled(set, id))} ready={ready} result={result} verdict={verdict} requirements={requirements} changes={changes} facts={facts} onFact={(key, value) => setFacts((all) => ({ ...all, [key]: value }))} />
      ) : null}

      {step === "score" ? <Guide copy={copy} lang={lang} onLanguage={setLang} /> : null}

      <p className="legal">{copy.ui.legal} <a href={SOURCES.hsp} rel="noreferrer" target="_blank">{copy.ui.pointsTable}</a></p>

      {step === "score" ? (
        <div className="phone-bar"><b>{result.score}</b><span>{near}</span><button onClick={() => go(nextStep)} type="button">{copy.ui.next}</button></div>
      ) : null}
    </div>
  );
}
