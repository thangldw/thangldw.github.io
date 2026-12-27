import { useEffect, useState } from "react";
import { Icon, Moku, Seal } from "../art";
import { claimedFactors, pointsOf, questionsFor, splitOption } from "../domain/answers";
import { thresholdFor } from "../domain/goals";
import { NEEDS, papersFor, remindersFor } from "../domain/papers";
import { NOTICES, POLICY_REVIEWED, SOURCES } from "../domain/policy";
import { suggestClaims } from "../domain/suggestions";
import { labelsFor } from "./QuestionList";
import { Requirements } from "./Requirements";
import { CheckItem, Choice, DateField, ScorePanel, Warnings } from "./parts";

const OFFICIAL = { k1: SOURCES.hspStatus, k2: SOURCES.hspStatus, pr: SOURCES.application };
const FILE_NAMES = { k1: "Kodo-1", k2: "Kodo-2", pr: "PR" };

/** A suggested claim is named by its short tip, else by the answer that would add the points. */
function tipText(copy, id, activity) {
  if (copy.tips[id]) return copy.tips[id];
  for (const question of questionsFor(activity).filter(({ many }) => many)) {
    const option = question.options.find((value) => splitOption(value)[0] === id);
    if (option) return labelsFor(copy, question, activity)[option][0];
  }
  return copy.q[id]?.name ?? id;
}

function paperText(copy, id, { way, filing, reference }) {
  if (id === "pointsNow") return copy.pointsNow(copy.date(filing));
  if (id === "pointsPast") return copy.pointsPast(copy.date(reference.date), way, thresholdFor(way));
  if (id.startsWith("proof:")) return [copy.proofs[id.slice(6)], ""];
  return copy.papers[id];
}

