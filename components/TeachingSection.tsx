"use client";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";

// Teaching section (Manish order 20 Dec 2026):
// Teacher apna Topic/Sub-topic khud add karega — jab chahe, jitni baar chahe,
// chapter-by-chapter (Real Numbers shuru to woh add, Polynomial par gaya to woh).
// Topic status: Ongoing / Completed (2) — option hamesha yahi do.
// Session reset ke baad chapter ka koi status nahi hota (andar
// "not_started", badge par Not Started dikhta hai) jab tak teacher
// khud Ongoing/Completed na chune. Naam bache rehte hain.
// Sub-topic status: Not Started / Ongoing / Completed (3).
// Roz ki class ki photo yahi se bheji jayegi — photo Talk Me wale raste se
// Supabase bucket `feedback-images` + feedback table row bankar team tak
// pahunchegi. Record is device ke browser (localStorage) me, class-wise alag.

type TopicChoice = "ongoing" | "completed"; // chapter ke sirf do option
type TopicStatus = TopicChoice | "not_started"; // reset ke baad ki haalat
type SubStatus = "not_started" | "ongoing" | "completed";
interface MySub { id: string; name: string; status: SubStatus }
interface MyTopic { id: string; name: string; status: TopicStatus; subs: MySub[] }
type ByClass = Record<string, MyTopic[]>;

const KEY = "dpp-teaching-my-topics-v1";
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const TOPIC_LABEL: Record<TopicChoice, { en: string; wa: string }> = {
  ongoing: { en: "Ongoing", wa: "Ongoing (chal raha hai)" },
  completed: { en: "Completed", wa: "Completed (padha diya)" },
};
const TOPIC_BADGE: Record<TopicStatus, { en: string; wa: string }> = {
  not_started: { en: "Not Started", wa: "Not Started (shuru nahi)" },
  ...TOPIC_LABEL,
};
const SUB_LABEL: Record<SubStatus, { en: string; wa: string }> = {
  not_started: { en: "Not Started", wa: "Not Started (shuru nahi)" },
  ongoing: { en: "Ongoing", wa: "Ongoing (chal raha hai)" },
  completed: { en: "Completed", wa: "Completed (padha diya)" },
};
const SUB_COLOR: Record<SubStatus, string> = {
  not_started: "bg-slate-200", ongoing: "bg-amber-200", completed: "bg-green-200",
};

