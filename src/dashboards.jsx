import React, { useState } from "react";
import { useApp } from "./state";
import { courseNames } from "./data";
import {
  Icon,
  Button,
  Link,
  Panel,
  Heading,
  Progress,
  Badge,
  Notice,
} from "./ui";
function CourseRows({ teacher = false }) {
  const { data, go } = useApp();
  return (
    <div className={teacher ? "course-tiles" : "course-rows"}>
      {courseNames.slice(0, teacher ? 2 : 3).map((c, i) => (
        <button
          className="course-row"
          key={c}
          onClick={() => go(teacher ? "T03" : "S03", { course: i })}
        >
          <span className={`icon-tile ${i === 1 ? "purple" : ""}`}>
            <Icon
              name={["ChartNoAxesColumn", "FlaskConical", "BookOpen"][i]}
              size={28}
            />
          </span>
          <div className="course-title">
            <strong>{c}</strong>
            {teacher && (
              <small>
                {i === 0 ? "2 группы · 48 студентов" : "1 группа · 24 студента"}
              </small>
            )}
          </div>
          <Progress
            value={[Math.min(100, 68 + data.quizRuns.length * 3), 42, 81][i]}
          />
          <span className="course-next">
            {teacher ? "Занятий проведено" : "Следующее"}
            <b>
              {i === 0
                ? "Проверка гипотез"
                : i === 1
                  ? "Анализ выборки"
                  : "Reading: Research Articles"}
            </b>
          </span>
          <Icon name="ChevronRight" size={16} />
        </button>
      ))}
    </div>
  );
}
function AICommand() {
  const { go, setToast } = useApp();
  const [prompt, setPrompt] = useState("");
  const commands = [
    ["CalendarDays", "Подготовить занятие", "T06"],
    ["ClipboardList", "Создать практику", "T07"],
    ["Plus", "Создать задание", "T08"],
    ["CircleCheck", "Проверить работы", "T10"],
    ["ChartNoAxesColumn", "Разобрать проблемы", "T18"],
    ["Upload", "Загрузить материалы", "T04"],
  ];
  return (
    <section className="ai-command">
      <form
        className="ai-command-top"
        onSubmit={(e) => {
          e.preventDefault();
          if (!prompt.trim()) {
            setToast("Опишите задачу или выберите действие ниже");
            return;
          }
          go(
            /практик/i.test(prompt)
              ? "T07"
              : /провер/i.test(prompt)
                ? "T10"
                : /ошиб|проблем/i.test(prompt)
                  ? "T18"
                  : "T06",
          );
        }}
      >
        <Icon name="Sparkles" size={27} />
        <strong>Teacher AI</strong>
        <input
          aria-label="Задача для Teacher AI"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Что подготовим для занятия?"
        />
        <button
          className="btn primary icon-only"
          aria-label="Отправить Teacher AI"
        >
          <Icon name="ArrowRight" />
        </button>
      </form>
      <div className="ai-chips">
        {commands.map(([i, t, r]) => (
          <Button key={r} variant="outline" icon={i} to={r}>
            {t}
          </Button>
        ))}
      </div>
    </section>
  );
}
function TeacherHome() {
  const { data, go } = useApp();
  const count = data.submissions.filter(
    (s) => s.status === "На проверке",
  ).length;
  const attention = [
    [
      "FileText",
      `${count} работ ожидают проверки`,
      "2 курса · 2 группы",
      "Нужно проверить",
      "Проверить",
      "T10",
    ],
    [
      "ChartNoAxesColumn",
      "Корреляция и причинность",
      "Повторная ошибка у 8 из 24 студентов",
      "Требует разбора",
      "Разобрать",
      "T18",
    ],
    [
      "FileText",
      "Практика к занятию 4",
      "Курс «Анализ данных»",
      "Черновик",
      "Продолжить",
      "T07",
    ],
    [
      "Globe",
      "Перевод материала на английский",
      "Проверка статистических гипотез",
      data.translations[0]?.status || "На проверке",
      "Открыть",
      "T21",
    ],
    [
      "TriangleAlert",
      "1 материал: ошибка индексации",
      "Курс «Анализ данных»",
      "Требует внимания",
      "Исправить",
      "T04",
    ],
  ];
  return (
    <>
      <Heading title="Доброе утро, Елена" subtitle="Понедельник, 21 сентября" />
      <AICommand />
      <div className="teacher-home-grid">
        <Panel
          title={
            <>
              Требует внимания <span className="count red">5</span>
            </>
          }
          action={<Link to="T22">Смотреть все</Link>}
          className="attention"
        >
          <div className="attention-header">
            <span>Задача</span>
            <span>Детали</span>
            <span>Статус</span>
            <span>Действие</span>
          </div>
          {attention.map(([ic, t, d, s, b, r], i) => (
            <div className="attention-row" key={t}>
              <div>
                <Icon name={ic} />
                <strong>{t}</strong>
              </div>
              <p>
                {d}
                <small>
                  {i === 0
                    ? "Поступили 19–21 сентября"
                    : i === 1
                      ? "В задании «Интерпретация коэффициентов»"
                      : ""}
                </small>
              </p>
              <Badge
                tone={
                  i === 0
                    ? "red"
                    : i === 1 || i === 4
                      ? "orange"
                      : i === 2
                        ? "gray"
                        : "blue"
                }
              >
                {s}
              </Badge>
              <Button variant={i === 0 ? "primary" : "outline"} to={r}>
                {b}
              </Button>
            </div>
          ))}
        </Panel>
        <div className="stack">
          <Panel
            title="Ближайшее занятие"
            action={<Link to="T06">Все занятия</Link>}
          >
            <div className="lesson-preview">
              <div className="row">
                <span className="icon-tile">
                  <Icon name="CalendarDays" size={26} />
                </span>
                <div>
                  <h3>Анализ данных</h3>
                  <p>Проверка гипотез</p>
                </div>
              </div>
              <p className="icon-line">
                <Icon name="Clock" />
                14:30–16:00 · МСК
              </p>
              <p className="icon-line">
                <Icon name="Users" />
                Группа ЭК-21 · 24 студента
              </p>
              <p className="icon-line">
                <Icon name="FileText" />
                Материалы готовы{" "}
                <Icon name="CircleCheck" size={16} className="green-text" />
              </p>
              <Button to="T06" className="full">
                Открыть занятие
              </Button>
            </div>
          </Panel>
          <Panel title="Учебные вопросы" action={<Link to="T18">Все</Link>}>
            <div className="insight-row">
              <Icon name="ChartNoAxesColumn" />
              <div>
                <strong>8 студентов испытывают трудности</strong>
                <small>Тема «Проверка гипотез»</small>
              </div>
              <Link to="T07">Создать дотренировку</Link>
            </div>
            <div className="insight-row">
              <Icon name="Users" />
              <div>
                <strong>Низкая активность в группе ЭК-22</strong>
                <small>3 студента не начали практику</small>
              </div>
              <Link to="T14">Посмотреть</Link>
            </div>
          </Panel>
        </div>
      </div>
      <Panel title="Мои курсы" action={<Link to="T02">Все курсы</Link>}>
        <CourseRows teacher />
      </Panel>
    </>
  );
}
function StudentHome() {
  const { data, go } = useApp();
  const a = data.assignments.find((a2) => a2.id === 1);
  return (
    <>
      <Heading title="Привет, Александр" subtitle="Понедельник, 21 сентября" />
      <Panel
        title="Сегодня"
        icon="CalendarDays"
        action={<Link to="S04">Открыть занятие</Link>}
        className="today"
      >
        <div className="agenda">
          <button onClick={() => go("S04")}>
            <span className="dot" />
            <div>
              <small>14:30 · МСК</small>
              <strong>Проверка гипотез</strong>
              <p>Занятие · Анализ данных</p>
            </div>
            <Icon name="ChevronRight" size={17} />
          </button>
          <button onClick={() => go("S16", { assignmentId: 1 })}>
            <span className="dot orange-dot" />
            <div>
              <small>До 23:59 · МСК</small>
              <strong>Анализ выборки</strong>
              <p>Задание · 20 баллов</p>
            </div>
            <Badge>AI: проверка шагов</Badge>
            <Icon name="ChevronRight" size={17} />
          </button>
        </div>
      </Panel>
      <div className="student-home-grid">
        <Panel
          title="Продолжить обучение"
          icon="Play"
          action={<Link to="S03">Перейти к курсу</Link>}
        >
          <div className="continue-title">
            <span className="icon-tile large">
              <Icon name="ChartNoAxesColumn" size={42} />
            </span>
            <div>
              <p>Анализ данных · Тема 4</p>
              <h2>Проверка гипотез</h2>
              <p>
                {data.quizRuns.length
                  ? "Практика пройдена · можно повторить"
                  : "Осталось 3 вопроса · около 8 минут"}
              </p>
            </div>
          </div>
          <Progress
            value={data.quizRuns.length ? 100 : 62.5}
            label={data.quizRuns.length ? "8 из 8" : "5 из 8"}
          />
          <div className="actions">
            <Button icon="Play" to="S09">
              Продолжить практику
            </Button>
            <Button icon="Sparkles" variant="soft" to="S06">
              Спросить Course AI
            </Button>
          </div>
          {a.studentStatus === "Проверено" && (
            <Notice tone="green">
              Работа проверена. <Link to="S16">Посмотреть результат</Link>
            </Notice>
          )}
        </Panel>
        <Panel
          title="Рекомендация тьютора"
          icon="GraduationCap"
          action={<Link to="S07">Открыть</Link>}
        >
          <div className="tutor-content">
            <span className="icon-tile large">
              <Icon name="Target" size={37} />
            </span>
            <div>
              <h3>Закрепим причинно-следственные связи</h3>
              <p>Разберём типичную ошибку и решим 3 короткие задачи</p>
            </div>
          </div>
          <Button to="S12">Начать · 10 минут</Button>
          <div className="explanation">
            <strong>Почему это важно</strong>
            <p>
              Понимание причинно-следственных связей поможет в дальнейшем
              анализе данных и в курсовом проекте.
            </p>
          </div>
        </Panel>
        <Panel
          title="Мои курсы"
          icon="BookOpen"
          action={<Link to="S02">Все курсы</Link>}
        >
          <CourseRows />
        </Panel>
        <Panel
          title="Языковые комнаты"
          icon="Users"
          action={<Link to="S21">Все комнаты</Link>}
        >
          <small className="green-text">● 6 участников онлайн</small>
          <h3 className="mt">Academic English</h3>
          <p>How to read a research paper</p>
          <div className="row spread">
            <small className="icon-line">
              <Icon name="MapPin" size={14} />
              Москва · Казань · Владивосток
            </small>
            <Button onClick={() => go("S22", { roomId: 1 })}>Войти</Button>
          </div>
          <div className="soft-block">
            <strong>О чём сегодня</strong>
            <p>Structure, main findings and how to critique a paper</p>
          </div>
        </Panel>
      </div>
    </>
  );
}
export { AICommand, CourseRows, StudentHome, TeacherHome };
