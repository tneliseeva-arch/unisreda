import React, { useState } from "react";
import { useApp } from "./state";
import { teacherNav, studentNav, screens, courseNames } from "./data";
import { Icon, Button, Badge, Heading, Panel, Empty, ModalHost } from "./ui";
function Welcome() {
  const { go } = useApp();
  return (
    <div className="welcome">
      <header>
        <a className="brand" href="#">
          УниСреда
        </a>
        <Badge tone="gray">Интерактивный прототип</Badge>
      </header>
      <main>
        <div className="welcome-mark">
          <Icon name="GraduationCap" size={36} />
        </div>
        <h1>
          Одна среда.
          <br />
          <span>Два взгляда на обучение.</span>
        </h1>
        <p>Выберите роль, чтобы познакомиться с УниСредой</p>
        <div className="role-cards">
          <button onClick={() => go("T01")}>
            <span className="icon-tile large">
              <Icon name="Library" size={34} />
            </span>
            <h2>Преподаватель</h2>
            <p>
              Подготовка занятий, практика,
              <br />
              проверка и аналитика обучения
            </p>
            <span className="role-cta">
              Войти в кабинет <Icon name="ArrowRight" />
            </span>
          </button>
          <button onClick={() => go("S01")}>
            <span className="icon-tile large">
              <Icon name="GraduationCap" size={36} />
            </span>
            <h2>Студент</h2>
            <p>
              Курсы, персональный тьютор,
              <br />
              задания и совместная практика
            </p>
            <span className="role-cta">
              Войти в кабинет <Icon name="ArrowRight" />
            </span>
          </button>
        </div>
        <div className="welcome-note">
          <Icon name="ShieldCheck" size={17} />
          Демонстрационный вход · данные сохраняются в этом браузере
        </div>
      </main>
      <footer>
        УниСреда · Управляемая AI-среда обучения
        <span>Концепция продукта · 2026</span>
      </footer>
    </div>
  );
}
function DemoSettings() {
  const { go, reset, setModal } = useApp();
  return (
    <>
      <p>
        Все имена, цифры и учебные материалы — демонстрационные. AI, SSO,
        обработка файлов, перевод и аудиосессии имитируются. Публикации, работы
        и результаты сохраняются в этом браузере.
      </p>
      <div className="actions">
        <Button variant="outline" to="welcome" icon="Users">
          Выбрать роль
        </Button>
        <Button
          variant="outline"
          icon="RotateCcw"
          onClick={() =>
            setModal({
              title: "Начать демонстрацию заново?",
              body: (
                <>
                  <p>
                    Изменения и результаты этого прототипа будут сброшены к
                    исходному набору.
                  </p>
                  <Button onClick={reset}>Сбросить демо-данные</Button>
                </>
              ),
            })
          }
        >
          Сбросить данные
        </Button>
      </div>
      <h3>Все экраны прототипа</h3>
      <div className="screen-map">
        {Object.entries(screens).map(([id, name]) => (
          <button key={id} onClick={() => go(id)}>
            <span>{id}</span>
            {name}
            <Icon name="ChevronRight" size={14} />
          </button>
        ))}
      </div>
    </>
  );
}
function Shell({ children }) {
  const { role, route, go, data, patch, setModal, mobile, setMobile } =
    useApp();
  const [search, setSearch] = useState("");
  const teacher = role === "T";
  const nav = teacher ? teacherNav : studentNav;
  const notifications = data.notifications.filter(
    (n) => n.role === role && !n.read,
  ).length;
  function showSearch(e) {
    e.preventDefault();
    const q = search.toLowerCase().trim();
    setModal({
      title: q ? `Результаты: ${search}` : "Поиск по УниСреде",
      body: (
        <div className="search-results">
          {!q ? (
            <p>Введите название курса, материала или раздела.</p>
          ) : (
            <>
              {courseNames
                .filter((t) => t.toLowerCase().includes(q))
                .map((t) => (
                  <button
                    key={t}
                    onClick={() =>
                      go(teacher ? "T03" : "S03", {
                        course: courseNames.indexOf(t),
                      })
                    }
                  >
                    <Icon name="BookOpen" />
                    {t}
                  </button>
                ))}
              {data.materials
                .filter(
                  (m) =>
                    (teacher || (m.status === "Опубликован" && m.student)) &&
                    m.title.toLowerCase().includes(q),
                )
                .map((m) => (
                  <button
                    key={m.id}
                    onClick={() =>
                      go(teacher ? "T05" : "S05", {
                        materialId: m.id,
                        course: m.course,
                      })
                    }
                  >
                    <Icon name="FileText" />
                    {m.title}
                  </button>
                ))}
              {Object.entries(screens)
                .filter(
                  ([id, t]) => id[0] === role && t.toLowerCase().includes(q),
                )
                .map(([id, t]) => (
                  <button key={id} onClick={() => go(id)}>
                    <Icon name="Search" />
                    {t}
                  </button>
                ))}
              {!courseNames.some((t) => t.toLowerCase().includes(q)) &&
                !data.materials.some(
                  (m) =>
                    (teacher || (m.status === "Опубликован" && m.student)) &&
                    m.title.toLowerCase().includes(q),
                ) &&
                !Object.entries(screens).some(
                  ([id, t]) => id[0] === role && t.toLowerCase().includes(q),
                ) && (
                  <Empty
                    title="Ничего не найдено"
                    text="Попробуйте «гипотезы», «практика» или «анализ»."
                  />
                )}
            </>
          )}
        </div>
      ),
    });
  }
  return (
    <div className="app-shell">
      {mobile && (
        <button
          className="nav-scrim"
          aria-label="Закрыть меню"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <a href="#" className="brand">
          УниСреда
        </a>
        <nav aria-label="Основная навигация">
          {nav.map(([id, label, icon]) => (
            <button
              key={id}
              className={route === id ? "active" : ""}
              onClick={() => go(id)}
            >
              <Icon name={icon} />
              <span>{label}</span>
              {id === "T10" && (
                <span className="nav-count">
                  {
                    data.submissions.filter((s) => s.status === "На проверке")
                      .length
                  }
                </span>
              )}
              {id === "S15" && (
                <span className="nav-count">
                  {
                    data.assignments.filter(
                      (a) =>
                        a.status === "Опубликовано" &&
                        a.studentStatus === "К выполнению",
                    ).length
                  }
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <small>{teacher ? "Преподаватель" : "Студент"}</small>
          <button className="profile" onClick={() => go("welcome")}>
            <span className="avatar">{teacher ? "ЕС" : "АМ"}</span>
            <span>{teacher ? "Елена Смирнова" : "Александр Морозов"}</span>
            <Icon name="LogOut" size={17} />
          </button>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <button
            className="icon-btn mobile-toggle"
            aria-label="Открыть меню"
            onClick={() => setMobile(!mobile)}
          >
            <Icon name="Menu" />
          </button>
          <form onSubmit={showSearch} className="global-search">
            <Icon name="Search" />
            <input
              aria-label="Поиск"
              placeholder={
                teacher
                  ? "Найти курс, материал, работу"
                  : "Найти курс, тему, материал"
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                aria-label="Очистить поиск"
                onClick={() => setSearch("")}
              >
                <Icon name="X" size={15} />
              </button>
            )}
          </form>
          <div className="topbar-tools">
            <button
              className="demo-pill"
              onClick={() =>
                setModal({
                  title: "О демонстрации",
                  wide: true,
                  body: <DemoSettings />,
                })
              }
            >
              Демо-данные
            </button>
            <button
              className="language-btn"
              onClick={() =>
                setModal({
                  title: "Язык интерфейса",
                  body: (
                    <>
                      <p>
                        Прототип полностью представлен на русском языке. Языки
                        учебных материалов и комнат выбираются отдельно.
                      </p>
                      <Button icon="Check" onClick={() => setModal(null)}>
                        Русский · выбран
                      </Button>
                      <p className="muted mt">
                        English — запланирован для продуктовой версии.
                      </p>
                    </>
                  ),
                })
              }
            >
              RU
              <Icon name="ChevronDown" size={14} />
            </button>
            {!teacher && (
              <button
                className="ai-mode"
                onClick={() =>
                  setModal({
                    title: "Текущая AI-политика",
                    body: (
                      <>
                        <Badge>
                          {route === "S14" ? "Экзамен" : data.policy}
                        </Badge>
                        <p>
                          В практике можно получать объяснения и подсказки. В
                          задании действует его собственная политика, в экзамене
                          помощь отключена.
                        </p>
                        <Button disabled={route === "S14"} to="S06">
                          Открыть Course AI
                        </Button>
                      </>
                    ),
                  })
                }
              >
                <Icon name="Sparkles" size={17} />
                AI: {route === "S14" ? "экзамен" : data.policy.toLowerCase()}
              </button>
            )}
            <button
              className="icon-btn bell"
              aria-label="Уведомления"
              onClick={() => go(teacher ? "T22" : "S23")}
            >
              <Icon name="Bell" />
              {notifications > 0 && <span />}
            </button>
          </div>
        </header>
        <main className="main-content" id="main-content" key={route}>
          {children}
        </main>
      </div>
    </div>
  );
}
function Notifications() {
  const { data, role, update, go, patch } = useApp();
  const list = data.notifications.filter((n) => n.role === role);
  return (
    <>
      <Heading
        title="Уведомления"
        subtitle="Всё важное об обучении — в одном месте"
        action={
          <Button
            variant="outline"
            icon="CheckCheck"
            onClick={() =>
              patch((d) => ({
                notifications: d.notifications.map((n) =>
                  n.role === role ? { ...n, read: true } : n,
                ),
              }))
            }
          >
            Прочитать все
          </Button>
        }
      />
      <Panel>
        {list.length ? (
          list.map((n) => (
            <button
              className={`notification ${n.read ? "read" : ""}`}
              key={n.id}
              onClick={() => {
                update("notifications", n.id, { read: true });
                go(n.route, n.context);
              }}
            >
              <span className="icon-tile">
                <Icon name="Bell" />
              </span>
              <div>
                <strong>{n.text}</strong>
                <small>
                  Демонстрационная сессия · {n.read ? "Прочитано" : "Новое"}
                </small>
              </div>
              <Icon name="ChevronRight" />
            </button>
          ))
        ) : (
          <Empty title="Новых уведомлений нет" />
        )}
      </Panel>
    </>
  );
}
export { Notifications, Shell, Welcome };
