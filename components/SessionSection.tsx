"use client";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";

// Session option (Manish order 20 Dec 2026): naam teacher khud set
// karega, box khaali aayega. Reset se pehle saaf samjhaya jayega ki kya
// saaf hoga aur kya bachega, phir teacher pakka karega tabhi reset hoga
// — galti se dab jaye to session na ude.
export function SessionSection({ lang, sessionName, onSessionName, onReset }: {
  lang: Lang;
  sessionName: string;
  onSessionName: (name: string) => void;
  onReset: () => void;
}) {
  const L = (en: string, wa: string) => (lang === "en" ? en : wa);
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);

  return (
    <div className="card space-y-3">
      <h3 className="text-lg font-black text-brand">{L("Session", "Session")}</h3>
      <label className="block font-semibold">
        {L("Session name (set it yourself)", "Session ka naam (khud set karo)")}
        <input className="input mt-1 text-lg font-black" value={sessionName}
          placeholder={L("e.g. 2026–27", "Jaise 2026–27")}
          aria-label={L("Session name", "Session ka naam")}
          onChange={(e) => { setDone(false); onSessionName(e.target.value); }} />
      </label>
      <p className="text-sm text-slate-600">{L(
        "The box is empty — write the session name yourself. It will print in a small line on the DPP / Test Paper and Answer Key. Leave it empty and nothing will print.",
        "Box khaali hai — session ka naam tum khud likho. DPP / Test Paper aur Answer Key par chhoti line me wahi chhapega. Khaali chhod diya to kuch nahi chhapega.")}</p>

      {!confirming ? (
        <button type="button" className="btn-ghost px-4 py-3 font-black text-red-700"
          onClick={() => { setDone(false); setConfirming(true); }}>
          ↻ {L("Session reset — start new session", "Session reset karo — naya session shuru karo")}
        </button>
      ) : (
        <div role="alert" className="space-y-3 rounded-2xl border-2 border-red-500 bg-red-50 p-4">
          <p className="text-lg font-black text-red-800">{L(
            "Are you sure? Start a new session?",
            "Pakka? Naya session shuru karun?")}</p>
          <p className="font-semibold text-red-900">{L(
            "Reset will apply to all classes together (one institute session). Numbering will still run class-wise separately.",
            "Reset saari class par ek saath lagega (ek institute session). Numbering class-wise alag chalti rahegi.")}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-white p-3">
              <p className="font-black text-red-700">{L("This will be cleared:", "Ye saaf ho jayega:")}</p>
              <ul className="mt-1 list-disc pl-5 font-semibold">
                <li>{L("DPP number, chapter DPP number and Test number — all back to 1",
                        "DPP number, chapter ka DPP number aur Test number — sab phir 1 se")}</li>
                <li>{L("Question repeat record — same questions can come again in the new session (never repeat inside one session)",
                        "Sawal repeat wala record — naye session me wahi sawal phir aa sakenge (ek session ke andar kabhi repeat nahi)")}</li>
                <li>{L("Teaching status — sub-topics back to Not Started, no chapter Ongoing until you pick one",
                        "Teaching ka status — sub-topic phir Not Started, koi chapter Ongoing nahi jab tak tum khud na chuno")}</li>
                <li>{L("Get percentage / date / page commands — boxes empty again, you fill them",
                        "Get ke percentage / date / page command — box phir khaali, tum bharoge")}</li>
                <li>{L("Student practice results, schedule plan and teaching progress record",
                        "Bachcho ke practice result, schedule plan aur padhai-progress ka record")}</li>
              </ul>
            </div>
            <div className="rounded-xl bg-white p-3">
              <p className="font-black text-green-700">{L("This will stay safe:", "Ye bacha rahega:")}</p>
              <ul className="mt-1 list-disc pl-5 font-semibold">
                <li>{L("Teaching chapter and sub-topic names — no need to add again",
                        "Teaching ke chapter aur sub-topic ke naam — dobara add nahi karna padega")}</li>
                <li>{L("All bank questions, including photo-made questions — no need to send photos again",
                        "Bank ke saare sawal, photo se bane sawal bhi — dobara photo nahi bhejni padegi")}</li>
                <li>{L("Old papers in history, with their session name — download again anytime",
                        "Purane paper history me, apne session naam ke saath — kabhi bhi dobara download kar sakoge")}</li>
                <li>{L("Session name written in the box above — change it first if the new session has a new name",
                        "Upar box me likha session naam — naye session ka naam alag hai to pehle woh badal lo")}</li>
              </ul>
            </div>
          </div>
          <p className="font-semibold text-red-900">{L(
            "After reset, just mark the chapter / sub-topic Ongoing in Teaching and the DPP will be made from the bank.",
            "Reset ke baad bas Teaching me chapter / sub-topic ko Ongoing kar do, DPP bank ke sawalo se ban jayega.")}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-gold flex-1 py-4 text-lg font-black"
              onClick={() => { onReset(); setConfirming(false); setDone(true); }}>
              {L("Yes, start new session", "Haan, naya session shuru karo")}
            </button>
            <button type="button" className="btn-ghost flex-1 py-4 text-lg font-black"
              onClick={() => setConfirming(false)}>
              {L("No, keep it", "Nahi, rehne do")}
            </button>
          </div>
        </div>
      )}
      {done && (
        <p role="status" className="rounded-2xl border-2 border-green-600 bg-green-50 p-3 font-black text-green-800">
          {L("✓ New session started. Numbering is back to 1. Chapter/sub-topic names and bank questions are safe — just mark the chapter Ongoing in Teaching.",
             "✓ Naya session shuru ho gaya. Numbering phir 1 se hai. Chapter/sub-topic ke naam aur bank ke sawal surakshit hain — bas Teaching me chapter ko Ongoing kar do.")}
        </p>
      )}
    </div>
  );
}
