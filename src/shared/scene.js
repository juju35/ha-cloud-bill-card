// ── Scene ────────────────────────────────────────────────────────────────────
// The illustrated header: a cloud that prints the bill over a small data centre. The receipt grows with the share of
// the budget spent; past the budget it reaches the ground, the sky turns grey and lights go red in the racks. By night
// (the dark theme) the moon is out and the windows are lit.
import { Ink } from "./ink.js";

const cbPuff = (k, x, y, scale, top, bottom, o = 1) => {
  const fill = k.lg([top, bottom]);
  k.group({ t: `translate(${x} ${y}) scale(${scale})`, o }, () =>
    k.path("M13 34A10 10 0 0 1 5 20A10 10 0 0 1 15 13A14 14 0 0 1 38 5A12.500 12.500 0 0 1 57 11A11.500 11.500 0 0 1 66 32Q63 34 59 34Z", fill),
  );
};

const cbTree = (k, x, scale, night) =>
  k.group({ t: `translate(${x} 84) scale(${scale})` }, () => {
    const fill = k.lg(night ? ["#3d6a5c", "#1c3c38"] : ["#8cc48f", "#3f8a63"]);
    k.path("M-1.200 0L-.7 -14H.7L1.200 0Z", "#6d4c34");
    k.line("M0 -8L4 -13M0 -10L-4 -14", "#6d4c34", 0.9);
    for (const [cx, cy, r] of [[-5, -15, 6.5], [5.5, -15, 6], [0, -21, 7.5], [-3, -11.5, 4.5], [4, -11.5, 4]]) k.circle(cx, cy, r, fill);
    k.circle(-3, -23, 3, "#fff", { o: night ? 0.06 : 0.13 });
  });

const CB_STARS = [[18, 6], [47, 9], [83, 5], [121, 8], [158, 4], [190, 9], [226, 6], [241, 26], [243, 45], [300, 5], [322, 12], [330, 30], [364, 34], [372, 8], [12, 62], [96, 60]];

const cbSky = (night, over, uid) => {
  const k = new Ink(`${uid}w`);
  k.rect(0, 0, 380, 84, k.lg(night ? ["#0f1733", "#1d2a58", "#3a4a80"] : over ? ["#c9d5e6", "#e6ecf4", "#f6efe9"] : ["#b9d8fa", "#dcecfd", "#fdf6ea"]));
  if (night) for (const [i, [x, y]] of CB_STARS.entries()) k.circle(x, y, i % 3 ? 0.6 : 0.9, "#fff", { o: i % 2 ? 0.5 : 0.85 });
  k.path("M0 66L34 54L62 62L104 46L140 60L182 44L214 58L252 42L290 58L330 46L380 60V84H0Z", k.lg(night ? ["#33457c", "#2a3a6b"] : ["#8fb0d6", "#c5d9ec"]), { o: 0.42 });
  k.path("M104 46L112 52L106 53L98 50ZM182 44L190 50L183 52L176 48ZM252 42L261 49L253 50.500L245 47Z", "#fff", { o: night ? 0.18 : 0.5 });
  k.path("M0 74Q60 58 120 70T240 66T380 68V84H0Z", k.lg(night ? ["#26406a", "#20345a"] : ["#7faea5", "#b8d8c4"]), { o: 0.6 });
  k.path("M150 84Q210 68 270 74T380 72V84Z", k.lg(night ? ["#1f3f55", "#18303f"] : ["#6aa583", "#94c69a"]));
  return k.svg();
};

