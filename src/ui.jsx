import React, { useEffect, useRef } from "react";
import {
  Home,
  BookOpen,
  CalendarDays,
  ClipboardList,
  CircleCheck,
  Users,
  MessagesSquare,
  ChartNoAxesColumn,
  Library,
  UserRound,
  Contact,
  Search,
  Bell,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Plus,
  X,
  Menu,
  Sparkles,
  Upload,
  FileText,
  Clock,
  TriangleAlert,
  GraduationCap,
  Play,
  Mic,
  Layers,
  ListChecks,
  Calculator,
  Lightbulb,
  Timer,
  Globe,
  Settings,
  LogOut,
  Check,
  ArrowLeft,
  Download,
  Send,
  RotateCcw,
  MoreHorizontal,
  Eye,
  Lock,
  Languages,
  Volume2,
  Paperclip,
  MapPin,
  CheckCheck,
  Target,
  ShieldCheck,
  FlaskConical,
  StopCircle,
  Trash2,
  Filter,
  ExternalLink,
  MessageCircle,
  Video,
} from "lucide-react";
import { useApp } from "./state";
const icons = {
  Home,
  BookOpen,
  CalendarDays,
  ClipboardList,
  CircleCheck,
  Users,
  MessagesSquare,
  ChartNoAxesColumn,
  Library,
  UserRound,
  Contact,
  Search,
  Bell,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Plus,
  X,
  Menu,
  Sparkles,
  Upload,
  FileText,
  Clock,
  TriangleAlert,
  GraduationCap,
  Play,
  Mic,
  Layers,
  ListChecks,
  Calculator,
  Lightbulb,
  Timer,
  Globe,
  Settings,
  LogOut,
  Check,
  ArrowLeft,
  Download,
  Send,
  RotateCcw,
  MoreHorizontal,
  Eye,
  Lock,
  Languages,
  Volume2,
  Paperclip,
  MapPin,
  CheckCheck,
  Target,
  ShieldCheck,
  FlaskConical,
  StopCircle,
  Trash2,
  Filter,
  ExternalLink,
  MessageCircle,
  Video,
};
function Icon({ name = "FileText", size = 20, ...p }) {
  const C = icons[name] || FileText;
  return <C size={size} strokeWidth={1.8} aria-hidden="true" {...p} />;
}
function Button({
  children,
  icon,
  to,
  onClick,
  variant = "primary",
  className = "",
  ...props
}) {
  const { go } = useApp();
  return (
    <button
      className={`btn ${variant} ${className}`}
      onClick={onClick || (() => to && go(to))}
      {...props}
    >
      {icon && <Icon name={icon} size={17} />}
      <span>{children}</span>
    </button>
  );
}
function Link({ children, to, onClick }) {
  const { go } = useApp();
  return (
    <button className="text-link" onClick={onClick || (() => go(to))}>
      {children}
      <Icon name="ArrowRight" size={16} />
    </button>
  );
}
function Badge({ children, tone }) {
  const t =
    tone ||
    (/ошиб|доработ|Запрещ|риск/i.test(children)
      ? "orange"
      : /Опублик|готов|Утверж|заверш|Проверено|Разреш/i.test(children)
        ? "green"
        : /Чернов|Не изуч|недостат/i.test(children)
          ? "gray"
          : "blue");
  return <span className={`badge ${t}`}>{children}</span>;
}
function Panel({ title, icon, action, children, className = "" }) {
  return (
    <section className={`panel ${className}`}>
      {title && (
        <div className="panel-head">
          <h2>
            {icon && <Icon name={icon} />} {title}
          </h2>
          {action}
        </div>
      )}
      <div className="panel-body">{children}</div>
    </section>
  );
}
function Heading({ title, subtitle, action, back }) {
  const { go } = useApp();
  return (
    <header className="page-heading">
      <div>
        {back && (
          <button className="back" onClick={() => go(back)}>
            <Icon name="ArrowLeft" size={16} />
            Назад
          </button>
        )}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}
function Progress({ value, label }) {
  return (
    <div className="progress-line">
      <div
        className="progress"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || "Прогресс"}
      >
        <span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
      <span>{label || `${Math.round(Number(value))}%`}</span>
    </div>
  );
}
function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
function Tabs({ items, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {items.map((x) => {
        const id = typeof x === "string" ? x : x.id;
        const label = typeof x === "string" ? x : x.label;
        return (
          <button
            key={id}
            role="tab"
            aria-selected={value === id}
            className={value === id ? "active" : ""}
            onClick={() => onChange(id)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
function Empty({
  title = "Пока ничего нет",
  text = "Попробуйте изменить фильтры.",
  action,
}) {
  return (
    <div className="empty">
      <Icon name="Search" size={30} />
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
function Notice({ children, tone = "blue" }) {
  return (
    <div className={`notice ${tone}`}>
      <Icon
        name={
          tone === "orange"
            ? "TriangleAlert"
            : tone === "green"
              ? "CircleCheck"
              : "ShieldCheck"
        }
        size={19}
      />
      <div>{children}</div>
    </div>
  );
}
function Table({ heads, children }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {heads.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
function Stat({ value, label, icon }) {
  return (
    <div className="stat">
      <div className="icon-tile">
        <Icon name={icon || "ChartNoAxesColumn"} size={23} />
      </div>
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}
function ModalHost() {
  const { modal, setModal } = useApp();
  const ref = useRef(null);
  useEffect(() => {
    if (!modal) return;
    const old = document.activeElement;
    const bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.querySelector("button,input,textarea")?.focus();
    const key = (e) => {
      if (e.key === "Escape") setModal(null);
      if (e.key === "Tab") {
        const nodes = [
          ...ref.current.querySelectorAll(
            "button,input,textarea,select,a[href]",
          ),
        ].filter((x) => !x.disabled);
        if (!nodes.length) return;
        if (e.shiftKey && document.activeElement === nodes[0]) {
          e.preventDefault();
          nodes.at(-1).focus();
        } else if (!e.shiftKey && document.activeElement === nodes.at(-1)) {
          e.preventDefault();
          nodes[0].focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = bodyOverflow;
      document.removeEventListener("keydown", key);
      old?.focus();
    };
  }, [modal]);
  if (!modal) return null;
  return (
    <div className="modal-backdrop" onClick={() => setModal(null)}>
      <section
        ref={ref}
        className={`modal ${modal.wide ? "wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2 id="modal-title">{modal.title}</h2>
          <button
            className="icon-btn"
            aria-label="Закрыть"
            onClick={() => setModal(null)}
          >
            <Icon name="X" />
          </button>
        </div>
        <div className="modal-body">{modal.body}</div>
      </section>
    </div>
  );
}
export {
  Badge,
  Button,
  Empty,
  Field,
  Heading,
  Icon,
  Link,
  ModalHost,
  Notice,
  Panel,
  Progress,
  Stat,
  Table,
  Tabs,
};
