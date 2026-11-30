import React, { useState } from "react";
import { useApp, download } from "./state";
import { courseNames, practiceKinds, policies } from "./data";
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
function Courses() {
  const { role, go, data } = useApp();
  const [q, setQ] = useState("");
  const teacher = role === "T";
  return (
    <>
      <Heading title="Курсы" subtitle="Осенний семестр · 2026/2027" />
      <div className="toolbar">
        <input
          aria-label="Найти курс"
          placeholder="Найти курс"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Badge tone="gray">Активные · 1 семестр</Badge>
      </div>
      <div className="grid-three">
        {courseNames
          .map((c, i) => ({ c, i }))
          .filter(({ c }) => c.toLowerCase().includes(q.toLowerCase()))
          .map(({ c, i }) => (
            <Panel key={c}>
              <span className="icon-tile large">
                <Icon
                  name={
                    i === 1
                      ? "FlaskConical"
                      : i === 2
                        ? "Languages"
                        : "ChartNoAxesColumn"
                  }
                  size={32}
                />
              </span>
              <h2 className="mt">{c}</h2>
              <p>{i === 2 ? "Анна Козлова" : "Елена Смирнова"} · 1 семестр</p>
              <div className="course-meta">
                <span>{teacher ? "24 студента · ЭК-21" : "Группа ЭК-21"}</span>
                <span>Москва · Казань · ещё 3 региона</span>
                <Badge>{data.policy}</Badge>
              </div>
              <Progress value={[68, 42, 81][i]} />
              <div className="actions">
                <Button
                  onClick={() => go(teacher ? "T03" : "S03", { course: i })}
                >
                  Открыть курс
                </Button>
                <Button
                  variant="outline"
                  icon="Sparkles"
                  onClick={() => go(teacher ? "T06" : "S06", { course: i })}
                >
                  {teacher ? "Teacher AI" : "Course AI"}
                </Button>
              </div>
            </Panel>
          ))}
      </div>
    </>
  );
}
function CourseWorkspace() {
  const { role, data, go } = useApp();
  const teacher = role === "T";
  const [tab, setTab] = useState("Обзор");
  const tabs = teacher
    ? [
        "Обзор",
        "Материалы",
        "Занятия",
        "Практика",
        "Задания",
        "Группы",
        "Комнаты",
        "Аналитика",
        "AI-настройки",
      ]
    : [
        "Обзор",
        "Занятия",
        "Материалы",
        "Практика",
        "Задания",
        "Комнаты",
        "Прогресс",
      ];
  const dest = teacher
    ? {
        Материалы: "T04",
        Занятия: "T06",
        Практика: "T07",
        Задания: "T08",
        Группы: "T13",
        Комнаты: "T16",
        Аналитика: "T20",
        "AI-настройки": "T09",
      }
    : {
        Занятия: "S04",
        Материалы: "S05",
        Практика: "S08",
        Задания: "S15",
        Комнаты: "S21",
        Прогресс: "S20",
      };
  return (
    <>
      <Heading
        title={courseNames[data.course]}
        subtitle="Елена Смирнова · 1 семестр · ЭК-21 · Русский / English"
        action={
          <Button icon="Sparkles" to={teacher ? "T06" : "S06"}>
            {teacher ? "Teacher AI" : "Course AI"}
          </Button>
        }
      />
      <div className="context-bar">
        <span>
          <Icon name="Users" size={16} />
          24 студента
        </span>
        <span>
          <Icon name="MapPin" size={16} />5 регионов · смешанная группа
        </span>
        <Badge>AI: {data.policy}</Badge>
      </div>
      <Tabs
        items={tabs}
        value={tab}
        onChange={(t) => {
          setTab(t);
          if (dest[t]) go(dest[t]);
        }}
      />
      <div className="grid-two">
        <Panel title="Следующее занятие" icon="CalendarDays">
          <Badge tone="blue">21 сентября · 14:30 МСК</Badge>
          <h2 className="mt">Проверка гипотез</h2>
          <p>От формулировки гипотезы до обоснованного решения.</p>
          <div className="actions">
            <Button to={teacher ? "T06" : "S04"}>Открыть занятие</Button>
            <Button variant="outline" to={teacher ? "T04" : "S05"}>
              Материалы
            </Button>
          </div>
        </Panel>
        <Panel title={teacher ? "Группа сейчас" : "Ваш прогресс"}>
          <Progress value={68 + Math.min(20, data.quizRuns.length * 3)} />
          <p>
            Основы статистики освоены. Следующий шаг — интерпретация
            результатов.
          </p>
          <Button variant="outline" to={teacher ? "T18" : "S20"}>
            Подробнее
          </Button>
        </Panel>
        <Panel
          title={teacher ? "AI Insight" : "Рекомендуемая практика"}
          icon="Lightbulb"
        >
          <h3>Корреляция и причинность</h3>
          <p>
            {teacher
              ? "8 из 24 студентов повторяют ошибку. Поможет короткая практика на различение связи и причины."
              : "Разберите типичную ошибку, затем проверьте понимание на коротком примере."}
          </p>
          <Button to={teacher ? "T07" : "S12"}>
            {teacher ? "Создать дотренировку" : "Начать тренировку"}
          </Button>
        </Panel>
        <Panel
          title="Материалы курса"
          action={<Link to={teacher ? "T04" : "S05"}>Все материалы</Link>}
        >
          {data.materials
            .filter(
              (m) =>
                m.course === data.course &&
                (teacher || (m.status === "Опубликован" && m.student)),
            )
            .map((m) => (
              <button
                key={m.id}
                className="list-row"
                onClick={() =>
                  go(teacher ? "T05" : "S05", { materialId: m.id })
                }
              >
                <Icon name="FileText" />
                <div>
                  <strong>{m.title}</strong>
                  <small>
                    {m.type} · {m.language}
                  </small>
                </div>
                <Badge>{m.status}</Badge>
              </button>
            ))}
        </Panel>
      </div>
    </>
  );
}
function UploadForm() {
  const { data, patch, setModal, setToast, go } = useApp();
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [type, setType] = useState("PDF");
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) {
          setError("Укажите название материала");
          return;
        }
        if (file && file.size > 20 * 1024 * 1024) {
          setError("Файл больше 20 МБ. Выберите меньший файл.");
          return;
        }
        const id = Date.now();
        patch((d) => ({
          materialId: id,
          materials: [
            ...d.materials,
            {
              id,
              course: d.course,
              title: title.trim(),
              type,
              topic: "Проверка гипотез",
              language: "Русский",
              version: 1,
              status: "Загрузка",
              student: false,
              ai: false,
              text: "",
            },
          ],
        }));
        setModal(null);
        go("T05");
        setToast("Материал добавлен. Запустите демонстрационную обработку.");
      }}
    >
      <Notice>
        Демо-обработка: содержимое выбранного файла не отправляется на сервер.
        Для показа используется учебный пример.
      </Notice>
      <Field label="Название материала">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          placeholder="Например, Интерпретация p-value"
        />
      </Field>
      <Field label="Формат">
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {[
            "PDF",
            "PPTX",
            "DOCX",
            "Ссылка",
            "Текст",
            "Транскрипт",
            "Видео",
          ].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </Field>
      <Field
        label={type === "Ссылка" ? "Ссылка на материал" : "Файл (до 20 МБ)"}
      >
        {type === "Ссылка" ? (
          <input type="url" placeholder="https://…" />
        ) : (
          <input
            type="file"
            accept=".pdf,.pptx,.docx,.txt,.mp4"
            onChange={(e) => {
              const f = e.target.files[0];
              setFile(f);
              if (f && !title) setTitle(f.name.replace(/\.[^.]+$/, ""));
            }}
          />
        )}
      </Field>
      {error && <Notice tone="orange">{error}</Notice>}
      <Button icon="Upload" type="submit">
        Добавить материал
      </Button>
    </form>
  );
}
function KnowledgeBase() {
  const { data, go, setModal } = useApp();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("Все статусы");
  const list = data.materials.filter(
    (m) =>
      m.title.toLowerCase().includes(q.toLowerCase()) &&
      (status === "Все статусы" || m.status === status),
  );
  return (
    <>
      <Heading
        title="База знаний"
        subtitle="Материалы, на которые опирается обучение и Course AI"
        action={
          <Button
            icon="Upload"
            onClick={() =>
              setModal({ title: "Загрузить материал", body: <UploadForm /> })
            }
          >
            Загрузить материалы
          </Button>
        }
      />
      <div className="stats">
        <Stat value={data.materials.length} label="материала" icon="Library" />
        <Stat
          value={
            data.materials.filter((m) => m.status === "Опубликован").length
          }
          label="опубликовано"
          icon="CircleCheck"
        />
        <Stat
          value={data.materials.filter((m) => m.status === "Ошибка").length}
          label="требует внимания"
          icon="TriangleAlert"
        />
      </div>
      <div className="toolbar">
        <input
          placeholder="Найти материал"
          aria-label="Найти материал"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          aria-label="Статус материала"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {["Все статусы", "Опубликован", "Готов", "Ошибка", "Архив"].map(
            (s) => (
              <option key={s}>{s}</option>
            ),
          )}
        </select>
        <Button variant="outline" icon="Languages" to="T21">
          Переводы
        </Button>
      </div>
      <Panel>
        <Table
          heads={[
            "Материал / тема",
            "Курс",
            "Версия",
            "Студентам",
            "Course AI",
            "Статус",
            "",
          ]}
        >
          {list.map((m) => (
            <tr key={m.id}>
              <td>
                <strong>{m.title}</strong>
                <small>
                  {m.type} · {m.topic} · {m.language}
                </small>
              </td>
              <td>{courseNames[m.course]}</td>
              <td>v{m.version}</td>
              <td>{m.student ? "Открыт" : "Скрыт"}</td>
              <td>{m.ai ? "Доступен" : "Выключен"}</td>
              <td>
                <Badge>{m.status}</Badge>
              </td>
              <td>
                <Button
                  variant="outline"
                  onClick={() => go("T05", { materialId: m.id })}
                >
                  Открыть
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
function MaterialEditor() {
  const { data, update, setToast, notify, go, patch } = useApp();
  const m =
    data.materials.find((m2) => m2.id === data.materialId) || data.materials[0];
  const [tab, setTab] = useState("Извлечённый текст");
  const [busy, setBusy] = useState(false);
  const seedText = data.materials[0].text;
  function process() {
    setBusy(true);
    update("materials", m.id, { status: "Обработка" });
    setTimeout(() => update("materials", m.id, { status: "Индексация" }), 600);
    setTimeout(() => {
      update("materials", m.id, { status: "Готов", text: seedText });
      setBusy(false);
      setToast("Демо-обработка завершена. Проверьте текст перед публикацией.");
    }, 1300);
  }
  return (
    <>
      <Heading
        title={m.title}
        subtitle={`${m.type} · версия ${m.version} · ${courseNames[m.course]}`}
        back="T04"
        action={<Badge>{m.status}</Badge>}
      />
      <div className="grid-detail">
        <Panel>
          <Tabs
            items={["Оригинал", "Извлечённый текст", "Структура"]}
            value={tab}
            onChange={setTab}
          />
          {m.status === "Ошибка" ? (
            <div className="empty">
              <Icon name="TriangleAlert" size={36} />
              <h3>Не удалось извлечь текст</h3>
              <p>Проверьте доступность файла или повторите обработку.</p>
              <Button onClick={process} disabled={busy}>
                Повторить обработку
              </Button>
            </div>
          ) : m.status === "Загрузка" || busy ? (
            <div className="empty">
              <Icon name="FileText" size={40} />
              <h3>{m.status}</h3>
              <p>Демонстрационный процесс извлечения и индексации</p>
              <Button onClick={process} disabled={busy}>
                {busy ? "Обработка…" : "Обработать демо-файл"}
              </Button>
            </div>
          ) : tab === "Структура" ? (
            <ol className="outline-list">
              <li>Статистическая гипотеза</li>
              <li>Уровень значимости</li>
              <li>Интерпретация p-value</li>
              <li>Корреляция и причинность</li>
            </ol>
          ) : (
            <>
              <Notice>
                {tab === "Оригинал"
                  ? "Учебный макет документа, страница 1 из 4."
                  : "Проверьте извлечённый текст. Он станет источником для Course AI."}
              </Notice>
              {tab === "Оригинал" ? (
                <article className="document">
                  <small>УНИСРЕДА · УЧЕБНЫЙ МАТЕРИАЛ</small>
                  <h2>{m.title}</h2>
                  {m.text.split("\n\n").map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </article>
              ) : (
                <textarea
                  className="document-editor"
                  aria-label="Текст материала"
                  value={m.text}
                  onChange={(e) =>
                    update("materials", m.id, { text: e.target.value })
                  }
                />
              )}
            </>
          )}
        </Panel>
        <div className="stack">
          <Panel title="Настройки материала">
            <Field label="Название">
              <input
                value={m.title}
                onChange={(e) =>
                  update("materials", m.id, { title: e.target.value })
                }
              />
            </Field>
            <Field label="Тема">
              <input
                value={m.topic}
                onChange={(e) =>
                  update("materials", m.id, { topic: e.target.value })
                }
              />
            </Field>
            <label className="check-line">
              <input
                type="checkbox"
                checked={m.student}
                onChange={(e) =>
                  update("materials", m.id, { student: e.target.checked })
                }
              />
              Доступ студентам
            </label>
            <label className="check-line">
              <input
                type="checkbox"
                checked={m.ai}
                onChange={(e) =>
                  update("materials", m.id, { ai: e.target.checked })
                }
              />
              Использовать в Course AI
            </label>
            <Notice>
              Доступы независимы. Студенты увидят материал только после
              публикации.
            </Notice>
            <Button
              className="full"
              disabled={!m.text.trim() || busy || m.status === "Ошибка"}
              onClick={() => {
                update("materials", m.id, { status: "Опубликован" });
                if (m.student) notify("S", `Новый материал: ${m.title}`, "S05");
                setToast("Материал опубликован");
              }}
            >
              Опубликовать
            </Button>
            <div className="actions">
              <Button
                variant="outline"
                onClick={() => {
                  update("materials", m.id, {
                    status: "Готов",
                    student: false,
                  });
                  setToast("Материал скрыт от студентов");
                }}
              >
                Скрыть
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  update("materials", m.id, {
                    version: m.version + 1,
                    status: "Готов",
                  });
                  setToast("Создана новая версия");
                }}
              >
                Новая версия
              </Button>
            </div>
          </Panel>
          <Panel title="На основе материала">
            <div className="stack">
              <Button variant="outline" icon="CalendarDays" to="T06">
                Создать занятие
              </Button>
              <Button variant="outline" icon="ListChecks" to="T07">
                Создать практику
              </Button>
              <Button
                variant="outline"
                icon="Languages"
                onClick={() => {
                  if (!data.translations.some((t) => t.materialId === m.id))
                    patch((d) => ({
                      translations: [
                        ...d.translations,
                        {
                          id: Date.now(),
                          materialId: m.id,
                          language: "English",
                          status: "Не заказан",
                          text: "",
                        },
                      ],
                    }));
                  go("T21");
                }}
              >
                Перевод
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  update("materials", m.id, {
                    status: "Архив",
                    student: false,
                    ai: false,
                  });
                  go("T04");
                }}
              >
                В архив
              </Button>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
function StudentMaterials() {
  const { data, patch, go } = useApp();
  const [q, setQ] = useState("");
  const [reading, setReading] = useState(false);
  const [selected, setSelected] = useState("");
  const mats = data.materials.filter(
    (m2) =>
      m2.status === "Опубликован" &&
      m2.student &&
      m2.course === data.course &&
      m2.title.toLowerCase().includes(q.toLowerCase()),
  );
  const m = mats.find((m2) => m2.id === data.materialId) || mats[0];
  const [lang, setLang] = useState("Русский");
  const translation =
    m &&
    data.translations.find(
      (t) => t.materialId === m.id && t.status === "Опубликован",
    );
  return (
    <>
      <Heading
        title="Материалы"
        subtitle={courseNames[data.course]}
        back="S03"
        action={
          <Button icon="Sparkles" variant="outline" to="S06">
            Course AI
          </Button>
        }
      />
      <div className="toolbar">
        <input
          aria-label="Поиск материала"
          placeholder="Название или тема"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      {!m ? (
        <Empty
          title="Опубликованных материалов пока нет"
          text="Преподаватель опубликует материалы для вашей группы."
        />
      ) : (
        <div className="grid-detail">
          <Panel title={m.title} action={<Badge>{m.type}</Badge>}>
            <div className="reader-toolbar">
              <span>Елена Смирнова · 20 сентября · v{m.version}</span>
              <select
                aria-label="Язык материала"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
              >
                <option>Русский</option>
                {translation && <option>English</option>}
              </select>
            </div>
            <article
              className="document"
              onMouseUp={() =>
                setSelected(window.getSelection()?.toString() || "")
              }
            >
              <small>УЧЕБНЫЙ МАТЕРИАЛ · СТРАНИЦА 1</small>
              <h2>{m.title}</h2>
              {(lang === "English" && translation ? translation.text : m.text)
                .split("\n\n")
                .map((p, i) => (
                  <p id={`fragment-${i}`} key={i}>
                    {p}
                  </p>
                ))}
            </article>
            <div className="actions">
              <Button
                icon="Sparkles"
                onClick={() => {
                  patch({ aiFragment: selected || m.text.slice(0, 200) });
                  go("S06");
                }}
              >
                Спросить Course AI по фрагменту
              </Button>
              <Button
                variant="outline"
                icon="Download"
                onClick={() => download(`${m.title}.txt`, m.text)}
              >
                Скачать текст
              </Button>
            </div>
          </Panel>
          <div className="stack">
            <Panel title="Материалы курса">
              {mats.map((x) => (
                <button
                  className={`list-row ${x.id === m.id ? "selected" : ""}`}
                  key={x.id}
                  onClick={() => {
                    patch({ materialId: x.id });
                    setLang("Русский");
                  }}
                >
                  <Icon name="FileText" />
                  <div>
                    <strong>{x.title}</strong>
                    <small>
                      {x.type} · {x.language}
                    </small>
                  </div>
                </button>
              ))}
            </Panel>
            <Panel title="Оглавление">
              <div className="stack">
                {[
                  "Статистическая гипотеза",
                  "Уровень значимости",
                  "Пример",
                  "Корреляция и причинность",
                ].map((t, i) => (
                  <a
                    key={t}
                    className="toc-link"
                    href={`#fragment-${i}`}
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(`fragment-${i}`)?.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                      });
                    }}
                  >
                    {i + 1}. {t}
                  </a>
                ))}
              </div>
            </Panel>
            <Panel title="Личные заметки">
              <textarea
                placeholder="Ваши заметки к материалу…"
                aria-label="Личные заметки"
                value={data.notes}
                onChange={(e) => patch({ notes: e.target.value })}
              />
              <small className="muted">
                Сохраняются автоматически. Видны только вам.
              </small>
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}
function LessonEditor() {
  const { data, patch, update, notify, setToast, setModal } = useApp();
  const lesson =
    data.lessons.find((l) => l.id === data.lessonId) || data.lessons[0];
  const [title, setTitle] = useState(lesson.title);
  const [goal, setGoal] = useState(lesson.goal);
  const [plan, setPlan] = useState(lesson.plan);
  const [notes, setNotes] = useState(lesson.notes);
  const [approved, setApproved] = useState(false);
  function save(status = "Черновик") {
    update("lessons", lesson.id, { title, goal, plan, notes, status });
    setToast(
      status === "Опубликовано" ? "Занятие опубликовано" : "Черновик сохранён",
    );
    if (status === "Опубликовано")
      notify("S", `Опубликовано занятие: ${title}`, "S04");
  }
  return (
    <>
      <Heading
        title="Конструктор занятия"
        subtitle={`${courseNames[data.course]} · Teacher AI`}
        back="T03"
        action={
          <Button
            icon="Plus"
            onClick={() => {
              const id = Date.now();
              patch((d) => ({
                lessonId: id,
                lessons: [
                  ...d.lessons,
                  {
                    id,
                    course: d.course,
                    title: "Новое занятие",
                    goal: "",
                    plan: "",
                    notes: "",
                    status: "Черновик",
                  },
                ],
              }));
            }}
          >
            Новое занятие
          </Button>
        }
      />
      <div className="toolbar">
        <select
          aria-label="Выбрать занятие"
          value={lesson.id}
          onChange={(e) => patch({ lessonId: Number(e.target.value) })}
        >
          {data.lessons.map((l) => (
            <option value={l.id} key={l.id}>
              {l.title} · {l.status}
            </option>
          ))}
        </select>
        <Badge>{lesson.status}</Badge>
      </div>
      <div className="grid-detail">
        <div className="stack">
          <Panel title="Подготовка с Teacher AI" icon="Sparkles">
            <Notice>
              Демонстрация генерации по опубликованному материалу курса.
            </Notice>
            <Field label="Тема занятия">
              <input
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setApproved(false);
                }}
              />
            </Field>
            <Button
              icon="Sparkles"
              onClick={() => {
                setGoal(
                  `Научиться объяснять тему «${title}» и применять понятия на примерах.`,
                );
                setPlan(
                  "Актуализация знаний — 10 минут\nТеория и источник — 20 минут\nРазбор примера — 25 минут\nПрактика — 25 минут\nРефлексия — 10 минут",
                );
                setApproved(false);
                setToast("Демо-черновик подготовлен. Проверьте содержание.");
              }}
            >
              Подготовить черновик
            </Button>
          </Panel>
          <Panel title="Содержание занятия">
            <Field label="Цель и ожидаемые результаты">
              <textarea
                value={goal}
                onChange={(e) => {
                  setGoal(e.target.value);
                  setApproved(false);
                }}
              />
            </Field>
            <Field label="План и тайминг">
              <textarea
                className="tall"
                value={plan}
                onChange={(e) => {
                  setPlan(e.target.value);
                  setApproved(false);
                }}
              />
            </Field>
            <div className="actions">
              <Button
                variant="outline"
                icon="RotateCcw"
                onClick={() => {
                  setPlan(
                    "Вопрос для обсуждения — 10 минут\nКейс: две выборки — 20 минут\nОбъяснение метода — 25 минут\nРабота в парах — 25 минут\nМини-квиз — 10 минут",
                  );
                  setApproved(false);
                }}
              >
                Другой вариант плана
              </Button>
              <Button
                variant="ghost"
                icon="Trash2"
                onClick={() => {
                  setPlan("");
                  setApproved(false);
                }}
              >
                Очистить план
              </Button>
            </div>
            <Field label="Методические заметки (только преподавателю)">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </Field>
          </Panel>
        </div>
        <div className="stack">
          <Panel title="Материалы и практика">
            <Button variant="outline" icon="FileText" to="T05">
              Посмотреть источник
            </Button>
            <p>Проверка статистических гипотез · v1</p>
            <Button variant="outline" icon="ListChecks" to="T07">
              Подготовить практику
            </Button>
          </Panel>
          <Panel title="Публикация">
            <p>
              Студенты увидят цели, план и материалы. Методические заметки
              останутся приватными.
            </p>
            <div className="stack">
              <Button variant="outline" onClick={() => save()}>
                Сохранить черновик
              </Button>
              <Button
                variant="outline"
                icon="Eye"
                onClick={() =>
                  setModal({
                    title: "Предпросмотр глазами студента",
                    body: (
                      <>
                        <h2>{title}</h2>
                        <p>{goal}</p>
                        <pre className="prose">{plan}</pre>
                        <Badge>Материал: Проверка статистических гипотез</Badge>
                      </>
                    ),
                  })
                }
              >
                Предпросмотр
              </Button>
              <label className="check-line">
                <input
                  type="checkbox"
                  checked={approved}
                  onChange={(e) => setApproved(e.target.checked)}
                />
                Содержание проверено и утверждено
              </label>
              <Button
                disabled={
                  !approved || !title.trim() || !goal.trim() || !plan.trim()
                }
                onClick={() => save("Опубликовано")}
              >
                Опубликовать занятие
              </Button>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
function StudentLesson() {
  const { data, go, patch } = useApp();
  const [tab, setTab] = useState("План");
  const available = data.lessons.filter(
    (l) => l.course === data.course && l.status === "Опубликовано",
  );
  const l = available.find((l) => l.id === data.lessonId) || available[0];
  return (
    <>
      <Heading
        title={l?.title || "Занятия"}
        subtitle={courseNames[data.course]}
        back="S03"
        action={
          <Button to="S08" icon="Play">
            Практика
          </Button>
        }
      />
      {available.length > 1 && (
        <div className="toolbar">
          <select
            aria-label="Выбрать занятие"
            value={l.id}
            onChange={(e) => patch({ lessonId: Number(e.target.value) })}
          >
            {available.map((x) => (
              <option key={x.id} value={x.id}>
                {x.title}
              </option>
            ))}
          </select>
        </div>
      )}
      {!l ? (
        <Empty
          title="Занятие ещё не опубликовано"
          text="Оно появится здесь после публикации преподавателем."
        />
      ) : (
        <div className="grid-detail">
          <Panel>
            <Badge>21 сентября · 14:30–16:00 МСК</Badge>
            <h2 className="mt">Что вы узнаете</h2>
            <p>{l.goal}</p>
            <Tabs
              items={["План", "Вопросы", "Глоссарий", "Запись и транскрипт"]}
              value={tab}
              onChange={setTab}
            />
            {tab === "План" ? (
              <pre className="prose lesson-plan">{l.plan}</pre>
            ) : tab === "Вопросы" ? (
              <ol className="outline-list">
                <li>Чем H₀ отличается от H₁?</li>
                <li>Когда результат статистически значим?</li>
                <li>Можно ли делать причинные выводы по корреляции?</li>
              </ol>
            ) : tab === "Глоссарий" ? (
              <dl className="glossary">
                <dt>Нулевая гипотеза</dt>
                <dd>Исходное предположение об отсутствии эффекта.</dd>
                <dt>p-value</dt>
                <dd>
                  Вероятность получить столь же или более экстремальные данные
                  при выполнении H₀.
                </dd>
                <dt>Уровень значимости</dt>
                <dd>Заранее выбранный порог для решения об отклонении H₀.</dd>
              </dl>
            ) : (
              <>
                <Notice>
                  Демонстрационный транскрипт. Видеозапись в прототип не
                  подключена.
                </Notice>
                <p>
                  <b>00:00</b> Сегодня обсудим, как проверяют гипотезы.
                </p>
                <p>
                  <b>02:30</b> Сначала формулируем нулевую и альтернативную
                  гипотезы.
                </p>
                <p>
                  <b>05:10</b> Затем сравниваем p-value с уровнем значимости.
                </p>
              </>
            )}
          </Panel>
          <div className="stack">
            <Panel title="Материалы">
              <Button variant="outline" icon="FileText" to="S05">
                Проверка статистических гипотез
              </Button>
            </Panel>
            <Panel title="После занятия">
              <p>Проверьте понимание и разберите типичные ошибки.</p>
              <Button className="full" to="S08">
                Перейти к практике
              </Button>
            </Panel>
            <Panel title="Есть вопрос?" icon="Sparkles">
              <p>Course AI объяснит понятие и покажет источник.</p>
              <Button variant="soft" to="S06">
                Спросить Course AI
              </Button>
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}
function PracticeEditor() {
  const { data, patch, notify, setToast, setModal, go } = useApp();
  const [title, setTitle] = useState("Корреляция и причинность: дотренировка");
  const [kind, setKind] = useState("Квиз");
  const [policy, setPolicy] = useState(data.policy);
  const [preview, setPreview] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [duration, setDuration] = useState(10);
  const [difficulty, setDifficulty] = useState("Средняя");
  return (
    <>
      <Heading
        title="Конструктор практики"
        subtitle="Teacher AI → проверка преподавателя → публикация"
        back="T03"
      />
      <div className="grid-detail">
        <Panel title="Параметры пакета">
          <Field label="Название">
            <input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setPreview(false);
              }}
            />
          </Field>
          <div className="form-grid">
            <Field label="Формат">
              <select
                value={kind}
                onChange={(e) => {
                  setKind(e.target.value);
                  setPreview(false);
                }}
              >
                {practiceKinds.map(([k]) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </Field>
            <Field label="Сложность">
              <select
                value={difficulty}
                onChange={(e) => {
                  setDifficulty(e.target.value);
                  setPreview(false);
                }}
              >
                {["Базовая", "Средняя", "Высокая"].map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </Field>
            <Field label="Время, минут">
              <input
                type="number"
                min="1"
                max="90"
                value={duration}
                onChange={(e) => setDuration(+e.target.value)}
              />
            </Field>
            <Field label="AI-политика">
              <select
                value={policy}
                onChange={(e) => {
                  setPolicy(e.target.value);
                  setPreview(false);
                }}
              >
                {Object.keys(policies).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </Field>
          </div>
          <label className="check-line">
            <input type="checkbox" defaultChecked />
            Обязательная практика для ЭК-21
          </label>
          <Button
            icon="Sparkles"
            onClick={() => {
              setGenerated(true);
              setPreview(false);
              setToast("Демо-пакет подготовлен из материалов курса");
            }}
          >
            Создать пакет практики
          </Button>
          {generated && (
            <div className="generated-preview">
              <Badge>AI-черновик · {difficulty}</Badge>
              <h3>{title}</h3>
              <p>1. Доказывает ли корреляция причинную связь?</p>
              <p>2. Какая переменная могла повлиять на оба показателя?</p>
              <p>3. Как проверить альтернативное объяснение?</p>
              <small>Источник: Проверка статистических гипотез, раздел 4</small>
            </div>
          )}
        </Panel>
        <div className="stack">
          <Panel title="Предпросмотр и публикация">
            <Notice>
              Перед публикацией обязателен предпросмотр глазами студента.
            </Notice>
            <div className="stack">
              <Button
                variant="outline"
                icon="Eye"
                disabled={!generated}
                onClick={() => {
                  setPreview(true);
                  setModal({
                    title: "Глазами студента",
                    body: (
                      <>
                        <Badge>
                          {kind} · {duration} минут · {policy}
                        </Badge>
                        <h2>{title}</h2>
                        <p>Доказывает ли корреляция причинную связь?</p>
                        <p>
                          А. Да, всегда
                          <br />
                          Б. Нет, нужен дизайн исследования
                          <br />
                          В. Только при высокой корреляции
                        </p>
                        <Notice>
                          Обратная связь после ответа: корреляция описывает
                          связь, но сама по себе не объясняет её причину.
                        </Notice>
                      </>
                    ),
                  });
                }}
              >
                Предпросмотр
              </Button>
              <Button
                disabled={
                  !generated || !preview || !title.trim() || duration < 1
                }
                onClick={() => {
                  patch((d) => ({
                    practices: [
                      ...d.practices,
                      {
                        id: Date.now(),
                        course: d.course,
                        title,
                        kind,
                        policy,
                        status: "Опубликовано",
                        duration,
                        difficulty,
                      },
                    ],
                    retraining: true,
                  }));
                  notify("S", `Назначена практика: ${title}`, "S08");
                  setToast("Практика опубликована и назначена группе");
                  go("T03");
                }}
              >
                Опубликовать практику
              </Button>
              <Button
                variant="ghost"
                disabled={!generated}
                onClick={() => {
                  patch((d) => ({
                    practices: [
                      ...d.practices,
                      {
                        id: Date.now(),
                        course: d.course,
                        title,
                        kind,
                        policy,
                        status: "Черновик",
                        duration,
                        difficulty,
                      },
                    ],
                  }));
                  setToast("Черновик сохранён");
                }}
              >
                Сохранить черновик
              </Button>
            </div>
          </Panel>
          <Panel title="Ранее созданные пакеты">
            {data.practices.map((p) => (
              <div className="list-row" key={p.id}>
                <div>
                  <strong>{p.title}</strong>
                  <small>
                    {p.kind} · {p.policy}
                  </small>
                </div>
                <Badge>{p.status}</Badge>
              </div>
            ))}
          </Panel>
        </div>
      </div>
    </>
  );
}
function PolicySettings() {
  const { data, patch, notify, setToast } = useApp();
  const [scope, setScope] = useState("Курс");
  const key =
    scope === "Курс"
      ? "course"
      : scope === "Задание"
        ? "assignment"
        : "practice";
  const p =
    key === "course" ? data.policy : data.policyOverrides[key] || data.policy;
  const [advanced, setAdvanced] = useState(false);
  const rules = policies[p];
  return (
    <>
      <Heading
        title="AI-политики"
        subtitle="Курс → практика / задание → конкретная активность"
        back="T03"
      />
      <div className="grid-detail">
        <Panel title="Область действия">
          <Tabs
            items={["Курс", "Практика", "Задание"]}
            value={scope}
            onChange={setScope}
          />
          <p>
            {scope === "Курс"
              ? "Базовые правила для материалов и учебной помощи."
              : "По умолчанию действует политика курса. Для задания сохраняется собственное ограничение на проверку шагов."}
          </p>
          <div className="policy-cards">
            {Object.keys(policies).map((name) => (
              <button
                className={p === name ? "selected" : ""}
                key={name}
                onClick={() => {
                  if (key === "course") patch({ policy: name });
                  else
                    patch((d) => ({
                      policyOverrides: { ...d.policyOverrides, [key]: name },
                      ...(key === "assignment"
                        ? {
                            assignments: d.assignments.map((a) =>
                              a.id === d.assignmentId
                                ? { ...a, policy: name }
                                : a,
                            ),
                          }
                        : {}),
                    }));
                  notify("S", `Изменена AI-политика: ${name}`, "S06");
                  setToast("Политика сохранена");
                }}
              >
                <Icon name={name === "Экзамен" ? "Lock" : "ShieldCheck"} />
                <strong>{name}</strong>
                <small>
                  {name === "Свободный"
                    ? "Объяснения, подсказки и ответы"
                    : name === "Учебный"
                      ? "Помощь без готового ответа"
                      : name === "Задание"
                        ? "Только проверка своего шага"
                        : "AI-помощь отключена"}
                </small>
                {p === name && <Icon name="CircleCheck" />}
              </button>
            ))}
          </div>
          <Button variant="ghost" onClick={() => setAdvanced(!advanced)}>
            {advanced ? "Скрыть подробности" : "Расширенные настройки"}
          </Button>
          {advanced && (
            <Table heads={["Действие", "Доступ"]}>
              {[
                ["explain", "Объяснение"],
                ["hint", "Подсказка"],
                ["step", "Проверка шага"],
                ["answer", "Готовый ответ"],
              ].map(([k, n]) => (
                <tr key={k}>
                  <td>{n}</td>
                  <td>
                    <Badge tone={rules[k] ? "green" : "orange"}>
                      {rules[k] ? "Разрешено" : "Запрещено"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </Panel>
        <Panel title="Как это работает">
          <Notice>Итоговую оценку всегда принимает преподаватель.</Notice>
          <p>
            Студент видит правила до начала работы. Course AI ограничивает
            помощь в контексте выбранной активности.
          </p>
          <p>
            AI Passport фиксирует тип обращения, источник и соблюдение политики.
            Личный чат не передаётся преподавателю.
          </p>
          <Button variant="outline" to="T12">
            Посмотреть AI Passport
          </Button>
        </Panel>
      </div>
    </>
  );
}
function Translations() {
  const { data, update, setToast, notify, patch } = useApp();
  const [id, setId] = useState(data.translations[0]?.id);
  const t = data.translations.find((t2) => t2.id === id);
  const m = t && data.materials.find((m2) => m2.id === t.materialId);
  return (
    <>
      <Heading
        title="Переводы"
        subtitle="AI-перевод → проверка → утверждение → публикация"
        back="T04"
      />
      <div className="translation-layout">
        <Panel title="Очередь">
          {data.translations.map((t2) => (
            <button
              className={`list-row ${id === t2.id ? "selected" : ""}`}
              key={t2.id}
              onClick={() => setId(t2.id)}
            >
              <Icon name="Languages" />
              <div>
                <strong>
                  {data.materials.find((m2) => m2.id === t2.materialId)?.title}
                </strong>
                <small>{t2.language}</small>
                <Badge>{t2.status}</Badge>
              </div>
            </button>
          ))}
        </Panel>
        {t ? (
          <Panel title={m?.title} action={<Badge>{t.status}</Badge>}>
            <div className="grid-two">
              <div>
                <h3>Оригинал · Русский</h3>
                <article className="prose translation-source">
                  {m?.text}
                </article>
              </div>
              <div>
                <h3>{t.language}</h3>
                <textarea
                  className="translation-text"
                  aria-label="Текст перевода"
                  value={t.text}
                  onChange={(e) =>
                    update("translations", t.id, {
                      text: e.target.value,
                      status: "На проверке",
                    })
                  }
                />
              </div>
            </div>
            <div className="actions">
              <Button
                variant="outline"
                disabled={t.status === "Генерируется"}
                icon="Sparkles"
                onClick={() => {
                  update("translations", t.id, { status: "Генерируется" });
                  setTimeout(() => {
                    update("translations", t.id, {
                      status: "На проверке",
                      text: "A statistical hypothesis is an assumption about a population. When p < α, reject the null hypothesis. Correlation alone does not establish causality.",
                    });
                    setToast("Демо-перевод готов. Требуется проверка.");
                  }, 900);
                }}
              >
                Сгенерировать перевод
              </Button>
              <Button
                variant="outline"
                disabled={!t.text.trim() || t.status !== "На проверке"}
                onClick={() =>
                  update("translations", t.id, { status: "Утвержден" })
                }
              >
                Утвердить
              </Button>
              <Button
                disabled={t.status !== "Утвержден"}
                onClick={() => {
                  update("translations", t.id, { status: "Опубликован" });
                  notify("S", `Опубликован перевод: ${m.title}`, "S05", {
                    materialId: m.id,
                    course: m.course,
                  });
                  setToast("Перевод опубликован");
                }}
              >
                Опубликовать
              </Button>
            </div>
            {t.status !== "Опубликован" && (
              <Notice tone="orange">
                AI-перевод, черновик. До проверки и публикации студентам
                недоступен.
              </Notice>
            )}
          </Panel>
        ) : (
          <Empty title="Переводов пока нет" />
        )}
      </div>
    </>
  );
}
export {
  CourseWorkspace,
  Courses,
  KnowledgeBase,
  LessonEditor,
  MaterialEditor,
  PolicySettings,
  PracticeEditor,
  StudentLesson,
  StudentMaterials,
  Translations,
};
