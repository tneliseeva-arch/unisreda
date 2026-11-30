import React, { useState } from "react";
import { useApp, download } from "./state";
import { students, courseNames } from "./data";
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
  Table,
  Empty,
  Notice,
  Stat,
} from "./ui";
function Groups() {
  const { go } = useApp();
  return (
    <>
      <Heading
        title="Группы"
        subtitle="Единый учебный курс для студентов из разных регионов"
      />
      <div className="grid-two">
        {["ЭК-21", "ЭК-22"].map((g, i) => (
          <Panel title={g} key={g} action={<Badge>Смешанная группа</Badge>}>
            <p>Анализ данных · 24 студента</p>
            <p className="icon-line">
              <Icon name="MapPin" size={16} />
              Москва · Казань · Екатеринбург · Новосибирск · Владивосток
            </p>
            <p>Языки: Русский / English</p>
            <Progress value={i ? 61 : 68} />
            <div className="actions">
              <Button onClick={() => go("T14", { group: g })}>
                Открыть группу
              </Button>
              <Button variant="outline" to="T16">
                Языковые комнаты
              </Button>
            </div>
          </Panel>
        ))}
      </div>
    </>
  );
}
function Group() {
  const { data, go } = useApp();
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("Все регионы");
  const [tab, setTab] = useState("Студенты");
  const list = students.filter(
    (s) =>
      s.name.toLowerCase().includes(q.toLowerCase()) &&
      (region === "Все регионы" || s.region === region),
  );
  return (
    <>
      <Heading
        title={`Группа ${data.group || "ЭК-21"}`}
        subtitle="Анализ данных · 24 студента · 5 регионов · Русский / English"
        back="T13"
      />
      <Tabs
        items={["Студенты", "Языковые комнаты", "Аналитика"]}
        value={tab}
        onChange={(t) => {
          setTab(t);
          if (t !== "Студенты") go(t === "Аналитика" ? "T18" : "T16");
        }}
      />
      <div className="toolbar">
        <input
          aria-label="Поиск в группе"
          placeholder="ФИО студента"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          aria-label="Регион студента"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
        >
          {["Все регионы", ...new Set(students.map((s) => s.region))].map(
            (r) => (
              <option key={r}>{r}</option>
            ),
          )}
        </select>
        <Badge tone="gray">{list.length} студентов</Badge>
      </div>
      <Panel>
        <Table
          heads={[
            "Студент",
            "Регион / язык",
            "Прогресс",
            "Практика",
            "Образовательные сигналы",
            "",
          ]}
        >
          {list.map((s) => (
            <tr key={s.id}>
              <td>
                <div className="person">
                  <span className="avatar">
                    {s.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </span>
                  <strong>{s.name}</strong>
                </div>
              </td>
              <td>
                {s.region}
                <small>{s.language}</small>
              </td>
              <td>
                <Progress value={s.progress} />
              </td>
              <td>
                {s.id === 0 ? data.practiceLog.length : 3 + (s.id % 5)} сессий
              </td>
              <td>
                <Badge tone={s.risk ? "orange" : "green"}>
                  {s.risk ? "Повторная ошибка" : "Без сигналов риска"}
                </Badge>
              </td>
              <td>
                <Button
                  variant="outline"
                  onClick={() => go("T15", { studentId: s.id })}
                >
                  Профиль
                </Button>
              </td>
            </tr>
          ))}
        </Table>
        {!list.length && <Empty />}
      </Panel>
    </>
  );
}
function StudentProfile() {
  const { data, go } = useApp();
  const s = students.find((s2) => s2.id === data.studentId) || students[0];
  const submissions = data.submissions.filter((x) => x.studentId === s.id);
  return (
    <>
      <Heading
        title={s.name}
        subtitle={`ЭК-21 · ${s.region} · ${s.language}`}
        back="T14"
      />
      <Notice>
        Показаны образовательные сигналы. Персональные AI-чаты и личные заметки
        студента недоступны.
      </Notice>
      <div className="stats">
        <Stat value={`${s.progress}%`} label="освоение курса" />
        <Stat
          value={s.id === 0 ? data.practiceLog.length : 5}
          label="практик завершено"
          icon="ListChecks"
        />
        <Stat
          value={submissions.length}
          label="сданных работ"
          icon="ClipboardList"
        />
      </div>
      <div className="grid-two">
        <Panel title="Карта тем">
          {[
            ["Основы статистики", 88],
            ["Проверка гипотез", s.progress],
            ["Корреляция и причинность", s.risk ? 48 : 82],
          ].map(([t, v]) => (
            <div className="topic-row" key={t}>
              <strong>{t}</strong>
              <Progress value={v} />
            </div>
          ))}
        </Panel>
        <Panel title="Рекомендация">
          <Badge tone={s.risk ? "orange" : "green"}>
            {s.risk ? "Нужно закрепить тему" : "Хорошая динамика"}
          </Badge>
          <h3 className="mt">От определения к применению</h3>
          <p>
            Назначьте короткий разбор причинной связи, затем задачу с новыми
            данными.
          </p>
          <Button to="T07">Создать дотренировку</Button>
        </Panel>
        <Panel title="Задания">
          {submissions.length ? (
            submissions.map((x) => (
              <button
                className="list-row"
                key={x.id}
                onClick={() =>
                  go("T11", {
                    submissionId: x.id,
                    assignmentId: x.assignmentId,
                  })
                }
              >
                <strong>
                  {data.assignments.find((a) => a.id === x.assignmentId)?.title}
                </strong>
                <Badge>{x.status}</Badge>
                <Icon name="ChevronRight" />
              </button>
            ))
          ) : (
            <p>Работ пока нет.</p>
          )}
        </Panel>
        <Panel title="Динамика освоения">
          <div className="bar-chart">
            {[42, 51, 57, 62, s.progress].map((v, i) => (
              <div key={i}>
                <span style={{ height: v * 1.6 }}>
                  <b>{v}%</b>
                </span>
                <small>Неделя {i + 1}</small>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}
function Analytics() {
  const { route, data, go, setModal } = useApp();
  const regional = route === "T19";
  const group = route === "T18";
  const [region, setRegion] = useState("Все регионы");
  const [dimension, setDimension] = useState("Применяют");
  const [period, setPeriod] = useState("Последние 4 недели");
  const base = [
    ["Основы статистики", 92, 88, 82],
    ["Проверка гипотез", 88, 74, 63],
    ["Корреляция и причинность", 83, 61, 42],
    ["Регрессионный анализ", 67, 52, 38],
  ];
  const completed = data.practiceLog.length;
  const filtered =
    region === "Все регионы"
      ? students
      : students.filter((s) => s.region === region);
  return (
    <>
      <Heading
        title={
          regional
            ? "Региональная аналитика"
            : group
              ? "Аналитика группы"
              : "Аналитика курса"
        }
        subtitle={
          regional
            ? "Образовательные различия, без рейтинга филиалов"
            : `Анализ данных · ${group ? "ЭК-21" : "осенний семестр"}`
        }
        back={group ? "T14" : "T03"}
        action={
          <Button
            variant="outline"
            icon="Download"
            onClick={() =>
              download(
                "learning-signals.csv",
                "Тема;Знают;Понимают;Применяют\n" +
                  base.map((r) => r.join(";")).join("\n"),
                "text/csv;charset=utf-8",
              )
            }
          >
            Экспорт
          </Button>
        }
      />
      <div className="toolbar">
        <select
          aria-label="Период аналитики"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option>Последние 4 недели</option>
          <option>Текущая неделя</option>
        </select>
        <select
          aria-label="Регион аналитики"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
        >
          {["Все регионы", ...new Set(students.map((s) => s.region))].map(
            (r) => (
              <option key={r}>{r}</option>
            ),
          )}
        </select>
        <div className="spacer" />
        <Button variant="outline" to={regional ? "T18" : "T19"}>
          {regional ? "К группе" : "Региональный срез"}
        </Button>
      </div>
      {filtered.length < 5 && (
        <Notice tone="orange">
          Недостаточно данных: в выборке {filtered.length} студента.
          Сравнительные показатели скрыты, чтобы избежать ненадёжных выводов.
        </Notice>
      )}
      <div className="stats">
        <Stat
          value={filtered.length}
          label="студентов в выборке"
          icon="Users"
        />
        <Stat
          value={filtered.length < 5 ? "—" : `${68 + Math.min(5, completed)}%`}
          label="освоение тем"
        />
        <Stat
          value={
            filtered.length < 5
              ? "—"
              : region === "Все регионы"
                ? 8
                : filtered.filter((s) => s.risk).length
          }
          label="повторяют ошибку"
          icon="TriangleAlert"
        />
        <Stat
          value={completed}
          label="новых практик в демо"
          icon="CircleCheck"
        />
      </div>
      {regional ? (
        <Panel title="Регионы группы">
          <Table
            heads={["Регион", "Студентов", "Языки", "Достаточность данных"]}
          >
            {[...new Set(students.map((s) => s.region))]
              .filter((r) => region === "Все регионы" || r === region)
              .map((r) => {
                const n = students.filter((s) => s.region === r).length;
                return (
                  <tr key={r}>
                    <td>{r}</td>
                    <td>{n}</td>
                    <td>Русский / English</td>
                    <td>
                      <Badge tone={n < 5 ? "orange" : "blue"}>
                        {n < 5 ? "Недостаточно данных" : "Описательный срез"}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
          </Table>
          <Notice>
            Контент назначается группе, а не региону. Региональный срез помогает
            понять контекст обучения.
          </Notice>
        </Panel>
      ) : (
        <div className="grid-detail">
          <Panel
            title="Что понимают студенты?"
            action={<Badge tone="gray">{period}</Badge>}
          >
            <Tabs
              items={["Знают определение", "Понимают", "Применяют"]}
              value={dimension}
              onChange={setDimension}
            />
            {filtered.length < 5 ? (
              <Empty
                title="Недостаточно данных"
                text="Выберите всю группу для анализа тем."
              />
            ) : (
              base.map(([t, ...vals], i) => {
                const val =
                  vals[
                    ["Знают определение", "Понимают", "Применяют"].indexOf(
                      dimension,
                    )
                  ] - (period === "Текущая неделя" ? 2 : 0);
                return (
                  <button
                    className="analytics-row"
                    key={t}
                    onClick={() =>
                      setModal({
                        title: t,
                        body: (
                          <>
                            <Badge>Применение: {vals[2]}%</Badge>
                            <p>
                              {t === "Корреляция и причинность"
                                ? "Студенты называют определение, но делают причинные выводы по корреляции."
                                : "Студентам нужна практика переноса определения в новый контекст."}
                            </p>
                            <h3>Педагогическое действие</h3>
                            <p>
                              Короткий разбор ошибки → новый пример → повторная
                              проверка.
                            </p>
                            <Button to="T07">Создать дотренировку</Button>
                          </>
                        ),
                      })
                    }
                  >
                    <strong>{t}</strong>
                    <Progress value={val} />
                    <Icon name="ChevronRight" size={17} />
                  </button>
                );
              })
            )}
          </Panel>
          <div className="stack">
            <Panel title="AI Insight" icon="Sparkles">
              <Badge tone="orange">Тема требует внимания</Badge>
              <h3 className="mt">
                Знают определение, но ошибаются в применении
              </h3>
              <p>
                8 студентов путают корреляцию и причинность. Рекомендуем разбор
                ошибки и три задачи с новыми данными.
              </p>
              <Button className="full" to="T07">
                Создать дотренировку
              </Button>
            </Panel>
            <Panel title="Сигналы курса">
              {[
                ["Много вопросов по материалу", "Проверка гипотез", "T05"],
                ["Массовая ошибка", "Причинная связь", "T18"],
                ["Языковые трудности", "Термин sample size", "T16"],
              ].map(([t, d, r]) => (
                <button className="list-row" key={t} onClick={() => go(r)}>
                  <div>
                    <strong>{t}</strong>
                    <small>{d}</small>
                  </div>
                  <Icon name="ChevronRight" size={16} />
                </button>
              ))}
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}
function RoomForm() {
  const { patch, setModal, setToast } = useApp();
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState("English");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return;
        patch((d) => ({
          rooms: [
            ...d.rooms,
            {
              id: Date.now(),
              course: d.course,
              title,
              language,
              level: "B1–B2",
              status: "Запланирована",
              participants: 6,
              messages: [],
              notes: "",
              summary: "",
              teacherPresent: false,
            },
          ],
        }));
        setModal(null);
        setToast("Комната назначена группе ЭК-21");
      }}
    >
      <Field label="Тема">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </Field>
      <Field label="Язык">
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option>English</option>
          <option>Русский</option>
        </select>
      </Field>
      <Field label="Участники">
        <input value="ЭК-21 · 6 участников из 3 регионов" readOnly />
      </Field>
      <Field label="Время (МСК)">
        <input type="datetime-local" defaultValue="2026-09-21T16:30" />
      </Field>
      <label className="check-line">
        <input type="checkbox" defaultChecked />
        Прикрепить материал курса и глоссарий
      </label>
      <Button>Назначить комнату</Button>
    </form>
  );
}
function Rooms() {
  const { role, data, go, setModal } = useApp();
  const teacher = role === "T";
  const [language, setLanguage] = useState("Все языки");
  const [state, setState] = useState("Все");
  const list = data.rooms.filter(
    (r) =>
      (language === "Все языки" || r.language === language) &&
      (state === "Все" || r.status === state),
  );
  return (
    <>
      <Heading
        title={teacher ? "Центр языковых комнат" : "Языковые комнаты"}
        subtitle="Учебные дискуссии, практика языка и совместные заметки"
        action={
          teacher && (
            <Button
              icon="Plus"
              onClick={() =>
                setModal({
                  title: "Назначить языковую комнату",
                  body: <RoomForm />,
                })
              }
            >
              Назначить тему
            </Button>
          )
        }
      />
      {teacher && (
        <div className="stats">
          <Stat
            value={data.rooms.length}
            label="комнаты"
            icon="MessagesSquare"
          />
          <Stat
            value={data.rooms
              .filter((r) => r.status === "Активна")
              .reduce((n, r) => n + r.participants, 0)}
            label="участников онлайн"
            icon="Users"
          />
          <Stat
            value={data.rooms.filter((r) => r.status === "Завершена").length}
            label="завершённых сессий"
            icon="CircleCheck"
          />
        </div>
      )}
      <div className="toolbar">
        <select
          aria-label="Язык комнаты"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          <option>Все языки</option>
          <option>English</option>
          <option>Русский</option>
        </select>
        <Tabs
          items={["Все", "Активна", "Запланирована", "Завершена"]}
          value={state}
          onChange={setState}
        />
      </div>
      <div className="grid-two">
        {list.map((r) => (
          <Panel
            key={r.id}
            title={
              r.language === "English" ? "Academic English" : "Обсуждение курса"
            }
            action={<Badge>{r.status}</Badge>}
          >
            <h2>{r.title}</h2>
            <p>
              {courseNames[r.course]} · {r.language} · {r.level}
            </p>
            <div className="room-avatars">
              {["МС", "ДВ", "АК", "АМ"].map((t) => (
                <span className="avatar" key={t}>
                  {t}
                </span>
              ))}
              <span>+{Math.max(0, r.participants - 4)}</span>
            </div>
            <p className="icon-line">
              <Icon name="MapPin" size={16} />
              Москва · Казань · Владивосток
            </p>
            <div className="row spread">
              <small
                className={r.status === "Активна" ? "green-text" : "muted"}
              >
                {r.status === "Активна"
                  ? `${r.participants} участников онлайн`
                  : "21 сентября · 16:30 МСК"}
              </small>
              <Button
                onClick={() => go(teacher ? "T17" : "S22", { roomId: r.id })}
              >
                {teacher
                  ? "Наблюдать"
                  : r.status === "Завершена"
                    ? "Посмотреть итоги"
                    : "Войти"}
              </Button>
            </div>
          </Panel>
        ))}
      </div>
      {!list.length && <Empty title="Комнат с такими условиями нет" />}
    </>
  );
}
function Room() {
  const { data, role, update, setModal, setToast, go } = useApp();
  const teacher = role === "T";
  const r = data.rooms.find((r2) => r2.id === data.roomId) || data.rooms[0];
  const [tab, setTab] = useState("Чат");
  const [text, setText] = useState("");
  const [audio, setAudio] = useState(false);
  const [translations, setTranslations] = useState({});
  const [tz, setTz] = useState("Europe/Moscow");
  const ended = r.status === "Завершена";
  function summary() {
    const value =
      "Обсудили структуру научной статьи: research question, method, results, limitations. Участникам нужна дополнительная практика терминов sample size и causality. Следующее действие: разобрать пример исследования.";
    update("rooms", r.id, { summary: value });
    setToast("Демонстрационное summary готово");
  }
  return (
    <>
      <Heading
        title={r.title}
        subtitle={`${r.language} · ${courseNames[r.course]} · Москва / Казань / Владивосток`}
        back={teacher ? "T16" : "S21"}
        action={<Badge>{r.status}</Badge>}
      />
      {teacher ? (
        <Notice>
          Наблюдение: ваше имя не показано участникам. При вмешательстве вы
          появитесь в комнате. Доступны учебный чат, общие заметки и
          образовательные сигналы.
        </Notice>
      ) : (
        <Notice>
          Учебная комната может наблюдаться преподавателем. Личные Course
          AI-чаты и заметки материала сюда не попадают.
        </Notice>
      )}
      <div className="room-layout">
        <Panel className="room-main">
          <Tabs
            items={["Чат", "Аудио", "Заметки", "Итоги"]}
            value={tab}
            onChange={setTab}
          />
          {tab === "Чат" ? (
            <>
              <div className="room-messages">
                {r.messages.map((m, i) => (
                  <div className="room-message" key={i}>
                    <span className="avatar">{m.name[0]}</span>
                    <div>
                      <strong>{m.name}</strong>
                      <small> · учебная дискуссия</small>
                      <p>{m.text}</p>
                      {translations[i] && (
                        <div className="translated">
                          <Badge tone="gray">AI-перевод · демо</Badge>
                          <p>{translations[i]}</p>
                        </div>
                      )}
                      <button
                        className="text-link"
                        onClick={() =>
                          setTranslations((t) => ({
                            ...t,
                            [i]: /sample size/.test(m.text)
                              ? "Что означает «размер выборки» в этой статье?"
                              : /research question/.test(m.text)
                                ? "Начнём с исследовательского вопроса. Что хочет выяснить автор?"
                                : /compares/.test(m.text)
                                  ? "Думаю, исследование сравнивает два метода обучения."
                                  : `Демо-перевод выбранного сообщения: ${m.text}`,
                          }))
                        }
                      >
                        <Icon name="Languages" size={13} />
                        Перевести сообщение
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <form
                className="chat-input"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (text.trim()) {
                    update("rooms", r.id, {
                      messages: [
                        ...r.messages,
                        {
                          name: teacher ? "Елена · преподаватель" : "Александр",
                          text,
                        },
                      ],
                      ...(teacher ? { teacherPresent: true } : {}),
                    });
                    setText("");
                  }
                }}
              >
                <input
                  aria-label="Сообщение в комнату"
                  disabled={ended}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={
                    ended ? "Комната завершена" : "Напишите сообщение по теме…"
                  }
                />
                <button
                  className="btn primary icon-only"
                  aria-label="Отправить сообщение"
                  disabled={!text.trim() || ended}
                >
                  <Icon name="Send" />
                </button>
              </form>
            </>
          ) : tab === "Аудио" ? (
            <div className="audio-room">
              <Notice>
                Демо-аудиосессия: соединение с микрофоном и другими участниками
                не устанавливается.
              </Notice>
              <div className="audio-people">
                {["Мария", "Даниил", "Анна", "Александр"].map((n) => (
                  <div key={n}>
                    <span className="avatar large-avatar">{n[0]}</span>
                    <p>{n}</p>
                    <Icon name="Mic" size={15} />
                  </div>
                ))}
              </div>
              <Button
                disabled={ended}
                icon={audio ? "StopCircle" : "Mic"}
                onClick={() => setAudio(!audio)}
              >
                {audio ? "Выйти из демо-аудио" : "Присоединиться к демо-аудио"}
              </Button>
              {audio && (
                <p className="green-text">Вы в демонстрационной аудиосессии</p>
              )}
            </div>
          ) : tab === "Заметки" ? (
            <>
              <Field label="Совместные заметки">
                <textarea
                  className="work-editor"
                  disabled={ended}
                  value={r.notes}
                  onChange={(e) =>
                    update("rooms", r.id, { notes: e.target.value })
                  }
                />
              </Field>
              <small className="muted">
                Видны всем участникам и преподавателю. Сохраняются
                автоматически.
              </small>
            </>
          ) : (
            <>
              <h2>Итоги дискуссии</h2>
              {r.summary ? (
                <>
                  <Badge>AI-summary · демо</Badge>
                  <p className="prose">{r.summary}</p>
                  <Button
                    variant="outline"
                    icon="Download"
                    onClick={() => download("room-summary.txt", r.summary)}
                  >
                    Скачать итоги
                  </Button>
                </>
              ) : (
                <Empty
                  title="Итоги ещё не сформированы"
                  text="Создайте summary текущей дискуссии."
                  action={<Button onClick={summary}>Создать summary</Button>}
                />
              )}
            </>
          )}
        </Panel>
        <div className="stack">
          <Panel title="Тема и материалы">
            <p>{r.title}</p>
            <Button
              variant="outline"
              icon="FileText"
              to={teacher ? "T05" : "S05"}
            >
              Материал курса
            </Button>
            <p className="mt">Время встречи</p>
            <select
              aria-label="Часовой пояс"
              value={tz}
              onChange={(e) => setTz(e.target.value)}
            >
              <option value="Europe/Moscow">Москва / Казань</option>
              <option value="Asia/Yekaterinburg">Екатеринбург</option>
              <option value="Asia/Novosibirsk">Новосибирск</option>
              <option value="Asia/Vladivostok">Владивосток</option>
            </select>
            <p>
              <b>
                {new Intl.DateTimeFormat("ru-RU", {
                  timeZone: tz,
                  hour: "2-digit",
                  minute: "2-digit",
                }).format(/* @__PURE__ */ new Date("2026-09-21T13:30:00Z"))}
              </b>{" "}
              · 21 сентября · местное время
            </p>
          </Panel>
          <Panel title="Помощь в дискуссии" icon="Sparkles">
            <div className="stack">
              <Button
                variant="soft"
                onClick={() =>
                  setModal({
                    title: "Глоссарий",
                    body: (
                      <dl className="glossary">
                        <dt>Sample size</dt>
                        <dd>
                          Размер выборки — число наблюдений в исследовании.
                        </dd>
                        <dt>Causality</dt>
                        <dd>Причинная связь между явлениями.</dd>
                        <dt>Research question</dt>
                        <dd>Исследовательский вопрос.</dd>
                      </dl>
                    ),
                  })
                }
              >
                Объяснить термин
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setText("Could you explain how the sample was selected?");
                  setTab("Чат");
                }}
              >
                Предложить формулировку
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setText("What are the main limitations of this study?");
                  setTab("Чат");
                }}
              >
                Вопрос для дискуссии
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  summary();
                  setTab("Итоги");
                }}
              >
                Создать summary
              </Button>
            </div>
          </Panel>
          <Panel title="Участники">
            <div className="row">
              <Icon name="Users" />
              <span>{r.participants} участников · 3 региона</span>
            </div>
            {r.teacherPresent && (
              <p className="teacher-presence">Елена Смирнова · преподаватель</p>
            )}
            {teacher && (
              <div className="stack mt">
                <Button
                  disabled={ended}
                  onClick={() => {
                    update("rooms", r.id, { teacherPresent: true });
                    setToast(
                      "Вы присоединились. Участники видят преподавателя.",
                    );
                  }}
                >
                  Вмешаться в дискуссию
                </Button>
                <Button
                  variant="outline"
                  disabled={ended}
                  onClick={() =>
                    setModal({
                      title: "Завершить комнату?",
                      body: (
                        <>
                          <p>
                            Новые сообщения будут закрыты. Участникам останутся
                            заметки и итоги.
                          </p>
                          <Button
                            onClick={() => {
                              update("rooms", r.id, {
                                status: "Завершена",
                                summary:
                                  "Обсудили структуру статьи и исследовательский вопрос. Требует закрепления термин sample size. Рекомендуется короткая практика по методологии.",
                              });
                              setModal(null);
                              setTab("Итоги");
                            }}
                          >
                            Завершить сессию
                          </Button>
                        </>
                      ),
                    })
                  }
                >
                  Завершить
                </Button>
              </div>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
export { Analytics, Group, Groups, Room, Rooms, StudentProfile };
