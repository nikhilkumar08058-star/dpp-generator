// Logo ke mukhya rang se institute naam ka rang match karne ke liye.
// Canvas par logo chhota karke rang gin-te hain: safed/transparent
// background chhod kar, jo rang sabse zyada (aur gehra) hai wahi lete
// hain. Rang bahut halka ho to safed paper par padhne layak gehra
// kar dete hain. Kuch na mile to null — caller navy fallback lega.
export const NAVY = "#0A2E6E";

function toHex(r: number, g: number, b: number): string {
  const h = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`.toUpperCase();
}

// Halke rang ko itna gehra karo ki safed par saaf padha jaye.
function readable(r: number, g: number, b: number): string {
  let [rr, gg, bb] = [r, g, b];
  const lum = () => (0.2126 * rr + 0.7152 * gg + 0.0722 * bb) / 255;
  let guard = 0;
  while (lum() > 0.55 && guard++ < 12) { rr *= 0.82; gg *= 0.82; bb *= 0.82; }
  return toHex(rr, gg, bb);
}

export function extractLogoColor(dataUrl: string): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      img.onload = () => {
        try {
          const S = 64;
          const canvas = document.createElement("canvas");
          canvas.width = S; canvas.height = S;
          const ctx = canvas.getContext("2d");
          if (!ctx) return resolve(null);
          ctx.drawImage(img, 0, 0, S, S);
          const data = ctx.getImageData(0, 0, S, S).data;
          // Rang ko 32 ke bucket me gin-o; gehre/rangdaar pixel ko
          // zyada weight do taaki halka background jeet na jaye.
          const buckets = new Map<string, { r: number; g: number; b: number; w: number }>();
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
            if (a < 128) continue; // transparent
            if (r > 242 && g > 242 && b > 242) continue; // safed background
            const max = Math.max(r, g, b), min = Math.min(r, g, b);
            const sat = max === 0 ? 0 : (max - min) / max;
            const w = 1 + sat * 3;
            const key = `${r >> 5},${g >> 5},${b >> 5}`;
            const cur = buckets.get(key) ?? { r: 0, g: 0, b: 0, w: 0 };
            cur.r += r * w; cur.g += g * w; cur.b += b * w; cur.w += w;
            buckets.set(key, cur);
          }
          let best: { r: number; g: number; b: number; w: number } | null = null;
          for (const v of buckets.values()) if (!best || v.w > best.w) best = v;
          if (!best || best.w <= 0) return resolve(null);
          resolve(readable(best.r / best.w, best.g / best.w, best.b / best.w));
        } catch { resolve(null); }
      };
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    } catch { resolve(null); }
  });
}