const cbCentre = (k, night, over) => {
  k.oval(344, 84, 38, 2.4, "#0a1420", { o: 0.3 });
  k.rect(314, 50, 58, 34, k.lg(night ? ["#53648f", "#2c3a60"] : ["#f4f7fb", "#c3cfde"]), 1.6);
  k.rect(312, 47.6, 62, 3.4, night ? "#7084b4" : "#ffffff", 1);
  for (const x of [319, 331]) {
    k.rect(x, 43.2, 8.5, 4.6, night ? "#44557f" : "#aab8ca", 0.8);
    k.oval(x + 4.2, 43.4, 3.4, 1, "#5d6d84");
  }
  k.line("M364 47.500V36M361 40.500H367M362 43.500H366", night ? "#8fa2cf" : "#6e7f98", 0.9);
  k.circle(364, 35.5, 1.3, "#ff6a5a");
  k.rect(317.5, 54, 40, 30, k.lg(["#1b2a48", "#0f1a30"]), 1);
  k.circle(337, 70, 26, k.glow(over ? "#ff6b5a" : "#5fb4ff", 0.35));
  for (let i = 0; i < 4; i++) {
    const x = 319.4 + i * 9.5;
    k.rect(x, 56, 7.6, 28, k.lg(["#3a4b6e", "#202d49"]), 0.8);
    for (let j = 0; j < 7; j++) {
      const hot = over && (i * 3 + j) % 4 === 0;
      k.rect(x + 1, 57.6 + j * 3.7, 5.6, 2.4, "#111c33", 0.4);
      k.circle(x + 2, 58.8 + j * 3.7, 0.6, hot ? "#ff7a6a" : "#63e6a6", { cls: `led l${(i * 5 + j * 3) % 4}` });
      k.rect(x + 3.3, 58.3 + j * 3.7, (i + j) % 3 ? 2.6 : 1.5, 0.9, hot ? "#ffab9f" : "#6db7ff", 0.3);
    }
  }
  k.path("M318 54H331L322 84H318Z", "#fff", { o: 0.1 });
  k.rect(360, 64, 8, 20, night ? "#1c2848" : "#43597f", 0.8);
  k.rect(361.4, 66, 5.2, 8, night ? "#ffd98e" : "#bfe0ff", 0.4);
};

const cbReceipt = (k, share, over) => {
  // To a tenth: the drawing stays the same for a change too small to be seen.
  const end = 49 + (over ? 33 : Math.round(Math.min(1, Math.max(0, share)) * 300) / 10);
  let edge = "";
  for (let i = 0; i < 8; i++) edge += `L${(292.3 - i * 3.375).toFixed(1)} ${(end - (i % 2 ? 0 : 2.2)).toFixed(1)}`;
  k.path(`M269 32H296V${end + 2}H269Z`, "#14264a", { o: 0.16 });
  k.path(`M267 31H294V${end}${edge}L267 ${end}Z`, k.lg(["#e9e2d0", "#fffef9", "#fbf6ea"]));
  k.rect(276, 34.5, 9, 1.6, "#3b6fc4", 0.8);
  for (let y = 38.6, i = 0; y < end - 9; y += 3, i++) {
    k.rect(269.6, y, 9 + ((i * 5) % 6), 1.1, "#a3acba", 0.5);
    k.rect(287.4, y, 4, 1.1, "#75808f", 0.5);
  }
  k.line(`M269.600 ${end - 7.6}H291.400`, "#c9c0aa", 0.5, { da: "1.5 1.2" });
  k.rect(269.6, end - 5.8, 7, 1.9, "#2b3547", 0.5);
  k.rect(283.4, end - 6, 8, 2.4, over ? "#d2382b" : "#2f8a5a", 0.6);
};

// `share`: the part of the budget spent, 0 to 1 (its length); `over`: past the budget.
export const cbScene = ({ share, over, night, uid }) => {
  const k = new Ink(`${uid}s`);
  if (night) {
    k.circle(346, 16, 20, k.glow("#dfe6ff", 0.55));
    k.circle(346, 16, 6.5, "#f1f4ff");
    k.circle(344, 14.5, 1.2, "#cfd8f2");
    k.circle(348, 18, 1.6, "#cfd8f2");
  } else {
    k.circle(346, 18, 40, k.glow("#ffe2a0", 0.9));
    k.circle(346, 18, 7.5, k.lg(["#fff3c4", "#ffcf66"]));
  }
  cbCentre(k, night, over);
  cbTree(k, 307, 0.78, night);
  cbTree(k, 377, 0.92, night);
  // The data going up and down between the two.
  k.line("M312 26Q340 26 342 46", night ? "#9cc4ff" : "#3f7fe0", 0.9, { da: "1 3.4", o: 0.9, cls: "flow" });
  k.group({ cls: "float" }, () => {
    cbPuff(k, 246, 8, 0.5, "#fff", "#cfe0f5", night ? 0.2 : 0.65);
    const [top, bottom] = night ? (over ? ["#9aa6c6", "#4b5a86"] : ["#c3d0f2", "#6377ad"]) : over ? ["#eef1f6", "#98a6bb"] : ["#ffffff", "#bcd3f0"];
    cbPuff(k, 247, 1, 0.96, top, bottom);
    k.oval(272, 10.5, 9, 3.6, "#fff", { o: night ? 0.28 : 0.55, t: "rotate(-18 272 10.5)" });
    k.rect(263, 28.6, 35, 4.6, k.lg(["#48618f", "#1f2f52"]), 2.3);
    k.rect(265, 30.3, 31, 1.4, "#0d1730", 0.7);
    cbReceipt(k, share, over);
  });
  return { back: cbSky(night, over, uid), scene: k.svg() };
};
