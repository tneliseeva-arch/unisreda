import React, { useState } from "react";
import { useApp, download } from "./state";
import { courseNames, policies, students } from "./data";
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
import { CourseAI } from "./learning";
function TeacherAssignments() {
  const { data, patch, update, setToast, notify, setModal } = useApp();
  const [creating, setCreating] = useState(false);
  const [filter, setFilter] = useState("Все");
  const [form, setForm] = useState({
    title: "",
    description: "",
    deadline: "2026-09-25T23:59",
    points: 20,
    attempts: 2,
    format: "Текстовый ответ",
    materialAttached: true,
    policy: "Задание",
    rubric:
      "Гипотеза — 5 баллов\nМетод — 5 баллов\nВывод — 7 баллов\nОграничения — 3 балла",
  });
  const [step, setStep] = useState(0);
  const steps = [
    "Условие",
    "Материалы",
    "Срок и формат",
    "Критерии и AI",
    "Публикация",
  ];
  function create(status) {
    const id = Date.now();
    patch((d) => ({
      assignments: [
        ...d.assignments,
        {
          ...form,
          id,
          course: d.course,
          status,
          studentStatus: "К выполнению",
        },
      ],
    }));
    if (status === "Опубликовано")
      notify("S", `Новое задание: ${form.title}`, "S15", { assignmentId: id });
    setCreating(false);
    setStep(0);
    setToast(
      status === "Опубликовано"
        ? "Задание опубликовано"
        : "Черновик задания сохранён",
    );
  }
  return (
    <>
      <Heading
        title={creating ? "Новое задание" : "Задания"}
        subtitle={courseNames[data.course]}
        back="T03"
        action={
          !creating && (
            <Button icon="Plus" onClick={() => setCreating(true)}>
              Создать задание
            </Button>
          )
        }
      />
      {creating ? (
        <div className="grid-detail">
          <Panel>
            <div className="steps">
              {steps.map((s, i) => (
                <span
                  className={step === i ? "current" : step > i ? "done" : ""}
                  key={s}
                >
                  {i + 1}. {s}
                </span>
              ))}
            </div>
            {step === 0 ? (
              <>
                <Field label="Название">
                  <input
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                  />
                </Field>
                <Field label="Условие">
                  <textarea
                    className="tall"
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                  />
                </Field>
              </>
            ) : step === 1 ? (
              <>
                <h3>Материалы задания</h3>
                <label className="check-line">
                  <input type="checkbox" checked={form.materialAttached} onChange={e=>setForm({...form,materialAttached:e.target.checked})}/>
                  Проверка статистических гипотез · PDF
                </label>
                <p className="muted">
                  Источник будет доступен студенту вместе с заданием.
                </p>
              </>
            ) : step === 2 ? (
              <div className="form-grid">
                <Field label="Дедлайн (МСК)">
                  <input
                    type="datetime-local"
                    value={form.deadline}
                    onChange={(e) =>
                      setForm({ ...form, deadline: e.target.value })
                    }
                  />
                </Field>
                <Field label="Формат ответа">
                  <select
                    value={form.format}
                    onChange={(e) =>
                      setForm({ ...form, format: e.target.value })
                    }
                  >
                    <option>Текстовый ответ</option>
                    <option>Текст и файл</option>
                  </select>
                </Field>
                <Field label="Попытки">
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={form.attempts}
                    onChange={(e) =>
                      setForm({ ...form, attempts: +e.target.value })
                    }
                  />
                </Field>
              </div>
            ) : step === 3 ? (
              <>
                <Field label="Рубрика">
                  <textarea
                    value={form.rubric}
                    onChange={(e) =>
                      setForm({ ...form, rubric: e.target.value })
                    }
                  />
                </Field>
                <div className="form-grid">
                  <Field label="Максимум баллов">
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={form.points}
                      onChange={(e) =>
                        setForm({ ...form, points: +e.target.value })
                      }
                    />
                  </Field>
                  <Field label="AI-политика">
                    <select
                      value={form.policy}
                      onChange={(e) =>
                        setForm({ ...form, policy: e.target.value })
                      }
                    >
                      {Object.keys(policies).map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </Field>
                </div>
              </>
            ) : (
              <>
                <Badge>{form.policy}</Badge>
                <h2 className="mt">{form.title}</h2>
                <p>{form.description}</p>
                <pre className="prose">{form.rubric}</pre>
                <p>
                  До {form.deadline.replace("T", " ")} · {form.points} баллов ·
                  ЭК-21
                </p>
                <Notice>
                  После публикации задание появится у студентов группы.
                </Notice>
              </>
            )}
            <div className="actions">
              {step > 0 && (
                <Button variant="outline" onClick={() => setStep(step - 1)}>
                  Назад
                </Button>
              )}
              {step < 4 ? (
                <Button
                  disabled={
                    (step === 0 &&
                      (!form.title.trim() || !form.description.trim())) ||
                    (step === 2 && !form.deadline) ||
                    (step === 3 && (!form.rubric.trim() || form.points < 1))
                  }
                  onClick={() => setStep(step + 1)}
                >
                  Далее
                </Button>
              ) : (
                <Button onClick={() => create("Опубликовано")}>
                  Опубликовать задание
                </Button>
              )}
              <Button variant="ghost" onClick={() => setCreating(false)}>
                Отмена
              </Button>
            </div>
          </Panel>
          <Panel title="Черновик">
            <p>
              Заполните условие, критерии и правила AI-помощи. До публикации
              студенты не увидят задание.
            </p>
            <Button
              variant="outline"
              disabled={!form.title.trim()}
              onClick={() => create("Черновик")}
            >
              Сохранить черновик
            </Button>
          </Panel>
        </div>
      ) : (
        <>
          <div className="toolbar">
            <Tabs
              items={["Все", "Опубликовано", "Черновик"]}
              value={filter}
              onChange={setFilter}
            />
          </div>
          <Panel>
            <Table
              heads={[
                "Задание",
                "Группа / срок",
                "Сдачи",
                "AI-политика",
                "Статус",
                "Действия",
              ]}
            >
              {data.assignments
                .filter((a) => filter === "Все" || a.status === filter)
                .map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong>{a.title}</strong>
                      <small>{courseNames[a.course]}</small>
                    </td>
                    <td>
                      ЭК-21<small>{a.deadline.replace("T", " ")}</small>
                    </td>
                    <td>
                      {
                        data.submissions.filter((s) => s.assignmentId === a.id)
                          .length
                      }{" "}
                      / 24
                    </td>
                    <td>
                      <Badge>{a.policy}</Badge>
                    </td>
                    <td>
                      <Badge>{a.status}</Badge>
                    </td>
                    <td>
                      <div className="actions compact">
                        <Button
                          variant="outline"
                          onClick={() =>
                            setModal({
                              title: a.title,
                              body: (
                                <>
                                  <p>{a.description}</p>
                                  <pre className="prose">{a.rubric}</pre>
                                  <Badge>AI: {a.policy}</Badge>
                                  <div className="actions">
                                    <Button
                                      onClick={() => {
                                        update("assignments", a.id, {
                                          status:
                                            a.status === "Черновик"
                                              ? "Опубликовано"
                                              : "Черновик",
                                        });
                                        if (a.status === "Черновик")
                                          notify(
                                            "S",
                                            `Новое задание: ${a.title}`,
                                            "S15",
                                          );
                                        setModal(null);
                                      }}
                                    >
                                      {a.status === "Черновик"
                                        ? "Опубликовать"
                                        : "Снять с публикации"}
                                    </Button>
                                  </div>
                                </>
                              ),
                            })
                          }
                        >
                          Открыть
                        </Button>
                        <Button variant="ghost" to="T10">
                          Проверить
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
            </Table>
          </Panel>
        </>
      )}
    </>
  );
}
function StudentAssignments() {
  const { data, go } = useApp();
  const [status, setStatus] = useState("Все");
  const list = data.assignments.filter(
    (a) =>
      a.status === "Опубликовано" &&
      (status === "Все" || a.studentStatus === status),
  );
  return (
    <>
      <Heading
        title="Задания"
        subtitle="Условия, критерии и разрешённая AI-помощь — до начала работы"
      />
      <Tabs
        items={[
          "Все",
          "К выполнению",
          "В работе",
          "Отправлено",
          "Проверено",
          "Доработка",
        ]}
        value={status}
        onChange={setStatus}
      />
      <div className="grid-two">
        {list.map((a) => (
          <Panel
            key={a.id}
            action={<Badge>{a.studentStatus}</Badge>}
            title={a.title}
          >
            <p>{courseNames[a.course]}</p>
            <p className="icon-line">
              <Icon name="Clock" size={17} />
              До {a.deadline.replace("T", " ")} МСК
            </p>
            <div className="row spread">
              <Badge>AI: {a.policy}</Badge>
              <strong>{a.points} баллов</strong>
            </div>
            <p>{a.description}</p>
            <Button
              onClick={() =>
                go("S16", { assignmentId: a.id, course: a.course })
              }
            >
              Открыть задание
            </Button>
          </Panel>
        ))}
      </div>
      {!list.length && (
        <Empty
          title="В этом статусе заданий нет"
          text="Выберите другую вкладку."
        />
      )}
    </>
  );
}
function AssignmentDetail() {
  const { data, go } = useApp();
  const a =
    data.assignments.find((a2) => a2.id === data.assignmentId) ||
    data.assignments[0];
  const s = data.submissions
    .filter((s2) => s2.assignmentId === a.id && s2.studentId === 0)
    .at(-1);
  if (a.status !== "Опубликовано")
    return (
      <Empty
        title="Задание не опубликовано"
        text="Вернитесь к списку доступных заданий."
        action={<Button to="S15">Задания</Button>}
      />
    );
  return (
    <>
      <Heading
        title={a.title}
        subtitle={courseNames[a.course]}
        back="S15"
        action={<Badge>{a.studentStatus}</Badge>}
      />
      <div className="grid-detail">
        <Panel title="Условие">
          <p className="prose">{a.description}</p>
          <h3>Материалы</h3>
          {a.materialAttached!==false&&<Button variant="outline" icon="FileText" to="S05">
            Проверка статистических гипотез
          </Button>}
          <h3 className="mt">Критерии оценки</h3>
          <pre className="prose">{a.rubric}</pre>
          {s?.status === "Проверено" && (
            <Notice tone="green">
              <strong>
                Результат: {s.grade} / {a.points}
              </strong>
              <p>{s.comment || "Работа принята преподавателем."}</p>
            </Notice>
          )}
          {s?.status === "Доработка" && (
            <Notice tone="orange">
              <strong>Требуется доработка</strong>
              <p>{s.comment}</p>
            </Notice>
          )}
        </Panel>
        <Panel title="Перед началом">
          <p className="icon-line">
            <Icon name="Clock" />
            До {a.deadline.replace("T", " ")} МСК
          </p>
          <Badge>AI-политика: {a.policy}</Badge>
          <p>
            {a.policy === "Задание"
              ? "Разрешена проверка собственного шага. Готовые ответы и генерация решения запрещены."
              : a.policy === "Экзамен"
                ? "AI-помощь отключена."
                : "Доступная помощь определяется политикой задания."}
          </p>
          <p>
            К работе приложится краткий AI Passport. Личный чат не передаётся.
          </p>
          <Button
            className="full"
            disabled={a.studentStatus === "Отправлено"}
            onClick={() => go("S17")}
          >
            {a.studentStatus === "Проверено"
              ? "Посмотреть свою работу"
              : a.studentStatus === "Доработка"
                ? "Доработать"
                : a.studentStatus === "В работе"
                  ? "Продолжить"
                  : "Начать выполнение"}
          </Button>
          {a.studentStatus === "Отправлено" && (
            <p className="muted">Работа в очереди проверки.</p>
          )}
          <Button className="full mt" variant="outline" to="S19">
            AI Passport
          </Button>
        </Panel>
      </div>
    </>
  );
}
function AssignmentWork() {
  const { data, patch, update, go } = useApp();
  const a =
    data.assignments.find((a2) => a2.id === data.assignmentId) ||
    data.assignments[0];
  const work = data.works?.[a.id] ?? (a.id === 1 ? data.work : "");
  const locked = ["Отправлено", "Проверено"].includes(a.studentStatus);
  function save(value) {
    patch((d) => ({ works: { ...d.works, [a.id]: value } }));
    if (a.studentStatus !== "В работе")
      update("assignments", a.id, { studentStatus: "В работе" });
  }
  return (
    <>
      <Heading
        title={a.title}
        subtitle="Рабочая область · черновик сохраняется автоматически"
        back="S16"
        action={<Badge>{locked ? a.studentStatus : "Личный черновик"}</Badge>}
      />
      <div className="work-layout">
        <Panel title="Ваше решение">
          <p>{a.description}</p>
          <Field label="Текст работы">
            <textarea
              className="work-editor"
              readOnly={locked}
              aria-label="Текст работы"
              value={work}
              onChange={(e) => save(e.target.value)}
              placeholder="Сформулируйте гипотезы, покажите шаги и объясните вывод…"
            />
          </Field>
          <div className="row spread">
            <small className="muted">
              {work.length} символов ·{" "}
              {locked ? "Отправленная версия" : "Сохранено в браузере"}
            </small>
            <Button disabled={!work.trim() || locked} onClick={() => go("S18")}>
              Перейти к сдаче
            </Button>
          </div>
        </Panel>
        <CourseAI assignment />
      </div>
    </>
  );
}
function Submission() {
  const { data, patch, notify, go } = useApp();
  const a =
    data.assignments.find((a2) => a2.id === data.assignmentId) ||
    data.assignments[0];
  const work = data.works?.[a.id] ?? (a.id === 1 ? data.work : "");
  const [self, setSelf] = useState(data.selfReviews?.[a.id] || "");
  const [confirmed, setConfirmed] = useState(false);
  const passport = data.passport.filter((p) => p.assignmentId === a.id);
  const locked = ["Отправлено", "Проверено"].includes(a.studentStatus);
  function submit() {
    if (locked || !work.trim() || !confirmed) return;
    const id = Date.now();
    patch((d) => ({
      submissions: [
        ...d.submissions,
        {
          id,
          studentId: 0,
          name: "Александр Морозов",
          region: "Москва",
          assignmentId: a.id,
          status: "На проверке",
          work,
          selfReview: self,
          passport,
          policy: a.policy,
          comment: "",
          grade: null,
        },
      ],
      assignments: d.assignments.map((x) =>
        x.id === a.id ? { ...x, studentStatus: "Отправлено" } : x,
      ),
      selfReviews: { ...d.selfReviews, [a.id]: self },
    }));
    notify("T", `Александр Морозов сдал работу «${a.title}»`, "T10");
    go("S16");
  }
  return (
    <>
      <Heading title="Сдача работы" subtitle={a.title} back="S17" />
      <div className="grid-detail">
        <Panel title="Проверьте перед отправкой">
          <pre className="prose submitted-work">
            {work || "Черновик пока пуст. Вернитесь к выполнению задания."}
          </pre>
          <Field label="Самооценка">
            <textarea
              value={self}
              onChange={(e) => setSelf(e.target.value)}
              placeholder="Что получилось? Что потребовало помощи?"
            />
          </Field>
          <label className="check-line">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
            />
            Я проверил(а) работу и AI Passport
          </label>
          <Button
            disabled={!work.trim() || !confirmed || locked}
            icon="Send"
            onClick={submit}
          >
            Сдать работу
          </Button>
        </Panel>
        <Panel title="Краткий AI Passport" icon="ShieldCheck">
          <Badge>Политика: {a.policy}</Badge>
          <p>Обращений: {passport.length}</p>
          <p>Разрешённой помощи: {passport.filter((p) => p.allowed).length}</p>
          <p>
            Заблокированных запросов:{" "}
            {passport.filter((p) => !p.allowed).length}
          </p>
          <Notice>
            Преподаватель получит работу, самооценку и журнал типов помощи.
            Полный личный AI-чат не передаётся.
          </Notice>
          <Button variant="outline" to="S19">
            Открыть Passport
          </Button>
        </Panel>
      </div>
    </>
  );
}
function Passport() {
  const { data, role, go } = useApp();
  const [detail, setDetail] = useState(false);
  const teacher = role === "T";
  const s =
    data.submissions.find((s2) => s2.id === data.submissionId) ||
    data.submissions[0];
  const a =
    data.assignments.find(
      (a2) => a2.id === (teacher ? s?.assignmentId : data.assignmentId),
    ) || data.assignments[0];
  const entries = teacher
    ? s?.passport || []
    : data.passport.filter((p) => p.assignmentId === a.id);
  return (
    <>
      <Heading
        title="AI Passport"
        subtitle={`${a.title} · ${teacher ? s?.name : "Александр Морозов"}`}
        back={teacher ? "T11" : "S16"}
        action={
          <Button
            variant="outline"
            icon="Download"
            onClick={() =>
              download(
                "AI-Passport.json",
                JSON.stringify(
                  {
                    work: a.title,
                    policy: teacher ? s.policy : a.policy,
                    help: entries,
                  },
                  null,
                  2,
                ),
                "application/json",
              )
            }
          >
            Экспорт
          </Button>
        }
      />
      <div className="stats">
        <Stat value={entries.length} label="обращений к AI" icon="Sparkles" />
        <Stat
          value={entries.filter((e) => e.allowed).length}
          label="разрешённых действий"
          icon="CircleCheck"
        />
        <Stat
          value={entries.filter((e) => !e.allowed).length}
          label="запросов заблокировано"
          icon="Lock"
        />
      </div>
      <Panel title="Прозрачность учебной помощи">
        <Badge>Политика: {teacher ? s.policy : a.policy}</Badge>
        <p>
          Passport фиксирует использование разрешённой помощи. Заблокированный
          запрос сам по себе не доказывает нарушение.
        </p>
        <Notice>
          Журнал содержит тип действия и источник. Персональные сообщения и
          личные заметки сюда не включаются.
        </Notice>
        <Button variant="outline" onClick={() => setDetail(!detail)}>
          {detail ? "Скрыть журнал" : "Раскрыть подробный журнал"}
        </Button>
        {detail && (
          <Table heads={["Действие", "Источник", "Статус"]}>
            {entries.map((e, i) => (
              <tr key={i}>
                <td>{e.action}</td>
                <td>{e.source}</td>
                <td>
                  <Badge tone={e.allowed ? "green" : "orange"}>
                    {e.allowed ? "Разрешено" : "Заблокировано"}
                  </Badge>
                </td>
              </tr>
            ))}
          </Table>
        )}
        {detail && !entries.length && (
          <Empty
            title="AI-помощь не использовалась"
            text="Для этой работы пока нет записей."
          />
        )}
        {teacher && (
          <>
            <h3 className="mt">Самооценка студента</h3>
            <p>{s.selfReview || "Не указана"}</p>
          </>
        )}
      </Panel>
    </>
  );
}
function ReviewQueue() {
  const { data, go } = useApp();
  const [status, setStatus] = useState("На проверке");
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("Все регионы");
  const list = data.submissions.filter(
    (s) =>
      (status === "Все" || s.status === status) &&
      s.name.toLowerCase().includes(q.toLowerCase()) &&
      (region === "Все регионы" || s.region === region),
  );
  return (
    <>
      <Heading
        title="Очередь проверки"
        subtitle="AI готовит рекомендации. Итоговое решение принимаете вы."
      />
      <div className="toolbar">
        <input
          aria-label="Поиск студента"
          placeholder="Поиск по студенту"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          aria-label="Статус проверки"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {["На проверке", "Проверено", "Доработка", "Все"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Регион сдачи"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
        >
          {[
            "Все регионы",
            "Москва",
            "Казань",
            "Екатеринбург",
            "Новосибирск",
            "Владивосток",
          ].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <Badge>{list.length} работ</Badge>
      </div>
      <Panel>
        <Table
          heads={[
            "Студент",
            "Работа",
            "Регион",
            "Статус",
            "AI Review",
            "Passport",
            "",
          ]}
        >
          {list.map((s) => (
            <tr key={s.id}>
              <td>
                <strong>{s.name}</strong>
                <small>ЭК-21 · 21 сентября</small>
              </td>
              <td>
                {data.assignments.find((a) => a.id === s.assignmentId)?.title}
              </td>
              <td>{s.region}</td>
              <td>
                <Badge>{s.status}</Badge>
              </td>
              <td>
                <Badge tone="blue">Черновик готов</Badge>
              </td>
              <td>{s.passport.length} обращ.</td>
              <td>
                <Button
                  variant="outline"
                  onClick={() =>
                    go("T11", {
                      submissionId: s.id,
                      assignmentId: s.assignmentId,
                    })
                  }
                >
                  Проверить
                </Button>
              </td>
            </tr>
          ))}
        </Table>
        {!list.length && (
          <Empty
            title="Работ с такими условиями нет"
            text="Измените фильтры или сдайте работу из кабинета студента."
          />
        )}
      </Panel>
    </>
  );
}
function ReviewWork() {
  const { data, patch, update, notify, go, setToast } = useApp();
  const s =
    data.submissions.find((s2) => s2.id === data.submissionId) ||
    data.submissions[0];
  const a =
    data.assignments.find((a2) => a2.id === s?.assignmentId) ||
    data.assignments[0];
  const [comment, setComment] = useState(
    s?.comment ||
      "Гипотезы сформулированы корректно. Уточните ограничения выборки и границы обобщения результата.",
  );
  const [grade, setGrade] = useState(s?.grade ?? Math.round(a.points * 0.85));
  const [ai, setAI] = useState(true);
  const [approved, setApproved] = useState(false);
  if (!s) return <Empty title="Работ для проверки пока нет" />;
  function decide(status) {
    if (status === "Проверено" && !approved) return;
    update("submissions", s.id, {
      status,
      grade: status === "Проверено" ? Number(grade) : null,
      comment,
    });
    if (s.studentId === 0) {
      update("assignments", a.id, { studentStatus: status });
      notify(
        "S",
        status === "Проверено"
          ? `Работа «${a.title}» проверена: ${grade}/${a.points}`
          : `Работа «${a.title}» возвращена на доработку`,
        "S16",
      );
    }
    setToast(
      status === "Проверено"
        ? "Результат проверки опубликован"
        : "Работа возвращена на доработку",
    );
    go("T10");
  }
  return (
    <>
      <Heading
        title={a.title}
        subtitle={`${s.name} · ${s.region} · ЭК-21`}
        back="T10"
        action={
          <Button variant="outline" icon="ShieldCheck" to="T12">
            AI Passport
          </Button>
        }
      />
      <div className="work-layout">
        <Panel title="Работа студента" action={<Badge>{s.status}</Badge>}>
          <pre className="prose submitted-work">{s.work}</pre>
          <h3>Самооценка</h3>
          <p>{s.selfReview || "Не указана"}</p>
          <div className="soft-block">
            <strong>Рубрика задания</strong>
            <pre className="prose">{a.rubric}</pre>
          </div>
        </Panel>
        <Panel
          title="AI Review"
          icon="Sparkles"
          action={<Badge tone="gray">Демо-черновик</Badge>}
        >
          {ai ? (
            <>
              <Notice>
                Предварительный разбор. Проверьте выводы AI перед публикацией.
              </Notice>
              <div className="review-criteria">
                <p>
                  <Icon name="CircleCheck" />
                  Гипотезы сформулированы
                </p>
                <p>
                  <Icon name="CircleCheck" />
                  Метод соответствует условию
                </p>
                <p>
                  <Icon name="TriangleAlert" />
                  Ограничения требуют уточнения
                </p>
              </div>
              <Button variant="ghost" icon="FileText" to="T05">
                Источник: проверка гипотез
              </Button>
              <div className="actions">
                <Button
                  variant="outline"
                  onClick={() => {
                    setComment(
                      "Гипотезы сформулированы корректно. Уточните ограничения выборки и границы обобщения результата.",
                    );
                    setGrade(Math.round(a.points * 0.85));
                    setToast("Рекомендации перенесены в форму проверки");
                  }}
                >
                  Принять рекомендации
                </Button>
                <Button variant="ghost" onClick={() => setAI(false)}>
                  Отклонить AI Review
                </Button>
              </div>
            </>
          ) : (
            <Notice>
              Рекомендации AI отклонены. Заполните проверку самостоятельно.
            </Notice>
          )}
          <Field label="Комментарий преподавателя">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </Field>
          <Field label={`Итоговая оценка (0–${a.points})`}>
            <input
              type="number"
              min="0"
              max={a.points}
              value={grade}
              onChange={(e) => {
                setGrade(e.target.value);
                setApproved(false);
              }}
            />
          </Field>
          <label className="check-line">
            <input
              type="checkbox"
              checked={approved}
              onChange={(e) => setApproved(e.target.checked)}
            />
            Я проверил(а) работу и подтверждаю решение
          </label>
          <div className="actions">
            <Button
              disabled={
                !approved || grade === "" || grade < 0 || grade > a.points
              }
              onClick={() => decide("Проверено")}
            >
              Опубликовать оценку
            </Button>
            <Button
              variant="outline"
              disabled={!comment.trim()}
              onClick={() => decide("Доработка")}
            >
              На доработку
            </Button>
          </div>
        </Panel>
      </div>
    </>
  );
}
export {
  AssignmentDetail,
  AssignmentWork,
  Passport,
  ReviewQueue,
  ReviewWork,
  StudentAssignments,
  Submission,
  TeacherAssignments,
};
