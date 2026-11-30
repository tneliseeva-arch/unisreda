import React from "react";
import { createRoot } from "react-dom/client";
import { Provider, useApp } from "./state";
import { Shell, Welcome, Notifications } from "./shell";
import { ModalHost, Icon, Button } from "./ui";
import { TeacherHome, StudentHome } from "./dashboards";
import {
  Courses,
  CourseWorkspace,
  KnowledgeBase,
  MaterialEditor,
  StudentMaterials,
  LessonEditor,
  StudentLesson,
  PracticeEditor,
  PolicySettings,
  Translations,
} from "./courses";
import {
  CourseAI,
  PracticeCatalog,
  Quiz,
  Flashcards,
  ParameterTask,
  TypicalError,
  Oral,
  Exam,
  Tutor,
  ProgressPage,
} from "./learning";
import {
  TeacherAssignments,
  StudentAssignments,
  AssignmentDetail,
  AssignmentWork,
  Submission,
  Passport,
  ReviewQueue,
  ReviewWork,
} from "./assignments";
import {
  Groups,
  Group,
  StudentProfile,
  Analytics,
  Rooms,
  Room,
} from "./community";
import "./styles.css";
const components = {
  S01: StudentHome,
  S02: Courses,
  S03: CourseWorkspace,
  S04: StudentLesson,
  S05: StudentMaterials,
  S06: CourseAI,
  S07: Tutor,
  S08: PracticeCatalog,
  S09: Quiz,
  S10: Flashcards,
  S11: ParameterTask,
  S12: TypicalError,
  S13: Oral,
  S14: Exam,
  S15: StudentAssignments,
  S16: AssignmentDetail,
  S17: AssignmentWork,
  S18: Submission,
  S19: Passport,
  S20: ProgressPage,
  S21: Rooms,
  S22: Room,
  S23: Notifications,
  T01: TeacherHome,
  T02: Courses,
  T03: CourseWorkspace,
  T04: KnowledgeBase,
  T05: MaterialEditor,
  T06: LessonEditor,
  T07: PracticeEditor,
  T08: TeacherAssignments,
  T09: PolicySettings,
  T10: ReviewQueue,
  T11: ReviewWork,
  T12: Passport,
  T13: Groups,
  T14: Group,
  T15: StudentProfile,
  T16: Rooms,
  T17: Room,
  T18: Analytics,
  T19: Analytics,
  T20: Analytics,
  T21: Translations,
  T22: Notifications,
};
class ErrorBoundary extends React.Component {
  constructor(p) {
    super(p);
    this.state = { error: false };
  }
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <div className="empty">
        <h1>Не удалось открыть экран</h1>
        <p>Перезагрузите страницу, чтобы продолжить демонстрацию.</p>
        <button className="btn primary" onClick={() => location.reload()}>
          Перезагрузить
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
function App() {
  const { route, toast, data } = useApp();
  const Screen = components[route];
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        К содержимому
      </a>
      {route === "welcome" ? (
        <Welcome />
      ) : (
        <Shell>
          <Screen key={route === "T06" ? data.lessonId : route} />
        </Shell>
      )}
      <ModalHost />
      {toast && (
        <div className="toast" role="status">
          <Icon name="CircleCheck" size={18} />
          {toast}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <Provider>
      <App />
    </Provider>
  </ErrorBoundary>,
);
