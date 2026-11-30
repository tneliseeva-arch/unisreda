import React, { createContext, useContext, useEffect, useState } from "react";
import { makeSeed, screens } from "./data";
const Ctx = createContext();
const KEY = "unisreda.demo.v1";
function Provider({ children }) {
  const [data, setData] = useState(() => {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      return d?.version === 1 ? d : makeSeed();
    } catch {
      return makeSeed();
    }
  });
  const [route, setRoute] = useState(() =>
    screens[location.hash.slice(2)] ? location.hash.slice(2) : "welcome",
  );
  const [toast, setToast] = useState("");
  const [modal, setModal] = useState(null);
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      setToast("Не удалось сохранить изменения в браузере");
    }
  }, [data]);
  useEffect(() => {
    const f = () => {
      setRoute(
        screens[location.hash.slice(2)] ? location.hash.slice(2) : "welcome",
      );
      setMobile(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3600);
    return () => clearTimeout(t);
  }, [toast]);
  const go = (r, patch2) => {
    if (patch2) setData((d) => ({ ...d, ...patch2 }));
    setModal(null);
    setMobile(false);
    location.hash = r === "welcome" ? "" : `/${r}`;
    setRoute(r);
    window.scrollTo(0, 0);
  };
  const patch = (p) =>
    setData((d) => ({ ...d, ...(typeof p === "function" ? p(d) : p) }));
  const update = (collection, id, values) =>
    patch((d) => ({
      [collection]: d[collection].map((item) =>
        item.id === id ? { ...item, ...values } : item,
      ),
    }));
  const notify = (role, text, route2, context = {}) =>
    patch((d) => ({
      notifications: [
        {
          id: Date.now() + Math.random(),
          role,
          text,
          route: route2,
          context: {
            course: d.course,
            materialId: d.materialId,
            assignmentId: d.assignmentId,
            roomId: d.roomId,
            lessonId: d.lessonId,
            ...context,
          },
          read: false,
        },
        ...d.notifications,
      ],
    }));
  const reset = () => {
    setData(makeSeed());
    setModal(null);
    go("welcome");
    setToast("Демонстрация начата заново");
  };
  return (
    <Ctx.Provider
      value={{
        data,
        patch,
        update,
        notify,
        go,
        route,
        role: route[0],
        toast,
        setToast,
        modal,
        setModal,
        mobile,
        setMobile,
        reset,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
const useApp = () => useContext(Ctx);
function download(name, text, type = "text/plain;charset=utf-8") {
  const a = document.createElement("a");
  const url = URL.createObjectURL(new Blob([text], { type }));
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
export { Provider, download, useApp };
