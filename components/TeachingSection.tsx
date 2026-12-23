"use client";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { chooseGroups } from "@/lib/teachingOrder";
import { MAX_PHOTOS, mergePhotoBatch, type PhotoItem } from "@/lib/photoBatch";
import { safeSetItem } from "@/lib/store";

// Teaching section (Manish order 20 Dec 2026):
// Teacher apna Topic/Sub-topic khud add karega — jab chahe, jitni baar chahe,
// chapter-by-chapter (Real Numbers shuru to woh add, Polynomial par gaya to woh).
// Topic (chapter) status: Not Started / Ongoing / Completed (3) —
// sub-topic jaisa hi (Batch 1 naya feature). Teacher chapter ko wapas
// Not Started bhi kar sakta hai. Session reset ke baad chapter
// Not Started rehta hai jab tak teacher khud na chune. Naam bache
// rehte hain, purana data nahi toot-ta ("not_started" pehle se tha).
// Sub-topic status: Not Started / Ongoing / Completed (3).
// Roz ki class ki photo yahi se bheji jayegi — photo Talk Me wale raste se
// Supabase bucket `feedback-images` + feedback table row bankar team tak
// pahunchegi. Record is device ke browser (localStorage) me, class-wise alag.

type TopicStatus = "not_started" | "ongoing" | "completed"; // chapter ke teen option
type SubStatus = "not_started" | "ongoing" | "completed";
interface MySub { id: string; name: string; status: SubStatus }
interface MyTopic { id: string; name: string; status: TopicStatus; subs: MySub[] }
type ByClass = Record<string, MyTopic[]>;

const KEY = "dpp-teaching-my-topics-v1";
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const TOPIC_LABEL: Record<TopicStatus, { en: string; wa: string }> = {
  not_started: { en: "Not Started", wa: "Not Started (shuru nahi)" },
  ongoing: { en: "Ongoing", wa: "Ongoing (chal raha hai)" },
  completed: { en: "Completed", wa: "Completed (padha diya)" },
};
const TOPIC_BADGE = TOPIC_LABEL;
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

