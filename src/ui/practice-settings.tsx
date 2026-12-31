import { pack, unpack } from "../core/snapshot";
import { api } from "../core/extension-api";
import React, { useEffect, useState } from "react";
import { Practice, words } from "./practice";
import { parseBackup } from "../core/backup";
import { types, type Settings } from "../core/model";

export function PracticeSettings({
  s,
  size,
  update,
  load,
  note,
}: {
  s: Settings;
  size: number;
  update: (v: Partial<Settings["extras"]>) => void;
  load: (s: Settings, n: number) => void;
  note: (message: string) => void;
}) {
  const p = s.extras,
    t = words(s.ar ? "ar" : p.language);
  const [records, set] = useState<Record<string, Record<string, number>>>({});
  const [days, period] = useState(7);
  const [busy, lock] = useState(false);
  useEffect(() => {
    function refresh() {
      api.storage.local
        .get("dailyCounts")
        .then(({ dailyCounts }) => set((dailyCounts || {}) as typeof records));
    }
    function changed(changes: Record<string, unknown>) {
      if (changes.dailyCounts) refresh();
    }
    refresh();
    api.storage.onChanged.addListener(changed);
    return () => api.storage.onChanged.removeListener(changed);
  }, []);
  const dates = Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toLocaleDateString("sv-SE");
  });
  const totals = types.map((k) =>
    dates.reduce((n, d) => n + (records[d]?.[k] || 0), 0),
  );
  const clear = t(
    "Clear statistics",
    "مسح الإحصاءات",
    "Effacer les statistiques",
    "Hapus statistik",
  );
  const forget = t(
    "Delete synced copy",
    "حذف النسخة المتزامنة",
    "Supprimer la copie",
    "Hapus salinan",
  );
  async function sync(action: string) {
    lock(true);
    try {
      if (action === "send") {
        const data = JSON.stringify({
          format: "DikrCursor/1",
          prefs: s,
          textSize: size,
        });
        parseBackup(data);
        await api.storage.sync.set(await pack(data));
        note(
          t(
            "Snapshot saved to browser sync",
            "حُفظت النسخة في مزامنة المتصفح",
            "Copie enregistrée",
            "Salinan disimpan",
          ),
        );
      } else if (action === "remove") {
        await api.storage.sync.remove([
          "snapshot",
          "parts",
          ...Array.from({ length: 13 }, (_, i) => "part" + i),
        ]);
        note(
          t(
            "Copy deleted",
            "حذفت النسخة",
            "Copie supprimée",
            "Salinan dihapus",
          ),
        );
      } else {
        const { prefs, textSize } = parseBackup(
          await unpack(await api.storage.sync.get(null)),
        );
        load(prefs, textSize);
        note(
          t(
            "Loaded. Save changes to apply.",
            "احفظ التغييرات للتطبيق",
            "Enregistrez pour appliquer",
            "Simpan untuk menerapkan",
          ),
        );
      }
    } catch {
      note(
        t(
          "Sync failed. Check your account, available space and saved copy.",
          "تعذرت المزامنة. تحقق من الحساب والمساحة والنسخة.",
          "Vérifiez le compte, la copie et le stockage.",
          "Periksa akun, penyimpanan, dan salinan.",
        ),
      );
    } finally {
      lock(false);
    }
  }
  return (
    <div className="general practice">
      <Practice
        prefs={{ ...p, language: s.ar ? "ar" : p.language }}
        update={update}
      />
      <article>
        <label className="row">
          <h2>
            {t(
              "Reminder activity",
              "نشاط التذكيرات",
              "Activité des rappels",
              "Aktivitas pengingat",
            )}
          </h2>
          <input
            type="checkbox"
            role="switch"
            checked={p.stats}
            onChange={(e) => update({ stats: e.target.checked })}
          />
        </label>
        <p>
          {t(
            "Count reminders shown on this device. Only the last 30 days are kept.",
            "عدد التذكيرات المعروضة على هذا الجهاز خلال آخر ٣٠ يومًا.",
            "Rappels affichés sur cet appareil pendant 30 jours.",
            "Pengingat di perangkat ini selama 30 hari.",
          )}
        </p>
        {p.stats && (
          <>
            <div className="tools">
              {[1, 7, 30].map((n) => (
                <button
                  key={n}
                  aria-pressed={days === n}
                  className={days === n ? "" : "secondary"}
                  onClick={() => period(n)}
                >
                  {n === 1
                    ? t("Today", "اليوم", "Aujourd’hui", "Hari ini")
                    : n + " " + t("days", "أيام", "jours", "hari")}
                </button>
              ))}
            </div>
            {!totals.some(Boolean) ? (
              <p>
                {t(
                  "No reminders shown in this period.",
                  "لم تظهر أي تذكيرات في هذه الفترة.",
                  "Aucun rappel affiché sur cette période.",
                  "Tidak ada pengingat pada periode ini.",
                )}
              </p>
            ) : (
              [
                t("Dhikr", "الذكر", "Dhikr", "Zikir"),
                t("Salah", "الصلاة", "Prière", "Salat"),
                t("Ayah", "آية", "Verset", "Ayat"),
              ].map((name, i) => (
                <div key={name} className="row" data-kind={types[i]}>
                  {name}
                  <progress
                    aria-label={name}
                    max={Math.max(...totals, 1)}
                    value={totals[i]}
                  />
                  <b>{totals[i]}</b>
                </div>
              ))
            )}
          </>
        )}
        <button
          hidden={!Object.keys(records).length}
          className="secondary"
          onClick={() =>
            confirm(clear + "?") && api.storage.local.remove("dailyCounts")
          }
        >
          {clear}
        </button>
      </article>
      <article>
        <label className="row">
          <h2>
            {t(
              "Browser sync",
              "مزامنة المتصفح",
              "Synchronisation",
              "Sinkronisasi",
            )}
          </h2>
          <input
            type="checkbox"
            role="switch"
            checked={p.sync}
            onChange={(e) => update({ sync: e.target.checked })}
          />
        </label>
        <p>
          {t(
            "Manual transfer between devices using the same browser account with extension sync enabled. Upload replaces your saved settings, including locations, custom adhkar and excluded sites. Notes, counts and statistics stay local.",
            "نقل يدوي عبر حساب المتصفح نفسه مع تفعيل المزامنة. يستبدل الرفع الإعدادات بما فيها المواقع والأذكار الخاصة والاستثناءات. تبقى الملاحظات والعداد والإحصاءات محلية.",
            "Transfert manuel via le même compte synchronisé. L’envoi remplace les réglages, lieux, adhkar et exclusions. Notes et compteurs restent locaux.",
            "Transfer manual lewat akun browser yang sama. Unggahan mengganti pengaturan, lokasi, zikir dan pengecualian. Catatan dan statistik tetap lokal.",
          )}
        </p>
        {p.sync && (
          <div className="tools">
            <button disabled={busy} onClick={() => sync("send")}>
              {t("Upload settings", "رفع الإعدادات", "Envoyer", "Unggah")}
            </button>
            <button
              disabled={busy}
              className="secondary"
              onClick={() => sync("get")}
            >
              {t("Load settings", "تحميل الإعدادات", "Charger", "Muat")}
            </button>
            <button
              disabled={busy}
              className="secondary"
              onClick={() => confirm(forget + "?") && sync("remove")}
            >
              {forget}
            </button>
          </div>
        )}
      </article>
    </div>
  );
}