/** Photo browser me hi chhoti karo (Talk Me jaisa) — upload tez, data bache. */
async function compressPhoto(file: File): Promise<{ dataUrl: string; blob: Blob }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("photo khuli nahi"));
      el.src = url;
    });
    const scale = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const cx = canvas.getContext("2d");
    if (!cx) throw new Error("canvas nahi mila");
    cx.fillStyle = "#FFFFFF";
    cx.fillRect(0, 0, canvas.width, canvas.height);
    cx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("photo bani nahi"))), "image/jpeg", 0.82));
    return { dataUrl, blob };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function TeachingSection({ lang, cls, onPhotoHybrid }: {
  lang: Lang;
  cls: number;
  // Hybrid: photo ke baad peeche AI sawal bank me jodega; jawab me
  // user ko dikhane wali saaf line milegi. DPP is par kabhi atke nahi.
  onPhotoHybrid?: (p: { chapterName: string; subTopicName: string;
    note: string; dataUrl: string; photoPath: string }) => Promise<string>;
}) {
  const L = (en: string, wa: string) => (lang === "en" ? en : wa);
  const [byClass, setByClass] = useState<ByClass>({});
  const [loaded, setLoaded] = useState(false);
  const [newTopic, setNewTopic] = useState("");
  const [newTopicStatus, setNewTopicStatus] = useState<TopicChoice>("ongoing");
  const [subDraft, setSubDraft] = useState<Record<string, { name: string; status: SubStatus }>>({});

  // Photo
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [photo, setPhoto] = useState<{ dataUrl: string; blob: Blob } | null>(null);
  const [photoFor, setPhotoFor] = useState("");
  const [photoNote, setPhotoNote] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoMsg, setPhotoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const uploadedPathRef = useRef(""); // upload ho gaya, summary baki ho to dobara upload nahi

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setByClass(JSON.parse(raw) as ByClass);
    } catch { /* kharab record ho to khaali shuru */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(KEY, JSON.stringify(byClass)); } catch { /* quota */ }
  }, [byClass, loaded]);

  useEffect(() => { setPhotoFor(""); }, [cls]);

  const mine = byClass[String(cls)] ?? [];
  const setMine = (topics: MyTopic[]) =>
    setByClass((b) => ({ ...b, [String(cls)]: topics }));

  const addTopic = () => {
    const name = newTopic.trim();
    if (!name) return;
    setMine([...mine, { id: uid(), name, status: newTopicStatus, subs: [] }]);
    setNewTopic("");
  };
  const patchTopic = (id: string, fn: (t: MyTopic) => MyTopic) =>
    setMine(mine.map((t) => (t.id === id ? fn(t) : t)));
  const addSub = (topicId: string) => {
    const draft = subDraft[topicId] ?? { name: "", status: "not_started" as SubStatus };
    const name = draft.name.trim();
    if (!name) return;
    patchTopic(topicId, (t) => ({ ...t, subs: [...t.subs, { id: uid(), name, status: draft.status }] }));
    setSubDraft((d) => ({ ...d, [topicId]: { name: "", status: "not_started" } }));
  };

  async function pickPhoto(file: File | undefined) {
    if (!file) return;
    setPhotoMsg(null);
    uploadedPathRef.current = "";
    try {
      setPhoto(await compressPhoto(file));
    } catch {
      setPhoto(null);
      setPhotoMsg({ ok: false, text: L("This photo could not be opened. Please choose another photo.",
        "Ye photo khul nahi payi. Dusri photo chuno.") });
    }
  }

  async function sendPhoto() {
    if (!photo || photoBusy) return;
    setPhotoBusy(true);
    setPhotoMsg(null);
    try {
      const fb = await import("@/lib/feedback");
      if (!uploadedPathRef.current)
        uploadedPathRef.current = await fb.uploadFeedbackImage(photo.blob);
      const today = new Date().toLocaleDateString("en-IN",
        { day: "numeric", month: "short", year: "numeric" });
      await fb.submitFeedback({
        name: "Teacher (Teaching photo)",
        type: "change",
        message: [
          `Teaching photo — Class ${cls}`,
          photoFor ? `Topic/Sub-topic: ${photoFor}` : "Topic/Sub-topic: (chuna nahi)",
          `Date: ${today}`,
          photoNote.trim() ? `Note: ${photoNote.trim()}` : null,
          `Photo path: feedback-images/${uploadedPathRef.current}`,
        ].filter(Boolean).join(" | "),
        page: "Teaching",
        chapter: photoFor || `Class ${cls}`,
        level: "photo",
      });
      const sentDataUrl = photo.dataUrl;
      const sentPath = uploadedPathRef.current;
      const sentFor = photoFor;
      const sentNote = photoNote.trim();
      setPhoto(null);
      setPhotoNote("");
      uploadedPathRef.current = "";
      setPhotoMsg({ ok: true, text: L("✓ Photo received. Questions from this photo are being added to the bank…",
        "✓ Photo mil gayi. Is photo se sawal bank me jud rahe hain…") });
      // Hybrid peeche chale — DPP banana is par kabhi atke nahi.
      if (onPhotoHybrid) {
        const [chapterName, ...rest] = sentFor.split(" — ");
        onPhotoHybrid({ chapterName: (chapterName ?? "").trim(),
          subTopicName: rest.join(" — ").trim(), note: sentNote,
          dataUrl: sentDataUrl, photoPath: sentPath })
          .then((line) => setPhotoMsg({ ok: true, text: line }))
          .catch(() => setPhotoMsg({ ok: true, text: L(
            "✓ Photo received and reached the team. DPP will keep coming from the bank.",
            "✓ Photo mil gayi aur team tak pahunch gayi. DPP bank se banta rahega.") }));
      }
    } catch {
      // Preview yahi rahega — teacher dobara Bhejo daba sakta hai.
      setPhotoMsg({ ok: false, text: L("Photo could not be sent. Check internet and tap Send again — your photo is still here.",
        "Photo bhej nahi paya. Internet dekho aur dobara Bhejo dabao — tumhari photo yahi hai, gayab nahi hui.") });
    }
    setPhotoBusy(false);
  }

  return (
    <div className="space-y-3">
      {/* Roz ki class ki photo — sabse upar, bada aur saaf button */}
      <div className="card space-y-3">
        <h3 className="text-lg font-black text-brand">
          {L("Send today's class photo", "Aaj ki class ki photo bhejo")}</h3>
        <p className="text-sm text-slate-600">{L(
          "Take a photo of what you taught today and send it from here. Choose which sub-topic the photo is of.",
          "Aaj jo padhaya, uski photo yahi se bhejo. Saath me chuno ki photo kis sub-topic ki hai.")}</p>
        <input ref={fileRef} type="file" accept="image/*" className="hidden"
          aria-label={L("Choose photo", "Photo chuno")}
          onChange={(e) => { pickPhoto(e.target.files?.[0]); e.target.value = ""; }} />
        <button type="button" className="btn-gold w-full py-5 text-xl font-black"
          onClick={() => fileRef.current?.click()}>
          📷 {L("Send today's class photo", "Aaj ki class ki photo bhejo")}
        </button>
        {photo && (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.dataUrl} alt={L("Chosen photo", "Chuni hui photo")}
              className="max-h-72 w-full rounded-2xl border object-contain" />
            <label className="block font-semibold">
              {L("This photo is of which topic / sub-topic?", "Ye photo kis topic / sub-topic ki hai?")}
              <select className="input mt-1" value={photoFor}
                onChange={(e) => setPhotoFor(e.target.value)}>
                <option value="">{L("— Choose —", "— Chuno —")}</option>
                {mine.length > 0 && (
                  <optgroup label={L("My added topics", "Mere add kiye topic")}>
                    {mine.flatMap((t) => [
                      <option key={t.id} value={t.name}>{t.name}</option>,
                      ...t.subs.map((s) => (
                        <option key={s.id} value={`${t.name} — ${s.name}`}>{t.name} — {s.name}</option>)),
                    ])}
                  </optgroup>
                )}
              </select>
            </label>
            {mine.length === 0 && (
              <p className="text-sm text-slate-600">{L(
                "No topic added yet for this class. You can still send the photo — just write the topic name in the note below.",
                "Is class me abhi koi topic add nahi hai. Photo phir bhi bhej sakte ho — neeche note me topic ka naam likh do.")}</p>
            )}
            <label className="block font-semibold">
              {L("Note (only if you want)", "Note (chaaho to likho)")}
              <input className="input mt-1" value={photoNote}
                placeholder={L("e.g. Today taught till example 5", "Jaise: Aaj example 5 tak padhaya")}
                onChange={(e) => setPhotoNote(e.target.value)} />
            </label>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-primary flex-1 py-4 text-lg font-black"
                disabled={photoBusy} onClick={sendPhoto}>
                {photoBusy ? L("Sending…", "Bhej raha hai…") : L("Send photo", "Photo bhejo")}
              </button>
              <button type="button" className="btn-ghost py-4" disabled={photoBusy}
                onClick={() => { setPhoto(null); uploadedPathRef.current = ""; }}>
                {L("Remove photo", "Photo hatao")}
              </button>
            </div>
          </div>
        )}
        {photoMsg && (
          <p role="status" className={`rounded-2xl border-2 p-3 font-semibold ${
            photoMsg.ok ? "border-green-600 bg-green-50 text-green-800"
                        : "border-red-500 bg-red-50 text-red-800"}`}>
            {photoMsg.text}</p>
        )}
      </div>

      {/* Teacher ke apne topic/sub-topic */}
      <div className="card space-y-3">
        <h3 className="text-lg font-black text-brand">
          {L(`My topics — Class ${cls}`, `Mere topic — Class ${cls}`)}</h3>
        <p className="text-sm text-slate-600">{L(
          "Add a topic when you start it — like Real Numbers now, Polynomials when you reach it. Add as many times as you want.",
          "Jab topic shuru karo tab add karo — jaise abhi Real Numbers, Polynomial par jao tab woh. Jitni baar chaaho add kar sakte ho.")}</p>
        <div className="flex flex-wrap gap-2">
          <input className="input min-w-0 flex-1" value={newTopic}
            placeholder={L("Topic name, e.g. Real Numbers", "Topic ka naam, jaise Real Numbers")}
            onChange={(e) => setNewTopic(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") addTopic(); }} />
          <select className="input w-auto" value={newTopicStatus} aria-label={L("Topic status", "Topic ka status")}
            onChange={(e) => setNewTopicStatus(e.target.value as TopicChoice)}>
            {(Object.keys(TOPIC_LABEL) as TopicChoice[]).map((k) =>
              <option key={k} value={k}>{TOPIC_LABEL[k][lang]}</option>)}
          </select>
          <button type="button" className="btn-primary px-5 font-black" onClick={addTopic}>
            + {L("Add topic", "Topic add karo")}</button>
        </div>

        {mine.length === 0 && (
          <p className="text-slate-500">{L(
            "No topic added yet for this class. Add the topic you are teaching now.",
            "Is class me abhi koi topic add nahi hai. Jo abhi padha rahe ho, woh topic add karo.")}</p>
        )}

        {mine.map((t) => {
          const draft = subDraft[t.id] ?? { name: "", status: "not_started" as SubStatus };
          return (
            <div key={t.id} className="rounded-2xl border p-3" style={{ borderColor: "#DCE6F5" }}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="min-w-0 flex-1 text-lg font-bold text-brand">{t.name}</span>
                <span className={`badge ${t.status === "completed" ? "bg-green-200" : t.status === "ongoing" ? "bg-amber-200" : "bg-slate-200"}`}>
                  {TOPIC_BADGE[t.status][lang]}</span>
                {/* Chapter ke sirf do option: Ongoing / Completed.
                    Reset ke baad dono band (Not Started) jab tak teacher na chune. */}
                {(Object.keys(TOPIC_LABEL) as TopicChoice[]).map((k) => (
                  <button key={k} type="button" aria-pressed={t.status === k}
                    className={t.status === k ? "btn-primary px-3 py-2 text-sm font-black" : "btn-ghost px-3 py-2 text-sm font-black"}
                    onClick={() => patchTopic(t.id, (x) => ({ ...x, status: k }))}>
                    {TOPIC_LABEL[k][lang]}</button>
                ))}
                <button type="button" className="btn-ghost px-3 py-2 text-sm"
                  onClick={() => setMine(mine.filter((x) => x.id !== t.id))}>
                  {L("Remove", "Hatao")}</button>
              </div>

              <p className="mt-3 font-semibold text-brand">
                {L(`Sub-topics of this topic (${t.subs.length})`,
                   `Is topic ke sub-topic (${t.subs.length})`)}</p>
              {t.subs.length === 0 && (
                <p className="mt-1 text-sm text-slate-500">{L(
                  "No sub-topic yet. Add below how many sub-topics this topic has, one by one.",
                  "Abhi koi sub-topic nahi hai. Neeche ek-ek karke add karo ki is topic ke kitne sub-topic hain.")}</p>
              )}
              <div className="mt-2 space-y-2">
                {t.subs.map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center gap-2 border-t pt-2">
                    <span className="min-w-0 flex-1">{s.name}</span>
                    <span className={`badge ${SUB_COLOR[s.status]}`}>{SUB_LABEL[s.status][lang]}</span>
                    <select className="input w-auto" value={s.status} aria-label={`${s.name} status`}
                      onChange={(e) => patchTopic(t.id, (x) => ({
                        ...x, subs: x.subs.map((y) => y.id === s.id
                          ? { ...y, status: e.target.value as SubStatus } : y) }))}>
                      {(Object.keys(SUB_LABEL) as SubStatus[]).map((k) =>
                        <option key={k} value={k}>{SUB_LABEL[k][lang]}</option>)}
                    </select>
                    <button type="button" className="btn-ghost px-3 py-2 text-sm"
                      onClick={() => patchTopic(t.id, (x) => ({ ...x, subs: x.subs.filter((y) => y.id !== s.id) }))}>
                      {L("Remove", "Hatao")}</button>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <input className="input min-w-0 flex-1" value={draft.name}
                  placeholder={L("Sub-topic name", "Sub-topic ka naam")}
                  onChange={(e) => setSubDraft((d) => ({ ...d, [t.id]: { ...draft, name: e.target.value } }))}
                  onKeyDown={(e) => { if (e.key === "Enter") addSub(t.id); }} />
                <select className="input w-auto" value={draft.status}
                  aria-label={L("Sub-topic status", "Sub-topic ka status")}
                  onChange={(e) => setSubDraft((d) => ({ ...d, [t.id]: { ...draft, status: e.target.value as SubStatus } }))}>
                  {(Object.keys(SUB_LABEL) as SubStatus[]).map((k) =>
                    <option key={k} value={k}>{SUB_LABEL[k][lang]}</option>)}
                </select>
                <button type="button" className="btn-gold px-4 font-black" onClick={() => addSub(t.id)}>
                  + {L("Add sub-topic", "Sub-topic add karo")}</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
