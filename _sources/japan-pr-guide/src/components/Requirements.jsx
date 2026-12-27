import { SOURCES } from "../domain/policy";
import { Choice, DateField } from "./parts";

const YES_NO = ["yes", "no"];
const HOUSEHOLD = ["1", "2", "3", "4", "5"];

/** The answers each condition asks for, in the order shown. */
function asksFor(id, facts, filing) {
  if (id === "duties" || id === "notices") return [[id, YES_NO]];
  if (id === "household") return [["household", HOUSEHOLD]];
  if (id === "pension") return [["assets", YES_NO]];
  if (id === "children") return [["children", ["none", "enrolled", "notEnrolled"]]];
  if (id === "absence") return [["absence", ["no", "yes"]]];
  if (id !== "card") return [];
  const transition = facts.card === "3" && filing >= "2027-04-01";
  return [["card", ["5", "3", "short"]], ...(transition ? [["held", YES_NO], ["first", YES_NO]] : [])];
}

export function Requirements({ copy, items, facts, onFact, filing, onFiling }) {
  const words = copy.check;
  return (
    <div className="card requirements">
      <h2>{words.title}</h2>
      <p className="soft">{words.intro}</p>
      <div className="controls"><DateField label={copy.past.filing} onChange={onFiling} value={filing} /></div>
      {filing < "2027-04-01" ? <p className="note">{words.beforeApril}</p> : null}
      <ul>
        {items.map(({ id, status, from, note, source, checked }) => {
          const [name, detail] = words.items[id];
          return (
            <li data-requirement={id} key={id}>
              <p className="requirement-head"><span className={`status ${status}`}>{words.status[status]}</span><b>{name}</b></p>
              {from ? <small className="from">{words.from(copy.date(from))}</small> : null}
              <small>{detail}</small>
              {note ? <small>{words.notes[note]}</small> : null}
              {id === "household" && facts.household ? <small>{words.household(facts.household)}</small> : null}
              {asksFor(id, facts, filing).map(([key, options]) => (
                <div className="ask" key={key}>
                  <span>{words.asks[key]}</span>
                  <Choice label={words.asks[key]} onChange={(value) => onFact(key, value)} options={options.map((value) => [value, words.answers[key]?.[value] ?? words.answers.yesNo[value] ?? value])} value={facts[key]} />
                </div>
              ))}
              <p className="soft small sourced"><a href={SOURCES[source]} rel="noreferrer" target="_blank">{copy.ui.source}</a><span>{copy.ui.checked(copy.date(checked))}</span></p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
