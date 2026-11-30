import React, { useEffect, useState } from "react";
import { useApp } from "./state";
import { courseNames, practiceKinds, policies, quizQuestions } from "./data";
import {
  Icon,
  Button,
  Link,
  Panel,
  Heading,
  Progress,
  Badge,
  Field,
  Tabs,
  Empty,
  Notice,
  Stat,
} from "./ui";
function CourseAI({ assignment = false }) {
  const { data, patch, go } = useApp();
  const [q, setQ] = useState("");
  const chatKey = assignment
    ? `assignment-${data.assignmentId}`
    : `course-${data.course}`;
  const chat = data.privateChats?.[chatKey] || [];
  const a = data.assignments.find((a2) => a2.id === data.assignmentId);
  const mode = assignment ? a?.policy || "Задание" : data.policy;
  const rules = policies[mode];
  const material = data.materials.find(
    (m) => m.course === data.course && m.status === "Опубликован" && m.ai,
  );
  function ask(action, text) {
    if (!text?.trim()) return;
    const allowed = !!rules[action];
    const hasSource =
      !!material &&
      /гипотез|причин|корреляц|p-value|значимост|p =|H₀|H0|шаг|Объясни|Подсказка|Готовый ответ/i.test(
        text,
      );
    let answer = !allowed
      ? "В этом задании я не могу дать готовый ответ. Могу помочь проверить шаг или найти источник."
      : !hasSource
        ? "Недостаточно данных в материалах курса."
        : /погод|политик|курс валют|президент/i.test(text)
          ? "Недостаточно данных в материалах курса."
          : action === "step"
            ? "Сравните p-value с уровнем значимости: при p = 0,03 и α = 0,05 условие p < α выполнено. Проверьте, что ваше решение относится к H₀. Из статистической значимости нельзя автоматически вывести причинность."
            : action === "hint"
              ? "Начните с формулировки H₀: какое предположение об отсутствии эффекта вы проверяете? Затем найдите в условии p-value и уровень значимости."
              : action === "answer"
                ? "В учебном примере p = 0,03 меньше α = 0,05, поэтому H₀ отвергается. Это говорит о статистически значимом различии, но не доказывает причинную связь."
                : "Нулевая гипотеза — исходное предположение об отсутствии эффекта. Если p-value меньше заранее выбранного α, её отвергают. Корреляция описывает совместное изменение величин, но сама по себе не доказывает причинную связь.";
    if (mode === "Экзамен")
      answer =
        "В режиме экзамена AI-помощь отключена. Вернитесь к самостоятельному решению.";
    const supported =
      allowed && hasSource && !answer.startsWith("Недостаточно");
    patch((d) => ({
      privateChats: {
        ...d.privateChats,
        [chatKey]: [
          ...(d.privateChats?.[chatKey] || []),
          {
            q: text,
            a: answer,
            source: supported ? material.title : null,
            materialId: material?.id,
          },
        ],
      },
    }));
    if (assignment)
      patch((d) => ({
        passport: [
          ...d.passport,
          {
            action: {
              step: "Проверка шага",
              hint: "Подсказка",
              answer: "Готовый ответ",
              explain: "Объяснение",
            }[action],
            source: supported ? material.title : "—",
            allowed,
            assignmentId: d.assignmentId,
            time: /* @__PURE__ */ new Date().toLocaleTimeString("ru-RU", {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
        ],
      }));
    setQ("");
  }
  return (
    <div className={assignment ? "ai-inline" : "ai-page"}>
      {!assignment && (
        <Heading
          title="Course AI"
          subtitle={`${courseNames[data.course]} · персональный помощник по материалам курса`}
          back="S03"
        />
      )}
      <Panel title="Course AI" icon="Sparkles" action={<Badge>{mode}</Badge>}>
        <Notice>
          Демо-ответы по материалам курса. Личный чат не виден преподавателю.
        </Notice>
        {data.aiFragment && !assignment && (
          <blockquote>{data.aiFragment}</blockquote>
        )}
        <div className="chat-history">
          {!chat.length && (
            <div className="ai-welcome">
              <span className="icon-tile large">
                <Icon name="Sparkles" size={30} />
              </span>
              <h2>
                {assignment ? "Помогу проверить ваш шаг" : "Разберёмся вместе"}
              </h2>
              <p>
                {assignment
                  ? "Правила задания ограничивают доступные действия."
                  : "Задайте вопрос, попросите пример или проверьте понимание."}
              </p>
            </div>
          )}
          {chat.map((m, i) => (
            <div key={i} className="chat-turn">
              <div className="bubble user">{m.q}</div>
              <div className="bubble assistant">
                <span className="ai-label">
                  <Icon name="Sparkles" size={16} />
                  Course AI · демо
                </span>
                <p>{m.a}</p>
                {m.source && (
                  <button
                    className="source-link"
                    onClick={() => go("S05", { materialId: m.materialId })}
                  >
                    <Icon name="FileText" size={16} />
                    {m.source} · раздел 2<Icon name="ChevronRight" size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="quick-actions">
          {[
            ["explain", "Объясни"],
            ["hint", "Подсказка"],
            ["step", "Проверь шаг"],
            ["answer", "Готовый ответ"],
          ].map(([act, t]) => (
            <button key={act} onClick={() => ask(act, t)}>
              <Icon name={rules[act] ? "Sparkles" : "Lock"} size={14} />
              {t}
            </button>
          ))}
          {!assignment && (
            <button onClick={() => go("S09")}>
              Мини-квиз
              <Icon name="ArrowRight" size={14} />
            </button>
          )}
        </div>
        <form
          className="chat-input"
          onSubmit={(e) => {
            e.preventDefault();
            ask(
              /готов|реши|ответ/i.test(q)
                ? "answer"
                : /шаг|провер/i.test(q)
                  ? "step"
                  : "explain",
              q,
            );
          }}
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Вопрос Course AI"
            placeholder={
              assignment
                ? "Опишите свой шаг решения…"
                : "Спросите о материале курса…"
            }
          />
          <button
            className="btn primary icon-only"
            aria-label="Отправить вопрос"
            disabled={!q.trim()}
          >
            <Icon name="ArrowRight" />
          </button>
        </form>
      </Panel>
    </div>
  );
}
function PracticeCatalog() {
  const { data, go } = useApp();
  const [filter, setFilter] = useState("Все форматы");
  const [course, setCourse] = useState("Все курсы");
  const list = data.practices.filter(
    (p) =>
      p.status === "Опубликовано" &&
      (course === "Все курсы" || courseNames[p.course] === course),
  );
  return (
    <>
      <Heading
        title="Практика"
        subtitle="Короткие занятия, которые превращают знания в навык"
      />
      <div className="toolbar">
        <select
          aria-label="Формат практики"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option>Все форматы</option>
          {practiceKinds.map(([k]) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <select
          aria-label="Курс практики"
          value={course}
          onChange={(e) => setCourse(e.target.value)}
        >
          <option>Все курсы</option>
          {courseNames.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <Badge>
          AI:{" "}
          {data.activePracticePolicy ||
            data.policyOverrides.practice ||
            data.policy}
        </Badge>
      </div>
      {data.retraining && (
        <Notice>
          Преподаватель назначил дотренировку по типичным ошибкам. Начните с
          рекомендованного пакета ниже.
        </Notice>
      )}
      <div className="grid-three">
        {practiceKinds
          .filter(([k]) => filter === "Все форматы" || k === filter)
          .map(([kind, r, icon, meta]) => (
            <Panel key={r}>
              <span className="icon-tile large">
                <Icon name={icon} size={32} />
              </span>
              <h2 className="mt">{kind}</h2>
              <p>{meta}</p>
              <p>
                Проверка гипотез ·{" "}
                {course === "Все курсы" ? "Анализ данных" : course}
              </p>
              <div className="actions">
                <Button onClick={() => go(r)}>Начать</Button>
              </div>
            </Panel>
          ))}
      </div>
      <Panel title="Назначено преподавателем" className="mt">
        {list.length ? (
          list.map((p) => (
            <button
              className="list-row"
              key={p.id}
              onClick={() =>
                go(practiceKinds.find(([k]) => k === p.kind)?.[1] || "S09", {
                  course: p.course,
                  activePracticePolicy: p.policy,
                })
              }
            >
              <Icon name="ListChecks" />
              <div>
                <strong>{p.title}</strong>
                <small>
                  {p.kind} · {courseNames[p.course]}
                </small>
              </div>
              <Badge>{p.policy}</Badge>
              <Icon name="ChevronRight" />
            </button>
          ))
        ) : (
          <Empty title="Нет назначенных пакетов для этого курса" />
        )}
      </Panel>
    </>
  );
}
function RecordResult({ type, score, onAgain }) {
  const { go } = useApp();
  return (
    <div className="result">
      <span className="success-orb">
        <Icon name="CircleCheck" size={44} />
      </span>
      <h2>Практика завершена</h2>
      <strong className="result-score">{score}%</strong>
      <p>
        {score === 100
          ? "Отлично! Все ответы верны."
          : "Результат сохранён. Разберите ошибки и повторите слабую тему."}
      </p>
      <div className="actions center">
        <Button to="S20">Посмотреть прогресс</Button>
        <Button variant="outline" to="S12">
          Разобрать типичную ошибку
        </Button>
        {onAgain && (
          <Button variant="ghost" onClick={onAgain}>
            Повторить
          </Button>
        )}
      </div>
    </div>
  );
}
function Quiz() {
  const { patch, data, go } = useApp();
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const question = quizQuestions[index];
  function next() {
    if (index === quizQuestions.length - 1) {
      const score = Math.round((correct / quizQuestions.length) * 100);
      patch((d) => ({
        quizRuns: [...d.quizRuns, { score, date: Date.now() }],
        practiceLog: [
          ...d.practiceLog,
          { type: "Квиз", score, date: Date.now() },
        ],
      }));
      setDone(true);
    } else {
      setIndex(index + 1);
      setAnswer(null);
      setChecked(false);
    }
  }
  return (
    <>
      <Heading
        title="Проверка гипотез"
        subtitle="Квиз · Анализ данных"
        back="S08"
      />
      <div className="learning-container">
        <Panel>
          {done ? (
            <RecordResult
              type="Квиз"
              score={Math.round((correct / quizQuestions.length) * 100)}
              onAgain={() => {
                setIndex(0);
                setAnswer(null);
                setChecked(false);
                setCorrect(0);
                setDone(false);
              }}
            />
          ) : (
            <>
              <div className="row spread">
                <Badge>
                  Вопрос {index + 1} из {quizQuestions.length}
                </Badge>
                <span className="muted">
                  AI:{" "}
                  {data.activePracticePolicy ||
                    data.policyOverrides.practice ||
                    data.policy}
                </span>
              </div>
              <Progress value={((index + 1) / quizQuestions.length) * 100} />
              <h2 className="question">{question.q}</h2>
              <div className="answer-options">
                {question.options.map((o, i) => (
                  <button
                    disabled={checked}
                    className={`${answer === i ? "selected" : ""} ${checked && i === question.correct ? "correct" : ""} ${checked && answer === i && i !== question.correct ? "incorrect" : ""}`}
                    key={o}
                    onClick={() => setAnswer(i)}
                  >
                    <span>{String.fromCharCode(65 + i)}</span>
                    {o}
                    {checked && i === question.correct && <Icon name="Check" />}
                  </button>
                ))}
              </div>
              {checked && (
                <Notice tone={answer === question.correct ? "green" : "orange"}>
                  <strong>
                    {answer === question.correct
                      ? "Верно!"
                      : "Попробуем разобраться"}
                  </strong>
                  <p>{question.explain}</p>
                  <Link to="S05">Источник: материал курса</Link>
                </Notice>
              )}
              <div className="actions">
                {!checked ? (
                  <Button
                    disabled={answer === null}
                    onClick={() => {
                      setChecked(true);
                      if (answer === question.correct) setCorrect(correct + 1);
                    }}
                  >
                    Проверить ответ
                  </Button>
                ) : (
                  <Button onClick={next}>
                    {index === quizQuestions.length - 1
                      ? "Завершить квиз"
                      : "Следующий вопрос"}
                  </Button>
                )}
              </div>
            </>
          )}
        </Panel>
      </div>
    </>
  );
}
const cards = [
  [
    "Нулевая гипотеза",
    "Исходное предположение об отсутствии исследуемого эффекта.",
    "Например: средние значения двух групп равны.",
  ],
  [
    "p-value",
    "Вероятность столь же или более экстремального результата при выполнении H₀.",
    "p = 0,03 меньше α = 0,05.",
  ],
  [
    "Уровень значимости",
    "Заранее выбранный порог принятия решения об отклонении H₀.",
    "Часто используют α = 0,05.",
  ],
  [
    "Корреляция",
    "Мера совместного изменения величин.",
    "Связь продаж мороженого и температуры.",
  ],
  [
    "Выборка",
    "Часть генеральной совокупности, включённая в исследование.",
    "100 студентов из нескольких групп.",
  ],
  [
    "Причинность",
    "Влияние изменения одного фактора на другой.",
    "Проверяется с учётом альтернативных объяснений.",
  ],
];
function Flashcards() {
  const { data, patch, go } = useApp();
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [done, setDone] = useState(false);
  function rate(v) {
    patch((d) => ({ cardRatings: { ...d.cardRatings, [i]: v } }));
    setFlip(false);
    if (i === cards.length - 1) {
      setDone(true);
      patch((d) => ({
        practiceLog: [
          ...d.practiceLog,
          {
            type: "Карточки",
            score: Math.round(
              (Object.values({ ...d.cardRatings, [i]: v }).filter(
                (v2) => v2 === "Знаю",
              ).length /
                6) *
                100,
            ),
            date: Date.now(),
          },
        ],
      }));
    } else setI(i + 1);
  }
  return (
    <>
      <Heading
        title="Карточки"
        subtitle="6 понятий · Проверка гипотез"
        back="S08"
      />
      <div className="learning-container">
        <Panel>
          {done ? (
            <>
              <h2>Все карточки просмотрены</h2>
              <p>
                Знаю:{" "}
                {
                  Object.values(data.cardRatings).filter((v) => v === "Знаю")
                    .length
                }{" "}
                из 6. Остальные доступны для повторения.
              </p>
              <Button
                onClick={() => {
                  setI(0);
                  setDone(false);
                }}
              >
                Повторить набор
              </Button>
              <Button variant="ghost" to="S20">
                Прогресс
              </Button>
            </>
          ) : (
            <>
              <Progress value={((i + 1) / 6) * 100} label={`${i + 1} из 6`} />
              <button
                className={`flashcard ${flip ? "flipped" : ""}`}
                onClick={() => setFlip(!flip)}
                aria-label="Перевернуть карточку"
              >
                <small>{flip ? "ОПРЕДЕЛЕНИЕ" : "ТЕРМИН"}</small>
                <h2>{flip ? cards[i][1] : cards[i][0]}</h2>
                <p>
                  {flip ? cards[i][2] : "Нажмите, чтобы увидеть определение"}
                </p>
                <Icon name="RotateCcw" />
              </button>
              {flip && <Link to="S05">Источник: материал курса</Link>}
              <div className="actions center">
                {["Сложно", "Повторить", "Знаю"].map((v) => (
                  <Button
                    key={v}
                    disabled={!flip}
                    variant={v === "Знаю" ? "primary" : "outline"}
                    onClick={() => rate(v)}
                  >
                    {v}
                  </Button>
                ))}
              </div>
            </>
          )}
        </Panel>
      </div>
    </>
  );
}
function ParameterTask() {
  const { patch, data } = useApp();
  const [variant, setVariant] = useState(0);
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState("");
  const [hints, setHints] = useState(0);
  const [recorded, setRecorded] = useState(false);
  const mean = 52 + variant;
  const result = mean - 50;
  return (
    <>
      <Heading
        title="Параметризованная задача"
        subtitle="Стандартизация среднего · Анализ данных"
        back="S08"
      />
      <div className="grid-detail">
        <Panel title="Проверьте шаг решения">
          <p>
            Среднее выборки: <b>{mean}</b>. Гипотетическое среднее: <b>50</b>.
            Стандартное отклонение: <b>10</b>. Размер выборки: <b>100</b>.
          </p>
          <div className="formula">z = (x̄ − μ₀) / (σ / √n)</div>
          <Field label="Значение z">
            <input
              type="text"
              inputMode="decimal"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setFeedback("");
              }}
              placeholder="Введите результат"
            />
          </Field>
          <Button
            disabled={!value.trim()}
            onClick={() => {
              const ok = Number(value.replace(",", ".")) === result;
              setFeedback(
                ok
                  ? "Верно. Стандартная ошибка равна 1. Значение z рассчитано правильно."
                  : "Проверьте знаменатель: 10 / √100 = 1. Затем вычислите разность средних.",
              );
              if (ok && !recorded) {
                patch((d) => ({
                  practiceLog: [
                    ...d.practiceLog,
                    { type: "Задача", score: 100, date: Date.now() },
                  ],
                }));
                setRecorded(true);
              }
            }}
          >
            Проверить шаг
          </Button>
          {feedback && (
            <Notice tone={feedback.startsWith("Верно") ? "green" : "orange"}>
              {feedback}
            </Notice>
          )}
          <div className="actions">
            <Button
              variant="outline"
              onClick={() => {
                setVariant(variant + 1);
                setValue("");
                setHints(0);
                setFeedback("");
                setRecorded(false);
              }}
            >
              Новая задача с другими данными
            </Button>
          </div>
        </Panel>
        <div className="stack">
          <Panel title="Подсказки" icon="Lightbulb">
            <p>
              Попробуйте решить самостоятельно. Подсказки раскрываются
              постепенно.
            </p>
            <Button
              variant="soft"
              disabled={
                !policies[
                  data.activePracticePolicy ||
                    data.policyOverrides.practice ||
                    data.policy
                ].hint || hints >= 3
              }
              onClick={() => setHints(hints + 1)}
            >
              Подсказка · уровень {Math.min(hints + 1, 3)}
            </Button>
            {hints >= 1 && <p>1. Сначала вычислите √n.</p>}
            {hints >= 2 && <p>2. Стандартная ошибка: 10 / 10 = 1.</p>}
            {hints >= 3 && <p>3. Числитель — разность {mean} и 50.</p>}
            {!policies[
              data.activePracticePolicy ||
                data.policyOverrides.practice ||
                data.policy
            ].hint && (
              <Notice tone="orange">Подсказки отключены AI-политикой.</Notice>
            )}
          </Panel>
          <Panel title="Аналогичный пример">
            <p>
              Если x̄ = 54, μ₀ = 50, σ = 20 и n = 100, то стандартная ошибка
              равна 2, а z = 2.
            </p>
            <Link to="S05">Посмотреть источник</Link>
          </Panel>
        </div>
      </div>
    </>
  );
}
function TypicalError() {
  const { patch } = useApp();
  const [choice, setChoice] = useState("");
  const [show, setShow] = useState(false);
  return (
    <>
      <Heading
        title="Корреляция ≠ причинность"
        subtitle="Разбор типичной ошибки · около 5 минут"
        back="S08"
      />
      <div className="learning-container">
        <Panel>
          <Badge tone="orange">Типичная ошибка</Badge>
          <h2 className="question">
            «Чем больше мороженого продают, тем больше людей купается. Значит,
            мороженое заставляет людей идти в воду».
          </h2>
          <p>Что не так с этим выводом?</p>
          <div className="answer-options">
            {[
              "Всё верно: показатели связаны",
              "Есть третья переменная — температура воздуха",
              "Нужно только увеличить выборку",
            ].map((c) => (
              <button
                key={c}
                disabled={show}
                className={choice === c ? "selected" : ""}
                onClick={() => setChoice(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <Button
            disabled={!choice || show}
            onClick={() => {
              setShow(true);
              patch((d) => ({
                practiceLog: [
                  ...d.practiceLog,
                  {
                    type: "Типичная ошибка",
                    score: choice.includes("третья") ? 100 : 0,
                    date: Date.now(),
                  },
                ],
              }));
            }}
          >
            Разобрать ответ
          </Button>
          {show && (
            <>
              <Notice tone={choice.includes("третья") ? "green" : "orange"}>
                <strong>Связь не объясняет причину</strong>
                <p>
                  В тёплую погоду растут и продажи мороженого, и число
                  купающихся. Температура влияет на оба показателя. Для
                  причинного вывода нужен подходящий дизайн исследования.
                </p>
              </Notice>
              <h3>Мини-проверка</h3>
              <p>
                Могут ли оценки и время подготовки зависеть ещё и от сложности
                предмета?
              </p>
              <div className="actions">
                <Button to="S09">Проверить понимание</Button>
                <Button variant="outline" to="S05">
                  Открыть источник
                </Button>
              </div>
            </>
          )}
        </Panel>
      </div>
    </>
  );
}
function Oral() {
  const { patch, setToast } = useApp();
  const [index, setIndex] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [recording, setRecording] = useState(false);
  const [feedback, setFeedback] = useState(false);
  const [done, setDone] = useState(false);
  const questions = [
    "Объясните разницу между корреляцией и причинностью.",
    "Что означает p-value?",
    "Когда отвергают нулевую гипотезу?",
  ];
  return (
    <>
      <Heading
        title="Устный опрос"
        subtitle="Тренируем объяснение своими словами"
        back="S08"
      />
      <div className="learning-container">
        <Panel>
          <Notice>
            Демо-аудио: микрофон не записывается. Можно ввести ответ или
            подставить демонстрационный транскрипт.
          </Notice>
          {done ? (
            <RecordResult score={100} />
          ) : (
            <>
              <Badge>Вопрос {index + 1} из 3</Badge>
              <h2 className="question">{questions[index]}</h2>
              <button
                className={`mic-button ${recording ? "recording" : ""}`}
                aria-label={
                  recording ? "Остановить демо-запись" : "Начать демо-запись"
                }
                onClick={() => {
                  setRecording(!recording);
                  if (recording)
                    setTranscript(
                      [
                        "Корреляция показывает связь, но не доказывает, что один фактор вызывает другой.",
                        "p-value показывает вероятность столь же экстремальных данных при условии H₀.",
                        "Нулевую гипотезу отвергают, когда p-value меньше уровня значимости.",
                      ][index],
                    );
                }}
              >
                <Icon name={recording ? "StopCircle" : "Mic"} size={36} />
              </button>
              <p className="center-text">
                {recording
                  ? "Демо-запись… нажмите, чтобы получить транскрипт"
                  : "Нажмите для демонстрации ответа"}
              </p>
              <Field label="Транскрипт ответа">
                <textarea
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder="Или напишите ответ здесь…"
                />
              </Field>
              {feedback && (
                <Notice tone="green">
                  Демо-обратная связь: ключевое понятие названо. Добавьте
                  собственный пример и укажите ограничение вывода.
                </Notice>
              )}
              <div className="actions">
                <Button
                  disabled={!transcript.trim() || recording || feedback}
                  onClick={() => setFeedback(true)}
                >
                  Получить обратную связь
                </Button>
                {feedback && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (index === 2) {
                        patch((d) => ({
                          practiceLog: [
                            ...d.practiceLog,
                            {
                              type: "Устный опрос",
                              score: 100,
                              date: Date.now(),
                            },
                          ],
                        }));
                        setDone(true);
                      } else {
                        setIndex(index + 1);
                        setTranscript("");
                        setFeedback(false);
                      }
                    }}
                  >
                    {index === 2 ? "Завершить" : "Следующий вопрос"}
                  </Button>
                )}
              </div>
            </>
          )}
        </Panel>
      </div>
    </>
  );
}
function Exam() {
  const { patch } = useApp();
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [seconds, setSeconds] = useState(900);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(0);
  function finish() {
    if (done) return;
    const value = Math.round(
      (quizQuestions.filter((q, i) => answers[i] === q.correct).length / 3) *
        100,
    );
    setScore(value);
    setDone(true);
    patch((d) => ({
      practiceLog: [
        ...d.practiceLog,
        { type: "Симулятор экзамена", score: value, date: Date.now() },
      ],
    }));
  }
  useEffect(() => {
    if (!started || done) return;
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1e3);
    return () => clearInterval(t);
  }, [started, done]);
  useEffect(() => {
    if (started && seconds === 0 && !done) finish();
  }, [seconds, started, done]);
  return (
    <>
      <Heading
        title="Симулятор экзамена"
        subtitle="Проверка готовности · Анализ данных"
        back="S08"
      />
      <div className="learning-container">
        <Panel>
          {!started ? (
            <>
              <Icon name="Timer" size={40} />
              <h2 className="mt">Готовы проверить себя?</h2>
              <div className="stats">
                <Stat value="15 мин" label="длительность" />
                <Stat value="3" label="задания" />
                <Stat value="∞" label="учебных попыток" />
              </div>
              <Notice tone="orange">
                Режим «Экзамен»: подсказки и Course AI недоступны. Таймер
                начнётся после нажатия кнопки. Результат симулятора — учебный
                сигнал, не итоговая оценка.
              </Notice>
              <Button icon="Play" onClick={() => setStarted(true)}>
                Начать экзамен
              </Button>
            </>
          ) : done ? (
            <>
              <RecordResult score={score} />
              <h3>Карта готовности</h3>
              {quizQuestions.map((q, i) => (
                <div className="list-row" key={q.q}>
                  <span>{q.q}</span>
                  <Badge tone={answers[i] === q.correct ? "green" : "orange"}>
                    {answers[i] === q.correct ? "Освоено" : "Повторить"}
                  </Badge>
                </div>
              ))}
            </>
          ) : (
            <>
              <div className="exam-timer">
                <Icon name="Timer" />
                {Math.floor(seconds / 60)}:
                {String(seconds % 60).padStart(2, "0")}
                <Badge tone="gray">AI отключён</Badge>
              </div>
              {quizQuestions.map((q, i) => (
                <div className="exam-question" key={q.q}>
                  <h3>
                    {i + 1}. {q.q}
                  </h3>
                  <div className="answer-options">
                    {q.options.map((o, j) => (
                      <button
                        className={answers[i] === j ? "selected" : ""}
                        key={o}
                        onClick={() => setAnswers({ ...answers, [i]: j })}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <Button onClick={finish}>Завершить экзамен</Button>
              <small className="muted">
                {" "}
                Неотвеченные вопросы считаются ошибками.
              </small>
            </>
          )}
        </Panel>
      </div>
    </>
  );
}
function Tutor() {
  const { data, patch, go } = useApp();
  const [goal, setGoal] = useState("");
  return (
    <>
      <Heading
        title="Мой тьютор"
        subtitle="Ваш учебный план — поперёк всех курсов"
      />
      <div className="grid-detail">
        <div className="stack">
          <Panel title="План недели" icon="CalendarDays">
            {[
              ["Понедельник", "Разобрать причинность", "S12"],
              ["Вторник", "Повторить термины", "S10"],
              ["Среда", "Решить параметризованную задачу", "S11"],
              ["Четверг", "Пройти устный опрос", "S13"],
              ["Пятница", "Проверить готовность к экзамену", "S14"],
            ].map(([day, t, r]) => (
              <button className="list-row" key={day} onClick={() => go(r)}>
                <span className="day-label">{day}</span>
                <strong>{t}</strong>
                <Icon name="ArrowRight" size={17} />
              </button>
            ))}
          </Panel>
          <Panel title="Микроцели">
            <form
              className="inline-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (goal.trim()) {
                  patch((d) => ({
                    tutorGoals: [
                      ...d.tutorGoals,
                      { id: Date.now(), text: goal, done: false },
                    ],
                  }));
                  setGoal("");
                }
              }}
            >
              <input
                aria-label="Новая микроцель"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="Например, понять p-value"
              />
              <Button icon="Plus">Добавить</Button>
            </form>
            {data.tutorGoals.map((g) => (
              <label className="check-line goal" key={g.id}>
                <input
                  type="checkbox"
                  checked={g.done}
                  onChange={() =>
                    patch((d) => ({
                      tutorGoals: d.tutorGoals.map((x) =>
                        x.id === g.id ? { ...x, done: !x.done } : x,
                      ),
                    }))
                  }
                />
                <span className={g.done ? "completed" : ""}>{g.text}</span>
              </label>
            ))}
          </Panel>
        </div>
        <div className="stack">
          <Panel title="Статистика недели">
            <Stat
              value={data.practiceLog.length}
              label="практик завершено"
              icon="CircleCheck"
            />
            <Stat
              value={data.tutorGoals.filter((g) => g.done).length}
              label="микроцелей достигнуто"
              icon="Target"
            />
          </Panel>
          <Panel title="Слабые темы">
            <p>Корреляция и причинность</p>
            <Progress value="48" />
            <Button className="mt" to="S12">
              Начать тренировку
            </Button>
          </Panel>
          <Panel title="Диагностика">
            <p>Три вопроса помогут выбрать следующую учебную сессию.</p>
            <Button variant="outline" to="S09">
              Пройти диагностику
            </Button>
          </Panel>
        </div>
      </div>
    </>
  );
}
function ProgressPage() {
  const { data, go } = useApp();
  const [tab, setTab] = useState("Обзор");
  const topics = [
    ["Основы статистики", 88, "Освоено", "S10"],
    [
      "Проверка гипотез",
      Math.min(100, 68 + data.quizRuns.length * 5),
      "Практика",
      "S09",
    ],
    [
      "Корреляция и причинность",
      data.practiceLog.some(
        (p) => p.type === "Типичная ошибка" && p.score === 100,
      )
        ? 80
        : 48,
      "Шатко",
      "S12",
    ],
    ["Регрессионный анализ", 0, "Не изучено", "S11"],
  ];
  return (
    <>
      <Heading
        title="Прогресс"
        subtitle="Каждый пробел — понятный следующий шаг"
      />
      <Tabs
        items={["Обзор", "По курсам", "По темам", "Достижения"]}
        value={tab}
        onChange={setTab}
      />
      <div className="stats">
        <Stat
          value={data.practiceLog.length}
          label="завершённых практик"
          icon="CircleCheck"
        />
        <Stat
          value={data.quizRuns.length ? `${data.quizRuns.at(-1).score}%` : "—"}
          label="последний квиз"
          icon="ListChecks"
        />
        <Stat
          value={
            data.assignments.filter((a) => a.studentStatus === "Проверено")
              .length
          }
          label="проверенных заданий"
          icon="ClipboardList"
        />
      </div>
      {tab === "Достижения" ? (
        <Panel title="Учебные достижения">
          {data.practiceLog.length ? (
            <>
              <span className="success-orb">
                <Icon name="GraduationCap" size={36} />
              </span>
              <h2>Первый шаг сделан</h2>
              <p>Вы завершили практику. Продолжайте закреплять знания.</p>
            </>
          ) : (
            <Empty
              title="Первое достижение впереди"
              text="Завершите любую практику, чтобы увидеть результат."
              action={<Button to="S08">К практике</Button>}
            />
          )}
        </Panel>
      ) : tab === "По курсам" ? (
        <div className="grid-three">
          {courseNames.map((c, i) => (
            <Panel key={c} title={c}>
              <Progress value={[68, 42, 81][i]} />
              <Button
                className="mt"
                variant="outline"
                onClick={() => go("S03", { course: i })}
              >
                Открыть курс
              </Button>
            </Panel>
          ))}
        </div>
      ) : (
        <Panel title="Карта знаний">
          {topics.map(([name, value, status, r]) => (
            <div className="knowledge-row" key={name}>
              <strong>{name}</strong>
              <Progress value={value} />
              <Badge>{value >= 80 ? "Освоено" : status}</Badge>
              <Button variant="outline" to={r}>
                Начать тренировку
              </Button>
            </div>
          ))}
        </Panel>
      )}
      <Panel title="История практики" className="mt">
        {data.practiceLog.length ? (
          data.practiceLog
            .slice()
            .reverse()
            .map((p, i) => (
              <div className="list-row" key={i}>
                <Icon name="CircleCheck" />
                <strong>{p.type}</strong>
                <span>{p.score}%</span>
              </div>
            ))
        ) : (
          <p className="muted">
            Результаты появятся после первой завершённой практики.
          </p>
        )}
      </Panel>
    </>
  );
}
export {
  CourseAI,
  Exam,
  Flashcards,
  Oral,
  ParameterTask,
  PracticeCatalog,
  ProgressPage,
  Quiz,
  Tutor,
  TypicalError,
};