export function TeachingSection({ lang, cls, className, syncEpoch = 0, onPhotoHybrid, onPdfHybrid, onRename }: {
  lang: Lang;
  cls: number;
  // Sync/session reset par sirf Teaching record dobara padho —
  // poora section remount karne se chuni hui photo/PDF (bheji
  // nahi) gayab ho jati thi (Batch A, point 5).
  syncEpoch?: number;
  className?: string; // teacher ki banayi class ka naam (screen/feedback ke liye)
  // Hybrid: photo ke baad peeche AI sawal bank me jodega; jawab me
  // user ko dikhane wali saaf line milegi. DPP is par kabhi atke nahi.
  onPhotoHybrid?: (p: { chapterName: string; subTopicName: string;
    subTopicNames: string[];
    note: string; dataUrl: string; photoPath: string },
    onProgress?: (line: string) => void) => Promise<string>;
  // PDF hybrid: poora chapter PDF ek baar me, page batch me AI padhega.
  onPdfHybrid?: (p: { chapterName: string; subTopicName: string;
    subTopicNames: string[];
    note: string; pageDataUrls: string[]; pdfName: string;
    pageCount: number; truncated: boolean; firstPagePath: string;
    kind?: "pdf" | "photos" },
    onProgress?: (line: string) => void) => Promise<string>;
  // Naam sudharna (Batch C, point 17): chapter/sub-topic ka naam
  // badle to bank sawal, purana record aur numbering bhi saath
  // badlein — page ye kaam karega, yahan sirf Teaching naam badlega.
  onRename?: (p: { oldChapter: string; newChapter: string;
    subOld?: string; subNew?: string }) => void;
}) {
  const L = (en: string, wa: string) => (lang === "en" ? en : wa);
  const clsLabel = className?.trim() || `Class ${cls}`;
  const [byClass, setByClass] = useState<ByClass>({});
  const [loaded, setLoaded] = useState(false);
  const [newTopic, setNewTopic] = useState("");
  const [newTopicStatus, setNewTopicStatus] = useState<TopicStatus>("ongoing");
  const [subDraft, setSubDraft] = useState<Record<string, { name: string; status: SubStatus }>>({});
  const [topicMsg, setTopicMsg] = useState("");
  const [saveError, setSaveError] = useState("");
  // Mitane par pakka poochho + undo (Batch 4, Problem 25): ek galat
  // tap se chapter/sub-topic kabhi seedha nahi mitega.
  type DeleteAsk =
    | { kind: "topic"; topic: MyTopic; index: number }
    | { kind: "sub"; topicId: string; topicName: string; sub: MySub; index: number };
  const [deleteAsk, setDeleteAsk] = useState<DeleteAsk | null>(null);
  const [undoDelete, setUndoDelete] = useState<DeleteAsk | null>(null);
  // Band-khula chapter (Manish 21 Dec): chapter simta rahe, click par
  // sub-topic khulein — 100+ sub-topic par bhi page chhota rahe.
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const toggleOpen = (id: string) => setOpenIds((o) => {
    const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n;
  });

  // Photo
  const fileRef = useRef<HTMLInputElement | null>(null);
  // "Aur photo jodo" dabane par gallery phir khulegi aur nayi photo
  // purani chuni photo ke saath judengi, hatengi nahi (Manish 21 Dec).
  const appendRef = useRef(false);
  const [photo, setPhoto] = useState<{ dataUrl: string; blob: Blob } | null>(null);
  const [photoFor, setPhotoFor] = useState("");
  const [photoNote, setPhotoNote] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoMsg, setPhotoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const uploadedPathRef = useRef(""); // upload ho gaya, summary baki ho to dobara upload nahi
  // PDF (poora chapter ek baar me)
  const pdfRef = useRef<HTMLInputElement | null>(null);
  const [pdf, setPdf] = useState<{ name: string; pageCount: number;
    dataUrls: string[]; blobs: Blob[]; truncated: boolean;
    kind?: "pdf" | "photos" } | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        // Purana/kharab record page crash na kare — sirf sahi
        // naam/status/sub-topic wala hissa rakho.
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        const clean: ByClass = {};
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          for (const [clsKey, list] of Object.entries(parsed)) {
            if (!Array.isArray(list)) continue;
            clean[clsKey] = list.flatMap((t) => {
              const topic = t as Partial<MyTopic> | null;
              if (!topic || typeof topic.name !== "string" || !topic.name.trim()) return [];
              const subs = Array.isArray(topic.subs) ? topic.subs.flatMap((s) => {
                const sub = s as Partial<MySub> | null;
                return sub && typeof sub.name === "string" && sub.name.trim()
                  ? [{ id: typeof sub.id === "string" && sub.id ? sub.id : uid(),
                      name: sub.name,
                      status: (["not_started", "ongoing", "completed"] as SubStatus[])
                        .includes(sub.status as SubStatus) ? sub.status as SubStatus : "not_started" as SubStatus }]
                  : [];
              }) : [];
              return [{ id: typeof topic.id === "string" && topic.id ? topic.id : uid(),
                name: topic.name,
                status: (["not_started", "ongoing", "completed"] as TopicStatus[])
                  .includes(topic.status as TopicStatus) ? topic.status as TopicStatus : "not_started" as TopicStatus,
                subs }];
            });
          }
        }
        setByClass(clean);
      }
    } catch { /* kharab record ho to khaali shuru */ }
    setLoaded(true);
    // syncEpoch badle to record dobara padho, par chuni photo/PDF,
    // note aur aadha likha naam waisa hi rahega (remount nahi).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncEpoch]);
  useEffect(() => {
    if (!loaded) return;
    // Save fail ho to saaf batao (Batch 4, Problem 32) — chup-chaap
    // "save ho gaya" wala bharosa kabhi nahi.
    const ok = safeSetItem(localStorage, KEY, JSON.stringify(byClass));
    setSaveError(ok ? "" : L(
      "Chapter/sub-topic could not be saved on this device (storage may be full). Download data backup from the top, free some space, then try again.",
      "Chapter/sub-topic is device par save nahi ho paya (jagah bhari ho sakti hai). Upar se Data download karke backup rakho, kuch jagah khaali karo, phir try karo."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [byClass, loaded]);

  // Aadha likha naam refresh/back par na khoye (Batch 4, Problem 23):
  // draft is tab ke session me rakho, class-wise alag.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(`dpp-teaching-draft-${cls}`);
      if (raw) {
        const d = JSON.parse(raw);
        if (typeof d?.newTopic === "string") setNewTopic(d.newTopic);
        if (d?.subDraft && typeof d.subDraft === "object") setSubDraft(d.subDraft);
      }
    } catch { /* draft na mile to khaali */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cls]);
  useEffect(() => {
    try {
      sessionStorage.setItem(`dpp-teaching-draft-${cls}`,
        JSON.stringify({ newTopic, subDraft }));
    } catch { /* ignore */ }
  }, [cls, newTopic, subDraft]);

  // Photo/PDF chuna ho par bheja na ho, ya naam aadha likha ho —
  // page band/refresh par browser poochhe (Problem 23).
  const hasUnsentWork = Boolean(photo || pdf || newTopic.trim()
    || photoNote.trim()
    || Object.values(subDraft).some((d) => d?.name?.trim()));
  useEffect(() => {
    if (!hasUnsentWork) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsentWork]);

  // Class badle to pichli class ke liye chuni photo/PDF yahi hata do —
  // warna woh galti se dusri class ke bank me jud sakti hai.
  useEffect(() => {
    setPhotoFor(""); setPhoto(null); setPdf(null); setPhotoNote("");
    setPhotoMsg(null); uploadedPathRef.current = "";
  }, [cls]);

  const mine = byClass[String(cls)] ?? [];
  // Chune hue chapter ke sub-topic — poora chapter PDF ho to AI inhi
  // me se khud pehchanega kaun sa sawal kis sub-topic ka hai.
  const subsOfChosen = (chosen: string) => {
    const chapter = chosen.split(" — ")[0]?.trim();
    return mine.find((t) => t.name === chapter)?.subs.map((x) => x.name) ?? [];
  };
  const setMine = (topics: MyTopic[]) =>
    setByClass((b) => ({ ...b, [String(cls)]: topics }));

  const nameKey = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
  const addTopic = () => {
    const name = newTopic.trim().replace(/\s+/g, " ");
    if (!name) return;
    // Ek hi chapter do baar add ho jaye to photo choose/Get percentage
    // dono jagah confusion hoga — dusri baar roko, saaf batao.
    if (mine.some((t) => nameKey(t.name) === nameKey(name))) {
      setTopicMsg(L(`"${name}" is already added in this class. Use that same chapter below.`,
        `"${name}" is class me pehle se add hai. Neeche wahi chapter use karo.`));
      return;
    }
    setTopicMsg("");
    const newId = uid();
    setMine([...mine, { id: newId, name, status: newTopicStatus, subs: [] }]);
    // Naya chapter khula rahe taaki sub-topic turant add ho sakein.
    setOpenIds((o) => new Set(o).add(newId));
    setNewTopic("");
    setNewTopicStatus("ongoing"); // agla naya chapter aam taur par ongoing hoga
  };
  const patchTopic = (id: string, fn: (t: MyTopic) => MyTopic) =>
    setMine(mine.map((t) => (t.id === id ? fn(t) : t)));
  const addSub = (topicId: string) => {
    const draft = subDraft[topicId] ?? { name: "", status: "not_started" as SubStatus };
    const name = draft.name.trim().replace(/\s+/g, " ");
    if (!name) return;
    const topic = mine.find((t) => t.id === topicId);
    if (topic?.subs.some((s) => nameKey(s.name) === nameKey(name))) {
      setTopicMsg(L(`"${name}" is already a sub-topic of "${topic.name}".`,
        `"${name}" pehle se "${topic.name}" ka sub-topic hai.`));
      return;
    }
    setTopicMsg("");
    patchTopic(topicId, (t) => ({ ...t, subs: [...t.subs, { id: uid(), name, status: draft.status }] }));
    setSubDraft((d) => ({ ...d, [topicId]: { name: "", status: "not_started" } }));
  };

  const confirmDelete = () => {
    if (!deleteAsk) return;
    if (deleteAsk.kind === "topic") {
      setMine(mine.filter((x) => x.id !== deleteAsk.topic.id));
    } else {
      patchTopic(deleteAsk.topicId, (x) => ({
        ...x, subs: x.subs.filter((y) => y.id !== deleteAsk.sub.id) }));
    }
    setUndoDelete(deleteAsk);
    setDeleteAsk(null);
  };
  const undoLastDelete = () => {
    if (!undoDelete) return;
    if (undoDelete.kind === "topic") {
      if (!mine.some((x) => x.id === undoDelete.topic.id)) {
        const next = [...mine];
        next.splice(Math.min(undoDelete.index, next.length), 0, undoDelete.topic);
        setMine(next);
      }
    } else {
      patchTopic(undoDelete.topicId, (x) => {
        if (x.subs.some((y) => y.id === undoDelete.sub.id)) return x;
        const subs = [...x.subs];
        subs.splice(Math.min(undoDelete.index, subs.length), 0, undoDelete.sub);
        return { ...x, subs };
      });
    }
    setUndoDelete(null);
    setTopicMsg(L("Back again — nothing was lost.", "Wapas aa gaya — kuch nahi khoya."));
  };

  // Naam sudharna (Batch C, point 17): galti ho to poora chapter
  // mitana na pade. Naam yahan badlega, bank/record/numbering page
  // onRename se saath badlega — kuch khoyega nahi.
  const [renameAsk, setRenameAsk] = useState<
    { kind: "topic"; topicId: string; draft: string }
    | { kind: "sub"; topicId: string; subId: string; draft: string } | null>(null);
  const confirmRename = () => {
    if (!renameAsk) return;
    const name = renameAsk.draft.trim().replace(/\s+/g, " ");
    if (!name) return;
    const topic = mine.find((t) => t.id === renameAsk.topicId);
    if (!topic) { setRenameAsk(null); return; }
    if (renameAsk.kind === "topic") {
      if (nameKey(name) === nameKey(topic.name)) { setRenameAsk(null); return; }
      if (mine.some((t) => t.id !== topic.id && nameKey(t.name) === nameKey(name))) {
        setTopicMsg(L(`"${name}" is already a chapter in this class. Choose another name.`,
          `"${name}" is class me pehle se ek chapter hai. Dusra naam rakho.`));
        return;
      }
      onRename?.({ oldChapter: topic.name, newChapter: name });
      patchTopic(topic.id, (t) => ({ ...t, name }));
      setTopicMsg(L(`Chapter name fixed: "${topic.name}" is now "${name}". Bank questions, old papers and numbering are safe.`,
        `Chapter ka naam sudhar gaya: "${topic.name}" ab "${name}" hai. Bank ke sawal, purane paper aur numbering surakshit hain.`));
    } else {
      const sub = topic.subs.find((x) => x.id === renameAsk.subId);
      if (!sub) { setRenameAsk(null); return; }
      if (nameKey(name) === nameKey(sub.name)) { setRenameAsk(null); return; }
      if (topic.subs.some((x) => x.id !== sub.id && nameKey(x.name) === nameKey(name))) {
        setTopicMsg(L(`"${name}" is already a sub-topic of "${topic.name}". Choose another name.`,
          `"${name}" pehle se "${topic.name}" ka sub-topic hai. Dusra naam rakho.`));
        return;
      }
      onRename?.({ oldChapter: topic.name, newChapter: topic.name,
        subOld: sub.name, subNew: name });
      patchTopic(topic.id, (t) => ({ ...t,
        subs: t.subs.map((x) => x.id === sub.id ? { ...x, name } : x) }));
      setTopicMsg(L(`Sub-topic name fixed: "${sub.name}" is now "${name}". Bank questions and old papers are safe.`,
        `Sub-topic ka naam sudhar gaya: "${sub.name}" ab "${name}" hai. Bank ke sawal aur purane paper surakshit hain.`));
    }
    setRenameAsk(null);
  };
  const renameForm = (label: string) => renameAsk && (
    <div className="mt-2 flex w-full flex-wrap items-center gap-2 rounded-2xl border-2 border-amber-500 bg-amber-50 p-3">
      {/* Naam box phone par poori chaudaai (audit 22 Dec raat: box
          59px tang tha, "Geometry" ka sirf "ry" dikhta tha — Save/
          Cancel button usi kataar me box ko daba rahe the). Ab box
          pehli kataar me poora, button dusri kataar me; badi screen
          par teeno ek kataar me. */}
      <input className="input w-full min-w-0 flex-[1_1_100%] sm:w-auto sm:flex-1" value={renameAsk.draft}
        aria-label={label} autoFocus
        onChange={(e) => setRenameAsk({ ...renameAsk, draft: e.target.value })}
        onKeyDown={(e) => { if (e.key === "Enter") confirmRename(); }} />
      <button type="button" className="btn-primary min-h-[48px] flex-1 px-4 font-black sm:flex-none"
        onClick={confirmRename}>{L("Save name", "Naam save karo")}</button>
      <button type="button" className="btn-ghost min-h-[48px] flex-1 px-4 font-black sm:flex-none"
        onClick={() => setRenameAsk(null)}>{L("Cancel", "Rehne do")}</button>
      <span className="w-full text-sm font-semibold text-amber-900">{L(
        "Only the name will change — bank questions, old papers and numbering will stay safe.",
        "Sirf naam badlega — bank ke sawal, purane paper aur numbering surakshit rahenge.")}</span>
    </div>
  );

  // Multiple photo (Manish 21 Dec): gallery ek saath kai photo de to
  // sab ek batch me; gallery sirf ek photo de to "Aur photo jodo" se
  // ek-ek karke judti jayein — pehli photo kabhi hate nahi. Ek photo
  // akeli ho to purana single-photo rasta, do ya zyada hon to batch
  // rasta (PDF page batch jaisa) — sab AI padh kar bank me jodega.
  async function pickPhotos(files: FileList | null, append = false) {
    const chosen = Array.from(files ?? []).filter((f) => f.type.startsWith("image/"));
    if (!chosen.length) return;
    setPhotoMsg(null);
    uploadedPathRef.current = "";
    // Pehle se chuni photo (single ya batch) — append me ye bachegi.
    const existing: PhotoItem[] = append
      ? photo ? [photo]
        : pdf?.kind === "photos"
          ? pdf.dataUrls.map((dataUrl, i) => ({ dataUrl, blob: pdf.blobs[i] }))
          : []
      : [];
    if (!append && chosen.length === 1) {
      try {
        setPdf(null);
        setPhoto(await compressPhoto(chosen[0]));
      } catch {
        setPhoto(null);
        setPhotoMsg({ ok: false, text: L("This photo could not be opened. Please choose another photo.",
          "Ye photo khul nahi payi. Dusri photo chuno.") });
      }
      return;
    }
    setPdfBusy(true);
    try {
      const room = Math.max(0, MAX_PHOTOS - existing.length);
      const compressed: PhotoItem[] = [];
      for (const f of chosen.slice(0, room)) {
        try { compressed.push(await compressPhoto(f)); } catch { /* kharab photo chhod, baaki chalegi */ }
      }
      if (!compressed.length && !existing.length) throw new Error("koi photo nahi khuli");
      const { items, dropped } = mergePhotoBatch(existing, compressed);
      setPhoto(null);
      setPdf({ name: `${items.length} photos`, pageCount: items.length,
        dataUrls: items.map((c) => c.dataUrl),
        blobs: items.map((c) => c.blob), truncated: false, kind: "photos" });
      const extra = chosen.length - room + dropped;
      if (extra > 0)
        setPhotoMsg({ ok: true, text: L(
          `${items.length} photos taken (up to ${MAX_PHOTOS} at once) — send these, then send the rest the same way.`,
          `${items.length} photo li gayi hain (ek baar me ${MAX_PHOTOS} tak) — ye bhej do, baaki phir isi tarah bhej dena.`) });
    } catch {
      if (!existing.length) setPdf(null);
      setPhotoMsg({ ok: false, text: L("These photos could not be opened. Please choose other photos.",
        "Ye photo khul nahi payi. Dusri photo chuno.") });
    }
    setPdfBusy(false);
  }

  async function sendPhoto() {
    if (!photo || photoBusy) return;
    // Chapter chune bina PDF/photo bheja to sawal kisi chapter me
    // jud hi nahi payenge aur DPP bank se kuch se kuch banega
    // (CL03, Manish 22 Dec raat). Chapter hai to pehle chuno.
    if (mine.length && !photoFor) {
      setPhotoMsg({ ok: false, text: L(
        "First choose which chapter / sub-topic this is of, then tap Send — questions will be made from this PDF for that same chapter only.",
        "Pehle chuno ye kis chapter / sub-topic ka hai, phir Bhejo dabao — is PDF se sawal usi chapter ke banege.") });
      return;
    }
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
          `Teaching photo — ${clsLabel}`,
          photoFor ? `Topic/Sub-topic: ${photoFor}` : "Topic/Sub-topic: (chuna nahi)",
          `Date: ${today}`,
          photoNote.trim() ? `Note: ${photoNote.trim()}` : null,
          `Photo path: feedback-images/${uploadedPathRef.current}`,
        ].filter(Boolean).join(" | "),
        page: "Teaching",
        chapter: photoFor || clsLabel,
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
          subTopicName: rest.join(" — ").trim(),
          subTopicNames: subsOfChosen(sentFor), note: sentNote,
          dataUrl: sentDataUrl, photoPath: sentPath },
          (line) => setPhotoMsg({ ok: true, text: line }))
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

  async function pickPdf(file: File | undefined) {
    if (!file) return;
    setPhotoMsg(null);
    const { PDF_MAX_BYTES, PDF_MAX_PAGES } = await import("@/lib/pdfPages");
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setPhotoMsg({ ok: false, text: L("This is not a PDF file. Please choose a PDF.",
        "Ye PDF file nahi hai. PDF chuno.") });
      return;
    }
    if (file.size > PDF_MAX_BYTES) {
      setPhotoMsg({ ok: false, text: L(
        `This PDF is too big (${Math.round(file.size / 1048576)} MB). Please send a PDF up to 25 MB, or split the chapter into smaller PDFs.`,
        `Ye PDF bahut bada hai (${Math.round(file.size / 1048576)} MB). 25 MB tak ka PDF bhejo, ya chapter ko chhote PDF me baant kar bhejo.`) });
      return;
    }
    setPdfBusy(true);
    try {
      const { renderPdfPages } = await import("@/lib/pdfPages");
      const rendered = await renderPdfPages(file);
      setPhoto(null);
      setPdf({ name: file.name, pageCount: rendered.pageCount,
        dataUrls: rendered.dataUrls, blobs: rendered.blobs,
        truncated: rendered.truncated });
      if (rendered.truncated)
        setPhotoMsg({ ok: true, text: L(
          `PDF has ${rendered.pageCount} pages. First ${PDF_MAX_PAGES} pages will be read — send the remaining pages as a separate PDF.`,
          `PDF me ${rendered.pageCount} page hain. Pehle ${PDF_MAX_PAGES} page padhe jayenge — baaki page alag PDF bana kar bhej dena.`) });
    } catch {
      setPdf(null);
      setPhotoMsg({ ok: false, text: L(
        "This PDF could not be opened (it may have a password). Please choose another PDF, or send photos of the pages.",
        "Ye PDF khul nahi paya (password ho sakta hai). Dusra PDF chuno, ya page ki photo bhej do.") });
    }
    setPdfBusy(false);
  }

  async function sendPdf() {
    if (!pdf || photoBusy) return;
    // Chapter chune bina PDF/photo bheja to sawal kisi chapter me
    // jud hi nahi payenge aur DPP bank se kuch se kuch banega
    // (CL03, Manish 22 Dec raat). Chapter hai to pehle chuno.
    if (mine.length && !photoFor) {
      setPhotoMsg({ ok: false, text: L(
        "First choose which chapter / sub-topic this is of, then tap Send — questions will be made from this PDF for that same chapter only.",
        "Pehle chuno ye kis chapter / sub-topic ka hai, phir Bhejo dabao — is PDF se sawal usi chapter ke banege.") });
      return;
    }
    setPhotoBusy(true);
    setPhotoMsg(null);
    try {
      const fb = await import("@/lib/feedback");
      // Page photo team tak bhi jayein — AI fail ho to team wahi dekh
      // kar sawal jodegi. Ek-aadh upload fail ho to bhi kaam chalega.
      const paths: string[] = [];
      for (const blob of pdf.blobs) {
        try { paths.push(await fb.uploadFeedbackImage(blob)); } catch { /* aage badho */ }
      }
      const today = new Date().toLocaleDateString("en-IN",
        { day: "numeric", month: "short", year: "numeric" });
      const isPhotos = pdf.kind === "photos";
      await fb.submitFeedback({
        name: isPhotos ? "Teacher (Teaching photos)" : "Teacher (Teaching PDF)",
        type: "change",
        message: [
          isPhotos ? `Teaching photos (${pdf.pageCount}) — ${clsLabel}` : `Teaching PDF — ${clsLabel}`,
          photoFor ? `Topic/Sub-topic: ${photoFor}` : "Topic/Sub-topic: (chuna nahi)",
          isPhotos ? `Photos: ${pdf.pageCount} ek saath` : `PDF: ${pdf.name} (${pdf.pageCount} page${pdf.truncated ? ", pehle 20 padhe" : ""})`,
          `Date: ${today}`,
          photoNote.trim() ? `Note: ${photoNote.trim()}` : null,
          paths.length ? `Page photo path: ${paths.map((x) => `feedback-images/${x}`).join(", ")}` : "Page photo upload nahi hua",
          isPhotos ? "Note: Ek saath bheji gayi photos — inke questions ko hybrid pool me use karna hai." : null,
        ].filter(Boolean).join(" | "),
        page: "Teaching",
        chapter: photoFor || clsLabel,
        level: isPhotos ? "photo" : "pdf",
      });
      const sent = { ...pdf };
      const sentFor = photoFor;
      const sentNote = photoNote.trim();
      setPdf(null);
      setPhotoNote("");
      setPhotoMsg({ ok: true, text: isPhotos ? L(
        `✓ ${sent.pageCount} photos received. Questions from these photos are being added to the bank… this can take a few minutes, DPP keeps working.`,
        `✓ ${sent.pageCount} photo mil gayi. In photo se sawal bank me jud rahe hain… kuch minute lag sakte hain, DPP chalta rahega.`)
        : L(
        "✓ PDF received. Questions from this PDF are being added to the bank… this can take a few minutes, DPP keeps working.",
        "✓ PDF mil gaya. Is PDF se sawal bank me jud rahe hain… kuch minute lag sakte hain, DPP chalta rahega.") });
      if (onPdfHybrid) {
        const [chapterName, ...rest] = sentFor.split(" — ");
        onPdfHybrid({ chapterName: (chapterName ?? "").trim(),
          subTopicName: rest.join(" — ").trim(),
          subTopicNames: subsOfChosen(sentFor), note: sentNote,
          pageDataUrls: sent.dataUrls, pdfName: sent.name,
          pageCount: sent.pageCount, truncated: sent.truncated,
          firstPagePath: paths[0] ?? "", kind: sent.kind },
          (line) => setPhotoMsg({ ok: true, text: line }))
          .then((line) => setPhotoMsg({ ok: true, text: line }))
          .catch(() => setPhotoMsg({ ok: true, text: sent.kind === "photos" ? L(
            "✓ Photos received and reached the team. DPP will keep coming from the bank.",
            "✓ Photo mil gayi aur team tak pahunch gayi. DPP bank se banta rahega.")
          : L(
            "✓ PDF received and reached the team. DPP will keep coming from the bank.",
            "✓ PDF mil gaya aur team tak pahunch gaya. DPP bank se banta rahega.") }));
      }
    } catch {
      setPhotoMsg({ ok: false, text: pdf.kind === "photos" ? L(
        "Photos could not be sent. Check internet and tap Send again — your photos are still here.",
        "Photo bhej nahi payi. Internet dekho aur dobara Bhejo dabao — tumhari photo yahi hai, gayab nahi hui.")
        : L(
        "PDF could not be sent. Check internet and tap Send again — your PDF is still here.",
        "PDF bhej nahi paya. Internet dekho aur dobara Bhejo dabao — tumhara PDF yahi hai, gayab nahi hua.") });
    }
    setPhotoBusy(false);
  }

  return (
    <div className="space-y-3">
      {/* Roz ki class ki photo — sabse upar, bada aur saaf button */}
      <div className="card card-tight space-y-3">
        <h3 className="text-lg font-black text-brand">
          {L("Send today's class photo or chapter PDF", "Aaj ki class ki photo ya chapter ka PDF bhejo")}</h3>
        <p className="text-sm text-slate-600">{L(
          "Send photos of what you taught today — choose many photos at once, or add them one by one with “Add more photos” (up to 30 at once) — or the whole chapter PDF at once (up to 20 pages, 25 MB). For a whole chapter PDF just choose the chapter — questions will go into the right sub-topics by themselves. Choose a sub-topic only when the photo/PDF is of that one sub-topic.",
          "Aaj jo padhaya uski photo bhejo — ek saath bahut saari photo chuno, ya “Aur photo jodo” se ek-ek karke jodte jao (ek baar me 30 tak) — ya poore chapter ka PDF ek baar me bhejo (20 page tak, 25 MB tak). Poore chapter ke PDF ke liye sirf chapter chuno — sawal sahi sub-topic me khud jud jayenge. Sub-topic tabhi chuno jab photo/PDF sirf usi ek sub-topic ka ho.")}</p>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden"
          aria-label={L("Choose photos", "Photo chuno")}
          onChange={(e) => { pickPhotos(e.target.files, appendRef.current); appendRef.current = false; e.target.value = ""; }} />
        <input ref={pdfRef} type="file" accept="application/pdf,.pdf" className="hidden"
          aria-label={L("Choose PDF", "PDF chuno")}
          onChange={(e) => { pickPdf(e.target.files?.[0]); e.target.value = ""; }} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-gold min-w-0 flex-1 py-5 text-xl font-black"
            onClick={() => fileRef.current?.click()}>
            📷 {pdfBusy ? L("Opening photos…", "Photo khul rahi hai…") : L("Send photos", "Photo bhejo")}
          </button>
          <button type="button" className="btn-primary min-w-0 flex-1 py-5 text-xl font-black"
            disabled={pdfBusy} onClick={() => pdfRef.current?.click()}>
            📄 {pdfBusy ? L("Opening PDF…", "PDF khul raha hai…")
              : L("Send chapter PDF", "Chapter ka PDF bhejo")}
          </button>
        </div>
        {(photo || pdf) && (
          <div className="space-y-3">
            {photo && (<>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.dataUrl} alt={L("Chosen photo", "Chuni hui photo")}
              className="max-h-72 w-full rounded-2xl border object-contain" /></>)}
            {pdf && pdf.kind === "photos" && (
              <div className="rounded-2xl border p-3">
                <p className="font-bold">📷 {L(`${pdf.pageCount} photos chosen`, `${pdf.pageCount} photo chuni gayi`)}</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {pdf.dataUrls.map((u, i) => (
                    <div key={i} className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={u} alt={L(`Chosen photo ${i + 1}`, `Chuni hui photo ${i + 1}`)}
                        className="h-24 w-full rounded-xl border object-cover" />
                      <button type="button" aria-label={L(`Remove photo ${i + 1}`, `Photo ${i + 1} hatao`)}
                        className="absolute right-1 top-1 rounded-full bg-black/70 px-2 py-0.5 font-black text-white"
                        onClick={() => {
                          const dataUrls = pdf.dataUrls.filter((_, j) => j !== i);
                          const blobs = pdf.blobs.filter((_, j) => j !== i);
                          if (!dataUrls.length) { setPdf(null); return; }
                          setPdf({ ...pdf, name: `${dataUrls.length} photos`,
                            pageCount: dataUrls.length, dataUrls, blobs });
                        }}>✕</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {pdf && pdf.kind !== "photos" && (
              <div className="rounded-2xl border p-3">
                <p className="font-bold">📄 {pdf.name}</p>
                <p className="text-sm text-slate-600">{L(
                  `${pdf.pageCount} pages${pdf.truncated ? " — first 20 will be read" : ""}`,
                  `${pdf.pageCount} page${pdf.truncated ? " — pehle 20 padhe jayenge" : ""}`)}</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pdf.dataUrls[0]} alt={L("First page of PDF", "PDF ka pehla page")}
                  className="mt-2 max-h-72 w-full rounded-2xl border object-contain" />
              </div>
            )}
            <label className="block font-semibold">
              {photo || pdf?.kind === "photos" ? L("These photos are of which chapter / sub-topic?", "Ye photo kis chapter / sub-topic ki hai?") : L("This PDF is of which chapter? (whole chapter = choose only the chapter)", "Ye PDF kis chapter ka hai? (poora chapter hai to sirf chapter chuno)")}
              <select className="input mt-1" value={photoFor}
                onChange={(e) => setPhotoFor(e.target.value)}>
                <option value="">{L("— Choose —", "— Chuno —")}</option>
                {/* Order (Manish 20 Dec): ongoing chapter ka poora-chapter
                    option + uske sub-topic pehle, baaki chapter neeche.
                    Ongoing na ho to sabse haal ka chapter upar. */}
                {(() => {
                  const groups = chooseGroups(mine);
                  const optionsOf = (topics: MyTopic[]) => topics.flatMap((t) => [
                    <option key={t.id} value={t.name}>{t.name} {L("(whole chapter)", "(poora chapter)")}</option>,
                    ...t.subs.map((s) => (
                      <option key={s.id} value={`${t.name} — ${s.name}`}>{t.name} — {s.name}</option>)),
                  ]);
                  return (<>
                    {groups.first.length > 0 && (
                      <optgroup label={groups.firstIsOngoing
                        ? L("Ongoing chapter — first", "Ongoing chapter — pehle ye")
                        : L("Most recent chapter", "Sabse haal ka chapter")}>
                        {optionsOf(groups.first)}
                      </optgroup>
                    )}
                    {groups.rest.length > 0 && (
                      <optgroup label={L("Other chapters", "Baaki chapter")}>
                        {optionsOf(groups.rest)}
                      </optgroup>
                    )}
                  </>);
                })()}
              </select>
            </label>
            {mine.length === 0 && (
              <p className="text-sm text-slate-600">{L(
                "No topic added yet for this class. You can still send it — just write the topic name in the note below.",
                "Is class me abhi koi topic add nahi hai. Phir bhi bhej sakte ho — neeche note me topic ka naam likh do.")}</p>
            )}
            <label className="block font-semibold">
              {L("Note (only if you want)", "Note (chaaho to likho)")}
              <input className="input mt-1" value={photoNote}
                placeholder={L("e.g. Today taught till example 5", "Jaise: Aaj example 5 tak padhaya")}
                onChange={(e) => setPhotoNote(e.target.value)} />
            </label>
            {(photo || pdf?.kind === "photos") && (
              <button type="button" className="btn-gold w-full py-4 text-lg font-black"
                disabled={photoBusy || pdfBusy}
                onClick={() => { appendRef.current = true; fileRef.current?.click(); }}>
                ➕ {L("Add more photos", "Aur photo jodo")}
                {pdf?.kind === "photos" ? ` (${pdf.pageCount}/${MAX_PHOTOS})` : ` (1/${MAX_PHOTOS})`}
              </button>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-primary flex-1 py-4 text-lg font-black"
                disabled={photoBusy} onClick={photo ? sendPhoto : sendPdf}>
                {photoBusy ? L("Sending…", "Bhej raha hai…")
                  : photo || pdf?.kind === "photos" ? L("Send photos", "Photo bhejo") : L("Send PDF", "PDF bhejo")}
              </button>
              <button type="button" className="btn-ghost py-4" disabled={photoBusy}
                onClick={() => { setPhoto(null); setPdf(null); uploadedPathRef.current = ""; }}>
                {photo || pdf?.kind === "photos" ? L("Remove photos", "Photo hatao") : L("Remove PDF", "PDF hatao")}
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
      <div className="card card-tight space-y-3">
        <h3 className="text-lg font-black text-brand">
          {L(`My topics — ${clsLabel}`, `Mere topic — ${clsLabel}`)}</h3>
        <p className="text-sm text-slate-600">{L(
          "Add a topic when you start it — like Real Numbers now, Polynomials when you reach it. Add as many times as you want.",
          "Jab topic shuru karo tab add karo — jaise abhi Real Numbers, Polynomial par jao tab woh. Jitni baar chaaho add kar sakte ho.")}</p>
        <div className="flex flex-wrap items-center gap-2">
          <input className="input min-w-0 flex-[1_1_170px]" value={newTopic}
            placeholder={L("Topic name, e.g. Real Numbers", "Topic ka naam, jaise Real Numbers")}
            onChange={(e) => setNewTopic(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") addTopic(); }} />
          <select className="input input-compact max-w-[46%] shrink-0" value={newTopicStatus} aria-label={L("Topic status", "Topic ka status")}
            onChange={(e) => setNewTopicStatus(e.target.value as TopicStatus)}>
            {(Object.keys(TOPIC_LABEL) as TopicStatus[]).map((k) =>
              <option key={k} value={k}>{TOPIC_LABEL[k][lang]}</option>)}
          </select>
          <button type="button" className="btn-primary chip shrink-0 font-black" onClick={addTopic}>
            + {L("Add topic", "Topic add karo")}</button>
        </div>
        {topicMsg && (
          <p role="alert" className="rounded-2xl border-2 border-amber-500 bg-amber-50 p-3 font-bold text-amber-900">
            {topicMsg}</p>
        )}
        {saveError && (
          <p role="alert" className="rounded-2xl border-2 border-red-500 bg-red-50 p-3 font-bold text-red-800">
            ⚠ {saveError}</p>
        )}
        {undoDelete && (
          <div role="status" className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-amber-500 bg-amber-50 p-3">
            <span className="min-w-0 flex-1 font-bold text-amber-900">
              {undoDelete.kind === "topic"
                ? L(`"${undoDelete.topic.name}" chapter removed (with its ${undoDelete.topic.subs.length} sub-topics).`,
                    `"${undoDelete.topic.name}" chapter hata diya (uske ${undoDelete.topic.subs.length} sub-topic ke saath).`)
                : L(`"${undoDelete.sub.name}" sub-topic removed from "${undoDelete.topicName}".`,
                    `"${undoDelete.sub.name}" sub-topic "${undoDelete.topicName}" se hata diya.`)}
            </span>
            <button type="button" className="btn-primary px-4 py-2 font-black"
              onClick={undoLastDelete}>
              ↩ {L("Undo — bring it back", "Undo — wapas lao")}</button>
            <button type="button" className="btn-ghost px-3 py-2 font-bold"
              onClick={() => setUndoDelete(null)}>
              {L("OK", "Theek hai")}</button>
          </div>
        )}

        {mine.length === 0 && (
          <p className="text-slate-500">{L(
            "No topic added yet for this class. Add the topic you are teaching now.",
            "Is class me abhi koi topic add nahi hai. Jo abhi padha rahe ho, woh topic add karo.")}</p>
        )}

        {mine.map((t) => {
          const draft = subDraft[t.id] ?? { name: "", status: "not_started" as SubStatus };
          const open = openIds.has(t.id);
          return (
            <div key={t.id} className="rounded-2xl border p-3" style={{ borderColor: "#DCE6F5" }}>
              {/* Naam ko pehle poori jagah (Manish photo 22 Dec raat:
                  "Geometry" badge ke dabav me "Geomet/ry" toot raha
                  tha). Naam apni asal chaudaai lega, badge jagah mile
                  to saath rahenge, na mile to dusri line me chale
                  jayenge — naam kabhi dabega nahi. Lamba naam shabdon
                  par tootega, akshar beech me nahi — break-words sirf
                  tab kaam karega jab ek hi shabd poori line se bhi
                  lamba ho. */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <button type="button" aria-expanded={open} onClick={() => toggleOpen(t.id)}
                  className="flex min-w-0 max-w-full flex-[0_1_auto] items-center gap-2 text-left">
                  <span aria-hidden="true" className="shrink-0 text-base font-black text-brand">{open ? "▼" : "▶"}</span>
                  <span className="min-w-0 break-words text-[17px] font-bold leading-snug text-brand [word-break:normal]">{t.name}</span>
                </button>
                <span className="badge shrink-0 whitespace-nowrap bg-slate-100">{t.subs.length} {L("sub-topics", "sub-topic")}</span>
                <span className={`badge shrink-0 whitespace-nowrap ${t.status === "completed" ? "bg-green-200" : t.status === "ongoing" ? "bg-amber-200" : "bg-slate-200"}`}>
                  {TOPIC_BADGE[t.status][lang]}</span>
              </div>
              {open && (<>
              {/* Status ke teen chip ek hi kataar me, Fix name/Remove
                  chhote chip dusri kataar me (Manish photo: bade
                  button teen line gher rahe the, sub-topic bahut
                  neeche ja raha tha). Chip par chhota English naam,
                  poora matlab aria-label aur upar wale badge me. */}
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {(Object.keys(TOPIC_LABEL) as TopicStatus[]).map((k) => (
                  <button key={k} type="button" aria-pressed={t.status === k}
                    aria-label={TOPIC_LABEL[k][lang]}
                    className={t.status === k ? "btn-primary chip font-black" : "btn-ghost chip font-black"}
                    onClick={() => patchTopic(t.id, (x) => ({ ...x, status: k }))}>
                    {TOPIC_LABEL[k].en}</button>
                ))}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <button type="button" className="btn-ghost chip font-black"
                  onClick={() => setRenameAsk({ kind: "topic", topicId: t.id, draft: t.name })}>
                  ✎ {L("Fix name", "Naam sudharo")}</button>
                <button type="button" className="btn-ghost chip font-semibold text-red-700"
                  onClick={() => setDeleteAsk({ kind: "topic", topic: t,
                    index: mine.findIndex((x) => x.id === t.id) })}>
                  {L("Remove", "Hatao")}</button>
                {renameAsk?.kind === "topic" && renameAsk.topicId === t.id
                  && renameForm(L("New chapter name", "Chapter ka naya naam"))}
              </div>
              {deleteAsk?.kind === "topic" && deleteAsk.topic.id === t.id && (
                <div role="alertdialog" className="mt-2 rounded-2xl border-2 border-red-500 bg-red-50 p-3">
                  <p className="font-black text-red-800">{L(
                    `Remove chapter "${t.name}"? Its ${t.subs.length} sub-topics will also go. Bank questions and old DPPs will stay safe.`,
                    `Chapter "${t.name}" hata dein? Uske ${t.subs.length} sub-topic bhi jayenge. Bank ke sawal aur purane DPP surakshit rahenge.`)}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" className="rounded-xl bg-red-700 px-4 py-2 font-black text-white"
                      onClick={confirmDelete}>{L("Yes, remove it", "Haan, hata do")}</button>
                    <button type="button" className="btn-ghost px-4 py-2 font-black"
                      onClick={() => setDeleteAsk(null)}>{L("No, keep it", "Nahi, rehne do")}</button>
                  </div>
                </div>
              )}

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
                  <div key={s.id} className="flex flex-wrap items-center gap-x-2 gap-y-1.5 border-t pt-2">
                    <span className="min-w-0 flex-1 basis-[150px] break-words font-semibold [word-break:normal]">{s.name}</span>
                    <span className={`badge shrink-0 whitespace-nowrap ${SUB_COLOR[s.status]}`}>{SUB_LABEL[s.status][lang]}</span>
                    <div className="flex w-full flex-wrap items-center gap-1.5">
                    <select className="input input-compact min-w-0 flex-1" value={s.status} aria-label={`${s.name} status`}
                      onChange={(e) => patchTopic(t.id, (x) => ({
                        ...x, subs: x.subs.map((y) => y.id === s.id
                          ? { ...y, status: e.target.value as SubStatus } : y) }))}>
                      {(Object.keys(SUB_LABEL) as SubStatus[]).map((k) =>
                        <option key={k} value={k}>{SUB_LABEL[k][lang]}</option>)}
                    </select>
                    <button type="button" className="btn-ghost chip shrink-0 font-black"
                      onClick={() => setRenameAsk({ kind: "sub", topicId: t.id, subId: s.id, draft: s.name })}>
                      ✎ {L("Fix name", "Naam sudharo")}</button>
                    <button type="button" className="btn-ghost chip shrink-0 font-semibold text-red-700"
                      onClick={() => setDeleteAsk({ kind: "sub", topicId: t.id,
                        topicName: t.name, sub: s,
                        index: t.subs.findIndex((y) => y.id === s.id) })}>
                      {L("Remove", "Hatao")}</button>
                    </div>
                    {deleteAsk?.kind === "sub" && deleteAsk.sub.id === s.id && (
                      <div role="alertdialog" className="w-full rounded-2xl border-2 border-red-500 bg-red-50 p-3">
                        <p className="font-black text-red-800">{L(
                          `Remove sub-topic "${s.name}" from "${t.name}"? Bank questions and old DPPs will stay safe.`,
                          `Sub-topic "${s.name}" ko "${t.name}" se hata dein? Bank ke sawal aur purane DPP surakshit rahenge.`)}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <button type="button" className="rounded-xl bg-red-700 px-4 py-2 font-black text-white"
                            onClick={confirmDelete}>{L("Yes, remove it", "Haan, hata do")}</button>
                          <button type="button" className="btn-ghost px-4 py-2 font-black"
                            onClick={() => setDeleteAsk(null)}>{L("No, keep it", "Nahi, rehne do")}</button>
                        </div>
                      </div>
                    )}
                    {renameAsk?.kind === "sub" && renameAsk.subId === s.id
                      && renameForm(L("New sub-topic name", "Sub-topic ka naya naam"))}
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input className="input min-w-0 flex-[1_1_150px]" value={draft.name}
                  placeholder={L("Sub-topic name", "Sub-topic ka naam")}
                  onChange={(e) => setSubDraft((d) => ({ ...d, [t.id]: { ...draft, name: e.target.value } }))}
                  onKeyDown={(e) => { if (e.key === "Enter") addSub(t.id); }} />
                <select className="input input-compact max-w-[46%] shrink-0" value={draft.status}
                  aria-label={L("Sub-topic status", "Sub-topic ka status")}
                  onChange={(e) => setSubDraft((d) => ({ ...d, [t.id]: { ...draft, status: e.target.value as SubStatus } }))}>
                  {(Object.keys(SUB_LABEL) as SubStatus[]).map((k) =>
                    <option key={k} value={k}>{SUB_LABEL[k][lang]}</option>)}
                </select>
                <button type="button" className="btn-gold chip shrink-0 font-black" onClick={() => addSub(t.id)}>
                  + {L("Add sub-topic", "Sub-topic add karo")}</button>
              </div>
              </>)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
