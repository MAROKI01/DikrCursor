import { api } from "../src/core/extension-api";
import { excluded, hostName, names, read, type Settings } from "../src/core/model";
import { advance, emptyQueue, enqueue, type Queue } from "../src/core/reminders";
import { clock, schedule } from "../src/core/times";
export default defineBackground(() => {
  type Reminder = "dhikr" | "ayah";
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  function cancel(name: string) {
    clearTimeout(timers.get(name));
    timers.delete(name);
  }
  async function scheduleAt(name: string, when: number) {
    cancel(name);
    const delay = when - Date.now();
    if (delay < 30000) {
      timers.set(
        name,
        setTimeout(
          () => {
            timers.delete(name);
            void fire(name);
          },
          Math.max(delay, 0),
        ),
      );
      await api.alarms.clear(name);
    } else await api.alarms.create(name, { when });
  }
  async function prayerAlarm(s: Settings) {
    cancel("prayer");
    if (!s.ready || !s.running || !s.salah.enabled || !s.salah.zone) {
      await api.alarms.clear("prayer");
      return;
    }
    const now = Date.now();
    const next = [0, 1, 2]
      .flatMap((offset) =>
        schedule(s, offset).filter((_, i) => s.salah.alerts[i]),
      )
      .flatMap((time) => [time - Math.round(s.salah.lead * 60) * 1000, time])
      .sort((a, b) => a - b)
      .find((time) => time > now);
    if (next) await scheduleAt("prayer", next);
    else await api.alarms.clear("prayer");
  }
  async function plan(s: Settings, kind: Reminder, restart = false) {
    if (
      !s.ready ||
      !s.running ||
      !s[kind].enabled ||
      (kind === "dhikr" && !["random", "fixed"].includes(s.dhikr.mode))
    ) {
      cancel(kind);
      await api.alarms.clear(kind);
      return;
    }
    if (!restart && (await api.alarms.get(kind))) return;
    const minutes =
      kind === "dhikr"
        ? s.dhikr.minutes * (s.dhikr.mode === "fixed" ? 1 : 0.5 + Math.random())
        : s.ayah.minutes;
    await scheduleAt(
      kind,
      Date.now() + Math.max(1, Math.round(minutes * 60)) * 1000,
    );
  }

  let chain = Promise.resolve();
  type Activity = {
    video: boolean;
    typing: boolean;
    sharing: boolean;
    tab: number;
  };
  type Event = {
    name: string;
    tab?: number;
    frame?: string;
    activity?: Activity;
  };

  function dispatch(event: Event) {
    chain = chain.then(() => processEvent(event)).catch(console.error);
    return chain;
  }
  api.runtime.onMessage.addListener(
    ({ type, typing, sharing, video }, sender) => {
      if (type === "activity" && sender.tab?.id) {
        const tab = sender.tab.id;
        void dispatch({
          name: "activity",
          frame: tab + ":" + sender.frameId,
          activity: {
            tab,
            typing: !!typing,
            video: !!video,
            sharing: !!sharing,
          },
        });
        return;
      }
      if (sender.tab && ["sync", "pause", "move"].includes(type))
        void dispatch({ name: type, tab: sender.tab.id });
    },
  );
  api.tabs.onRemoved.addListener((id) => dispatch({ name: "clear", tab: id }));
  api.tabs.onUpdated.addListener((id, info) => {
    if (info.status === "loading") void dispatch({ name: "clear", tab: id });
  });
  api.commands.onCommand.addListener((command) => dispatch({ name: command }));
  api.tabs.onActivated.addListener(() => dispatch({ name: "sync" }));
  api.windows.onFocusChanged.addListener(() => dispatch({ name: "sync" }));
  api.windows.onBoundsChanged?.addListener(() => dispatch({ name: "sync" }));
  api.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.snoozeUntil)
      void dispatch({ name: "snooze" });
    if (area === "session" && changes.presentation)
      void dispatch({ name: "sync" });
    if (area === "local" && changes.prefs) void dispatch({ name: "reset" });
  });
  async function initialize() {
    await api.alarms.create("minute", { periodInMinutes: 1 });
    await dispatch({ name: "reset" });
  }
  api.runtime.onInstalled.addListener(async ({ reason }) => {
    if (reason === "install") await api.runtime.openOptionsPage();

    const tabs = await api.tabs.query({
      url: ["http://*/*", "https://*/*"],
    });
    await Promise.allSettled(
      tabs
        .filter((tab) => tab.id)
        .map((tab) =>
          api.scripting.executeScript({
            target: { tabId: tab.id! },
            files: [
              "content-scripts/activity.js",
              "content-scripts/content.js",
            ],
          }),
        ),
    );
    await initialize();
  });
  api.runtime.onStartup.addListener(initialize);
  api.alarms.onAlarm.addListener(({ name }) => fire(name));
  function fire(name: string) {
    // Allow simultaneous prayer and verse alarms to run before lower priorities.
    const wait = name === "dhikr" ? 120 : name === "ayah" ? 60 : 0;
    if (wait) setTimeout(() => dispatch({ name }), wait);
    else void dispatch({ name });
  }
  async function processEvent({ name, tab, activity, frame }: Event) {
    const s = await read();

    if (
      ["dismiss", "toggle-pause", "show-now"].includes(name) &&
      !s.behavior.shortcuts
    )
      return;
    if (name === "toggle-pause") {
      const until = Number(
        (await api.storage.local.get("snoozeUntil")).snoozeUntil,
      );
      if (until > Date.now()) await api.storage.local.set({ snoozeUntil: 0 });
      else
        await api.storage.local.set({
          prefs: {
            ...s,
            running: !s.running || s.behavior.dnd,
            behavior: { ...s.behavior, dnd: false },
          },
        });
      return;
    }
    const session = await api.storage.session.get(["activity", "presentation"]);
    const frames = (session.activity ?? {}) as Record<string, Activity>;
    if (frame && activity) {
      if (activity.sharing || activity.video || activity.typing)
        frames[frame] = activity;
      else delete frames[frame];
    }
    if (name === "clear")
      for (const key of Object.keys(frames))
        if (frames[key].tab === tab) delete frames[key];
    if (frame || name === "clear")
      await api.storage.session.set({ activity: frames });
    const until =
      Number((await api.storage.local.get("snoozeUntil")).snoozeUntil) || 0;
    const snoozed = until > Date.now();
    const reset = name === "reset";
    if (reset || name === "snooze") {
      if (snoozed) await scheduleAt("wake", until);
      else {
        cancel("wake");
        await api.alarms.clear("wake");
      }
    }
    const enabled = s.ready && s.running && !s.behavior.dnd;
    const q: Queue =
      reset || !enabled
        ? emptyQueue()
        : ((await api.storage.session.get("queue")).queue as Queue) ||
          emptyQueue();
    const [target] = await api.tabs.query({
      active: true,
      lastFocusedWindow: true,
    });
    const id = target?.id;
    if (name !== "clear" && tab !== undefined && tab !== id) return;
    const state = id
      ? await api.tabs.sendMessage(id, { type: "probe" }).catch(() => null)
      : null;
    const window =
      target && s.behavior.fullscreen
        ? await api.windows.get(target.windowId).catch(() => null)
        : null;

    const rows = Object.values(frames);
    const b = s.behavior;
    const host = target?.url ? hostName(target.url) : "";
    const reason = !s.ready
      ? "setup"
      : !s.running
        ? "off"
        : b.dnd
          ? "dnd"
          : session.presentation
            ? "presentation"
            : snoozed
              ? "snooze"
              : b.sharing && rows.some((v) => v.sharing)
                ? "sharing"
                : host && excluded(host, b.excluded)
                  ? "excluded"
                  : b.fullscreen &&
                      (window?.state === "fullscreen" || state?.fullscreen)
                    ? "fullscreen"
                    : b.typing && rows.some((v) => v.tab === id && v.typing)
                      ? "typing"
                      : b.video && rows.some((v) => v.tab === id && v.video)
                        ? "video"
                        : "";
    const blocked = !!reason;
    const visible = !!state?.visible;
    if (name === "dismiss" && !blocked) {
      delete q.active;
      q.gapUntil = Date.now() + Math.max(3, b.gap) * 1000;
    }
    if (name === "show-now" && !blocked && q.active?.kind !== "salah") {
      delete q.active;
      q.gapUntil = 0;
      if (s.dhikr.enabled) enqueue(q, s, "dhikr");
      else if (s.ayah.enabled) enqueue(q, s, "ayah");
    }

    if (reset) {
      const config = enabled ? s : { ...s, running: false };
      await Promise.all([
        plan(config, "dhikr", true),
        plan(config, "ayah", true),
        prayerAlarm(config),
      ]);
      if (enabled) {
        if (s.dhikr.enabled && ["fixed", "random"].includes(s.dhikr.mode))
          enqueue(q, s, "dhikr");
        else if (!s.dhikr.enabled && s.ayah.enabled) enqueue(q, s, "ayah");
      }
    }
    if (enabled) {
      if (name === "dhikr" || name === "ayah") {
        await plan(s, name, true);
        if (
          s[name].enabled &&
          (name !== "dhikr" || ["fixed", "random"].includes(s.dhikr.mode))
        )
          enqueue(q, s, name);
      }
      if (s.dhikr.mode === "pause" && s.dhikr.enabled) {
        if (name === "pause" && q.active?.kind !== "dhikr")
          enqueue(q, s, "dhikr");
        if (name === "move") {
          q.waiting = q.waiting.filter((item) => item.kind !== "dhikr");
          if (q.active?.kind === "dhikr") delete q.active;
        }
      }
      if (name === "minute") {
        for (const kind of ["dhikr", "ayah"] as const)
          if (!timers.has(kind)) await plan(s, kind);
      }
      if (
        s.salah.enabled &&
        s.salah.zone &&
        (name === "minute" || name === "prayer" || reset)
      ) {
        await checkPrayers(q, s, blocked);
      }
      advance(q, s, Date.now(), visible, blocked);
    }
    const diagnosis =
      reason ||
      (!state
        ? "unsupported"
        : !s.dhikr.enabled && !s.ayah.enabled && !s.salah.enabled
          ? "empty"
          : q.active
            ? "showing"
            : q.gapUntil > Date.now()
              ? "gap"
              : "ready");
    const status = {
      diagnosis,
      until,
      waiting: q.waiting.length,
      kind: q.active?.kind,
    };
    await api.storage.session.set({
      queue: q,
      status,
      ...(state ? { lastStatus: status } : {}),
    });
    const next = q.active?.expires || q.gapUntil;
    if (!blocked && next && (q.active?.expires || next > Date.now()))
      await scheduleAt("transition", next);
    else {
      cancel("transition");
      await api.alarms.clear("transition");
    }
    if (id && state) {
      const rendered = await api.tabs
        .sendMessage(id, {
          type: "render",
          card: visible && !blocked ? q.active : null,
        })
        .catch(() => {});

      if (
        rendered &&
        visible &&
        !blocked &&
        q.active &&
        !q.active.counted &&
        s.extras.stats
      ) {
        q.active.counted = true;
        const day = new Date().toLocaleDateString("sv-SE");
        const { dailyCounts = {} } = (await api.storage.local.get(
          "dailyCounts",
        )) as { dailyCounts?: Record<string, Record<string, number>> };
        const counts = (dailyCounts[day] ??= {});
        counts[q.active.kind] = (counts[q.active.kind] ?? 0) + 1;
        const start = new Date();
        start.setDate(start.getDate() - 29);
        const cutoff = start.toLocaleDateString("sv-SE");
        for (const key of Object.keys(dailyCounts))
          if (key < cutoff) delete dailyCounts[key];
        await api.storage.local.set({ dailyCounts });
        await api.storage.session.set({ queue: q });
      }
    }
  }
  async function checkPrayers(q: Queue, s: Settings, blocked: boolean) {
    const now = Date.now();
    const lead = Math.round(s.salah.lead * 60) * 1000;
    const sent =
      ((await api.storage.local.get("sentPrayers")).sentPrayers as Record<
        string,
        number
      >) || {};
    for (const [key, expires] of Object.entries(sent))
      if (expires < now) delete sent[key];
    for (const offset of [0, 1, 2]) {
      for (const [index, time] of schedule(s, offset).entries()) {
        if (!s.salah.alerts[index] || !Number.isFinite(time)) continue;
        const upcoming = time > now;
        const due = upcoming ? time - lead : time;
        if (now < due || now - due >= 90000) continue;
        const id = "prayer-" + time + "-" + upcoming;
        if (sent[id]) continue;
        sent[id] = time + 90000;
        const title = names[index][Number(s.ar)] + " · " + clock(s, time);
        const message = s.salah.city;
        enqueue(q, s, "salah", { time, upcoming, title, sub: message });
        if (!blocked)
          await api.notifications
            .create(id, { type: "basic", iconUrl: "icon.png", title, message })
            .catch(console.error);
      }
    }
    await api.storage.local.set({ sentPrayers: sent });
    await prayerAlarm(s);
  }
});
