import { PAST_QUESTIONS, questionsFor } from "../domain/answers";
import { thresholdFor } from "../domain/goals";
import { QuestionList } from "./QuestionList";
import { CheckItem, Choice, DateField, ScorePanel, Warnings } from "./parts";

export function Past({ copy, lang, currentResult, past, pastResult, way, canChooseWay, onWay, filing, onFiling, reference, state, between, onBetween, onNext, mood, list }) {
  const { past: words } = copy;
  const need = thresholdFor(way);
  const questions = questionsFor(past.activity).filter(({ id }) => id !== "activity");
  const asked = questions.filter(({ id }) => PAST_QUESTIONS.includes(id));
  const kept = questions.filter(({ id }) => !PAST_QUESTIONS.includes(id));
  const shared = { ...list, answers: past, asks: copy.pastAsk, copy, lang, result: pastResult };
  const outcome = { incomplete: words.todo, met: words.met(pastResult.score), tryThree: words.tryThree(pastResult.score), missed: words.missed(pastResult.score) }[state];
  return (
    <section className="layout">
      <div className="column">
        <div className="card">
          <h2>{words.title(copy.date(reference.date))}</h2>
          <p className="soft">{words.why(way, need)}</p>
          <div className="controls">
            <DateField label={words.filing} onChange={onFiling} value={filing} />
            {canChooseWay ? <Choice label={words.way} onChange={onWay} options={[[1, words.ways[1]], [3, words.ways[3]]]} value={way} /> : null}
          </div>
          {currentResult.score < 70 ? <p className="note">{words.notNow}</p> : null}
        </div>
        <div className="card questions"><QuestionList {...shared} questions={asked} /></div>
        <div className="card questions"><p className="soft kept">{words.keep}</p><QuestionList {...shared} questions={kept} /></div>
      </div>
      <div className="column side">
        <ScorePanel copy={copy} mood={mood} pr score={pastResult.score}>
          <p className={state === "met" ? "note good" : "note"} role="status">{outcome}</p>
          {state === "tryThree" ? <button className="plain" onClick={() => onWay(3)} type="button">{words.goThree}</button> : null}
          <Warnings copy={copy} result={pastResult} />
        </ScorePanel>
        <div className="card">
          <h2>{words.betweenAsk}</h2>
          <ul className="list checks">{Object.entries(words.between).map(([id, text]) => <CheckItem checked={between.has(id)} key={id} onChange={() => onBetween(id)}>{text}</CheckItem>)}</ul>
          {between.size ? <p className="note" role="status">{words.betweenNote(need)}</p> : null}
          <button className="primary" onClick={onNext} type="button">{copy.ui.seePapers}</button>
        </div>
      </div>
    </section>
  );
}