export function Prepare({ copy, answers, result, verdict, goal, way, canChooseWay, onWay, filing, onFiling, reference, abroad, onAbroad, ready, onReady, met, onMet, requirements, changes, facts, onFact, mood }) {
  const [cannotPrint, setCannotPrint] = useState(false);
  const pr = goal === "pr";
  const groups = papersFor({ goal, way, abroad, claims: claimedFactors(answers, result), holder: facts.holder === "yes" });
  const papers = groups.map(({ place, items }) => ({ place, items: items.map(({ id, ja }) => { const [name, note] = paperText(copy, id, { way, filing, reference }); return { id, ja, name, note }; }) }));
  const ids = groups.flatMap(({ items }) => items.map(({ id }) => id));
  const { suggestions } = suggestClaims(answers.activity, answers.factors, result);
  const words = verdict.kind === "short" ? copy.verdict.short(verdict.need) : copy.verdict[verdict.kind === "ok" ? goal : verdict.kind];
  const reminders = remindersFor({ goal, abroad, filing });
  const earned = questionsFor(answers.activity).filter((question) => pointsOf(question, result));
  const seal = (points) => <Seal label={copy.ui.plus(points)} points={points} />;

  // The document title becomes the suggested PDF file name.
  useEffect(() => {
    let title;
    const before = () => { title = document.title; document.title = `Checklist-${FILE_NAMES[goal]}-${filing}`; };
    const after = () => { if (title) document.title = title; title = undefined; };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => { after(); window.removeEventListener("beforeprint", before); window.removeEventListener("afterprint", after); };
  }, [goal, filing]);

  const print = () => {
    if (typeof window.print === "function") window.print();
    else setCannotPrint(true);
  };

  return (
    <>
      <section className="layout">
        <div className="column">
          <div className="card">
            <h2 className="big">{words[0]}</h2>
            <p className="soft">{words[1]}</p>
            {verdict.need && suggestions.length ? (
              <><h3>{copy.verdict.more(verdict.need, verdict.target / 10)}</h3>
                <ul className="list">{suggestions.map(({ id, points }) => <li key={id}>{seal(points)}<span>{tipText(copy, id, answers.activity)}</span></li>)}</ul></>
            ) : null}
            {pr ? null : (
              <><h3>{copy.needsTitle}</h3>
                <ul className="list checks">{NEEDS[goal].map((id) => <CheckItem checked={met.has(id)} key={id} onChange={() => onMet(id)}>{copy.needs[id]}</CheckItem>)}</ul></>
            )}
          </div>
          {pr ? <Requirements changes={changes} copy={copy} facts={facts} filing={filing} items={requirements} onFact={onFact} onFiling={onFiling} /> : null}
          <div className="card papers">
            <h2>{copy.papersTitle}</h2>
            <p className="soft" role="status">{copy.ready(ids.filter((id) => ready.has(id)).length, ids.length)}</p>
            <div className="controls">
              {pr ? null : <DateField label={copy.past.filing} onChange={onFiling} value={filing} />}
              {pr && canChooseWay ? <Choice label={copy.past.way} onChange={onWay} options={[[1, copy.past.ways[1]], [3, copy.past.ways[3]]]} value={way} /> : null}
              {pr ? <div className="field">{copy.holder.label}<Choice label={copy.holder.label} onChange={(value) => onFact("holder", value)} options={[["yes", copy.holder.yes], ["no", copy.holder.no]]} value={facts.holder} /></div> : null}
              {goal === "k1" ? <Choice label={copy.where} onChange={onAbroad} options={[[false, copy.wheres.japan], [true, copy.wheres.abroad]]} value={abroad} /> : null}
            </div>
            {verdict.kind === "stop" || verdict.kind === "short" ? <p className="note">{copy.preview}</p> : null}
            {papers.map(({ place, items }) => (
              <section key={place}>
                <h3>{copy.places[place]}</h3>
                <ul className="list checks">{items.map(({ id, ja, name, note }) => (
                  <CheckItem checked={ready.has(id)} key={id} onChange={() => onReady(id)}><b>{name}</b>{ja ? <small lang="ja">{ja}</small> : null}{note ? <small>{note}</small> : null}</CheckItem>
                ))}</ul>
              </section>
            ))}
            <h3>{copy.remindersTitle}</h3>
            <ul className="reminders">{reminders.map((id) => <li key={id}>{copy.reminders[id]}</li>)}</ul>
            <button className="primary" onClick={print} type="button">{copy.print.button}</button>
            <p className="soft small">{cannotPrint ? copy.print.none : copy.print.hint}</p>
          </div>
        </div>
        <div className="column">
          <ScorePanel copy={copy} mood={mood} pr={pr} score={result.score}>
            <ul className="list">{earned.map((question) => <li key={question.id}><Icon id={question.id} /><span>{copy.q[question.id].name}</span>{seal(pointsOf(question, result))}</li>)}</ul>
            <Warnings copy={copy} result={result} />
            <a className="source" href={SOURCES.hsp} rel="noreferrer" target="_blank">{copy.ui.pointsTable}</a>
          </ScorePanel>
          <div className="card">
            <h2>{copy.newsTitle}</h2>
            {NOTICES.filter(({ goals }) => goals.includes(goal)).map(({ id, source, checked, decided }) => {
              const [when, title, text] = copy.news[id];
              return (
                <details className="news" key={id} open={!decided}>
                  <summary><span><i className={decided ? undefined : "undecided"}>{when}</i><b>{title}</b></span></summary>
                  <p>{text}</p>
                  <p className="soft small"><a href={SOURCES[source]} rel="noreferrer" target="_blank">{copy.ui.source}</a><span>{copy.ui.checked(copy.date(checked))}</span></p>
                </details>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-hidden="true" className="print-sheet">
        <header><Moku /><div><h1>{copy.print.title(copy.goals[goal].full)}</h1><p>{pr ? copy.print.way(way, thresholdFor(way)) : goal === "k1" ? `${abroad ? copy.wheres.abroad : copy.wheres.japan}. ` : ""}{copy.print.line(copy.date(filing), result.score)}</p></div></header>
        <div className="print-groups">{papers.map(({ place, items }) => (
          <section key={place}><h2>{copy.places[place]}</h2><ul>{items.map(({ id, ja, name, note }) => <li key={id}><i className={ready.has(id) ? "ticked" : undefined} /><span><b>{name}</b>{ja ? <> <span lang="ja">{ja}</span></> : null}{note ? <small>{note}</small> : null}</span></li>)}</ul></section>
        ))}</div>
        {pr ? (
          <section className="print-requirements"><h2>{copy.check.title}</h2><ul>{requirements.map(({ id, status, from }) => <li key={id}><span><b>{copy.check.status[status]}</b> {copy.check.items[id][0]}{from ? <small>{copy.check.from(copy.date(from))}</small> : null}</span></li>)}</ul></section>
        ) : null}
        <section className="print-last"><h2>{copy.remindersTitle}</h2><ul>{reminders.map((id) => <li key={id}><i /><span>{copy.reminders[id]}</span></li>)}</ul></section>
        <section className="print-notes"><h2>{copy.print.notes}</h2><p /><p /></section>
        <footer>{copy.ui.checked(copy.date(POLICY_REVIEWED))}. {copy.print.official} {OFFICIAL[goal]}<br />{copy.ui.legal}</footer>
      </section>
    </>
  );
}
