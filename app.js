"use strict";
(() => {
  // src/math.ts
  function fail(s2) {
    throw new Error(s2);
  }
  function gcd(a2, b2) {
    while (b2) [a2, b2] = [b2, a2 % b2];
    return a2 < 0n ? -a2 : a2;
  }
  function q(a2, b2 = 1) {
    let x2 = BigInt(a2), y2 = BigInt(b2);
    if (!y2) fail("Undefined division by zero");
    let d = gcd(x2, y2) * (y2 < 0n ? -1n : 1n);
    x2 /= d;
    y2 /= d;
    if (x2.toString().length > 48 || y2.toString().length > 48) fail("Number exceeds the 48-digit limit");
    return [x2, y2];
  }
  var Z = q(0);
  var U = q(1);
  var plus = ([a2, b2], [c6, d]) => q(a2 * d + c6 * b2, b2 * d);
  var times = ([a2, b2], [c6, d]) => q(a2 * c6, b2 * d);
  var opp = ([a2, b2]) => q(-a2, b2);
  var inv = ([a2, b2]) => q(b2, a2);
  var minus = (a2, b2) => plus(a2, opp(b2));
  var fmt = ([a2, b2]) => String(a2) + (b2 == 1n ? "" : "/" + b2);
  function make(k, ...v2) {
    if (k === "rad") return normalized(make("c", v2[0], v2[1]), v2[2]);
    if (k === "sqrt") return exactLength(v2[0]);
    if (k === "p") {
      while (v2.length > 1 && !v2.at(-1)[0]) v2.pop();
      if (v2.length > 17) fail("Polynomial degree exceeds 16");
      if (v2.length === 1) k = "n";
    }
    if (k === "c" && !v2[1][0]) return make("n", v2[0]);
    return { k, v: v2 };
  }
  var num = (a2, b2 = 1) => make("n", q(a2, b2));
  var vec = (k, ...v2) => make(k, ...v2.map((x2) => q(x2)));
  var I = vec("m", 1, 0, 0, 1);
  function source(t3) {
    return {
      i: vec("c", 0, 1),
      X: vec("p", 0, 1),
      I,
      E11: vec("m", 1, 0, 0, 0),
      E12: vec("m", 0, 1, 0, 0),
      E21: vec("m", 0, 0, 1, 0),
      E22: vec("m", 0, 0, 0, 1)
    }[t3] ?? num(Number(t3));
  }
  var supers = (n4) => String(n4).split("").map((a2) => "\u2070\xB9\xB2\xB3\u2074\u2075\u2076\u2077\u2078\u2079"[+a2]).join("");
  function str({ k, v: v2 }) {
    if (k === "f") return describeFunction({ k, v: v2 });
    const [a2, b2, c6, d] = v2.map(fmt);
    if (k === "n") return a2;
    if (k === "m") return "[" + a2 + "  " + b2 + " ; " + c6 + "  " + d + "]";
    if (k === "row") return "(" + a2 + ", " + b2 + ")";
    if (k === "sqrt") return "\u221A(" + a2 + ")";
    if (k === "rad") {
      const numerator = str(make("c", v2[0], v2[1]));
      return (v2[0][0] && v2[1][0] ? "(" + numerator + ")" : numerator) + "/\u221A(" + c6 + ")";
    }
    if (k === "angle") {
      if (!v2[0][0]) return v2[1][0] > 0n ? "\u03C0/2" : "\u2212\u03C0/2";
      if (!v2[1][0]) return "\u03C0";
      if (a2 === b2 || a2 === fmt(opp(v2[1]))) return (v2[1][0] < 0n ? "\u2212" : "") + (v2[0][0] < 0n ? "3" : "") + "\u03C0/4";
      return "atan2(" + b2 + ", " + a2 + ")";
    }
    let out = "";
    for (let i2 = 0; i2 < v2.length; i2++) {
      const j = k === "p" ? v2.length - 1 - i2 : i2, [x2, y2] = v2[j];
      if (!x2) continue;
      out += x2 < 0n ? out ? " \u2212 " : "\u2212" : out ? " + " : "";
      if (!j || x2 !== y2 && x2 !== -y2) out += fmt([x2 < 0n ? -x2 : x2, y2]);
      if (j) out += k === "c" ? "i" : "X" + (j > 1 ? supers(j) : "");
    }
    return out || "0";
  }
  var eq = (a2, b2) => a2.k === b2.k && a2.v.length === b2.v.length && a2.v.every(([x2, y2], i2) => x2 === b2.v[i2][0] && y2 === b2.v[i2][1]);
  var zero = (a2) => a2.v.every((x2) => !x2[0]);
  var scalar = (a2) => a2.k === "n" ? a2.v[0] : fail("Needs a rational scalar");
  function scale(a2, f2) {
    return make(a2.k, ...a2.v.map((x2) => times(x2, f2)));
  }
  function rationalRoot(f2) {
    if (f2[0] < 0n) fail("Expected a nonnegative radicand");
    const r3 = root(f2[0]), s2 = root(f2[1]);
    return r3 * r3 === f2[0] && s2 * s2 === f2[1] ? q(r3, s2) : void 0;
  }
  function exactLength(f2) {
    const r3 = rationalRoot(f2);
    return r3 ? make("n", r3) : { k: "sqrt", v: [f2] };
  }
  var radical = (a2) => a2.k === "sqrt" || a2.k === "rad";
  function unpack(a2) {
    if (a2.k === "sqrt") return [num(1), inv(a2.v[0])];
    if (a2.k === "rad") return [make("c", a2.v[0], a2.v[1]), a2.v[2]];
    if (a2.k === "n" || a2.k === "c") return [a2, U];
    fail("Root arithmetic requires real or complex inputs");
  }
  function normalized(a2, d) {
    if (d[0] <= 0n) fail("A radical denominator must be positive");
    if (zero(a2)) return num(0);
    const r3 = rationalRoot(d);
    if (r3) return scale(a2, inv(r3));
    const [x2, y2 = Z] = a2.v;
    if (!y2[0] && x2[0] > 0n) return exactLength(times(times(x2, x2), inv(d)));
    const u2 = x2[0] * y2[1], v2 = y2[0] * x2[1], g2 = gcd(u2, v2);
    const factor = q(x2[1] * y2[1], g2);
    return { k: "rad", v: [q(u2 / g2), q(v2 / g2), times(d, times(factor, factor))] };
  }
  function check(a2) {
    if (["angle", "sqrt", "row"].includes(a2.k)) fail("Route this result to a depot or compatible assembler");
  }
  function terms(a2) {
    if (a2.k === "p" || a2.k === "n") return a2.v.map((c6, j) => [0, j, c6]).filter((t3) => t3[2][0]);
    if (a2.k !== "f") fail("Needs a function, polynomial or rational number");
    const list = [];
    for (let i2 = 0; i2 < a2.v.length; i2 += 3) list.push([Number(a2.v[i2][0]), Number(a2.v[i2 + 1][0]), a2.v[i2 + 2]]);
    return list;
  }
  function canonical(list) {
    const sum2 = /* @__PURE__ */ new Map();
    for (const [k, j, c6] of list) {
      if (!c6[0]) continue;
      if (j > 16 || Math.abs(k) > 32) fail("Limit of degree 16 and exponential rate \xB132");
      const key2 = k * 32 + j;
      sum2.set(key2, [k, j, plus(sum2.get(key2)?.[2] ?? Z, c6)]);
    }
    const clean = [...sum2.values()].filter((t3) => t3[2][0]).sort(([k, j], [h2, l]) => h2 - k || l - j);
    if (!clean.length) return num(0);
    if (!clean.some(([k]) => k)) {
      const p4 = Array(clean[0][1] + 1).fill(Z);
      for (const [, j, c6] of clean) p4[j] = c6;
      return make("p", ...p4);
    }
    if (clean.length > 64) fail("Function exceeds 64 terms");
    return { k: "f", v: clean.flatMap(([k, j, c6]) => [q(k), q(j), c6]) };
  }
  function describeFunction(a2) {
    let out = "";
    for (const [k, j, [x2, y2]] of terms(a2)) {
      out += x2 < 0n ? out ? " \u2212 " : "\u2212" : out ? " + " : "";
      if (!k && !j || x2 !== y2 && x2 !== -y2) out += fmt([x2 < 0n ? -x2 : x2, y2]);
      if (j) out += "X" + (j > 1 ? supers(j) : "");
      if (k) out += "e" + (k < 0 ? "\u207B" : "") + (Math.abs(k) === 1 ? "" : supers(Math.abs(k))) + "\u02E3";
    }
    return out;
  }
  function rate(a2) {
    if (zero(a2) && a2.k === "n") return 0;
    if (a2.k !== "p" || a2.v.length !== 2 || a2.v[0][0] || a2.v[1][1] !== 1n || a2.v[1][0] < -32n || a2.v[1][0] > 32n)
      fail("Use kX with an integer k from \u221232 to 32");
    return Number(a2.v[1][0]);
  }
  function integrate(a2) {
    const out = [];
    for (const [k, j, c6] of terms(a2)) {
      if (!k) {
        out.push([0, j + 1, times(c6, q(1, j + 1))]);
        continue;
      }
      let v2 = times(c6, q(1, k));
      for (let i2 = j; i2 >= 0; i2--) {
        out.push([k, i2, v2]);
        if (i2) v2 = times(v2, q(-i2, k));
      }
    }
    const constant = out.reduce((s2, [, j, c6]) => j ? s2 : minus(s2, c6), Z);
    return canonical([...out, [0, 0, constant]]);
  }
  function add(a2, b2) {
    if (a2.k === "f" || b2.k === "f") return canonical([...terms(a2), ...terms(b2)]);
    if (radical(a2) || radical(b2)) {
      const [u2, d] = unpack(a2), [v2, e] = unpack(b2);
      if (zero(u2)) return b2;
      if (zero(v2)) return a2;
      const ratio = rationalRoot(times(d, inv(e)));
      if (!ratio) fail("Addition needs a shared square-root factor");
      return normalized(add(u2, scale(v2, ratio)), d);
    }
    check(a2);
    check(b2);
    if (a2.k === "n" && b2.k !== "n") return add(b2, a2);
    if (b2.k === "n" && a2.k === "m") b2 = scale(I, b2.v[0]);
    if (a2.k !== b2.k && b2.k !== "n") fail("Incompatible inputs");
    if (a2.v.length < b2.v.length) return add(b2, a2);
    return make(a2.k, ...a2.v.map((x2, i2) => plus(x2, b2.v[i2] ?? Z)));
  }
  var dot = (a2, b2, c6, d) => plus(times(a2, b2), times(c6, d));
  function mul(a2, b2) {
    if (a2.k === "f" || b2.k === "f") {
      const right = terms(b2);
      return canonical(
        terms(a2).flatMap(([k, j, c6]) => right.map(([h2, l, d]) => [k + h2, j + l, times(c6, d)]))
      );
    }
    if (radical(a2) || radical(b2)) {
      const [u3, d] = unpack(a2), [v3, e] = unpack(b2);
      return normalized(mul(u3, v3), times(d, e));
    }
    check(a2);
    check(b2);
    if (a2.k === "n") return scale(b2, a2.v[0]);
    if (b2.k === "n") return scale(a2, b2.v[0]);
    if (a2.k !== b2.k) fail("Incompatible inputs");
    const [x2, y2, z5, w2] = a2.v, [r3, s2, t3, u2] = b2.v;
    if (a2.k === "m") return make("m", dot(x2, r3, y2, t3), dot(x2, s2, y2, u2), dot(z5, r3, w2, t3), dot(z5, s2, w2, u2));
    if (a2.k === "c") return make("c", dot(x2, r3, opp(y2), s2), dot(x2, s2, y2, r3));
    const v2 = Array(a2.v.length + b2.v.length - 1).fill(Z);
    a2.v.forEach((f2, i2) => b2.v.forEach((g2, j) => v2[i2 + j] = plus(v2[i2 + j], times(f2, g2))));
    return make("p", ...v2);
  }
  function root(x2) {
    if (x2 < 2n) return x2;
    let a2 = x2, b2 = (x2 + 1n) / 2n;
    while (b2 < a2) {
      a2 = b2;
      b2 = (a2 + x2 / a2) / 2n;
    }
    return a2;
  }
  function op(id2, a2, b2 = num(0)) {
    const [x2, y2 = Z, z5, w2] = a2.v, rat = (f2) => make("n", f2);
    const matrix3 = () => {
      if (a2.k !== "m") fail("Needs a 2 \xD7 2 matrix");
    };
    const complex = () => {
      if (a2.k !== "c" && a2.k !== "n") fail("Needs a complex number");
    };
    if (radical(a2)) {
      const [u2, d] = unpack(a2);
      switch (id2) {
        case "inv":
          return normalized(op("inv", u2), inv(d));
        case "conj":
        case "re":
        case "im":
          return normalized(op(id2, u2), d);
        case "arg":
          return op("arg", u2);
        case "abs": {
          const [r3, s2 = Z] = u2.v;
          return exactLength(times(dot(r3, r3, s2, s2), inv(d)));
        }
      }
    }
    switch (id2) {
      case "add":
        return add(a2, b2);
      case "sub":
        return add(a2, mul(b2, num(-1)));
      case "mul":
        return mul(a2, b2);
      case "sq":
        return mul(a2, a2);
      case "cube":
        return mul(mul(a2, a2), a2);
      case "mod":
      case "quo": {
        const [m3, n4] = scalar(a2), [r3, s2] = scalar(b2);
        if (n4 !== 1n || s2 !== 1n || !r3) fail("Needs integers and a nonzero divisor");
        const d = r3 < 0n ? -r3 : r3, h2 = (m3 % d + d) % d;
        return rat(q(id2 === "mod" ? h2 : (m3 - h2) / r3));
      }
      case "inv":
        if (a2.k === "f") {
          const t3 = terms(a2);
          if (t3.length !== 1 || t3[0][1]) fail("Only a single pure exponential can be inverted");
          return canonical([[-t3[0][0], 0, inv(t3[0][2])]]);
        }
        if (a2.k === "m") return scale(make("m", w2, opp(y2), opp(z5), x2), inv(op("det", a2).v[0]));
        complex();
        return scale(op("conj", a2), inv(dot(x2, x2, y2, y2)));
      case "div":
        return mul(a2, op("inv", b2));
      case "conj":
        complex();
        return make("c", x2, opp(y2));
      case "re":
      case "im":
        complex();
        return rat(id2 === "re" ? x2 : y2);
      case "abs": {
        complex();
        return exactLength(dot(x2, x2, y2, y2));
      }
      case "arg": {
        complex();
        if (zero(a2)) fail("Zero has no argument");
        if (!y2[0] && x2[0] > 0n) return num(0);
        const d = inv(x2[0] ? x2 : y2), pos = d[0] < 0n ? opp(d) : d;
        return make("angle", times(x2, pos), times(y2, pos));
      }
      case "exp":
        return canonical([[rate(a2), 0, U]]);
      case "integrate":
        return integrate(a2);
      case "origin":
        return rat(terms(a2).reduce((s2, [, j, c6]) => j ? s2 : plus(s2, c6), Z));
      case "diff":
        if (a2.k === "f") {
          const out = [];
          for (const [k, j, c6] of terms(a2)) {
            if (j) out.push([k, j - 1, times(q(j), c6)]);
            if (k) out.push([k, j, times(q(k), c6)]);
          }
          return canonical(out);
        }
        if (a2.k === "n") return num(0);
        if (a2.k !== "p") fail("Needs a polynomial");
        return make("p", ...a2.v.slice(1).map((f2, i2) => times(f2, q(i2 + 1))));
      case "comp":
        if (a2.k === "f") {
          const h2 = rate(b2);
          return canonical(terms(a2).map(([k, j, c6]) => [k * h2, j, times(c6, q(BigInt(h2) ** BigInt(j)))]));
        }
        if (a2.k !== "p" && a2.k !== "n") fail("Input A must be a polynomial");
        return a2.v.reduceRight((s2, f2) => add(mul(s2, b2), rat(f2)), num(0));
      case "row":
        return make("row", scalar(a2), scalar(b2));
      case "mat":
        if (a2.k !== "row" || b2.k !== "row") fail("Connect two Row machines");
        return make("m", ...a2.v, ...b2.v);
      case "det":
        matrix3();
        return rat(minus(times(x2, w2), times(y2, z5)));
      case "tr":
        matrix3();
        return rat(plus(x2, w2));
      case "trans":
        matrix3();
        return make("m", x2, z5, y2, w2);
      default:
        fail("Unknown operation");
    }
  }
  function cubic(a2) {
    if (a2.k !== "p" || a2.v.length !== 4) return false;
    const [d, c6, b2, f2] = a2.v.map(([x2, y2]) => x2 * a2.v.reduce((s2, t3) => s2 * t3[1], 1n) / y2);
    return b2 * b2 * c6 * c6 - 4n * f2 * c6 ** 3n - 4n * b2 ** 3n * d - 27n * f2 * f2 * d * d + 18n * f2 * b2 * c6 * d > 0n;
  }
  function samples(f2, steps) {
    const values = terms(f2).map(([k, j, [x2, y2]]) => [k, j, Number(x2) / Number(y2)]);
    return Array.from({ length: steps + 1 }, (_, i2) => {
      const x2 = 2 * i2 / steps - 1;
      return values.reduce((y2, [k, j, c6]) => y2 + c6 * x2 ** j * Math.exp(k * x2), 0);
    });
  }

  // src/contracts.ts
  var real = (v2, n4) => eq(v2, num(n4));
  function isSolution(f2, initial, rate2, rhs) {
    return eq(op("origin", f2), num(initial)) && eq(op("sub", op("diff", f2), mul(num(rate2), f2)), reference(rhs)[0]);
  }
  function secondOrder(f2, initial, slope, b2, c6) {
    const first2 = op("diff", f2);
    return eq(op("origin", f2), num(initial)) && eq(op("origin", first2), num(slope)) && zero(add(add(op("diff", first2), mul(num(b2), first2)), mul(num(c6), f2)));
  }
  var designs = [
    [
      ["Below zero", "2 3 3 mul sub", "Subtract a product from a smaller input."],
      ["Nine lives", "3 1 add 3 1 add mul", "Square the successor of 3 with a multiplier."],
      ["Mersenne", "2 2 mul 2 2 mul mul 2 mul 1 sub", "Build a power of two and subtract one."],
      ["Overtime", "3 2 mul 3 2 mul mul", "A square with two identical production lines."],
      ["Lucky seven", "3 2 mul 1 add 3 2 mul 1 add mul", "Try two copies of a number you made in order 4."],
      ["Clean division", "3 2 add 3 2 add mul 3 mul", "Factor the target into a square and a prime."],
      ["Clockwork", "3 3 mul 3 mul 3 mul 2 add", "Start from a fourth power."],
      ["Two digits", "3 2 add 2 mul 3 2 add 2 mul mul 1 sub", "Use a difference of squares."],
      ["Crate count", "3 3 mul 3 2 mul 1 add mul", "Look for two factors separated by 2."],
      ["Overflow", "2 2 mul 2 mul 2 2 mul 2 mul mul 2 mul", "Use the splitter to share powers of two."],
      ["Factor hunt", "3 2 add 3 2 mul mul 1 add 2 mul", "Look at half the order."],
      ["Near miss", "3 3 mul 3 mul 2 sub 3 2 add mul", "Use a cube or a fifth power."],
      [
        "Remainder class",
        "2 2 mul 2 mul 3 mul 1 sub",
        "Use the residue shared by \u22121 modulo 3 and modulo 4.",
        "20 < n < 32, n \u2261 \u22121 mod 12",
        (a2) => a2.k === "n" && a2.v[0][1] === 1n && a2.v[0][0] > 20n && a2.v[0][0] < 32n && a2.v[0][0] % 12n === 11n
      ],
      ["Binary shift", "2 2 mul 2 mul 2 2 mul 2 mul mul 2 2 mul mul 1 add", "Use a power of two plus one."],
      [
        "Packing list",
        "3 3 mul 2 mul 2 mul 3 2 add mul 2 2 mul mul",
        "This is a factorial. Factor out all the twos."
      ],
      ["Rail yard", "3 3 mul 3 3 mul mul 3 mul 2 mul 1 sub", "A little less than twice a fifth power."],
      ["Twin towers", "3 3 mul 1 add 3 3 mul 1 add mul 3 3 mul 1 add mul 1 sub", "A cube minus one."],
      [
        "Negative shift",
        "1 2 3 add 2 mul 3 2 add 2 mul mul 3 2 add 2 mul mul sub 2 mul",
        "Work from the absolute value and reverse a subtraction."
      ],
      [
        "First millennium",
        "3 3 mul 1 add 3 3 mul 1 add mul 3 3 mul 1 add mul 3 3 mul 3 mul add",
        "Separate the decimal block from the cube of 3."
      ]
    ],
    [
      ["Negative space", "1 3 sub 3 div", "Place the negative number on the numerator line."],
      ["Mixed cargo", "2 1 3 div add", "Start with the integer part."],
      ["Common ground", "1 2 div 1 3 div sub", "Compare two unit fractions."],
      ["Reciprocal shift", "2 1 3 div add inv", "Invert the entire sum."],
      ["Half life", "2 cube inv 3 2 div add", "Separate a power of two from the target."],
      ["Half a percent", "2 3 2 add 2 mul sq mul inv", "The denominator is twice a square."],
      ["Telescoping", "1 3 2 add inv sub", "Calculate the distance from 1."],
      ["Ratio squared", "3 2 add 3 2 mul div sq", "Take a square root mentally first."],
      ["Ratio cubed", "3 1 add 3 div cube", "The numerator and denominator are cubes."],
      ["Nested gears", "1 2 3 inv add inv add", "Unfold a continued fraction."],
      ["Harmonic mean", "2 2 inv 3 inv add div", "Use the reciprocals of 2 and 3."],
      [
        "Farey interval",
        "3 2 3 add div",
        "Use the mediant of the endpoints.",
        "1/2 < x < 2/3, denominator \u2264 8",
        (a2) => a2.k === "n" && a2.v[0][1] <= 8n && 2n * a2.v[0][0] > a2.v[0][1] && 3n * a2.v[0][0] < 2n * a2.v[0][1]
      ],
      ["Odd powers", "3 cube 1 sub 3 cube 1 add div", "Look on both sides of 27."],
      ["Mirror ratios", "3 2 div 2 3 div sub cube", "Cube a difference of reciprocals."],
      ["Compound rate", "1 2 3 add inv add cube sq", "Apply six equal growth factors."],
      ["Third approximation", "1 2 2 2 inv add inv add inv add", "Use three successive reciprocals."],
      ["Egyptian line", "2 inv 3 inv add 3 2 add inv add", "Combine three distinct prime denominators."],
      ["Close to unity", "2 cube cube 1 sub 2 cube cube div", "Subtract a small reciprocal from unity."],
      [
        "Power supply",
        "3 2 div 2 3 div add cube sq",
        "Raise the sum of two reciprocal ratios to the sixth power."
      ]
    ],
    [
      ["Turn left", "i 2 3 i mul add mul", "Rotate a first-quadrant number by \u03C0/2."],
      ["Over the diagonal", "1 i add inv", "Invert a Gaussian integer."],
      ["Real extraction", "2 3 i mul add cube re", "Take the real part of (2 + 3i)\xB3."],
      ["Reflection", "2 i add 1 i sub mul", "Multiply two short Gaussian integers."],
      ["Unit diagonal", "1 i add 1 i add abs div", "Normalize 1 + i."],
      ["Clockwise", "1 i sub 1 i sub abs div", "Conjugate a unit vector."],
      ["Phase shift", "1 1 i add mul 2 i mul sub arg", "Use a fourth-quadrant diagonal."],
      ["Radial distance", "3 2 i mul add abs", "Find two squares whose sum is 13."],
      ["Pythagoras", "3 2 sq i mul add 3 2 add div", "Use a 3\u20134\u20135 triangle."],
      [
        "Gaussian norm",
        "2 3 i mul add",
        "Both coordinates must be nonzero integers.",
        "Gaussian integer with |z|\xB2 = 13",
        (a2) => a2.k === "c" && a2.v.every((x2) => x2[1] === 1n) && real(op("sq", op("abs", a2)), 13)
      ],
      [
        "Roots of unity",
        "1 i add 1 i add abs div",
        "Bisect the angle between 1 and i.",
        "z\u2074 = \u22121",
        (a2) => ["c", "rad"].includes(a2.k) && real(op("sq", op("sq", a2)), -1)
      ],
      ["Imaginary axis", "2 3 i mul add sq im i mul", "Multiply an imaginary coefficient by i."],
      ["Fourth power", "2 i add sq sq", "Rebuild 2 + i and square twice."],
      ["Two mirrors", "3 i add 3 i sub div", "Divide a number by its reflection."],
      ["Backwards", "1 i add cube inv", "Take the reciprocal of a cube."],
      ["Orthogonal", "2 i mul 1 sub 2 i mul 1 sub abs div", "Normalize a vector in quadrant II."],
      [
        "Real constraint",
        "2 i add",
        "Complete the square.",
        "z\xB2 \u2212 4z + 5 = 0",
        (a2) => a2.k === "c" && zero(add(add(mul(a2, a2), mul(num(-4), a2)), num(5)))
      ],
      ["Long orbit", "1 2 i mul add cube sq", "The modulus is a power of \u221A5."],
      ["Interference", "2 i add cube 3 i sub sq div", "Divide a cube by a square."]
    ],
    [
      ["Difference of squares", "X sq 1 sub", "Use two linear factors or subtract from a square."],
      ["Double root", "X 2 sub sq", "Complete the square."],
      ["Translation", "X 1 add cube", "Use the binomial theorem."],
      ["Odd symmetry", "X cube X 3 mul sub", "Factor out X."],
      ["Tangent line", "X sq 2 X mul add diff", "Differentiate X\xB2 + 2X."],
      ["Nested curve", "X sq 1 add sq", "Square an even polynomial."],
      ["Composition", "X cube 1 add X 2 sub comp", "Compose X\xB3 + 1 with X \u2212 2."],
      [
        "Triple contact",
        "X 2 sub cube",
        "Use a repeated linear factor.",
        "Monic cubic with P(2) = P\u2032(2) = 0",
        (a2) => a2.k === "p" && a2.v.length === 4 && a2.v[3][0] === a2.v[3][1] && zero(op("comp", a2, num(2))) && zero(op("comp", op("diff", a2), num(2)))
      ],
      ["Second derivative", "X 1 add sq cube diff diff", "Differentiate a translated sixth power twice."],
      ["Even split", "X sq 1 sub X sq 2 sub mul", "Treat X\xB2 as one variable."],
      ["Vandermonde", "X X 1 sub mul X 2 sub mul", "Use consecutive roots starting at zero."],
      ["Chebyshev", "2 sq X cube mul 3 X mul sub", "Recall the triple-angle identity."],
      ["Cyclotomic", "X sq X add 1 add", "Look at the nontrivial cube roots of unity."],
      ["Chain reaction", "X sq 1 add cube diff", "Differentiate a cube of a quadratic."],
      [
        "Opposite roots",
        "X sq 2 sub",
        "Look for a polynomial with roots \xB1\u221A2.",
        "Monic quadratic vanishing at \u221A2",
        (a2) => a2.k === "p" && a2.v.length === 3 && a2.v[2][0] === a2.v[2][1] && !a2.v[1][0] && a2.v[0][0] === -2n * a2.v[0][1]
      ],
      ["Interpolation", "X X 1 sub mul 2 div", "Think of the second binomial polynomial."],
      ["Fourth difference", "X 1 add sq sq X sq sq sub", "Subtract consecutive fourth powers."],
      ["Iterate", "X sq 1 sub X sq 1 sub comp X sq 1 sub comp", "Compose X\xB2 \u2212 1 with itself three times."],
      [
        "Flat top",
        "X 1 sub cube X 1 add cube mul diff",
        "Differentiate a product with symmetric triple roots."
      ]
    ],
    [
      ["Quarter rotation", "E21 E12 sub", "Subtract two off-diagonal matrix units."],
      ["Shear", "I E12 2 mul add", "Use a scalar multiple of E\u2081\u2082."],
      ["Weighted diagonal", "2 E11 mul 3 E22 mul add", "Scale the two diagonal units independently."],
      ["Fibonacci step", "E12 E21 add E22 add", "Start with the exchange matrix."],
      ["Reflection", "E11 E22 sub", "Reflect across the first axis."],
      ["Basis change", "1 2 row 2 3 row mat", "Use two Row machines followed by Assemble."],
      ["Inverse shear", "I 3 E21 mul add inv", "Invert a lower triangular shear."],
      ["Two shears", "I E12 add I E21 add mul", "Matrix order matters."],
      ["Half projection", "I E12 add E21 add 2 div", "Divide the all-ones matrix by 2."],
      [
        "Zero square",
        "1 1 row 1 1 row mat 2 E21 mul sub 2 E22 mul sub",
        "Use opposite rows and equal columns.",
        "A\xB2 = 0, all four entries nonzero",
        (a2) => a2.k === "m" && a2.v.every((x2) => !!x2[0]) && zero(mul(a2, a2))
      ],
      [
        "Rotation group",
        "E21 E12 sub",
        "Use the matrix for multiplication by i.",
        "A\xB2 = \u2212I",
        (a2) => a2.k === "m" && eq(mul(a2, a2), mul(num(-1), I))
      ],
      [
        "Fifth step",
        "E12 E21 add E22 add sq E12 E21 add E22 add cube mul",
        "Raise the Fibonacci matrix to the fifth power."
      ],
      [
        "Symmetric pair",
        "1 2 row 3 1 row mat 1 2 row 3 1 row mat trans mul",
        "Build A times its transpose with rows (1, 2) and (3, 1)."
      ],
      ["Rational inverse", "1 2 row 3 1 row mat inv", "Invert a small matrix of determinant \u22125."],
      ["Commutator", "E12 E21 mul E21 E12 mul sub 2 mul", "Scale the difference of the two opposite products."],
      ["Project a line", "1 2 row 2 2 sq row mat 2 3 add div", "Project onto the line spanned by (1, 2)."],
      [
        "Rigid motion",
        "3 2 sq 1 sub 3 sub 2 sq sub row 2 sq 3 row mat 2 3 add div",
        "Use a Pythagorean triple with hypotenuse 5."
      ],
      [
        "Order three",
        "E21 E12 sub E22 sub",
        "Use a companion matrix with trace \u22121.",
        "A\xB3 = I, A \u2260 I",
        (a2) => a2.k === "m" && !eq(a2, I) && eq(op("cube", a2), I)
      ],
      [
        "Pell engine",
        "1 2 row 1 1 row mat cube sq",
        "Take the sixth power of the matrix with rows (1, 2) and (1, 1)."
      ]
    ],
    [
      ["Counting", "1 sum", "Send a constant 1 into Accumulator in Sum mode."],
      ["Even flow", "2 sum", "Accumulate twos."],
      ["Odd flow", "2 sum 1 sub", "Shift the sequence of even numbers."],
      ["Triangle", "1 sum sum", "Accumulate the counting sequence again."],
      ["Squares", "1 sum sq", "Square the counter output."],
      ["Doubling", "2 prod", "Set the accumulator to Product."],
      ["Fibonacci", "1 1 rec", "Use Recurrence with A and B both equal to 1."],
      ["Slopes", "1 sum sq delta", "Take forward differences of squares."],
      ["Factorials", "1 sum prod", "Multiply consecutive positive integers in an accumulator."],
      ["Cubic growth", "1 sum cube", "Cube the counting stream."],
      ["Square sums", "1 sum sq sum", "Accumulate consecutive squares."],
      ["Tetrahedra", "1 sum sum sum", "Use three successive accumulators."],
      ["Alternation", "1 2 sub prod", "Accumulate powers of \u22121."],
      ["Geometric decay", "2 inv prod", "Accumulate a ratio of one half in Product mode."],
      ["Harmonic series", "1 sum inv sum", "Add reciprocals of consecutive integers."],
      ["Pell numbers", "2 1 rec", "The new term is twice the last plus the previous term."],
      ["Second differences", "1 sum cube delta delta", "Differentiate the cubes twice with Difference."],
      ["Oscillator", "i prod", "Build successive powers of i."],
      ["Roots and turns", "1 i add prod", "Use a Gaussian ratio with modulus \u221A2."],
      ["Partial waves", "i prod sum", "Accumulate the powers of i."],
      ["Polynomial clock", "X 1 add prod", "Use a linear polynomial as a ratio."],
      ["Pascal stream", "X prod sum", "Sum powers of X starting at X."],
      ["Matrix powers", "I E12 add prod", "Use powers of a unipotent shear."],
      ["Fibonacci matrices", "E12 E21 add E22 add prod", "Use successive powers of the Fibonacci matrix."]
    ],
    [
      ["First growth", "X exp", "Choose X from Source and feed it into Exponential."],
      ["Double speed", "2 X mul exp", "Scale X before applying Exponential, or square exp(X)."],
      ["Cooling", "X exp inv", "Invert the exponential to reverse the sign of its rate."],
      ["Pulse", "X X exp mul", "Multiply the raw X stream by a separate exponential."],
      ["Product rule", "X X exp mul diff", "Differentiate the product from Pulse."],
      [
        "First integral",
        "X exp integrate",
        "Integral measures area from zero. It removes the value of the primitive at zero."
      ],
      [
        "Back to zero",
        "2 X mul exp X mul diff diff origin",
        "Differentiate X exp(2X) twice, then evaluate at zero."
      ],
      [
        "Initial value",
        "X exp 3 mul",
        "Start with exp(X) and scale the result to meet the initial condition.",
        "f\u2032 = f, f(0) = 3",
        (f2) => isSolution(f2, 3, 1, "1 1 sub")
      ],
      ["Time reversal", "X 1 add X exp mul 1 2 sub X mul comp", "Compose (X + 1) exp(X) with \u2212X."],
      ["Growth and decay", "X exp X exp inv add 2 div", "Average growth and decay at the same rate."],
      ["Odd response", "X exp X exp inv sub 2 div", "Use the difference of two opposite exponentials."],
      ["Turnaround", "X sq X exp inv mul diff", "Differentiate X\xB2 exp(\u2212X)."],
      [
        "Area under fire",
        "X X exp mul integrate",
        "Use Integral on a product rather than multiplying two integrals."
      ],
      ["Vanishing jet", "X exp integrate integrate", "Apply the integral from zero twice."],
      ["Gain control", "2 X mul exp 3 mul integrate", "Integrate a scaled exponential with rate two."],
      [
        "Resonance",
        "X 2 X mul exp mul",
        "Multiply the forcing term by X.",
        "f\u2032 \u2212 2f = e\xB2\u02E3, f(0) = 0",
        (f2) => isSolution(f2, 0, 2, "2 X mul exp")
      ],
      ["Moving frame", "X sq 1 add X exp mul 3 X mul comp", "Compose (X\xB2 + 1) exp(X) with 3X."],
      ["Cancellation", "X exp 1 sub cube", "Take a cube after subtracting the constant term."],
      ["Second pulse", "X cube X exp inv mul diff diff", "Differentiate X\xB3 exp(\u2212X) twice."],
      [
        "Opposite poles",
        "2 X mul exp 3 X mul exp inv sub integrate",
        "Subtract a decay at rate three from growth at rate two, then integrate."
      ],
      [
        "Forced growth",
        "X sq X exp mul 2 div",
        "Factor out exp(X). What must the derivative of the remaining polynomial be?",
        "f\u2032 \u2212 f = Xe\u02E3, f(0) = 0",
        (f2) => isSolution(f2, 0, 1, "X X exp mul")
      ],
      [
        "Free response",
        "X exp X exp inv add",
        "Combine the two exponential modes symmetrically.",
        "f\u2033 = f, f(0) = 2, f\u2032(0) = 0",
        (f2) => secondOrder(f2, 2, 0, 0, -1)
      ],
      [
        "Double root",
        "X 1 add X exp mul",
        "A repeated root gives a linear factor multiplying an exponential.",
        "f\u2033 \u2212 2f\u2032 + f = 0, f(0) = 1, f\u2032(0) = 2",
        (f2) => secondOrder(f2, 1, 2, -2, 1)
      ],
      [
        "Two modes",
        "3 2 X mul exp mul 2 3 X mul exp mul sub",
        "Use rates 2 and 3. Combine them to cancel the initial slope.",
        "f\u2033 \u2212 5f\u2032 + 6f = 0, f(0) = 1, f\u2032(0) = 0",
        (f2) => secondOrder(f2, 1, 0, -5, 6)
      ]
    ]
  ];
  var unary = /* @__PURE__ */ new Set([
    "sq",
    "cube",
    "inv",
    "re",
    "im",
    "abs",
    "arg",
    "conj",
    "diff",
    "trans",
    "det",
    "tr",
    "delta",
    "sum",
    "prod",
    "origin",
    "exp",
    "integrate"
  ]);
  function reference(recipe, count = 1) {
    const stack = [];
    for (const token of recipe.split(" ")) {
      if (["1", "2", "3", "i", "X", "I", "E11", "E12", "E21", "E22"].includes(token)) {
        stack.push(Array(count).fill(source(token)));
        continue;
      }
      const b2 = stack.pop();
      if (token === "delta") {
        stack.push(b2.slice(1).map((v2, i2) => op("sub", v2, b2[i2])));
        continue;
      }
      if (token === "sum" || token === "prod") {
        let last2;
        stack.push(b2.map((v2) => last2 = last2 ? (token === "sum" ? add : mul)(last2, v2) : v2));
        continue;
      }
      if (unary.has(token)) {
        stack.push(b2.map((v2) => op(token, v2)));
        continue;
      }
      const a2 = stack.pop();
      if (token === "rec") {
        const seq3 = [num(0), num(1)];
        for (let j = 2; j < count; j++) seq3.push(add(mul(a2[j], seq3[j - 1]), mul(b2[j], seq3[j - 2])));
        stack.push(seq3);
        continue;
      }
      stack.push(a2.slice(0, b2.length).map((v2, i2) => op(token, v2, b2[i2])));
    }
    if (stack.length !== 1) throw Error(recipe);
    return stack[0];
  }
  var spacing = 12;
  function freight(d, i2) {
    const t3 = (n4, v2) => Array(n4).fill(v2).join(" ") + " mul".repeat(n4 - 1);
    const three2 = t3(i2 + 6, "3"), two2 = t3(9 - i2, "2");
    const a2 = ["2 3 add", "3 3 mul 1 sub", "2 3 mul 1 add", "3 sq 2 add", "3 sq 1 add", "2 sq 3 mul 1 add"][i2];
    const b2 = ["3", "2 3 add", "3 sq", "2 cube", "3 2 mul 1 add", "3 sq 2 add"][i2];
    const make5 = (base2, power2) => base2 + [" sq", " cube", " sq sq", " sq cube", " cube cube", " cube sq sq"][power2];
    const power = [2, 3, 4, 6, 9, 12][i2];
    const unit2 = a2 + " " + b2 + " i mul add";
    const shift3 = "X " + b2 + " sub";
    const left = "I " + a2 + " E12 mul add", right = "I " + b2 + " E21 mul add";
    const design = [
      [
        three2 + " " + two2 + " add",
        three2 + " " + two2 + " sub",
        three2 + " " + two2 + " mul 1 sub",
        three2 + " " + two2 + " 3 2 add mul add",
        three2 + " " + two2 + " add 3 2 add mul",
        three2 + " " + two2 + " mul 3 3 mul 1 add mul 1 add"
      ][i2],
      make5(a2 + " " + b2 + " div", i2) + " " + b2 + " inv add",
      make5(unit2, i2) + " " + unit2 + " conj add",
      make5(shift3, i2) + " " + a2 + " X mul add",
      make5(left + " " + right + " mul", i2)
    ][d];
    const hint = [
      "Use powers of 3 and 2. Try 3^" + (i2 + 6) + " and 2^" + (9 - i2) + " as intermediate values.",
      "Start with (" + str(reference(a2)[0]) + "/" + str(reference(b2)[0]) + ")^" + power + " and add a unit fraction.",
      "Add the conjugate of " + str(reference(unit2)[0]) + " to its power of order " + power + ".",
      "Add a multiple of X to (" + str(reference(shift3)[0]) + ")^" + power + ".",
      "Multiply an upper shear of " + str(reference(a2)[0]) + " by a lower shear of " + str(reference(b2)[0]) + ", then raise to power " + power + "."
    ][d];
    const target = reference(design)[0];
    return {
      d,
      recipe: design,
      name: "Export " + (i2 + 1),
      goal: str(target),
      hint,
      target,
      par: design.split(" ").length,
      count: 20,
      test: (v2) => eq(v2, target)
    };
  }
  var districts = ["Foundry", "Refinery", "Observatory", "Mill", "Assembly", "Clockworks", "Dynamics"];
  var rounds = [2, 3, 4, 5, 6, 8, 10, 12];
  function expand(original) {
    const all = [];
    designs.forEach((list, d) => {
      const branch2 = original.filter((m3) => m3.d === d);
      for (const [name2, recipe, hint, goal2, test] of list) {
        const isStream = d === 5;
        const count = isStream ? 12 : 8 + Math.floor(branch2.length / 5) * 2;
        const expected = reference(recipe, isStream ? count + 2 : 1).slice(0, count);
        const target = expected[0];
        const desc = expected.slice(0, 4).map(str).join(", ") + " \u2026";
        branch2.push({
          name: name2,
          recipe,
          hint,
          d,
          count,
          par: recipe.split(" ").length,
          goal: goal2 ?? (isStream ? desc : str(target)),
          target: isStream || goal2 ? void 0 : target,
          stream: isStream ? expected : void 0,
          test: test ?? ((v2) => eq(v2, target))
        });
      }
      if (branch2.length !== 24) throw Error("Missing orders " + d);
      const queue = (d === 5 ? [0, 5, 6, 8, 9, 10, 14, 15, 16, 19, 21, 23] : [6, 8, 10, 11, 12, 13, 14, 15, 18, 20, 22, 23]).map((i2) => branch2[i2]);
      if (d < 5) for (let k = 0; k < 6; k++) queue[6 + k] = freight(d, k);
      rounds.forEach((n4, j) => {
        const lanes2 = queue.slice(0, n4);
        branch2.push({
          name: districts[d] + " " + (j + 1),
          d,
          lanes: lanes2,
          goal: n4 + " production lines",
          count: d === 5 ? 12 : 12 + j * 4,
          par: lanes2.reduce((sum2, m3) => sum2 + m3.par, 0),
          hint: "Each numbered depot needs its own line. Tap Depots to see the targets and jump between them. Expand your previous plant or import a saved layout into a free lane. Editing restarts all batches.",
          test: () => false
        });
      });
      all.push(...branch2);
    });
    return all;
  }
  function legacyIndex(i2) {
    if (i2 < 0) return i2;
    return i2 < 160 && i2 % 32 < 5 ? Math.floor(i2 / 32) * 5 + i2 % 32 : -99;
  }
  function orderKey(i2) {
    const old = legacyIndex(i2);
    return old === -99 ? "contract" + i2 : "map" + old;
  }
  function twoStar(m3) {
    return m3.twoStar ?? Math.ceil(m3.par * 1.25);
  }
  function rating(best, m3) {
    return grade(best, m3.par, twoStar(m3));
  }
  function grade(best, par, two2 = Math.ceil(par * 1.25)) {
    return best === void 0 ? 0 : best <= par ? 3 : best <= two2 ? 2 : 1;
  }
  function progressOf(records2, legacy = 0, synthesis = []) {
    const totals = designs.map((_, d) => records2.slice(d * 32, d * 32 + 32).filter((n4) => n4 !== void 0).length);
    const extra = records2.slice(designs.length * 32).filter((n4) => n4 !== void 0).length;
    const total = totals.reduce((a2, b2) => a2 + b2, extra);
    const foundations = totals.map((_, d) => records2.slice(d * 32, d * 32 + 8).filter((n4) => n4 !== void 0).length);
    const open = totals.map((_, d) => d <= legacy || d === 0 || totals[d] > 0 || foundations[d - 1] === 8 && !!synthesis[d - 1]);
    const allowed = (i2) => {
      if (i2 < 0 || i2 >= designs.length * 32) return true;
      const d = Math.floor(i2 / 32), j = i2 % 32;
      if (!open[d]) return false;
      if (records2[i2] !== void 0 || j === 0) return true;
      if (j < 8) return records2[i2 - 1] !== void 0;
      if (j <= 24) return foundations[d] === 8;
      return records2[i2 - 1] !== void 0;
    };
    return { total, totals, foundations, synthesis, allowed, extra, open, cadence: total >= 24 ? 1 : total >= 8 ? 2 : 3 };
  }

  // src/foundation-pars.ts
  var foundationPars = { "161": 7, "162": 8, "164": 5, "165": 4, "167": 5, "193": 4, "196": 9, "198": 9 };

  // src/foundations.ts
  var sequence = "1 sum";
  var sign = "1 2 sub prod";
  var square = sequence + " sq";
  var geometric = "2 prod";
  var harmonic = sequence + " inv";
  var growth = "X exp";
  var pulse = "2 X mul exp X mul";
  var second = pulse + " diff diff";
  var secondValue = reference(second)[0];
  function lines(i2, name2, ...products2) {
    const d = Math.floor(i2 / 32), count = d === 5 ? 12 : 8, par = foundationPars[i2] ?? 1;
    const lanes2 = products2.map(([name3, recipe, lead]) => {
      const stream2 = d === 5 ? reference(recipe, count + 2).slice(0, count) : void 0;
      const target = stream2 ? void 0 : reference(recipe)[0];
      return {
        name: name3,
        d,
        recipe,
        lead,
        hint: lead,
        par,
        count,
        stream: stream2,
        target,
        goal: stream2 ? stream2.slice(0, 4).map(str).join(", ") + " \u2026" : str(target),
        test: (a2) => eq(a2, stream2?.[0] ?? target)
      };
    });
    return { ...lanes2[0], name: name2, goal: lanes2.length + " simultaneous shipments", lanes: lanes2, target: void 0, stream: void 0, recipe: void 0 };
  }
  var foundationCampaign = /* @__PURE__ */ new Map([
    [161, lines(
      161,
      "Binary clock",
      ["Pair index", sequence + " 2 quo", "Divide the counting stream by two using the Euclidean quotient."],
      ["Parity", sequence + " 2 mod", "Use the same counting stream for the remainder."]
    )],
    [162, lines(
      162,
      "Signed clock",
      ["Alternating sign", sign, "Build a product accumulator with ratio \u22121."],
      ["Signed index", sequence + " " + sign + " mul", "Multiply the nth sign by the nth positive integer."]
    )],
    [164, lines(
      164,
      "Quadratic clock",
      ["Square terms", square, "Square the counting stream."],
      ["Square increments", square + " delta", "Share the square sequence before taking differences. The first difference is 4\u22121."]
    )],
    [165, lines(
      165,
      "Geometric totals",
      ["Doubling", geometric, "A product accumulator multiplies by two."],
      ["Running total", geometric + " sum", "Accumulate the very same geometric sequence."]
    )],
    [167, lines(
      167,
      "Harmonic dispatch",
      ["Reciprocal terms", harmonic, "Invert successive positive integers."],
      ["Harmonic totals", harmonic + " sum", "Add consecutive reciprocals, rather than inverting their sum."]
    )],
    [193, lines(
      193,
      "Growth rates",
      ["Double rate", growth + " sq", "A power of exp(X) changes its exponential rate."],
      ["Triple rate", growth + " cube", "Share exp(X) before taking another power."]
    )],
    [196, lines(
      196,
      "Product rule",
      ["First derivative", pulse + " diff", "Differentiate the product X exp(2X)."],
      ["Second derivative", second, "Branch after the first derivative, then differentiate again."]
    )],
    [198, {
      name: "Back to zero",
      d: 6,
      count: 8,
      par: foundationPars[198] ?? 1,
      paired: true,
      goal: "A = (X exp(2X))\u2033; B = A(0)",
      recipe: second,
      otherRecipe: second + " origin",
      hint: "Construct the second derivative as a function, and evaluate that same function at zero.",
      lead: "Construct the second derivative as a function, and evaluate that same function at zero.",
      test: (a2, b2) => a2.k === "f" && eq(a2, secondValue) && eq(b2, op("origin", a2))
    }]
  ]);
  var foundationKey = (i2) => "v623-order-" + i2;

  // src/signal-exchange-pars.ts
  var signalExchangePars = { "machines": 97, "compact": 1342, "sources": 39 };

  // src/signal-exchange.ts
  var A = (n4) => (n4 % 7) ** 2 + 1;
  var B = (n4) => (n4 % 5) ** 2 + 50;
  var M = (n4) => n4 % 3 === 0 ? B(n4 / 3) : A(n4 - Math.floor(n4 / 3));
  var lane = (name2, goal2, period, f2, lead, hint) => ({
    name: name2,
    d: 5,
    goal: goal2,
    cycle: Array.from({ length: period }, (_, i2) => num(f2(i2 + 1))),
    count: 20,
    par: 0,
    test: () => false,
    lead,
    hint
  });
  var lanes = [
    lane("Clock A", "a\u2099 = (n mod 7)\xB2 + 1", 7, A, "This is a residue clock with a quadratic transform.", "Count from 1, reduce modulo 7, square and add 1."),
    lane("Clock A telemetry", "a\u2099\xB2 \xB7 a\u2099 = (n mod 7)\xB2 + 1", 7, (n4) => A(n4) ** 2, "Reuse the clock A stream.", "Square the values from the original A clock."),
    lane("Clock B", "b\u2099 = (n mod 5)\xB2 + 50", 5, B, "Use a clock with a different period and a disjoint value range.", "Count from 1, reduce modulo 5, square and add 50."),
    lane("Clock B telemetry", "2b\u2099 \xB7 b\u2099 = (n mod 5)\xB2 + 50", 5, (n4) => 2 * B(n4), "Reuse the clock B stream.", "Double the values from the original B clock."),
    lane("Scheduled export", "u = a\u2081, a\u2082, b\u2081, a\u2083, a\u2084, b\u2082, \u2026", 105, M, "The schedule advances A twice, then B once. Each underlying clock has its own cursor.", "With output index n, let k = floor(n/3). If n mod 3 = 0 choose b\u2096; otherwise choose a\u2099\u208B\u2096. The alternative is to combine two independently advancing streams under the same schedule."),
    lane("Export checksum", "u\u2099 mod 3 \xB7 u = a\u2081, a\u2082, b\u2081, a\u2083, a\u2084, b\u2082, \u2026", 105, (n4) => M(n4) % 3, "Reuse the scheduled export stream after it has been assembled.", "Compute the remainder of each output of the scheduled export when divided by 3.")
  ];
  var signalExchange = {
    name: "Synchronous signal exchange",
    d: 5,
    goal: "6 continuous, ordered production lines",
    lanes,
    count: 20,
    par: signalExchangePars.machines,
    processing: 1,
    industrial: { index: 11, quotas: [15, 15, 8, 8, 25, 25], reserve: [18, 18, 9, 9, 27, 27], balanceVersion: 61 },
    signalExchange: true,
    test: () => false,
    hint: "Deliver all six periodic products, including the asymmetric 2:1 export, continuously in exact order. The A and B telemetry contracts have independent clocks."
  };

  // src/processors.ts
  var dualModes = [
    { name: "Quotient & remainder", ops: ["quo", "mod"], marks: ["q", "r"], domain: 0, arity: 2 },
    { name: "Sum & difference", ops: ["add", "sub"], marks: ["+", "\u2212"], domain: 0, arity: 2 },
    { name: "Product & quotient", ops: ["mul", "div"], marks: ["\xD7", "\xF7"], domain: 1, arity: 2 },
    { name: "Square & cube", ops: ["sq", "cube"], marks: ["\xB2", "\xB3"], domain: 1, arity: 1 },
    { name: "Square & inverse", ops: ["sq", "inv"], marks: ["\xB2", "1/a"], domain: 1, arity: 1 },
    { name: "Real & imaginary", ops: ["re", "im"], marks: ["Re", "Im"], domain: 2, arity: 1 },
    { name: "Conjugate & modulus", ops: ["conj", "abs"], marks: ["z\u0304", "|z|"], domain: 2, arity: 1 },
    { name: "Transpose & inverse", ops: ["trans", "inv"], marks: ["T", "\u22121"], domain: 4, arity: 1 },
    { name: "Trace & determinant", ops: ["tr", "det"], marks: ["tr", "det"], domain: 4, arity: 1 },
    { name: "Derivative & integral", ops: ["diff", "integrate"], marks: ["D", "\u222B"], domain: 6, arity: 1 }
  ];
  var constantModes = [
    { name: "Add", op: "add", mark: "+", domain: 0 },
    { name: "Subtract", op: "sub", mark: "\u2212", domain: 0 },
    { name: "Multiply", op: "mul", mark: "\xD7", domain: 0 },
    { name: "Quotient", op: "quo", mark: "q", domain: 0 },
    { name: "Remainder", op: "mod", mark: "%", domain: 0 },
    { name: "Divide", op: "div", mark: "\xF7", domain: 1 }
  ];
  var pipelineModes = [
    { name: "Multiply", op: "mul", mark: "\xD7", domain: 0, arity: 2 },
    { name: "Euclidean quotient", op: "quo", mark: "q", domain: 0, arity: 2 },
    { name: "Remainder", op: "mod", mark: "%", domain: 0, arity: 2 },
    { name: "Divide", op: "div", mark: "\xF7", domain: 1, arity: 2 },
    { name: "Square", op: "sq", mark: "\xB2", domain: 1, arity: 1 },
    { name: "Cube", op: "cube", mark: "\xB3", domain: 1, arity: 1 },
    { name: "Inverse", op: "inv", mark: "1/a", domain: 1, arity: 1 },
    { name: "Modulus", op: "abs", mark: "|z|", domain: 2, arity: 1 },
    { name: "Argument", op: "arg", mark: "arg", domain: 2, arity: 1 },
    { name: "Derivative", op: "diff", mark: "D", domain: 3, arity: 1 },
    { name: "Compose", op: "comp", mark: "\u2218", domain: 3, arity: 2 },
    { name: "Determinant", op: "det", mark: "det", domain: 4, arity: 1 },
    { name: "Exponential", op: "exp", mark: "exp", domain: 6, arity: 1 },
    { name: "Integral", op: "integrate", mark: "\u222B", domain: 6, arity: 1 }
  ];
  var pipelineArity = (c6) => pipelineModes[c6.mode ?? 0]?.arity ?? 2;
  var dualArity = (c6) => dualModes[c6.mode ?? 0]?.arity ?? 2;
  var isProcessor = (id2) => id2 === "dual" || id2 === "constant" || id2 === "pipeline";
  var processorModes = (id2) => id2 === "dual" ? dualModes : id2 === "pipeline" ? pipelineModes : constantModes;
  var processorConstants = (d) => ["1", "2", "3", ...d >= 2 ? ["i"] : [], ...d >= 3 ? ["X"] : [], ...d >= 4 ? ["I", "E11", "E12", "E21", "E22"] : []];
  var constantDefault = "1";
  function processorProblem(c6, d) {
    if (!isProcessor(c6.id)) return;
    const mode = c6.mode ?? 0, m3 = processorModes(c6.id)[mode];
    if (!Number.isInteger(mode) || !m3 || m3.domain > d) return "Processor operation is locked in this domain.";
    if (c6.id === "constant") {
      const r3 = c6.res ?? constantDefault;
      if (!processorConstants(d).includes(r3)) return "Constant must be a raw resource available in this domain.";
      if ((mode === 3 || mode === 4) && !["1", "2", "3"].includes(r3)) return "Euclidean operations require an integer constant.";
    }
  }
  function constantFormula(c6) {
    const m3 = constantModes[c6.mode ?? 0] ?? constantModes[0], k = c6.res ?? constantDefault;
    const [a2, b2] = c6.flip ? [k, "x"] : ["x", k];
    return m3.op === "quo" ? "quo(" + a2 + ", " + b2 + ")" : m3.op === "mod" ? a2 + " mod " + b2 : a2 + " " + m3.mark + " " + b2;
  }
  function calculateConstant(c6, v2) {
    const k = source(c6.res ?? constantDefault);
    return op(constantModes[c6.mode ?? 0].op, c6.flip ? k : v2, c6.flip ? v2 : k);
  }
  function calculateDual(c6, a2, b2) {
    const m3 = dualModes[c6.mode ?? 0];
    return [op(m3.ops[0], a2, b2), op(m3.ops[1], a2, b2)];
  }
  var calculatePipeline = (c6, a2, b2) => op(pipelineModes[c6.mode ?? 0].op, a2, b2);
  function primitiveOperations(c6) {
    if (c6.id === "dual") return dualModes[c6.mode ?? 0]?.ops;
    if (c6.id === "constant") {
      const m3 = constantModes[c6.mode ?? 0];
      return m3 ? [m3.op] : void 0;
    }
    if (c6.id === "pipeline") {
      const m3 = pipelineModes[c6.mode ?? 0];
      return m3 ? [m3.op] : void 0;
    }
    if (c6.id === "program") return c6.program ?? ["sq"];
    if (c6.id === "sum") return ["sum", c6.mode ? "mul" : "add"];
    return [c6.id];
  }

  // src/timing.ts
  var timingVersion = 1;
  var timedQuota = (n4) => n4 * 3 / 4;
  var quotaUnit = (m3) => m3.processing ? 15 : 20;
  var quotaCeiling = (m3) => m3.industrial?.reserve ? 60 : m3.processing ? 45 : 60;
  var processingName = (m3) => m3.processing === 2 ? "Precision machining" : m3.processing === 1 ? "Industrial machining" : "Standard";
  var moderate = /* @__PURE__ */ new Set(["mul", "quo", "mod", "sq", "cube", "det", "abs", "arg", "diff", "div", "inv", "comp", "integrate", "exp"]);
  var precision = /* @__PURE__ */ new Set(["div", "inv", "comp", "integrate", "exp"]);
  function operationTicks(id2, tier, matrix3) {
    if (tier === 2 && id2 === "inv" && matrix3) return 4;
    if (tier === 2 && precision.has(id2)) return 3;
    return moderate.has(id2) ? 2 : 1;
  }
  function processingTicks(c6, m3, args) {
    const tier = m3.processing;
    if (!tier) return 1;
    const matrix3 = args?.length ? args[0].k === "m" : m3.d >= 4;
    const ticks = (id2) => operationTicks(id2, tier, matrix3);
    if (c6.id === "pipeline") return ticks(pipelineModes[c6.mode ?? 0]?.op ?? "sq");
    if (c6.id === "constant") return ticks(constantModes[c6.mode ?? 0]?.op ?? "add");
    if (c6.id === "dual") return Math.max(...(dualModes[c6.mode ?? 0]?.ops ?? ["add"]).map(ticks));
    if (c6.id === "program") {
      let total = 0, isMatrix = matrix3;
      for (const id2 of c6.program ?? ["sq"]) {
        total += operationTicks(id2, tier, isMatrix);
        if (id2 === "det" || id2 === "tr") isMatrix = false;
      }
      return Math.max(1, total);
    }
    return ticks(c6.id);
  }
  function timingCurrent(record, m3) {
    return (!m3.processing || record?.timingVersion === timingVersion) && (!m3.industrial?.balanceVersion || record?.balanceVersion === m3.industrial.balanceVersion);
  }

  // src/logistics-data.ts
  var logisticsData = [{ "index": 0, "name": "Equal dispatch", "brief": "Serve two customers equally from one full-rate supply.", "hint": "A Distributor divides original cargo rather than copying it. Cascade different branching ratios to meet each quota.", "par": 1, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 1, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 0, "y": 1, "id": "hub", "dir": 0, "lane": 1 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1", "quota": 30, "allowed": [0] }, { "pattern": "1", "quota": 30, "allowed": [0] }], "footprint": 4, "minTotal": 60 }, { "index": 1, "name": "Three-way exchange", "brief": "Share a supply among three equal customers without copying cargo.", "hint": "A Distributor divides original cargo rather than copying it. Cascade different branching ratios to meet each quota.", "par": 1, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 1, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 0, "y": 1, "id": "hub", "dir": 0, "lane": 1 }, { "x": 0, "y": -1, "id": "hub", "dir": 0, "lane": 2 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1", "quota": 20, "allowed": [0] }, { "pattern": "1", "quota": 20, "allowed": [0] }, { "pattern": "1", "quota": 20, "allowed": [0] }], "footprint": 5, "minTotal": 60 }, { "index": 2, "name": "Four terminals", "brief": "Build a balanced four-way network.", "hint": "A Distributor divides original cargo rather than copying it. Cascade different branching ratios to meet each quota.", "par": 3, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 5, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 4, "y": 1, "id": "hub", "dir": 0, "lane": 1 }, { "x": 0, "y": 5, "id": "hub", "dir": 0, "lane": 2 }, { "x": -1, "y": 4, "id": "hub", "dir": 0, "lane": 3 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1", "quota": 15, "allowed": [0] }, { "pattern": "1", "quota": 15, "allowed": [0] }, { "pattern": "1", "quota": 15, "allowed": [0] }, { "pattern": "1", "quota": 15, "allowed": [0] }], "footprint": 14, "minTotal": 60 }, { "index": 3, "name": "Asymmetric branches", "brief": "Two customers need 15 crates; three need 10.", "hint": "A Distributor divides original cargo rather than copying it. Cascade different branching ratios to meet each quota.", "par": 3, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 5, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 4, "y": 1, "id": "hub", "dir": 0, "lane": 1 }, { "x": 0, "y": 5, "id": "hub", "dir": 0, "lane": 2 }, { "x": -1, "y": 4, "id": "hub", "dir": 0, "lane": 3 }, { "x": 1, "y": 4, "id": "hub", "dir": 0, "lane": 4 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1", "quota": 15, "allowed": [0] }, { "pattern": "1", "quota": 15, "allowed": [0] }, { "pattern": "1", "quota": 10, "allowed": [0] }, { "pattern": "1", "quota": 10, "allowed": [0] }, { "pattern": "1", "quota": 10, "allowed": [0] }], "footprint": 15, "minTotal": 60 }, { "index": 4, "name": "Six assembly lines", "brief": "Feed six independent customers at equal rates.", "hint": "A Distributor divides original cargo rather than copying it. Cascade different branching ratios to meet each quota.", "par": 4, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 5, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 4, "y": 1, "id": "hub", "dir": 0, "lane": 1 }, { "x": 0, "y": 5, "id": "hub", "dir": 0, "lane": 2 }, { "x": -1, "y": 4, "id": "hub", "dir": 0, "lane": 3 }, { "x": 0, "y": -5, "id": "hub", "dir": 0, "lane": 4 }, { "x": 1, "y": -4, "id": "hub", "dir": 0, "lane": 5 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1", "quota": 10, "allowed": [0] }, { "pattern": "1", "quota": 10, "allowed": [0] }, { "pattern": "1", "quota": 10, "allowed": [0] }, { "pattern": "1", "quota": 10, "allowed": [0] }, { "pattern": "1", "quota": 10, "allowed": [0] }, { "pattern": "1", "quota": 10, "allowed": [0] }], "footprint": 20, "minTotal": 60 }, { "index": 5, "name": "Octagonal distribution", "brief": "Reach eight customers through a three-stage network.", "hint": "A Distributor divides original cargo rather than copying it. Cascade different branching ratios to meet each quota.", "par": 7, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 15, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 14, "y": 1, "id": "hub", "dir": 0, "lane": 1 }, { "x": 10, "y": 5, "id": "hub", "dir": 0, "lane": 2 }, { "x": 9, "y": 4, "id": "hub", "dir": 0, "lane": 3 }, { "x": 0, "y": 15, "id": "hub", "dir": 0, "lane": 4 }, { "x": -1, "y": 14, "id": "hub", "dir": 0, "lane": 5 }, { "x": -5, "y": 10, "id": "hub", "dir": 0, "lane": 6 }, { "x": -4, "y": 9, "id": "hub", "dir": 0, "lane": 7 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1", "quota": 7, "allowed": [0] }, { "pattern": "1", "quota": 7, "allowed": [0] }, { "pattern": "1", "quota": 7, "allowed": [0] }, { "pattern": "1", "quota": 7, "allowed": [0] }, { "pattern": "1", "quota": 7, "allowed": [0] }, { "pattern": "1", "quota": 7, "allowed": [0] }, { "pattern": "1", "quota": 7, "allowed": [0] }, { "pattern": "1", "quota": 7, "allowed": [0] }], "footprint": 46, "minTotal": 60 }, { "index": 6, "name": "Nine districts", "brief": "Distribute one finite stream to nine customers.", "hint": "A Distributor divides original cargo rather than copying it. Cascade different branching ratios to meet each quota.", "par": 4, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 5, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 4, "y": 1, "id": "hub", "dir": 0, "lane": 1 }, { "x": 4, "y": -1, "id": "hub", "dir": 0, "lane": 2 }, { "x": 0, "y": 5, "id": "hub", "dir": 0, "lane": 3 }, { "x": -1, "y": 4, "id": "hub", "dir": 0, "lane": 4 }, { "x": 1, "y": 4, "id": "hub", "dir": 0, "lane": 5 }, { "x": 0, "y": -5, "id": "hub", "dir": 0, "lane": 6 }, { "x": 1, "y": -4, "id": "hub", "dir": 0, "lane": 7 }, { "x": -1, "y": -4, "id": "hub", "dir": 0, "lane": 8 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1", "quota": 6, "allowed": [0] }, { "pattern": "1", "quota": 6, "allowed": [0] }, { "pattern": "1", "quota": 6, "allowed": [0] }, { "pattern": "1", "quota": 6, "allowed": [0] }, { "pattern": "1", "quota": 6, "allowed": [0] }, { "pattern": "1", "quota": 6, "allowed": [0] }, { "pattern": "1", "quota": 6, "allowed": [0] }, { "pattern": "1", "quota": 6, "allowed": [0] }, { "pattern": "1", "quota": 6, "allowed": [0] }], "footprint": 23, "minTotal": 60 }, { "index": 7, "name": "Interleaved megafactory", "brief": "Combine two half-rate suppliers, serve 27 customers and deliver all 60 original crates per window. Every customer must receive both origins.", "hint": "Merge both streams and build a three-stage ternary distribution tree. An odd number of channels preserves alternating origins.", "par": 14, "terminals": [{ "x": -2, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": -1, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 15, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 14, "y": 1, "id": "hub", "dir": 0, "lane": 1 }, { "x": 14, "y": -1, "id": "hub", "dir": 0, "lane": 2 }, { "x": 10, "y": 5, "id": "hub", "dir": 0, "lane": 3 }, { "x": 9, "y": 4, "id": "hub", "dir": 0, "lane": 4 }, { "x": 11, "y": 4, "id": "hub", "dir": 0, "lane": 5 }, { "x": 10, "y": -5, "id": "hub", "dir": 0, "lane": 6 }, { "x": 11, "y": -4, "id": "hub", "dir": 0, "lane": 7 }, { "x": 9, "y": -4, "id": "hub", "dir": 0, "lane": 8 }, { "x": 0, "y": 15, "id": "hub", "dir": 0, "lane": 9 }, { "x": -1, "y": 14, "id": "hub", "dir": 0, "lane": 10 }, { "x": 1, "y": 14, "id": "hub", "dir": 0, "lane": 11 }, { "x": -5, "y": 10, "id": "hub", "dir": 0, "lane": 12 }, { "x": -4, "y": 9, "id": "hub", "dir": 0, "lane": 13 }, { "x": -4, "y": 11, "id": "hub", "dir": 0, "lane": 14 }, { "x": 5, "y": 10, "id": "hub", "dir": 0, "lane": 15 }, { "x": 4, "y": 11, "id": "hub", "dir": 0, "lane": 16 }, { "x": 4, "y": 9, "id": "hub", "dir": 0, "lane": 17 }, { "x": 0, "y": -15, "id": "hub", "dir": 0, "lane": 18 }, { "x": 1, "y": -14, "id": "hub", "dir": 0, "lane": 19 }, { "x": -1, "y": -14, "id": "hub", "dir": 0, "lane": 20 }, { "x": 5, "y": -10, "id": "hub", "dir": 0, "lane": 21 }, { "x": 4, "y": -9, "id": "hub", "dir": 0, "lane": 22 }, { "x": 4, "y": -11, "id": "hub", "dir": 0, "lane": 23 }, { "x": -5, "y": -10, "id": "hub", "dir": 0, "lane": 24 }, { "x": -4, "y": -11, "id": "hub", "dir": 0, "lane": 25 }, { "x": -4, "y": -9, "id": "hub", "dir": 0, "lane": 26 }], "sources": [{ "pattern": "10", "value": 1 }, { "pattern": "01", "value": 2 }], "customers": [{ "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }, { "pattern": "1", "quota": 2, "allowed": [0, 1], "minimum": { "0": 1, "1": 1 } }], "footprint": 97, "minTotal": 60 }, { "index": 8, "name": "Hot standby", "brief": "Run the trunk at full rate; meet the minimum deliveries from preferred suppliers in every window.", "hint": "Give the high-priority supply the rear inlet. Use the other inlets only when the preferred line has no cargo.", "par": 1, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 0, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 1, "y": 0, "id": "hub", "dir": 0, "lane": 0 }], "sources": [{ "pattern": "1110", "value": 1 }, { "pattern": "1", "value": 2 }], "customers": [{ "pattern": "1", "quota": 60, "allowed": [0, 1], "minimum": { "0": 45, "1": 15 } }], "footprint": 4, "minTotal": 60 }, { "index": 9, "name": "Frequent outages", "brief": "Run the trunk at full rate; meet the minimum deliveries from preferred suppliers in every window.", "hint": "Give the high-priority supply the rear inlet. Use the other inlets only when the preferred line has no cargo.", "par": 1, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 0, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 1, "y": 0, "id": "hub", "dir": 0, "lane": 0 }], "sources": [{ "pattern": "110", "value": 1 }, { "pattern": "1", "value": 2 }], "customers": [{ "pattern": "1", "quota": 60, "allowed": [0, 1], "minimum": { "0": 40, "1": 20 } }], "footprint": 4, "minTotal": 60 }, { "index": 10, "name": "Three-tier supply", "brief": "Run the trunk at full rate; meet the minimum deliveries from preferred suppliers in every window.", "hint": "Give the high-priority supply the rear inlet. Use the other inlets only when the preferred line has no cargo.", "par": 1, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 0, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 0, "y": 1, "id": "feed", "dir": 3, "lane": 2, "res": "S3" }, { "x": 1, "y": 0, "id": "hub", "dir": 0, "lane": 0 }], "sources": [{ "pattern": "1100", "value": 1 }, { "pattern": "1000", "value": 2 }, { "pattern": "1", "value": 3 }], "customers": [{ "pattern": "1", "quota": 60, "allowed": [0, 1, 2], "minimum": { "0": 30, "1": 15, "2": 15 } }], "footprint": 5, "minTotal": 60 }, { "index": 11, "name": "Balanced priority trunk", "brief": "Run the trunk at full rate; meet the minimum deliveries from preferred suppliers in every window.", "hint": "Give the high-priority supply the rear inlet. Use the other inlets only when the preferred line has no cargo.", "par": 2, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 0, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 2, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 1, "y": 1, "id": "hub", "dir": 0, "lane": 1 }], "sources": [{ "pattern": "11110", "value": 1 }, { "pattern": "1", "value": 2 }], "customers": [{ "pattern": "1", "quota": 30, "allowed": [0, 1], "minimum": { "0": 24, "1": 6 } }, { "pattern": "1", "quota": 30, "allowed": [0, 1], "minimum": { "0": 24, "1": 6 } }], "footprint": 6, "minTotal": 60 }, { "index": 12, "name": "Priority refinery", "brief": "Run the trunk at full rate; meet the minimum deliveries from preferred suppliers in every window.", "hint": "Give the high-priority supply the rear inlet. Use the other inlets only when the preferred line has no cargo.", "par": 2, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 0, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 2, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 1, "y": 1, "id": "hub", "dir": 0, "lane": 1 }], "sources": [{ "pattern": "1110", "value": 1 }, { "pattern": "1", "value": 2 }], "customers": [{ "pattern": "100", "quota": 20, "allowed": [0, 1], "minimum": { "0": 12 } }, { "pattern": "1", "quota": 40, "allowed": [0, 1], "minimum": { "0": 25 } }], "footprint": 6, "minTotal": 60 }, { "index": 13, "name": "Priority three-way exchange", "brief": "Run the trunk at full rate; meet the minimum deliveries from preferred suppliers in every window.", "hint": "Give the high-priority supply the rear inlet. Use the other inlets only when the preferred line has no cargo.", "par": 2, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 0, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 2, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 1, "y": 1, "id": "hub", "dir": 0, "lane": 1 }, { "x": 1, "y": -1, "id": "hub", "dir": 0, "lane": 2 }], "sources": [{ "pattern": "1110", "value": 1 }, { "pattern": "1", "value": 2 }], "customers": [{ "pattern": "1", "quota": 20, "allowed": [0, 1], "minimum": { "0": 15, "1": 5 } }, { "pattern": "1", "quota": 20, "allowed": [0, 1], "minimum": { "0": 15, "1": 5 } }, { "pattern": "1", "quota": 20, "allowed": [0, 1], "minimum": { "0": 15, "1": 5 } }], "footprint": 7, "minTotal": 60 }, { "index": 14, "name": "Dual reserve network", "brief": "Feed nine customers from three suppliers; every customer must receive at least three primary crates and one from each reserve.", "hint": "Give the high-priority supply the rear inlet. Use the other inlets only when the preferred line has no cargo.", "par": 5, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 0, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 0, "y": 1, "id": "feed", "dir": 3, "lane": 2, "res": "S3" }, { "x": 6, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 5, "y": 1, "id": "hub", "dir": 0, "lane": 1 }, { "x": 5, "y": -1, "id": "hub", "dir": 0, "lane": 2 }, { "x": 1, "y": 5, "id": "hub", "dir": 0, "lane": 3 }, { "x": 0, "y": 4, "id": "hub", "dir": 0, "lane": 4 }, { "x": 2, "y": 4, "id": "hub", "dir": 0, "lane": 5 }, { "x": 1, "y": -5, "id": "hub", "dir": 0, "lane": 6 }, { "x": 2, "y": -4, "id": "hub", "dir": 0, "lane": 7 }, { "x": 0, "y": -4, "id": "hub", "dir": 0, "lane": 8 }], "sources": [{ "pattern": "1100", "value": 1 }, { "pattern": "1000", "value": 2 }, { "pattern": "1", "value": 3 }], "customers": [{ "pattern": "1", "quota": 6, "allowed": [0, 1, 2], "minimum": { "0": 3, "1": 1, "2": 1 } }, { "pattern": "1", "quota": 6, "allowed": [0, 1, 2], "minimum": { "0": 3, "1": 1, "2": 1 } }, { "pattern": "1", "quota": 6, "allowed": [0, 1, 2], "minimum": { "0": 3, "1": 1, "2": 1 } }, { "pattern": "1", "quota": 6, "allowed": [0, 1, 2], "minimum": { "0": 3, "1": 1, "2": 1 } }, { "pattern": "1", "quota": 6, "allowed": [0, 1, 2], "minimum": { "0": 3, "1": 1, "2": 1 } }, { "pattern": "1", "quota": 6, "allowed": [0, 1, 2], "minimum": { "0": 3, "1": 1, "2": 1 } }, { "pattern": "1", "quota": 6, "allowed": [0, 1, 2], "minimum": { "0": 3, "1": 1, "2": 1 } }, { "pattern": "1", "quota": 6, "allowed": [0, 1, 2], "minimum": { "0": 3, "1": 1, "2": 1 } }, { "pattern": "1", "quota": 6, "allowed": [0, 1, 2], "minimum": { "0": 3, "1": 1, "2": 1 } }], "footprint": 26, "minTotal": 60 }, { "index": 15, "name": "Cascading reserve", "brief": "Merge intermittent primary sources, prioritize them over emergency freight, then serve a throttled depot and three surplus customers.", "hint": "Combine primary streams, prioritize that trunk, divert surplus, then balance the excess branch.", "par": 4, "terminals": [{ "x": -2, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": -1, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 0, "y": -1, "id": "feed", "dir": 1, "lane": 2, "res": "S3" }, { "x": 2, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 1, "y": 2, "id": "hub", "dir": 0, "lane": 1 }, { "x": 0, "y": 1, "id": "hub", "dir": 0, "lane": 2 }, { "x": 2, "y": 1, "id": "hub", "dir": 0, "lane": 3 }], "sources": [{ "pattern": "110", "value": 1 }, { "pattern": "100000", "value": 2 }, { "pattern": "1", "value": 3 }], "customers": [{ "pattern": "100", "quota": 20, "allowed": [0, 1, 2], "minimum": { "0": 10, "1": 10 } }, { "pattern": "1", "quota": 13, "allowed": [0, 1, 2], "minimum": { "0": 10, "2": 3 } }, { "pattern": "1", "quota": 13, "allowed": [0, 1, 2], "minimum": { "0": 10, "2": 3 } }, { "pattern": "1", "quota": 13, "allowed": [0, 1, 2], "minimum": { "0": 10, "2": 3 } }], "footprint": 11, "minTotal": 60 }, { "index": 16, "name": "Overflow startup", "brief": "Keep the restricted customer saturated and send all excess freight to the other customer.", "hint": "Feed the Overflow valve from behind. Its front goes to the restricted customer, its clockwise outlet receives surplus.", "par": 1, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 1, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 0, "y": 1, "id": "hub", "dir": 0, "lane": 1 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "100", "quota": 20, "allowed": [0] }, { "pattern": "1", "quota": 40, "allowed": [0] }], "footprint": 4, "minTotal": 60 }, { "index": 17, "name": "Narrow service network", "brief": "Keep the restricted customer saturated and send all excess freight to the other customer.", "hint": "Feed the Overflow valve from behind. Its front goes to the restricted customer, its clockwise outlet receives surplus.", "par": 2, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 1, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 0, "y": 2, "id": "hub", "dir": 0, "lane": 1 }, { "x": -1, "y": 1, "id": "hub", "dir": 0, "lane": 2 }, { "x": 1, "y": 1, "id": "hub", "dir": 0, "lane": 3 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1000", "quota": 15, "allowed": [0] }, { "pattern": "1", "quota": 15, "allowed": [0] }, { "pattern": "1", "quota": 15, "allowed": [0] }, { "pattern": "1", "quota": 15, "allowed": [0] }], "footprint": 7, "minTotal": 60 }, { "index": 18, "name": "High-demand processing bank", "brief": "Keep two throttled primary customers saturated and send excess to a third customer.", "hint": "Join the primary branch to a Distributor; the two restricted depots consume 20 crates each.", "par": 2, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 2, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 1, "y": 1, "id": "hub", "dir": 0, "lane": 1 }, { "x": 0, "y": 1, "id": "hub", "dir": 0, "lane": 2 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "100", "quota": 20, "allowed": [0] }, { "pattern": "100", "quota": 20, "allowed": [0] }, { "pattern": "1", "quota": 20, "allowed": [0] }], "footprint": 6, "minTotal": 60 }, { "index": 19, "name": "Three customer cascade", "brief": "Keep the restricted customer saturated and send all excess freight to the other customer.", "hint": "Feed the Overflow valve from behind. Its front goes to the restricted customer, its clockwise outlet receives surplus.", "par": 2, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 1, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 0, "y": 2, "id": "hub", "dir": 0, "lane": 1 }, { "x": -1, "y": 1, "id": "hub", "dir": 0, "lane": 2 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1000", "quota": 15, "allowed": [0] }, { "pattern": "1000", "quota": 15, "allowed": [0] }, { "pattern": "1", "quota": 30, "allowed": [0] }], "footprint": 6, "minTotal": 60 }, { "index": 20, "name": "Unequal cascade", "brief": "Saturate three serial restricted customers (10, 15, 15) and route the final 20 crates to a fourth depot.", "hint": "Feed the Overflow valve from behind. Its front goes to the restricted customer, its clockwise outlet receives surplus.", "par": 3, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 1, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 0, "y": 2, "id": "hub", "dir": 0, "lane": 1 }, { "x": -3, "y": 1, "id": "hub", "dir": 0, "lane": 2 }, { "x": -2, "y": 0, "id": "hub", "dir": 0, "lane": 3 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "100000", "quota": 10, "allowed": [0] }, { "pattern": "1000", "quota": 15, "allowed": [0] }, { "pattern": "1000", "quota": 15, "allowed": [0] }, { "pattern": "1", "quota": 20, "allowed": [0] }], "footprint": 9, "minTotal": 60 }, { "index": 21, "name": "Combined surplus supply", "brief": "Combine two half-rate lines and saturate the slow depot; deliver all excess to the other depot.", "hint": "Merge the supplies, then divert overflow from the slow customer.", "par": 2, "terminals": [{ "x": -2, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": -1, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 1, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 0, "y": 1, "id": "hub", "dir": 0, "lane": 1 }], "sources": [{ "pattern": "10", "value": 1 }, { "pattern": "01", "value": 2 }], "customers": [{ "pattern": "100", "quota": 20, "allowed": [0, 1] }, { "pattern": "1", "quota": 40, "allowed": [0, 1] }], "footprint": 6, "minTotal": 60 }, { "index": 22, "name": "Service guarantee and surplus", "brief": "Combine intermittent primary and reserve supplies. Keep the low-capacity line full and distribute surplus.", "hint": "Use preferred-inlet arbitration followed by backpressure routing.", "par": 2, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 0, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 2, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 1, "y": 1, "id": "hub", "dir": 0, "lane": 1 }], "sources": [{ "pattern": "1110", "value": 1 }, { "pattern": "1", "value": 2 }], "customers": [{ "pattern": "1000", "quota": 15, "allowed": [0, 1] }, { "pattern": "1", "quota": 45, "allowed": [0, 1], "minimum": { "0": 30 } }], "footprint": 6, "minTotal": 60 }, { "index": 23, "name": "Surplus distribution network", "brief": "Protect the primary supply; saturate a restricted customer and balance the surplus across six independent production lines.", "hint": "Prioritize the trunk, divert the surplus and cascade three-way then two-way distribution.", "par": 6, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 0, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 0, "y": 1, "id": "feed", "dir": 3, "lane": 2, "res": "S3" }, { "x": 2, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 1, "y": 9, "id": "hub", "dir": 0, "lane": 1 }, { "x": 0, "y": 8, "id": "hub", "dir": 0, "lane": 2 }, { "x": -4, "y": 4, "id": "hub", "dir": 0, "lane": 3 }, { "x": -3, "y": 3, "id": "hub", "dir": 0, "lane": 4 }, { "x": 6, "y": 4, "id": "hub", "dir": 0, "lane": 5 }, { "x": 5, "y": 5, "id": "hub", "dir": 0, "lane": 6 }], "sources": [{ "pattern": "1110", "value": 1 }, { "pattern": "100000", "value": 2 }, { "pattern": "1", "value": 3 }], "customers": [{ "pattern": "100", "quota": 20, "allowed": [0, 1, 2], "minimum": { "0": 12 } }, { "pattern": "1", "quota": 6, "allowed": [0, 1, 2], "minimum": { "0": 3 } }, { "pattern": "1", "quota": 6, "allowed": [0, 1, 2], "minimum": { "0": 3 } }, { "pattern": "1", "quota": 6, "allowed": [0, 1, 2], "minimum": { "0": 3 } }, { "pattern": "1", "quota": 6, "allowed": [0, 1, 2], "minimum": { "0": 3 } }, { "pattern": "1", "quota": 6, "allowed": [0, 1, 2], "minimum": { "0": 3 } }, { "pattern": "1", "quota": 6, "allowed": [0, 1, 2], "minimum": { "0": 3 } }], "footprint": 28, "minTotal": 60 }, { "index": 24, "name": "Protected passage", "brief": "Deliver freight across a protected surface. The two endpoints are free in the machine count.", "hint": "Place aligned underground endpoints on opposite sides of the protected strip.", "par": 0, "terminals": [{ "x": -2, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 2, "y": 0, "id": "hub", "dir": 0, "lane": 0 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1", "quota": 60, "allowed": [0] }], "footprint": 4, "minTotal": 60, "bounds": [-3, -2, 3, 2], "walls": [[0, -2, 0, 2]] }, { "index": 25, "name": "Twin service corridors", "brief": "Carry two independent cargo streams through a protected strip to their assigned depots.", "hint": "Use distinct aligned portal pairs; transport must retain the origin of each cargo.", "par": 0, "terminals": [{ "x": -2, "y": -2, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": -2, "y": 2, "id": "feed", "dir": 0, "lane": 1, "res": "S2" }, { "x": 2, "y": -2, "id": "hub", "dir": 0, "lane": 0 }, { "x": 2, "y": 2, "id": "hub", "dir": 0, "lane": 1 }], "sources": [{ "pattern": "1", "value": 1 }, { "pattern": "1", "value": 2 }], "customers": [{ "pattern": "1", "quota": 60, "allowed": [0] }, { "pattern": "1", "quota": 60, "allowed": [1] }], "footprint": 8, "minTotal": 120, "bounds": [-3, -3, 3, 3], "walls": [[0, -3, 0, 3]] }, { "index": 26, "name": "Long underground span", "brief": "Bridge a ten-tile forbidden zone in a single underground passage.", "hint": "An entrance can connect to an aligned exit at most twelve tiles away.", "par": 0, "terminals": [{ "x": -2, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 11, "y": 0, "id": "hub", "dir": 0, "lane": 0 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1", "quota": 60, "allowed": [0] }], "footprint": 4, "minTotal": 60, "bounds": [-3, -2, 12, 2], "walls": [[0, -2, 9, 2]] }, { "index": 27, "name": "Two protected districts", "brief": "Pass through two protected districts with intermediate surface access.", "hint": "The full distance exceeds the maximum tunnel length. Chain two underground links.", "par": 0, "terminals": [{ "x": -2, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 17, "y": 0, "id": "hub", "dir": 0, "lane": 0 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1", "quota": 60, "allowed": [0] }], "footprint": 7, "minTotal": 60, "bounds": [-3, -2, 18, 2], "walls": [[0, -2, 5, 2], [9, -2, 15, 2]] }, { "index": 28, "name": "Underground exchange", "brief": "Send one stream across the barrier and divide it among three customers beyond the wall.", "hint": "Carry the trunk below the protected land, then distribute it.", "par": 1, "terminals": [{ "x": -2, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 3, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 2, "y": 1, "id": "hub", "dir": 0, "lane": 1 }, { "x": 2, "y": -1, "id": "hub", "dir": 0, "lane": 2 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1", "quota": 20, "allowed": [0] }, { "pattern": "1", "quota": 20, "allowed": [0] }, { "pattern": "1", "quota": 20, "allowed": [0] }], "footprint": 7, "minTotal": 60, "bounds": [-3, -3, 5, 3], "walls": [[0, -3, 0, 3]] }, { "index": 29, "name": "Emergency supply conduit", "brief": "Prefer the intermittent supply, use the reserve during gaps and carry the combined trunk under protected land.", "hint": "Place a Priority merger before the entrance.", "par": 1, "terminals": [{ "x": -3, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": -2, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 3, "y": 0, "id": "hub", "dir": 0, "lane": 0 }], "sources": [{ "pattern": "1110", "value": 1 }, { "pattern": "1", "value": 2 }], "customers": [{ "pattern": "1", "quota": 60, "allowed": [0, 1], "minimum": { "0": 45, "1": 15 } }], "footprint": 6, "minTotal": 60, "bounds": [-5, -3, 4, 3], "walls": [[0, -3, 1, 3]] }, { "index": 30, "name": "Surplus below the wall", "brief": "Keep a slow customer saturated on the source side; send all surplus through a tunnel to the other district.", "hint": "An Overflow valve sends its preferred stream toward the slow customer; turn the surplus line to the tunnel entrance.", "par": 1, "terminals": [{ "x": -3, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": -1, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 2, "y": 1, "id": "hub", "dir": 0, "lane": 1 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "100", "quota": 20, "allowed": [0] }, { "pattern": "1", "quota": 40, "allowed": [0] }], "footprint": 7, "minTotal": 60, "bounds": [-4, -3, 4, 4], "walls": [[0, -3, 0, 4]] }, { "index": 31, "name": "Subsurface industrial interchange", "brief": "Serve six customers across two protected districts from one finite supply.", "hint": "Split the supply into three branches, carry the long-distance trunk below two walls, then split each branch again.", "par": 4, "terminals": [{ "x": -3, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 18, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 17, "y": 1, "id": "hub", "dir": 0, "lane": 1 }, { "x": -2, "y": 2, "id": "hub", "dir": 0, "lane": 2 }, { "x": -3, "y": 1, "id": "hub", "dir": 0, "lane": 3 }, { "x": -2, "y": -2, "id": "hub", "dir": 0, "lane": 4 }, { "x": -1, "y": -1, "id": "hub", "dir": 0, "lane": 5 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1", "quota": 10, "allowed": [0] }, { "pattern": "1", "quota": 10, "allowed": [0] }, { "pattern": "1", "quota": 10, "allowed": [0] }, { "pattern": "1", "quota": 10, "allowed": [0] }, { "pattern": "1", "quota": 10, "allowed": [0] }, { "pattern": "1", "quota": 10, "allowed": [0] }], "footprint": 16, "minTotal": 60, "bounds": [-4, -5, 19, 5], "walls": [[0, -5, 5, 5], [9, -5, 15, 5]] }];

  // src/logistics-revision-data.ts
  var logisticsRevisionData = [{ "index": 0, "name": "Balanced dispatch", "brief": "Deliver 30 unique shipments to each customer from one supply.", "hint": "Divide, do not duplicate, the incoming stream.", "par": 1, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 1, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 0, "y": 1, "id": "hub", "dir": 0, "lane": 1 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1", "quota": 30, "allowed": [0] }, { "pattern": "1", "quota": 30, "allowed": [0] }], "footprint": 4, "minTotal": 60, "revision": 2 }, { "index": 1, "name": "Parallel square presses", "brief": "Square every changing input. Each processor takes two ticks; sustain 60 finished items at a single depot.", "hint": "Run two presses in parallel, divide the work and reunite the finished freight.", "par": 4, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 3, "y": 0, "id": "hub", "dir": 0, "lane": 0 }], "sources": [{ "pattern": "1", "value": 1, "values": [2, -3, 5, 7, -4, 9, 11] }], "customers": [{ "pattern": "1", "quota": 60, "allowed": [0], "rule": "sq" }], "footprint": 8, "minTotal": 60, "revision": 2, "cycle": 2 }, { "index": 2, "name": "Alternating treatments", "brief": "Even-index shipments must be squared; odd-index shipments cubed. Both customers require 30 / 60 ticks.", "hint": "Round-robin dispatch preserves the sequence parity. Treat each branch separately.", "par": 3, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 2, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 0, "y": 2, "id": "hub", "dir": 0, "lane": 1 }], "sources": [{ "pattern": "1", "value": 1, "values": [2, -3, 5, 7, -4, 9, 11] }], "customers": [{ "pattern": "1", "quota": 30, "allowed": [0], "rule": "sq", "position": [2, 0] }, { "pattern": "1", "quota": 30, "allowed": [0], "rule": "cube", "position": [2, 1] }], "footprint": 6, "minTotal": 60, "revision": 2 }, { "index": 3, "name": "Premium freight", "brief": "Preserve all 45 premium shipments and use 15 reserve shipments per 60 ticks. Both sources compete for one depot.", "hint": "Give the premium source rear-input priority.", "par": 1, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 0, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 1, "y": 0, "id": "hub", "dir": 0, "lane": 0 }], "sources": [{ "pattern": "1110", "value": 1 }, { "pattern": "1", "value": 2 }], "customers": [{ "pattern": "1", "quota": 60, "allowed": [0, 1], "minimum": { "0": 45, "1": 15 } }], "footprint": 4, "minTotal": 60, "revision": 2 }, { "index": 4, "name": "Shared reserve pool", "brief": "Keep two independent premium production lines at full rate, drawing only the missing freight from one common reserve. The premium supply rates swap in the second regime.", "hint": "Let local priorities preserve each premium source, and let the shared reserve follow backpressure.", "par": 3, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 1, "y": 1, "id": "feed", "dir": 3, "lane": 1, "res": "S2" }, { "x": -1, "y": 2, "id": "feed", "dir": 0, "lane": 2, "res": "S3" }, { "x": 1, "y": -1, "id": "hub", "dir": 0, "lane": 0 }, { "x": 1, "y": 2, "id": "hub", "dir": 0, "lane": 1 }], "sources": [{ "pattern": "1", "value": 1 }, { "pattern": "1110", "value": 2 }, { "pattern": "110", "value": 3 }], "customers": [{ "pattern": "1", "quota": 60, "allowed": [0, 1], "minimum": { "0": 15, "1": 45 } }, { "pattern": "1", "quota": 60, "allowed": [0, 2], "minimum": { "0": 20, "2": 40 } }], "footprint": 9, "minTotal": 120, "revision": 2, "regimes": [{ "name": "Shift change", "sources": ["1", "110", "1110"], "customers": [{ "minimum": { "0": 20, "1": 40 } }, { "minimum": { "0": 15, "2": 45 } }] }] }, { "index": 5, "name": "Premium machining", "brief": "Transform premium and reserve freight into squares. One processor takes two ticks. All 45 premium items must survive, even at full load.", "hint": "Choose the preferred source before balancing the load across independent presses.", "par": 5, "terminals": [{ "x": -2, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": -1, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 3, "y": 0, "id": "hub", "dir": 0, "lane": 0 }], "sources": [{ "pattern": "1110", "value": 1, "values": [2, -3, 5, 7, -4, 9, 11] }, { "pattern": "1", "value": 2, "values": [4, 6, 8, 10] }], "customers": [{ "pattern": "1", "quota": 60, "allowed": [0, 1], "minimum": { "0": 45, "1": 15 }, "rule": "sq" }], "footprint": 10, "minTotal": 60, "revision": 2, "cycle": 2 }, { "index": 6, "name": "Surplus dispatch", "brief": "Keep the 20-item service fully supplied and deliver all remaining freight to the other customer.", "hint": "A full primary inlet must redirect the next shipment to the surplus outlet.", "par": 1, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 1, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 0, "y": 1, "id": "hub", "dir": 0, "lane": 1 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "100", "quota": 20, "allowed": [0] }, { "pattern": "1", "quota": 40, "allowed": [0] }], "footprint": 4, "minTotal": 60, "revision": 2 }, { "index": 7, "name": "Three-stage demand cascade", "brief": "Saturate the first two customers in order, and deliver all excess to the third. Two demand schedules vary independently; certify the same unchanged factory in every regime.", "hint": "Cascade two overflow valves so the second customer receives only what the first cannot accept.", "par": 2, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 1, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 0, "y": 2, "id": "hub", "dir": 0, "lane": 1 }, { "x": -1, "y": 1, "id": "hub", "dir": 0, "lane": 2 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "100", "quota": 20, "allowed": [0] }, { "pattern": "1000", "quota": 15, "allowed": [0] }, { "pattern": "1", "quota": 25, "allowed": [0] }], "footprint": 6, "minTotal": 60, "revision": 2, "regimes": [{ "name": "First customer busy", "customers": [{ "pattern": "110", "quota": 40 }, { "pattern": "100000", "quota": 10 }, { "quota": 10 }] }, { "name": "Second customer busy", "customers": [{ "pattern": "100000", "quota": 10 }, { "pattern": "110", "quota": 40 }, { "quota": 10 }] }] }, { "index": 8, "name": "Heat-limited processing", "brief": "The primary line squares freight at one item per three ticks. Secondary demand takes the unchanged surplus. During a cooling upgrade the same plant must adapt to one item per two ticks.", "hint": "Let the processor throttle the primary line; route unused cargo around it.", "par": 2, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 2, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 0, "y": 1, "id": "hub", "dir": 0, "lane": 1 }], "sources": [{ "pattern": "1", "value": 1, "values": [2, -3, 5, 7, -4, 9, 11] }], "customers": [{ "pattern": "1", "quota": 20, "allowed": [0], "rule": "sq" }, { "pattern": "1", "quota": 40, "allowed": [0] }], "footprint": 5, "minTotal": 60, "revision": 2, "cycle": 3, "regimes": [{ "name": "Cooling restored", "cycle": 2, "customers": [{ "quota": 30 }, { "quota": 30 }] }] }, { "index": 9, "name": "Protected passage", "brief": "A protected strip bisects the site. Move real freight beneath it at full throughput.", "hint": "Use aligned underground endpoints across the strip; they cost zero machines.", "par": 0, "terminals": [{ "x": -2, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 2, "y": 0, "id": "hub", "dir": 0, "lane": 0 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1", "quota": 60, "allowed": [0] }], "footprint": 4, "minTotal": 60, "bounds": [-3, -2, 3, 2], "walls": [[0, -2, 0, 2]], "revision": 2 }, { "index": 10, "name": "Express freight", "brief": "The floor is open, but every shipment must arrive within three ticks of emission. Deliver 60 per window.", "hint": "A tunnel reduces transport time across a long span; a normal belt is too slow.", "par": 0, "terminals": [{ "x": -1, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": 11, "y": 0, "id": "hub", "dir": 0, "lane": 0 }], "sources": [{ "pattern": "1", "value": 1 }], "customers": [{ "pattern": "1", "quota": 60, "allowed": [0], "deadline": 3 }], "footprint": 4, "minTotal": 60, "revision": 2 }, { "index": 11, "name": "Adaptive underground plant", "brief": "Prioritize premium supply and carry the combined trunk under protected land. Keep the primary square press saturated; divide the surplus equally between cubed freight and unchanged freight. Certify the same factory after a cooling upgrade.", "hint": "Arbitrate before tunnelling, divert the surplus from the limited press, then share it between the two remaining customers.", "par": 5, "terminals": [{ "x": -3, "y": 0, "id": "feed", "dir": 0, "lane": 0, "res": "S1" }, { "x": -2, "y": -1, "id": "feed", "dir": 1, "lane": 1, "res": "S2" }, { "x": 12, "y": 0, "id": "hub", "dir": 0, "lane": 0 }, { "x": 10, "y": 3, "id": "hub", "dir": 0, "lane": 1 }, { "x": 9, "y": 1, "id": "hub", "dir": 0, "lane": 2 }], "sources": [{ "pattern": "1110", "value": 1, "values": [2, -3, 5, 7, -4, 9, 11] }, { "pattern": "1", "value": 2, "values": [4, 6, 8, 10] }], "customers": [{ "pattern": "1", "quota": 20, "allowed": [0, 1], "minimum": { "0": 15 }, "rule": "sq" }, { "pattern": "1", "quota": 20, "allowed": [0, 1], "minimum": { "0": 15 }, "rule": "cube" }, { "pattern": "1", "quota": 20, "allowed": [0, 1], "minimum": { "0": 15 } }], "footprint": 12, "minTotal": 60, "bounds": [-4, -3, 17, 5], "walls": [[0, -3, 8, 5]], "revision": 2, "cycle": 3, "regimes": [{ "name": "Cooling restored", "cycle": 2, "customers": [{ "quota": 30, "minimum": { "0": 15 } }, { "quota": 15, "minimum": { "0": 15 } }, { "quota": 15, "minimum": { "0": 15 } }] }] }];

  // src/logistics.ts
  var logisticsFamilies = ["Flow distribution", "Priority supply", "Overflow management", "Underground works"];
  var logisticsSpecs = logisticsData;
  var logisticsRevisionSpecs = logisticsRevisionData;
  var groupSize = (s2) => s2.revision ? 3 : 8;
  function regimeSpec(s2, r3) {
    return { ...s2, regimes: void 0, cycle: r3.cycle ?? s2.cycle, minTotal: r3.minTotal ?? s2.minTotal, sources: s2.sources.map((v2, i2) => ({ ...v2, pattern: r3.sources?.[i2] ?? v2.pattern })), customers: s2.customers.map((v2, i2) => ({ ...v2, ...r3.customers?.[i2] })) };
  }
  var asOrder = (s2) => ({
    name: s2.name,
    d: s2.revision ? 1 : 0,
    processing: s2.workshop !== void 0 ? 1 : void 0,
    goal: s2.brief,
    lead: s2.brief,
    hint: s2.hint,
    par: s2.par,
    twoStar: s2.par + Math.max(1, Math.ceil(s2.par / 3)),
    count: 20,
    logistics: s2,
    industrial: { index: s2.index, quotas: s2.customers.map((c6) => c6.quota) },
    lanes: s2.customers.map((c6, i2) => ({ name: c6.product !== void 0 ? ["Core stock", "Finished tooling"][i2] : "Freight D" + (i2 + 1), goal: customerText(c6), d: 0, par: 0, count: c6.quota, hint: s2.hint, logistics: s2, test: () => false })),
    test: () => false
  });
  var logisticsOrders = logisticsSpecs.map(asOrder);
  var logisticsRevisionOrders = logisticsRevisionSpecs.map(asOrder);
  var hub = (lane2, x2, y2) => ({ id: "hub", dir: 0, lane: lane2, x: x2, y: y2 });
  var feed = (lane2, x2, y2, dir2 = 0) => ({ id: "feed", dir: dir2, lane: lane2, x: x2, y: y2, res: "S" + (lane2 + 1) });
  var valueCustomer = (product2, quota) => ({ product: product2, pattern: "1", quota, allowed: [] });
  var stock = [hub(0, 5, 0), hub(1, 5, 4)];
  var press = [...stock, feed(0, -2, 10), hub(2, 3, 10)];
  var shapes = [2, -3, 5, 7, -4, 9, 11];
  var workshopSpecs = [
    { workshop: 0, revision: 2, index: 0, name: "Tooling contracts", brief: "Deliver 15 and 225 continuously. Both orders remain active as the workshop expands.", hint: "One stream of 15 can supply the two customers at once.", par: 7, footprint: 16, terminals: stock, sources: [], customers: [valueCustomer(15, 20), valueCustomer(225, 20)], minTotal: 40 },
    { workshop: 1, revision: 2, index: 1, name: "Numbered production run", brief: "Keep both tool orders running. Square every numbered shipment from S1 and deliver 60 finished pieces per window to D3. Each shipment can count once.", hint: "A square press takes two ticks. The arrival rate exceeds the capacity of one press.", par: 11, footprint: 25, terminals: press, sources: [{ pattern: "1", value: 1, values: shapes }], customers: [valueCustomer(15, 20), valueCustomer(225, 20), { pattern: "1", quota: 60, allowed: [0], rule: "sq" }], minTotal: 100 },
    { workshop: 2, revision: 2, index: 2, name: "Priority tooling order", brief: "Maintain the finished freight line and increase D1 to 30. S1 delivers urgent work in two different schedules; all its shipments must be processed, with S2 filling spare capacity.", hint: "Keep the existing square presses. Supply their common input with priority freight before accepting reserve freight.", par: 13, footprint: 29, terminals: [...press, feed(1, -1, 9, 1)], sources: [{ pattern: "1110", value: 1, values: shapes }, { pattern: "1", value: 1, values: [4, 8, -2, 6] }], customers: [valueCustomer(15, 30), valueCustomer(225, 20), { pattern: "1", quota: 60, allowed: [0, 1], rule: "sq", minimum: { 0: 45 } }], minTotal: 110, regimes: [{ name: "Reserve demand", sources: ["1000", "1"], customers: [{}, {}, { minimum: { 0: 15 } }] }] }
  ];
  var workshopOrders = workshopSpecs.map(asOrder);
  function extendWorkshop(cells, s2) {
    const result = cells.map((c6) => ({ ...c6 })), keys = new Set(result.map((c6) => c6.x + "," + c6.y));
    for (const t3 of s2.terminals) {
      if (result.some((c6) => c6.id === t3.id && c6.lane === t3.lane)) continue;
      if (result.length >= 7e3) return;
      let x2 = t3.x, y2 = t3.y;
      if (keys.has(x2 + "," + y2)) {
        let found = false;
        for (let r3 = 1; !found; r3++) for (let dx2 = -r3; dx2 <= r3 && !found; dx2++) for (let dy2 = -r3; dy2 <= r3 && !found; dy2++) {
          if (Math.max(Math.abs(dx2), Math.abs(dy2)) !== r3 || keys.has(t3.x + dx2 + "," + (t3.y + dy2))) continue;
          x2 = t3.x + dx2;
          y2 = t3.y + dy2;
          found = true;
        }
      }
      result.push({ ...t3, x: x2, y: y2 });
      keys.add(x2 + "," + y2);
    }
    return floorProblem(s2, result) ? void 0 : result;
  }
  var within = (r3, x2, y2) => x2 >= r3[0] && x2 <= r3[2] && y2 >= r3[1] && y2 <= r3[3];
  var buildable = (s2, x2, y2) => (!s2.bounds || within(s2.bounds, x2, y2)) && !s2.walls?.some((r3) => within(r3, x2, y2));
  function logisticsFloor(s2) {
    return s2.terminals.map((c6) => ({ ...c6 }));
  }
  function floorProblem(s2, cells) {
    const same3 = (a2, b2) => (s2.workshop !== void 0 || a2.x === b2.x && a2.y === b2.y && a2.dir === b2.dir) && a2.id === b2.id && a2.lane === b2.lane && a2.res === b2.res;
    const fixed2 = cells.filter((c6) => c6.id === "feed" || c6.id === "hub");
    if (fixed2.length !== s2.terminals.length || s2.terminals.some((c6) => !fixed2.some((f2) => same3(c6, f2)))) return s2.workshop !== void 0 ? "Supply stations and customer IDs must be preserved." : "Supply stations and depots are fixed.";
    if (cells.some((c6) => !buildable(s2, c6.x, c6.y))) return "Equipment outside the buildable site or on a protected surface.";
    return void 0;
  }
  var pulse2 = (pattern, tick) => pattern[(tick - 1) % pattern.length] === "1";
  function rate60(pattern) {
    return 60 * [...pattern].filter((x2) => x2 === "1").length / pattern.length;
  }
  function customerText(c6) {
    if (c6.product !== void 0) return c6.product + " \xB7 " + c6.quota + " / 60 ticks \xB7 reproducible stock";
    return c6.quota + " / 60 ticks \xB7 " + c6.allowed.map((i2) => "S" + (i2 + 1)).join(" or ") + (c6.minimum ? " \xB7 " + Object.entries(c6.minimum).map(([i2, n4]) => "\u2265 " + n4 + " from S" + (+i2 + 1)).join(", ") : "") + (rate60(c6.pattern) < 60 ? " \xB7 service capacity " + rate60(c6.pattern) : "") + (c6.rule ? " \xB7 " + { sq: "x\xB2", cube: "x\xB3", inv: "1/x" }[c6.rule] : " \xB7 unchanged") + (c6.position ? " \xB7 item index \u2261 " + c6.position[1] + " mod " + c6.position[0] + " (first = 0)" : "") + (c6.deadline ? " \xB7 \u2264 " + c6.deadline + " ticks from emission" : "");
  }
  var FreightLedger = class {
    constructor(spec2) {
      this.spec = spec2;
      this.serials = spec2.sources.map(() => 0);
    }
    origins = /* @__PURE__ */ new WeakMap();
    freightDerived = /* @__PURE__ */ new WeakSet();
    delivered = /* @__PURE__ */ new WeakSet();
    serials;
    lastOrigin = -1;
    lastIssue = "";
    emit(lane2, tick = 0) {
      const s2 = this.spec.sources[lane2], serial = this.serials[lane2]++;
      const value = num(s2.values ? s2.values[serial % s2.values.length] : s2.value);
      this.origins.set(value, { origin: lane2, serial, original: value, tick });
      this.freightDerived.add(value);
      return value;
    }
    trace(v2, args) {
      if (!this.spec.revision) return v2;
      const tags = new Set(args.map((a2) => this.origins.get(a2)).filter((a2) => !!a2));
      const copy = { ...v2 };
      if (args.some((a2) => this.freightDerived.has(a2))) this.freightDerived.add(copy);
      if (tags.size === 1) this.origins.set(copy, [...tags][0]);
      return copy;
    }
    receive(lane2, v2, tick = 0) {
      const tag = this.origins.get(v2), c6 = this.spec.customers[lane2];
      this.lastOrigin = tag?.origin ?? -1;
      if (c6?.product !== void 0) {
        this.lastOrigin = -1;
        this.lastIssue = this.freightDerived.has(v2) ? "Numbered freight belongs to the freight customer" : !eq(v2, num(c6.product)) ? "Wrong stock value" : "";
        return !this.lastIssue;
      }
      this.lastIssue = !tag ? "Not original freight" : this.delivered.has(tag) ? "Duplicate shipment" : !c6?.allowed.includes(tag.origin) ? "Wrong supply station" : c6.position && tag.serial % c6.position[0] !== c6.position[1] ? "Wrong shipment position" : c6.deadline !== void 0 && tick - tag.tick > c6.deadline ? "Delivery deadline exceeded" : !eq(v2, c6.rule ? op(c6.rule, tag.original) : tag.original) ? "Wrong processing result" : "";
      if (this.lastIssue) return false;
      this.delivered.add(tag);
      return true;
    }
  };

  // src/budgets.ts
  var budgets = { "campaign": [3, 3, 3, 5, 7, 5, 5, 8, 5, 7, 7, 7, 7, 7, 7, 7, 6, 7, 9, 8, 10, 10, 11, 10, 9, 14, 18, 21, 25, 36, 52, 76, 3, 2, 5, 5, 4, 5, 4, 4, 5, 6, 7, 6, 6, 5, 7, 6, 5, 8, 6, 7, 9, 7, 4, 7, 6, 13, 17, 21, 24, 33, 46, 67, 3, 5, 6, 4, 6, 7, 4, 6, 3, 6, 6, 4, 6, 10, 5, 6, 6, 4, 7, 4, 8, 3, 6, 7, 7, 12, 13, 19, 26, 44, 66, 87, 3, 4, 4, 9, 4, 4, 4, 4, 6, 7, 5, 8, 4, 4, 8, 8, 9, 6, 5, 4, 7, 7, 7, 10, 9, 14, 19, 20, 22, 37, 55, 74, 3, 3, 3, 3, 6, 3, 4, 7, 5, 3, 7, 5, 6, 6, 8, 3, 9, 10, 8, 9, 11, 14, 5, 7, 9, 16, 21, 24, 27, 45, 66, 95, 2, 2, 4, 3, 3, 2, 3, 4, 3, 3, 4, 4, 4, 3, 4, 3, 5, 2, 4, 3, 4, 3, 4, 6, 4, 6, 8, 9, 12, 17, 23, 32, 2, 2, 2, 4, 5, 2, 2, 4, 6, 7, 7, 6, 5, 2, 7, 6, 10, 5, 6, 10, 7, 5, 6, 13, 8, 13, 17, 20, 22, 30, 38, 49], "independent": [10, 17, 24, 31, 38, 63, 93, 135, 9, 16, 22, 28, 33, 47, 67, 95, 7, 13, 17, 23, 33, 56, 83, 115, 10, 15, 23, 27, 31, 52, 76, 104, 9, 16, 21, 27, 33, 58, 84, 118, 4, 7, 10, 13, 17, 24, 32, 41, 8, 15, 21, 26, 28, 41, 54, 73], "lab": [6, 2, 2, 8, 1, 3, 1, 5, 6, 10, 12, 4, 22, 27, 15, 22, 89, 13, 16, 45, 29, 53, 25, 28, 47, 52, 91, 6, 10, 8, 12, 34, 15, 32, 11, 40, 26, 33, 36, 6, 25, 27, 43, 42, 20, 39, 42, 42, 10, 29, 18, 9, 22, 19, 19, 2, 10, 32, 13, 14, 7, 20, 29, 39, 30, 84, 12, 11, 3, 6, 4, 5], "classic": [[3, 5, 5, 5, 6, 6, 5], [8, 7, 7, 9, 9, 7, 8], [5, 5, 6, 7, 7, 8, 6], [9, 9, 10, 7, 11, 12, 10], [9, 9, 9, 10, 9, 13, 11]], "days": [[9, 10, 9, 10, 8, 8, 11, 9, 11, 12, 12, 12, 8, 10, 13, 10, 12, 9, 12, 12, 10, 9, 8, 11, 14, 8, 10, 14, 10, 8, 12, 8, 14, 7, 13, 9, 10, 11, 10, 6, 8, 5, 10, 9, 6, 8, 10, 8, 9, 7, 16, 10, 8, 9, 12, 8, 9, 7, 8, 13, 9, 6, 14, 10, 11, 10, 8, 13, 10, 9, 10, 10, 13, 11, 11, 9, 11, 8, 10, 6, 13, 7, 14, 11, 12, 9, 13, 10, 7, 8, 13, 12, 8, 11, 12, 7, 10, 10, 15, 11, 9, 7, 10, 8, 13, 8, 15, 11, 7, 7, 8, 8, 9, 10, 6, 12, 9, 10, 11, 8, 11, 11, 8, 10, 9, 9, 12, 8, 11, 12, 11, 10, 9, 10, 12, 9, 10, 12, 11, 13, 9, 10, 12, 8, 11, 10, 13, 14, 11, 7, 8, 6, 11, 8, 13, 13, 10, 7, 8, 9, 16, 10, 12, 7, 8, 7, 12, 7, 12, 10, 7, 10, 10, 7, 11, 8, 9, 11, 11, 11, 8, 9, 13, 8, 12, 10, 12, 12, 9, 10, 11, 11, 15, 10, 12, 13, 10, 9, 9, 10, 15, 11, 12, 13, 11, 9, 11, 8, 15, 8, 10, 7, 10, 10, 11, 10, 6, 8, 13, 9, 8, 7, 13, 10, 10, 8, 6, 11, 8, 8, 13, 10, 11, 8, 11, 12, 6, 9, 8, 6, 12, 8, 10, 10, 10, 10, 8, 7, 14, 8, 11, 13, 9, 12, 7, 9, 15, 10, 10, 8, 10, 11, 11, 9, 6, 8, 13, 9, 10, 6, 12, 9, 12, 11, 16, 10, 7, 8, 11, 10, 10, 8, 15, 11, 8, 6, 11, 10, 11, 9, 9, 13, 9, 8, 10, 9, 12, 9, 10, 14, 10, 8, 10, 9, 14, 10, 14, 9, 10, 10, 10, 8, 9, 11, 13, 13, 10, 10, 13, 10, 10, 10, 13, 12, 10, 7, 12, 11, 13, 10, 15, 12, 9, 8, 12, 10, 11, 10, 7, 9, 9, 8, 7, 11, 12, 8, 10, 12, 9, 9, 10, 6, 7, 8, 12, 12, 8, 10, 11, 10, 8, 10, 11, 10, 9, 11, 10, 11, 12, 8, 14, 14, 8, 8, 12, 7, 14, 10, 10, 6, 9, 8, 14, 7, 14, 9, 10, 10, 6, 8, 11, 10, 12, 7, 13, 12, 8, 10, 8, 10, 6, 7, 14, 11, 9, 10, 13, 9, 10, 7, 12, 12, 8, 11, 13, 9, 10, 5, 10, 14, 11, 6, 10, 5, 14, 8, 12, 11, 8, 10, 12, 9, 14, 10, 13, 10, 8, 6, 10, 7, 13, 10, 10, 12, 10, 8, 12, 8, 8, 11, 12, 11, 8, 7, 13, 10, 10, 9, 11, 14, 10, 8, 8, 10, 12, 9, 16, 12, 11, 10, 12, 7, 13, 12, 15, 12, 8, 10, 10, 6], [5, 8, 12, 11, 4, 11, 10, 9, 5, 9, 7, 7, 9, 5, 6, 8, 11, 6, 8, 11, 7, 5, 10, 7, 2, 5, 13, 8, 8, 7, 8, 6, 11, 4, 12, 11, 7, 10, 5, 11, 5, 8, 11, 11, 5, 9, 8, 8, 8, 9, 8, 9, 5, 7, 10, 11, 8, 8, 10, 7, 2, 8, 8, 4, 8, 7, 11, 8, 9, 7, 11, 8, 3, 5, 10, 9, 7, 8, 9, 9, 7, 6, 12, 11, 9, 11, 10, 7, 9, 7, 10, 8, 5, 11, 8, 8, 8, 4, 11, 9, 7, 10, 9, 6, 7, 9, 11, 10, 5, 8, 7, 8, 3, 8, 11, 8, 8, 5, 9, 6, 8, 10, 7, 8, 2, 8, 10, 7, 6, 5, 11, 8, 9, 6, 11, 6, 8, 7, 9, 8, 4, 9, 9, 9, 7, 7, 11, 10, 5, 8, 9, 8, 7, 6, 10, 11, 7, 7, 6, 6, 10, 9, 9, 7, 6, 10, 8, 10, 7, 7, 13, 6, 8, 8, 7, 5, 5, 7, 8, 8, 4, 8, 5, 9, 7, 9, 13, 13, 5, 8, 8, 8, 10, 4, 11, 7, 8, 7, 4, 8, 10, 5, 11, 6, 7, 7, 9, 9, 7, 8, 12, 11, 5, 7, 8, 8, 8, 8, 11, 6, 7, 8, 7, 9, 7, 6, 11, 8, 7, 9, 10, 9, 7, 9, 12, 9, 7, 9, 9, 6, 7, 6, 10, 7, 7, 5, 6, 4, 10, 8, 11, 11, 9, 4, 7, 4, 8, 7, 10, 8, 7, 8, 7, 9, 7, 7, 11, 9, 9, 11, 11, 11, 11, 8, 9, 9, 10, 7, 7, 6, 8, 7, 11, 8, 8, 7, 11, 9, 2, 7, 10, 9, 8, 8, 4, 6, 6, 6, 11, 8, 5, 4, 12, 10, 7, 7, 10, 10, 10, 8, 9, 6, 8, 7, 10, 8, 9, 10, 8, 9, 4, 9, 10, 10, 5, 9, 10, 8, 8, 9, 10, 12, 6, 10, 9, 6, 5, 7, 11, 9, 5, 5, 11, 9, 8, 5, 10, 6, 6, 5, 9, 8, 2, 9, 11, 12, 7, 7, 8, 9, 9, 10, 9, 9, 5, 8, 11, 7, 5, 6, 11, 10, 7, 9, 9, 7, 8, 9, 11, 9, 7, 10, 8, 9, 7, 6, 9, 10, 5, 8, 11, 6, 7, 7, 12, 6, 7, 5, 8, 6, 5, 5, 10, 9, 5, 5, 7, 7, 11, 4, 8, 7, 9, 11, 8, 10, 7, 10, 8, 10, 8, 10, 8, 9, 8, 6, 11, 8, 7, 9, 10, 8, 7, 9, 10, 11, 7, 8, 8, 7, 8, 5, 13, 8, 6, 7, 7, 10, 9, 7, 11, 9, 8, 8, 10, 9, 9, 6, 10, 10, 5, 5, 7, 7, 8, 7, 12, 11, 7, 11, 6, 9, 6, 8, 10, 8, 10, 9, 8, 6], [9, 9, 12, 15, 7, 10, 13, 13, 6, 11, 11, 10, 8, 10, 10, 15, 7, 10, 9, 13, 7, 10, 10, 13, 11, 11, 6, 11, 9, 10, 14, 11, 12, 7, 13, 12, 9, 8, 11, 13, 8, 8, 11, 9, 10, 11, 15, 11, 11, 7, 11, 9, 11, 8, 8, 13, 9, 9, 9, 14, 9, 8, 11, 14, 10, 9, 12, 1, 8, 11, 10, 14, 7, 10, 9, 14, 6, 9, 13, 14, 7, 11, 11, 10, 12, 12, 9, 10, 12, 9, 13, 12, 11, 8, 13, 10, 7, 8, 13, 11, 10, 8, 12, 12, 11, 6, 9, 11, 9, 8, 11, 11, 8, 12, 9, 7, 6, 10, 8, 14, 9, 11, 9, 13, 9, 10, 12, 12, 9, 10, 13, 12, 9, 9, 7, 15, 9, 9, 13, 12, 7, 10, 14, 12, 4, 7, 11, 11, 11, 9, 10, 12, 10, 9, 12, 12, 10, 11, 9, 11, 10, 9, 10, 13, 12, 7, 15, 12, 10, 7, 12, 11, 8, 10, 12, 16, 9, 11, 13, 13, 9, 10, 10, 12, 6, 10, 13, 9, 9, 11, 10, 12, 9, 12, 13, 11, 9, 10, 12, 16, 6, 8, 11, 13, 11, 8, 14, 11, 10, 9, 11, 14, 9, 10, 8, 11, 9, 9, 13, 11, 9, 9, 13, 9, 9, 9, 12, 11, 9, 10, 8, 14, 11, 11, 11, 11, 11, 9, 12, 14, 9, 9, 13, 11, 6, 8, 10, 11, 7, 9, 11, 10, 9, 10, 12, 14, 7, 9, 10, 12, 6, 10, 12, 12, 11, 11, 10, 12, 11, 9, 11, 3, 11, 6, 11, 12, 10, 9, 10, 10, 9, 9, 10, 14, 8, 10, 8, 12, 9, 6, 12, 9, 11, 10, 12, 12, 9, 11, 12, 11, 8, 8, 8, 14, 9, 10, 10, 10, 9, 9, 12, 12, 7, 8, 13, 15, 5, 11, 13, 13, 10, 11, 10, 13, 9, 11, 11, 11, 10, 8, 10, 11, 9, 9, 13, 14, 10, 9, 12, 13, 11, 8, 11, 11, 12, 5, 7, 9, 9, 6, 11, 13, 7, 9, 11, 14, 9, 10, 8, 14, 9, 9, 13, 13, 9, 10, 11, 13, 8, 11, 12, 11, 7, 8, 11, 10, 12, 9, 13, 12, 9, 10, 10, 10, 10, 9, 10, 13, 9, 9, 13, 13, 8, 9, 9, 12, 11, 11, 12, 16, 9, 7, 11, 11, 11, 6, 13, 5, 9, 9, 13, 9, 9, 8, 6, 14, 10, 9, 11, 11, 7, 11, 9, 12, 7, 11, 10, 11, 7, 10, 6, 14, 8, 11, 14, 13, 11, 12, 11, 11, 11, 9, 13, 14, 12, 8, 11, 10, 10, 7, 12, 9, 8, 9, 10, 15, 9, 7, 11, 11, 11, 8, 13, 13, 9, 11, 13, 13, 9, 10, 12, 16, 10, 12, 14, 11, 10, 8, 11, 11], [13, 9, 13, 11, 12, 10, 14, 11, 11, 8, 13, 13, 15, 13, 12, 13, 11, 11, 14, 13, 12, 13, 10, 15, 11, 13, 11, 15, 14, 11, 10, 14, 11, 9, 12, 15, 12, 12, 15, 16, 11, 10, 15, 13, 15, 13, 15, 11, 11, 9, 15, 11, 15, 11, 11, 12, 13, 11, 13, 11, 13, 9, 14, 13, 13, 8, 14, 16, 16, 8, 12, 13, 11, 10, 15, 16, 12, 13, 13, 13, 9, 12, 13, 12, 12, 12, 10, 15, 9, 11, 11, 15, 13, 11, 10, 15, 14, 13, 10, 13, 14, 11, 15, 13, 14, 8, 15, 14, 14, 9, 11, 12, 10, 9, 14, 11, 16, 12, 14, 10, 13, 10, 13, 11, 14, 11, 11, 16, 11, 10, 13, 16, 12, 11, 13, 15, 12, 10, 11, 12, 14, 13, 12, 14, 9, 12, 14, 15, 12, 10, 12, 13, 9, 12, 13, 12, 15, 14, 9, 11, 14, 10, 13, 14, 15, 9, 14, 13, 10, 9, 15, 13, 15, 9, 13, 13, 13, 7, 12, 13, 15, 11, 13, 11, 10, 13, 16, 8, 11, 13, 13, 16, 12, 12, 11, 15, 12, 14, 9, 14, 11, 11, 11, 14, 13, 11, 13, 16, 11, 10, 13, 14, 12, 12, 11, 12, 8, 8, 15, 14, 16, 10, 13, 13, 13, 10, 16, 10, 13, 12, 12, 13, 12, 10, 13, 14, 16, 8, 12, 13, 12, 8, 14, 10, 13, 14, 14, 15, 12, 13, 12, 14, 13, 13, 12, 13, 8, 11, 14, 13, 12, 13, 10, 14, 12, 13, 10, 13, 13, 12, 12, 14, 10, 9, 16, 15, 17, 9, 14, 15, 12, 10, 15, 13, 13, 11, 14, 10, 11, 10, 15, 11, 13, 10, 12, 14, 11, 10, 14, 11, 13, 13, 12, 12, 13, 12, 11, 15, 18, 12, 12, 15, 11, 10, 13, 15, 12, 11, 12, 14, 9, 11, 12, 13, 14, 13, 12, 12, 11, 11, 15, 13, 12, 12, 13, 15, 13, 13, 14, 13, 15, 11, 13, 12, 13, 7, 13, 13, 15, 11, 13, 13, 11, 11, 15, 11, 12, 11, 15, 11, 11, 9, 14, 14, 15, 11, 10, 14, 11, 12, 13, 14, 13, 11, 12, 13, 11, 11, 13, 14, 15, 10, 11, 15, 11, 9, 13, 16, 13, 12, 15, 13, 12, 12, 13, 11, 14, 13, 13, 13, 12, 9, 13, 13, 14, 10, 11, 13, 12, 10, 12, 12, 15, 10, 12, 13, 14, 8, 14, 16, 13, 9, 12, 13, 9, 11, 15, 14, 14, 12, 13, 13, 11, 10, 12, 12, 14, 14, 10, 15, 10, 12, 12, 13, 15, 10, 11, 15, 14, 10, 11, 13, 14, 11, 14, 13, 12, 10, 14, 14, 15, 10, 14, 11, 10, 10, 16, 11, 14, 12, 12, 11, 11, 10, 12, 12, 11, 9, 13, 16], [18, 9, 14, 15, 16, 8, 10, 10, 19, 24, 25, 7, 16, 19, 12, 14, 16, 15, 8, 12, 10, 21, 23, 21, 8, 14, 13, 12, 16, 12, 17, 13, 10, 8, 20, 22, 29, 11, 14, 19, 14, 9, 17, 18, 11, 10, 13, 23, 25, 23, 11, 11, 12, 14, 13, 10, 18, 6, 10, 13, 15, 19, 24, 9, 10, 18, 12, 12, 18, 15, 3, 8, 10, 19, 24, 18, 10, 14, 12, 13, 17, 16, 12, 7, 10, 11, 19, 18, 25, 11, 18, 18, 15, 15, 16, 17, 11, 10, 10, 21, 21, 28, 9, 12, 16, 12, 12, 16, 19, 8, 12, 12, 23, 15, 24, 7, 17, 14, 12, 9, 14, 15, 11, 12, 8, 22, 24, 26, 4, 13, 15, 10, 13, 16, 16, 10, 10, 11, 21, 28, 22, 11, 16, 16, 14, 15, 16, 15, 8, 8, 14, 13, 25, 25, 10, 12, 18, 15, 11, 18, 17, 10, 8, 12, 22, 22, 21, 9, 12, 15, 11, 12, 18, 12, 5, 13, 13, 15, 19, 27, 9, 16, 17, 14, 16, 16, 16, 12, 13, 9, 21, 27, 23, 7, 12, 14, 11, 15, 19, 18, 8, 9, 10, 20, 20, 24, 10, 17, 18, 15, 13, 19, 17, 9, 12, 10, 19, 22, 28, 7, 14, 19, 9, 14, 15, 19, 8, 10, 11, 21, 29, 26, 9, 16, 18, 12, 15, 18, 14, 8, 11, 11, 17, 22, 26, 11, 13, 14, 14, 14, 16, 15, 9, 8, 12, 25, 26, 19, 8, 15, 10, 13, 6, 17, 16, 10, 8, 13, 16, 21, 24, 12, 8, 17, 16, 7, 14, 16, 11, 13, 11, 15, 27, 26, 7, 15, 19, 10, 15, 14, 16, 8, 9, 8, 18, 20, 24, 7, 14, 16, 13, 14, 19, 18, 6, 12, 14, 18, 20, 29, 12, 15, 18, 12, 15, 18, 18, 8, 9, 13, 22, 11, 23, 9, 12, 14, 14, 13, 15, 16, 11, 11, 12, 17, 24, 24, 10, 11, 19, 13, 11, 17, 15, 10, 10, 12, 17, 21, 21, 8, 13, 15, 16, 14, 16, 13, 11, 10, 9, 15, 21, 22, 10, 12, 13, 14, 10, 16, 19, 6, 5, 12, 22, 22, 32, 6, 16, 19, 12, 13, 18, 19, 11, 12, 11, 26, 18, 23, 12, 15, 15, 10, 15, 17, 17, 11, 11, 9, 20, 21, 27, 11, 13, 20, 8, 8, 17, 16, 12, 11, 13, 19, 15, 26, 10, 16, 15, 16, 16, 17, 14, 11, 11, 14, 15, 26, 23, 9, 14, 18, 14, 11, 17, 16, 10, 7, 10, 21, 22, 21, 11, 13, 16, 14, 9, 19, 15, 8, 11, 11, 13, 21, 30, 10, 13, 13, 13, 10, 16, 14, 10, 7, 11, 25, 21, 25, 11, 14, 9, 9, 15, 18, 19, 5, 11, 11, 23, 22, 26, 10], [6, 8, 8, 9, 11, 7, 6, 9, 8, 5, 10, 11, 10, 9, 9, 8, 6, 7, 10, 5, 9, 10, 8, 8, 7, 6, 8, 9, 11, 7, 6, 7, 7, 9, 8, 7, 10, 7, 9, 8, 9, 8, 8, 10, 9, 7, 6, 7, 3, 7, 8, 9, 9, 8, 7, 9, 7, 9, 8, 7, 9, 11, 5, 10, 5, 8, 9, 10, 9, 7, 8, 7, 8, 7, 9, 7, 9, 8, 7, 7, 7, 7, 9, 8, 8, 7, 9, 6, 5, 7, 11, 6, 10, 9, 7, 9, 8, 7, 6, 9, 11, 7, 7, 11, 5, 7, 8, 8, 8, 6, 7, 7, 6, 6, 7, 10, 8, 10, 7, 7, 4, 8, 11, 8, 7, 9, 7, 7, 7, 9, 9, 8, 10, 11, 7, 9, 6, 6, 7, 8, 12, 6, 9, 6, 8, 6, 8, 8, 8, 7, 9, 8, 6, 5, 8, 8, 9, 8, 7, 10, 6, 8, 9, 8, 8, 8, 5, 9, 6, 10, 6, 10, 10, 6, 5, 11, 6, 6, 7, 10, 7, 10, 10, 6, 6, 7, 10, 8, 9, 10, 10, 7, 6, 6, 10, 6, 11, 8, 6, 8, 8, 8, 8, 6, 10, 7, 9, 7, 8, 5, 9, 11, 12, 5, 7, 8, 6, 7, 10, 11, 7, 8, 8, 10, 4, 9, 8, 7, 8, 8, 5, 10, 4, 8, 6, 10, 9, 9, 5, 8, 9, 10, 5, 8, 9, 8, 10, 5, 9, 5, 10, 9, 9, 6, 6, 11, 5, 6, 9, 6, 11, 8, 9, 10, 8, 7, 8, 6, 11, 8, 6, 9, 6, 7, 8, 11, 9, 6, 8, 8, 7, 7, 6, 7, 8, 10, 7, 5, 4, 9, 9, 10, 6, 8, 7, 8, 4, 9, 8, 7, 12, 11, 4, 8, 9, 7, 8, 9, 11, 7, 9, 6, 5, 6, 10, 8, 10, 8, 8, 11, 8, 4, 7, 8, 9, 8, 8, 11, 5, 10, 11, 5, 7, 8, 8, 7, 7, 9, 6, 10, 9, 8, 4, 8, 6, 8, 6, 9, 9, 7, 8, 8, 6, 7, 8, 9, 7, 9, 6, 10, 3, 5, 10, 9, 12, 9, 8, 8, 8, 7, 11, 5, 10, 10, 7, 9, 7, 7, 8, 9, 12, 5, 7, 11, 7, 5, 9, 7, 8, 9, 9, 9, 7, 10, 7, 9, 9, 8, 7, 7, 3, 8, 9, 8, 9, 9, 5, 9, 7, 10, 5, 8, 9, 9, 7, 10, 5, 6, 11, 10, 11, 7, 9, 7, 7, 7, 10, 8, 9, 10, 9, 8, 6, 7, 10, 6, 10, 7, 7, 6, 6, 7, 9, 8, 10, 8, 7, 7, 8, 9, 6, 10, 12, 7, 7, 10, 6, 7, 8, 10, 6, 6, 7, 8, 4, 8, 7, 8, 10, 8, 7, 8, 6, 8, 10, 8, 8, 10, 8, 8], [9, 12, 9, 13, 13, 13, 10, 12, 9, 13, 13, 10, 9, 13, 10, 6, 7, 9, 9, 11, 15, 13, 10, 8, 9, 12, 13, 12, 11, 14, 10, 10, 10, 14, 10, 12, 14, 13, 8, 9, 7, 10, 12, 12, 8, 13, 11, 12, 8, 16, 14, 12, 10, 14, 13, 8, 9, 12, 12, 12, 12, 12, 7, 10, 9, 15, 10, 10, 11, 12, 11, 8, 9, 9, 10, 13, 14, 13, 7, 11, 9, 11, 14, 15, 10, 13, 12, 10, 9, 13, 12, 9, 12, 13, 8, 10, 7, 12, 12, 13, 10, 15, 9, 10, 10, 15, 7, 9, 13, 13, 12, 10, 12, 11, 12, 14, 12, 14, 9, 10, 6, 13, 12, 10, 12, 17, 10, 7, 10, 11, 10, 11, 12, 14, 6, 11, 6, 14, 13, 14, 12, 10, 11, 12, 11, 13, 10, 11, 12, 12, 10, 9, 7, 13, 13, 12, 9, 12, 12, 9, 8, 13, 10, 8, 13, 16, 5, 6, 11, 13, 10, 13, 14, 12, 10, 11, 8, 13, 12, 12, 11, 12, 10, 10, 9, 10, 11, 14, 11, 16, 8, 9, 5, 14, 15, 7, 8, 10, 10, 10, 10, 15, 10, 12, 13, 15, 7, 9, 9, 12, 11, 12, 12, 15, 12, 11, 11, 14, 10, 12, 11, 9, 7, 10, 4, 13, 12, 14, 12, 16, 8, 10, 9, 12, 13, 9, 13, 12, 13, 11, 9, 13, 11, 15, 12, 12, 10, 13, 6, 14, 11, 12, 12, 13, 9, 9, 11, 13, 14, 11, 13, 13, 8, 10, 6, 13, 9, 10, 15, 15, 10, 7, 7, 14, 13, 12, 11, 11, 11, 12, 12, 16, 14, 13, 12, 10, 8, 7, 9, 12, 10, 10, 9, 15, 10, 9, 8, 13, 14, 12, 14, 11, 9, 13, 7, 10, 11, 10, 9, 11, 8, 9, 9, 15, 12, 11, 11, 13, 9, 11, 10, 10, 12, 13, 15, 10, 11, 6, 7, 12, 13, 12, 11, 12, 10, 8, 9, 16, 12, 14, 13, 15, 12, 10, 8, 12, 12, 11, 8, 11, 9, 8, 7, 14, 11, 13, 10, 15, 11, 10, 8, 9, 15, 13, 12, 15, 11, 11, 10, 11, 10, 13, 10, 13, 11, 8, 9, 13, 14, 13, 12, 14, 11, 9, 11, 11, 11, 10, 13, 9, 8, 10, 8, 13, 12, 12, 10, 14, 10, 10, 10, 14, 8, 14, 11, 14, 12, 10, 10, 11, 13, 10, 12, 13, 8, 10, 10, 12, 15, 14, 12, 13, 12, 8, 10, 13, 11, 12, 12, 14, 10, 11, 7, 13, 14, 12, 12, 15, 10, 13, 9, 13, 8, 7, 10, 15, 5, 11, 11, 13, 10, 12, 13, 14, 10, 12, 7, 11, 12, 13, 15, 15, 11, 8, 11, 14, 14, 10, 13, 15, 8, 9, 9, 16, 10, 13, 14, 12, 11, 12]] };

  // src/optimization-pars.ts
  var optimizedPars = { "rev5": 11, "rev6": 12, "rev8": 16, "rev34": 7, "rev36": 11, "rev37": 9, "rev38": 6, "rev40": 11, "rev43": 13, "rev45": 7, "base46": 6, "base49": 7, "base52": 7, "rev73": 8, "rev75": 14, "rev85": 7, "rev99": 10, "base110": 7, "base111": 6, "base112": 6, "base116": 6, "base119": 5, "rev131": 11, "rev139": 25, "base147": 5, "day0:25": 7, "day0:38": 9, "day0:59": 12, "day0:73": 10, "day0:169": 9, "day0:174": 10, "day0:177": 10, "day0:193": 9, "day0:307": 8, "day0:313": 10, "day0:327": 10, "day0:387": 8, "day0:417": 4, "day0:426": 11, "day0:454": 12, "day0:473": 11, "day1:2": 9, "day1:3": 9, "day1:10": 6, "day1:11": 6, "day1:15": 7, "day1:16": 9, "day1:22": 9, "day1:23": 6, "day1:27": 7, "day1:28": 7, "day1:35": 6, "day1:36": 6, "day1:39": 9, "day1:41": 7, "day1:47": 7, "day1:48": 7, "day1:51": 7, "day1:55": 7, "day1:56": 5, "day1:59": 5, "day1:66": 9, "day1:67": 7, "day1:71": 7, "day1:75": 7, "day1:76": 6, "day1:77": 7, "day1:79": 7, "day1:80": 6, "day1:87": 6, "day1:88": 7, "day1:89": 5, "day1:91": 5, "day1:93": 9, "day1:99": 8, "day1:102": 8, "day1:107": 8, "day1:110": 6, "day1:113": 7, "day1:115": 6, "day1:121": 7, "day1:130": 8, "day1:131": 6, "day1:132": 8, "day1:133": 5, "day1:134": 9, "day1:135": 5, "day1:145": 6, "day1:147": 8, "day1:151": 6, "day1:154": 8, "day1:159": 4, "day1:160": 8, "day1:162": 8, "day1:164": 5, "day1:171": 5, "day1:178": 6, "day1:181": 7, "day1:183": 6, "day1:185": 8, "day1:187": 9, "day1:192": 7, "day1:196": 6, "day1:199": 7, "day1:203": 5, "day1:206": 8, "day1:207": 8, "day1:209": 7, "day1:211": 8, "day1:215": 6, "day1:217": 7, "day1:222": 5, "day1:223": 7, "day1:228": 5, "day1:229": 6, "day1:230": 8, "day1:231": 7, "day1:233": 7, "day1:235": 8, "day1:236": 6, "day1:237": 7, "day1:240": 6, "day1:241": 5, "day1:243": 5, "day1:248": 9, "day1:249": 6, "day1:251": 7, "day1:252": 8, "day1:258": 8, "day1:259": 5, "day1:261": 6, "day1:262": 6, "day1:263": 7, "day1:267": 7, "day1:268": 6, "day1:271": 9, "day1:273": 6, "day1:275": 6, "day1:282": 9, "day1:283": 6, "day1:291": 8, "day1:299": 7, "day1:302": 8, "day1:303": 8, "day1:304": 6, "day1:307": 8, "day1:315": 7, "day1:319": 7, "day1:321": 8, "day1:323": 7, "day1:324": 4, "day1:327": 6, "day1:331": 8, "day1:332": 5, "day1:334": 8, "day1:335": 5, "day1:339": 7, "day1:343": 7, "day1:347": 4, "day1:348": 5, "day1:351": 7, "day1:353": 8, "day1:355": 9, "day1:356": 5, "day1:358": 7, "day1:360": 8, "day1:361": 9, "day1:362": 7, "day1:363": 7, "day1:367": 6, "day1:371": 7, "day1:372": 5, "day1:376": 5, "day1:377": 8, "day1:379": 8, "day1:380": 6, "day1:383": 8, "day1:384": 5, "day1:386": 7, "day1:387": 7, "day1:392": 6, "day1:396": 6, "day1:403": 6, "day1:406": 5, "day1:411": 6, "day1:412": 7, "day1:415": 8, "day1:416": 6, "day1:417": 7, "day1:418": 7, "day1:420": 7, "day1:422": 7, "day1:423": 7, "day1:427": 7, "day1:428": 6, "day1:431": 7, "day1:435": 8, "day1:436": 6, "day1:439": 5, "day1:443": 7, "day1:447": 8, "day1:451": 8, "day1:459": 8, "day1:463": 6, "day1:468": 6, "day1:474": 8, "day1:475": 7, "day2:4": 6, "day2:5": 7, "day2:11": 7, "day2:13": 7, "day2:18": 6, "day2:28": 8, "day2:31": 8, "day2:37": 6, "day2:44": 8, "day2:45": 8, "day2:53": 6, "day2:54": 6, "day2:58": 6, "day2:61": 7, "day2:64": 8, "day2:77": 7, "day2:84": 9, "day2:87": 6, "day2:93": 6, "day2:95": 7, "day2:101": 5, "day2:103": 7, "day2:109": 6, "day2:110": 8, "day2:115": 6, "day2:117": 6, "day2:118": 7, "day2:124": 8, "day2:127": 7, "day2:133": 8, "day2:141": 9, "day2:143": 9, "day2:149": 8, "day2:157": 8, "day2:158": 8, "day2:165": 4, "day2:172": 6, "day2:182": 6, "day2:188": 6, "day2:196": 6, "day2:197": 7, "day2:201": 7, "day2:204": 8, "day2:205": 6, "day2:212": 8, "day2:216": 7, "day2:217": 6, "day2:218": 6, "day2:220": 8, "day2:221": 7, "day2:223": 6, "day2:225": 6, "day2:228": 6, "day2:230": 7, "day2:237": 8, "day2:245": 7, "day2:247": 7, "day2:257": 7, "day2:261": 9, "day2:269": 7, "day2:276": 8, "day2:277": 6, "day2:285": 7, "day2:291": 7, "day2:293": 8, "day2:300": 6, "day2:301": 6, "day2:309": 6, "day2:311": 9, "day2:317": 6, "day2:320": 9, "day2:325": 8, "day2:329": 7, "day2:332": 8, "day2:333": 8, "day2:341": 7, "day2:348": 4, "day2:351": 7, "day2:357": 9, "day2:365": 9, "day2:373": 6, "day2:375": 6, "day2:377": 4, "day2:381": 8, "day2:382": 8, "day2:383": 6, "day2:389": 6, "day2:391": 7, "day2:396": 8, "day2:400": 7, "day2:407": 4, "day2:413": 7, "day2:420": 6, "day2:422": 6, "day2:428": 6, "day2:429": 6, "day2:445": 6, "day2:446": 6, "day2:452": 7, "day2:453": 7, "day2:463": 7, "day2:468": 8, "day2:469": 8, "day2:470": 8, "day2:476": 8, "day2:479": 7, "day3:54": 8, "day3:61": 5, "day3:110": 8, "day3:149": 7, "day3:229": 8, "day3:237": 5, "day3:453": 7, "day3:461": 8, "day4:33": 4, "day4:55": 3, "day4:124": 4, "day4:131": 8, "day4:202": 4, "day4:222": 8, "day4:293": 3, "day4:313": 8, "day4:358": 4 };

  // src/optimization.ts
  function calibrated(m3, key2) {
    const par = optimizedPars[key2];
    if (par === void 0 || par > m3.par) return m3;
    return { ...m3, par, optimizationKey: key2 };
  }

  // src/industrial-balance.ts
  var balances = [
    // Five foundries, eight phases each
    { "q": [20, 20], "r": [40, 40], "par": 22 },
    { "q": [30, 20, 20], "r": [30, 20, 40], "par": 35 },
    { "q": [30, 30, 20, 20], "r": [30, 30, 20, 30], "par": 54 },
    { "q": [35, 30, 30, 20, 15], "r": [35, 30, 30, 20, 30], "par": 76 },
    { "q": [45, 30, 30, 20, 20, 15], "r": [45, 30, 30, 20, 20, 30], "par": 89 },
    { "q": [45, 35, 35, 20, 30, 15, 30, 20], "r": [45, 35, 35, 20, 30, 15, 50, 30], "par": 137 },
    { "q": [50, 55, 35, 20, 30, 30, 30, 20, 20, 15], "r": [50, 55, 35, 20, 30, 30, 30, 20, 30, 30], "par": 177 },
    { "q": [50, 60, 60, 20, 30, 30, 30, 20, 40, 15, 15, 15], "r": [50, 60, 60, 20, 30, 30, 30, 20, 40, 15, 30, 30], "par": 246 },
    { "q": [20, 20], "r": [30, 30], "par": 17 },
    { "q": [20, 30, 20], "r": [20, 30, 40], "par": 25 },
    { "q": [30, 30, 20, 20], "r": [30, 30, 20, 40], "par": 27 },
    { "q": [40, 40, 20, 40, 20], "r": [40, 40, 20, 40, 40], "par": 59 },
    { "q": [40, 60, 20, 40, 20, 20], "r": [40, 60, 20, 40, 20, 40], "par": 78 },
    { "q": [40, 60, 20, 40, 30, 20, 20, 20], "r": [40, 60, 20, 40, 40, 20, 20, 20], "par": 121 },
    { "q": [40, 60, 40, 40, 40, 40, 20, 20, 20, 20], "r": [40, 60, 40, 40, 40, 40, 20, 20, 40, 40], "par": 133 },
    { "q": [60, 60, 40, 60, 40, 40, 40, 20, 20, 40, 20, 20], "r": [60, 60, 40, 60, 40, 40, 40, 20, 20, 40, 40, 40], "par": 210 },
    { "q": [20, 20], "r": [30, 30], "par": 8 },
    { "q": [20, 30, 20], "r": [20, 30, 40], "par": 15 },
    { "q": [20, 30, 30, 20], "r": [20, 30, 30, 40], "par": 17 },
    { "q": [40, 40, 40, 20, 20], "r": [40, 40, 40, 20, 40], "par": 32 },
    { "q": [40, 55, 40, 20, 20, 15], "r": [40, 55, 40, 20, 20, 35], "par": 48 },
    { "q": [40, 55, 40, 20, 35, 15, 20, 35], "r": [40, 55, 40, 20, 35, 15, 35, 55], "par": 74 },
    { "q": [55, 55, 40, 20, 35, 35, 20, 35, 15, 20], "r": [55, 55, 40, 20, 35, 35, 20, 35, 35, 35], "par": 87 },
    { "q": [55, 55, 55, 20, 40, 40, 40, 40, 15, 35, 15, 35], "r": [55, 55, 55, 20, 40, 40, 40, 40, 15, 35, 35, 55], "par": 125 },
    { "q": [20, 20], "r": [30, 30], "par": 10 },
    { "q": [20, 30, 20], "r": [20, 30, 40], "par": 18 },
    { "q": [30, 30, 20, 15], "r": [30, 30, 20, 30], "par": 27 },
    { "q": [30, 30, 30, 15, 20], "r": [30, 30, 30, 15, 30], "par": 34 },
    { "q": [30, 50, 30, 15, 20, 20], "r": [30, 50, 30, 15, 20, 30], "par": 52 },
    { "q": [30, 50, 30, 15, 35, 35, 20, 15], "r": [30, 50, 30, 15, 35, 35, 35, 35], "par": 77 },
    { "q": [30, 50, 30, 40, 40, 35, 30, 15, 15, 15], "r": [30, 50, 30, 40, 40, 35, 30, 15, 35, 40], "par": 144 },
    { "q": [30, 50, 30, 40, 55, 35, 35, 30, 30, 15, 15, 35], "r": [30, 50, 30, 40, 60, 40, 40, 30, 30, 15, 15, 35], "par": 199 },
    { "q": [20, 20], "r": [30, 30], "par": 12 },
    { "q": [20, 30, 20], "r": [20, 30, 40], "par": 19 },
    { "q": [30, 30, 20, 15], "r": [30, 30, 20, 40], "par": 26 },
    { "q": [30, 30, 30, 15, 20], "r": [30, 30, 30, 15, 30], "par": 44 },
    { "q": [30, 45, 30, 15, 20, 20], "r": [30, 45, 30, 15, 20, 30], "par": 65 },
    { "q": [30, 45, 30, 15, 30, 30, 15, 15], "r": [30, 45, 30, 15, 30, 30, 30, 30], "par": 94 },
    { "q": [45, 45, 30, 30, 35, 35, 15, 15, 15, 15], "r": [45, 45, 30, 30, 35, 35, 15, 15, 30, 30], "par": 119 },
    { "q": [45, 45, 30, 30, 55, 35, 35, 15, 30, 30, 15, 15], "r": [45, 45, 30, 30, 55, 35, 35, 15, 30, 30, 30, 30], "par": 173 },
    // Eleven industrial contracts (par is historical; current targets in industrial-pars.ts)
    { "q": [20, 20, 20, 40, 40, 40], "r": [30, 30, 30, 60, 60, 60], "par": 75 },
    { "q": [20, 20, 20, 40, 40, 40, 60, 60, 60, 60, 60, 60], "r": [40, 40, 40, 60, 60, 60, 60, 60, 60, 60, 60, 60], "par": 219 },
    { "q": [20, 20, 20, 30, 30, 30], "r": [30, 30, 30, 50, 50, 50], "par": 35 },
    { "q": [20, 20, 20, 40, 40, 40, 60, 60, 60, 60, 60, 60], "r": [35, 35, 35, 60, 60, 60, 60, 60, 60, 60, 60, 60], "par": 141 },
    { "q": [20, 20, 20, 30, 30, 30], "r": [30, 30, 30, 50, 50, 50], "par": 33 },
    { "q": [15, 15, 15, 40, 40, 40, 60, 60, 60, 60, 60, 60], "r": [30, 30, 30, 60, 60, 60, 60, 60, 60, 60, 60, 60], "par": 151 },
    { "q": [20, 20, 20, 30, 30, 30], "r": [30, 30, 30, 50, 50, 50], "par": 34 },
    { "q": [20, 20, 20, 30, 30, 30, 60, 60, 60, 60, 60, 60], "r": [30, 35, 30, 50, 50, 50, 60, 60, 60, 60, 60, 60], "par": 138 },
    { "q": [20, 20, 20, 30, 30, 30], "r": [30, 30, 30, 50, 50, 50], "par": 41 },
    { "q": [15, 15, 15, 30, 30, 30, 45, 45, 45, 45, 45, 45], "r": [30, 30, 30, 50, 50, 50, 45, 45, 45, 45, 45, 45], "par": 166 },
    { "q": [60, 60, 60, 40, 40, 40, 60, 60, 60, 30, 30, 30, 60, 60, 60], "r": [60, 60, 60, 60, 60, 60, 60, 60, 60, 45, 45, 45, 60, 60, 60], "par": 252 },
    // Ten Frontier phases (par is historical; current targets in growth-pars.ts)
    { "q": [20, 20], "r": [30, 30], "par": 12 },
    { "q": [30, 30, 20, 20], "r": [30, 30, 30, 30], "par": 29 },
    { "q": [30, 30, 20, 20, 15, 15], "r": [30, 30, 20, 20, 35, 35], "par": 46 },
    { "q": [30, 30, 30, 30, 15, 15, 15, 15], "r": [30, 30, 30, 30, 15, 15, 35, 35], "par": 64 },
    { "q": [30, 30, 30, 30, 40, 40, 15, 15, 20, 20], "r": [30, 30, 30, 30, 40, 40, 15, 15, 40, 40], "par": 120 },
    { "q": [30, 30, 30, 30, 40, 40, 15, 15, 40, 40, 20, 20], "r": [30, 30, 30, 30, 40, 40, 15, 15, 40, 40, 40, 40], "par": 158 },
    { "q": [30, 30, 30, 30, 40, 40, 40, 40, 40, 40, 20, 20, 20, 20], "r": [30, 30, 30, 30, 40, 40, 40, 40, 40, 40, 20, 20, 40, 40], "par": 197 },
    { "q": [30, 30, 30, 30, 40, 40, 40, 40, 40, 40, 20, 20, 40, 40, 20, 20], "r": [30, 30, 30, 30, 40, 40, 40, 40, 40, 40, 20, 20, 40, 40, 40, 40], "par": 237 },
    { "q": [60, 60, 30, 30, 40, 40, 40, 40, 40, 40, 20, 20, 40, 40, 20, 20, 15, 15], "r": [60, 60, 30, 30, 40, 40, 40, 40, 40, 40, 20, 20, 40, 40, 20, 20, 35, 35], "par": 270 },
    { "q": [60, 60, 30, 30, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 20, 20, 40, 40, 15, 15], "r": [60, 60, 30, 30, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 20, 20, 40, 40, 35, 30], "par": 374 }
  ];
  var balanceVersion = 1;
  function calibrateIndustry(m3, index) {
    const b2 = balances[index], original = m3.industrial;
    const changed2 = b2.q.some((q5, i2) => q5 !== original.quotas[i2]);
    return { ...m3, par: index < 40 ? b2.par : m3.par, industrial: {
      ...original,
      quotas: [...b2.q],
      reserve: [...b2.r],
      ...changed2 ? { previousQuotas: [...original.quotas], balanceVersion } : {}
    } };
  }

  // src/industrial-pars.ts
  var industrialPars = [61, 165, 33, 141, 33, 139, 34, 138, 41, 166, 228];

  // src/industrial.ts
  var designs2 = [
    [
      ["Power works", "3 3 mul 3 mul 3 mul 3 mul 2 2 mul 2 mul 2 mul 2 mul add", "3 2 mul 1 add", "U V mul", "U V sub"],
      ["Precision gears", "3 3 mul 3 mul 3 mul 2 2 mul 2 mul 2 mul 2 mul 2 mul 2 mul add", "3 3 mul 2 add", "U V quo", "U V mod"],
      ["Rail steel", "3 3 mul 3 mul 3 mul 3 mul 3 mul 2 2 mul 2 mul add", "3 2 add 3 2 add mul", "U V mul", "U V add"],
      ["Twin furnaces", "2 2 mul 2 mul 2 mul 2 mul 2 mul 2 mul 2 mul 2 mul 2 mul 1 sub", "3 3 mul 3 mul", "U V sub", "U U mul"],
      ["Gear reduction", "3 3 mul 3 mul 3 mul 3 mul 3 mul 3 mul 2 add", "2 2 mul 3 mul", "U V quo", "U V mod"],
      ["Heavy forging", "3 3 mul 3 mul 3 mul 3 mul 3 mul 3 mul 3 mul 1 add", "2 2 mul 2 mul 2 mul 1 add", "U V mul", "U V sub"]
    ],
    [
      ["Ratio works", "3 2 add 3 sq 2 add div sq", "2 3 add inv", "U V add", "U inv"],
      ["Hydraulic plant", "3 sq 1 add 3 cube 2 add div", "3 2 div", "U V mul", "U V sub"],
      ["Pressure vessel", "3 cube 1 sub 3 cube 1 add div cube", "2 3 div", "U V add", "U inv"],
      ["Calibration hall", "2 3 add 3 sq 2 add div cube", "1 2 div", "U V div", "U V sub"],
      ["Fraction bank", "3 2 add 2 cube 3 add div sq cube", "3 2 div", "U V add", "U V mul"],
      ["Compound exchange", "3 2 div 2 3 div add cube sq", "3 2 add inv", "U V sub", "U inv"]
    ],
    [
      ["Rotor works", "3 2 i mul add cube", "i", "U conj", "U V mul"],
      ["Phase plant", "2 3 i mul add sq sq", "1 i add", "U V div", "U conj"],
      ["Signal forge", "3 i add 2 i mul 1 sub mul cube", "i", "U V mul", "U abs sq"],
      ["Wave foundry", "1 2 i mul add sq cube", "2 3 i mul add", "U V mul", "U V div"],
      ["Mirror works", "3 2 i mul sub 2 i add mul cube", "1 i sub", "U conj", "U V add"],
      ["Vector exchange", "2 i add 3 i sub div cube sq", "2 i mul 1 add", "U V div", "U abs sq"]
    ],
    [
      ["Profile works", "X 2 add cube X 1 sub sq mul", "X 1 add", "U diff", "U V comp"],
      ["Camshaft plant", "X sq 2 X mul add 3 add cube", "X 2 sub", "U diff", "U V mul"],
      ["Curvature mill", "X 2 sub sq X 3 add cube mul", "X 1 add", "U diff diff", "U V comp"],
      ["Symmetry forge", "X sq 3 sub cube X mul", "X 1 sub", "U diff", "U V comp"],
      ["Gear profiles", "X 3 add sq sq X 2 sub sq mul", "X 2 mul", "U diff", "U V comp"],
      ["Contact works", "X 1 sub cube X 2 add cube mul", "X sq 1 add", "U diff", "U V comp"]
    ],
    [
      ["Transmission", "I 3 E12 mul add I 2 E21 mul add mul cube", "I E12 add", "U inv", "U V mul"],
      ["Bearing hall", "2 3 row 1 2 row mat sq", "I E21 add", "U trans", "U V mul"],
      ["Frame assembly", "I 2 E12 mul add I 3 E21 mul add mul sq cube", "I 2 E21 mul add", "U inv", "U V mul"],
      ["Differential works", "2 1 row 3 2 row mat cube sq", "I E12 add", "U trans", "U V mul V U mul sub"],
      ["Precision tooling", "3 2 row 2 3 row mat cube", "I E21 add", "U inv", "U trans U mul"],
      ["Coordinate exchange", "I 3 E21 mul add I 2 E12 mul add mul cube sq", "2 1 row 1 1 row mat", "U V mul U inv mul", "U inv"]
    ]
  ];
  function department(d, j, rate2) {
    const [name2, u2, v2, p4, q5] = designs2[d][j];
    const expand4 = (s2) => s2.split(" ").map((t3) => t3 === "U" ? u2 : t3 === "V" ? v2 : t3).join(" ");
    return { name: name2, domain: d, rate: rate2, recipes: [u2, expand4(p4), expand4(q5)] };
  }
  var industrialProjects = [
    ...designs2.flatMap((_, d) => [
      { name: ["Ironworks", "Hydraulic complex", "Signal complex", "Profile factory", "Machine works"][d], d, stage: 0, departments: [department(d, 0, 20), department(d, 1, 40)] },
      { name: ["Steel megafactory", "High-pressure refinery", "Optical megafactory", "Precision mill", "Heavy engineering"][d], d, stage: 1, departments: [department(d, 2, 20), department(d, 3, 40), department(d, 4, 60), department(d, 5, 60)] }
    ]),
    { name: "Grand Industrial Exchange", d: 4, stage: 2, departments: designs2.map((_, d) => department(d, d === 0 ? 5 : 3, d === 0 ? 60 : d === 1 ? 40 : d === 2 ? 60 : d === 3 ? 40 : 60)) }
  ];
  var industrialOrders = industrialProjects.map((p4, i2) => {
    const quotas = p4.departments.flatMap((g2) => g2.recipes.map(() => timedQuota(g2.rate)));
    const lanes2 = p4.departments.flatMap((g2) => g2.recipes.map((recipe, j) => {
      const target = reference(recipe)[0];
      const hint = "Look for a shared intermediate in " + g2.name + ". Feed its downstream operations from a common stream.";
      return { name: g2.name + " \xB7 " + String.fromCharCode(65 + j), d: g2.domain, recipe, lead: hint, hint, target, goal: str(target), test: (v2) => eq(v2, target), par: 0, count: timedQuota(g2.rate) };
    }));
    return calibrateIndustry({
      name: p4.name,
      d: p4.d,
      goal: lanes2.length + " continuous production lines",
      lanes: lanes2,
      processing: p4.stage === 0 ? 1 : 2,
      industrial: { index: i2, quotas },
      count: 20,
      par: industrialPars[i2] ?? 200,
      hint: "All depots must meet their rate quotas in the same three consecutive measurement windows.",
      test: () => false
    }, 40 + i2);
  });
  function industrialFloor(m3) {
    return m3.lanes.map((_, lane2) => {
      const g2 = Math.floor(lane2 / 3);
      return { id: "hub", dir: 0, lane: lane2, x: 5 + g2 % 2 * 18, y: Math.floor(g2 / 2) * 20 + lane2 % 3 * 6 };
    });
  }
  function industrialUnlocked(index, foundations, won) {
    if (won(index)) return true;
    const p4 = industrialProjects[index];
    if (!p4) return false;
    return p4.stage === 2 ? Array.from({ length: 5 }, (_, d) => won(d * 2)).every(Boolean) : foundations[p4.d] === 8 && (p4.stage === 0 || won(index - 1));
  }

  // src/research.ts
  var logisticsLicences = [
    {
      id: "distribution",
      title: "Balanced distribution",
      branch: "Logistics",
      cost: 1,
      wins: 4,
      requires: [],
      machines: ["distributor"],
      description: "Divide a stream evenly between connected outlets without copying cargo."
    },
    {
      id: "priority",
      title: "Priority supply",
      branch: "Logistics",
      cost: 2,
      wins: 4,
      requires: ["distribution"],
      machines: ["priorityMerger"],
      description: "Feed a critical trunk from a preferred input; use other lines only when it is empty."
    },
    {
      id: "overflow",
      title: "Overflow management",
      branch: "Logistics",
      cost: 2,
      wins: 4,
      requires: ["priority"],
      machines: ["overflow"],
      description: "Keep a primary customer supplied and send surplus to a secondary line when the primary outlet is full."
    },
    {
      id: "underground",
      title: "Underground transport",
      branch: "Infrastructure",
      cost: 3,
      wins: 8,
      requires: ["distribution"],
      machines: ["tunnelIn", "tunnelOut"],
      description: "Cross dense factory districts underneath obstacles using paired endpoints up to 12 tiles apart."
    },
    {
      id: "arrays",
      title: "Modular construction",
      branch: "Infrastructure",
      cost: 2,
      wins: 8,
      requires: ["distribution"],
      machines: [],
      description: "Stamp a rectangular array of a saved blueprint in one atomic, undoable construction action."
    }
  ];
  var technologies = [
    {
      id: "constantProcessing",
      title: "Constant processing",
      branch: "Mathematics",
      cost: 2,
      wins: 8,
      requires: [],
      machines: ["constant"],
      description: "Embed one raw resource in a binary operation. Process a variable input without producing and transporting the constant separately."
    },
    {
      id: "dualProcessing",
      title: "Dual processing",
      branch: "Mathematics",
      cost: 2,
      wins: 12,
      requires: [],
      machines: ["dual"],
      description: "Compute two distinct results from one object or one pair of inputs. Both outlets must be connected. Share an intermediate without rebuilding its supply."
    },
    {
      id: "multiplexing",
      title: "Conditional multiplexing",
      branch: "Mathematics",
      cost: 3,
      wins: 16,
      requires: [],
      machines: ["multiplexer"],
      description: "Select one of two independent input streams with a Boolean command. Consume only the selected object and its command; the other stream retains its place."
    },
    {
      id: "pipelinedMachining",
      title: "Pipelined machining",
      branch: "Mathematics",
      cost: 4,
      wins: 24,
      requires: ["dualProcessing"],
      machines: ["pipeline"],
      description: "Two internal machining slots overlap expensive mathematical operations while preserving output order. Same latency per item; higher sustained throughput on timed industrial sites."
    }
  ];
  var allTechnologies = [...logisticsLicences, ...technologies];
  var technologyMachines = allTechnologies.flatMap((t3) => [...t3.machines]);
  var machineTechnology = (id2) => allTechnologies.find((t3) => t3.machines.includes(id2));
  function validResearch(value) {
    if (!Array.isArray(value) || value.length > allTechnologies.length || new Set(value).size !== value.length) return false;
    return value.every((id2) => {
      const t3 = allTechnologies.find((t4) => t4.id === id2);
      return !!t3 && t3.requires.every((r3) => value.includes(r3));
    });
  }
  function researchEarned(p4) {
    return Math.floor(p4.campaign / 4) + Math.floor(p4.lab / 8) + p4.industrial + p4.frontier + Math.floor(p4.daily / 5);
  }
  function researchSpent(research) {
    return technologies.filter((t3) => research.includes(t3.id)).reduce((sum2, t3) => sum2 + t3.cost, 0);
  }
  function researchRefund(research) {
    return logisticsLicences.filter((t3) => research.includes(t3.id)).reduce((sum2, t3) => sum2 + t3.cost, 0);
  }
  function researchBalance(p4, research) {
    return Math.max(0, researchEarned(p4) - researchSpent(research));
  }
  function researchProblem(id2, p4, research) {
    const t3 = technologies.find((t4) => t4.id === id2);
    if (!t3) return "Unknown technology.";
    if (research.includes(t3.id)) return "Already researched.";
    if (p4.campaign < t3.wins) return "Complete " + t3.wins + " campaign orders.";
    if (!t3.requires.every((r3) => research.includes(r3))) return "Research " + t3.requires.map((r3) => technologies.find((n4) => n4.id === r3).title).join(", ") + " first.";
    if (researchBalance(p4, research) < t3.cost) return "Need " + t3.cost + " research points.";
  }
  function unlockResearch(id2, p4, research) {
    if (researchProblem(id2, p4, research)) return;
    return [...research, id2];
  }
  function licenceAllowed(id2, research, mode, wins = 0) {
    const t3 = logisticsLicences.find((t4) => t4.id === id2);
    if (!t3 || mode === "standard") return false;
    if (mode === "daily-routing") return id2 === "distribution";
    return mode === "open" || mode === "lab" || wins >= t3.wins || research.includes(t3.id);
  }
  function technologyAllowed(id2, research, mode, wins = 0) {
    const t3 = machineTechnology(id2);
    if (!t3) return true;
    if (mode === "standard") return false;
    if (mode === "daily-routing") return id2 === "distributor";
    if (logisticsLicences.some((l) => l.id === t3.id)) return licenceAllowed(t3.id, research, mode, wins);
    return mode === "open" || research.includes(t3.id);
  }
  function arrayAllowed(research, mode, wins = 0) {
    return licenceAllowed("arrays", research, mode, wins);
  }

  // src/control.ts
  var controlGroups = [
    { title: "Routing", wins: 4, ids: ["merger", "compare"] },
    { title: "Conditional logic", wins: 8, ids: ["selector", "switch"] },
    { title: "Timing & memory", wins: 16, ids: ["buffer", "delay", "counter"] }
  ];
  var controlIds = [...controlGroups.flatMap((g2) => [...g2.ids]), ...technologyMachines];
  var statefulIds = ["sum", "lag", "delta", "rec", "register", "buffer", "delay", "counter", "merger", "distributor", "priorityMerger", "overflow", "multiplexer", "pipeline"];
  var comparisons = ["=", "\u2260", "<", "\u2264", ">", "\u2265"];
  var capacities = [4, 8, 16, 32];
  var delays = [1, 2, 4, 8];
  var modeCount = (id2) => id2 === "belt" ? 4 : id2 === "dual" ? dualModes.length : id2 === "pipeline" ? pipelineModes.length : id2 === "constant" ? constantModes.length : id2 === "compare" ? comparisons.length : id2 === "buffer" ? capacities.length : id2 === "delay" ? delays.length : void 0;
  var controlSetting = (id2, mode = 0) => id2 === "compare" ? "A " + comparisons[mode] + " B" : id2 === "buffer" ? capacities[mode] + " slots" : id2 === "delay" ? delays[mode] + " extra ticks" : "";
  function compare(a2, b2, mode = 0) {
    if (mode < 2) return num(Number(mode === 0 ? eq(a2, b2) : !eq(a2, b2)));
    if (a2.k !== "n" || b2.k !== "n") throw Error("Ordered comparison needs rational scalars");
    const [x2, y2] = a2.v[0], [u2, v2] = b2.v[0], d = x2 * v2 - u2 * y2;
    return num(Number(mode === 2 ? d < 0n : mode === 3 ? d <= 0n : mode === 4 ? d > 0n : d >= 0n));
  }
  function flag(v2) {
    if (eq(v2, num(1))) return true;
    if (eq(v2, num(0))) return false;
    throw Error("Condition must be 0 or 1");
  }
  var counterValue = (n4) => make("n", q(n4));
  function controlUnlocked(id2, wins, unrestricted) {
    return unrestricted || !controlIds.includes(id2) || controlGroups.some((g2) => g2.wins <= wins && g2.ids.includes(id2));
  }

  // src/routing-lab.ts
  var domain = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i2) => [lo + i2, 0]);
  var last = (r3, n4) => r3.slice(-n4).map((x2) => x2.input[0]);
  var every = (period, lanes2) => ({ period, active: (row, lane2) => row % period === period - 1 && lane2 < lanes2, origins: (row) => Array.from({ length: period }, (_, i2) => row - period + 1 + i2) });
  var phased = (period) => ({ period, active: (row, lane2) => row % period === lane2, origins: (row) => [row] });
  var task = (name2, goal2, par, brief, lead, hint, outputs, routing2, evaluate, lo = -9, hi = 9) => ({
    name: name2,
    goal: goal2,
    par,
    brief,
    lead,
    hint,
    outputs,
    routing: routing2,
    evaluate,
    history: true,
    domain: domain(lo, hi),
    range: lo + " \u2264 X \u2264 " + hi + ". Each block contains " + routing2.period + " consecutive items.  No extra deliveries."
  });
  var routingTasks = [
    task(
      "Alternating dispatch",
      "Odd \u2192 D1 \xB7 Even \u2192 D2",
      1,
      "Send items 1, 3, 5\u2026 to D1 and items 2, 4, 6\u2026 to D2. Preserve their order. Each input must reach exactly one depot.",
      "A Distributor sends one item at a time; a Splitter duplicates it.",
      "Feed the Distributor from behind. Facing right, connect the front outlet to D1 and the bottom outlet to D2. Leave the top outlet unconnected.",
      ["Odd positions", "Even positions"],
      phased(2),
      (x2) => [x2, x2]
    ),
    task(
      "Parallel ledgers",
      "Odd and even prefix sums",
      3,
      "Maintain two independent running sums: D1 receives the sum of odd-position items after each odd item; D2 receives the sum of even-position items after each even item.",
      "Separate by position before keeping running totals.",
      "Connect the front and clockwise outlets of one Distributor to two Accumulators configured for Sum. Send each accumulator to its own depot.",
      ["Odd prefix", "Even prefix"],
      phased(2),
      (_x, _y, r3) => [0, 1].map((k) => r3.reduce((s2, v2, i2) => s2 + (i2 % 2 === k ? v2.input[0] : 0), 0))
    ),
    task(
      "Pair subtractor",
      "(a,b) \u2192 a \u2212 b",
      2,
      "Group X into consecutive pairs (a,b). Send a\u2212b once per pair. Do not send intermediate values; negative differences are valid.",
      "Two separate streams contain the first and second entries of each pair.",
      "Distributor: front carries a, clockwise carries b. Connect a to input A and b to input B of Subtract. Deliver once per pair.",
      ["Difference"],
      every(2, 1),
      (_x, _y, r3) => {
        const [a2, b2] = last(r3, 2);
        return [r3.length % 2 === 0 ? a2 - b2 : 0];
      }
    ),
    task(
      "Butterfly",
      "(a,b) \u2192 a+b \xB7 a\u2212b",
      5,
      "For each pair (a,b), send a+b to D1 and a\u2212b to D2. Both outputs must come from the same pair.",
      "Separate the pair, then copy each of its components for two calculations.",
      "Use a Distributor, two Splitters, Add and Subtract. The two components feed both processors in matching order.",
      ["Sum", "Difference"],
      every(2, 2),
      (_x, _y, r3) => {
        const [a2, b2] = last(r3, 2);
        return r3.length % 2 === 0 ? [a2 + b2, a2 - b2] : [0, 0];
      }
    ),
    task(
      "Triplet checksum",
      "(a,b,c) \u2192 a+2b+3c",
      7,
      "Group consecutive values into triples. Send a+2b+3c once per complete triple.",
      "Use all three outlets of the Distributor. Their order is front, clockwise, counterclockwise.",
      "Send a directly to Add, multiply b by 2 and c by 3 (two raw sources). Add the three resulting streams.",
      ["Weighted sum"],
      every(3, 1),
      (_x, _y, r3) => {
        const [a2, b2, c6] = last(r3, 3);
        return [r3.length % 3 === 0 ? a2 + 2 * b2 + 3 * c6 : 0];
      },
      -5,
      5
    ),
    task(
      "Serial determinant",
      "(a,b,c,d) \u2192 ad \u2212 bc",
      6,
      "Treat each block of four consecutive numbers as a row-major 2\xD72 matrix. Send its determinant once per matrix.",
      "Cascading two-way Distributors produces four streams: a,c from the first branch and b,d from the second.",
      "Use three Distributors to recover a,b,c,d. Multiply a by d and b by c, then subtract the second product from the first.",
      ["Determinant"],
      every(4, 1),
      (_x, _y, r3) => {
        const [a2, b2, c6, d] = last(r3, 4);
        return [r3.length % 4 === 0 ? a2 * d - b2 * c6 : 0];
      },
      -5,
      5
    ),
    task(
      "Nibble assembler",
      "(a,b,c,d) \u2192 8a+4b+2c+d",
      11,
      "Each block of four input bits is a four-bit word, most significant bit first. Deliver its unsigned decimal value exactly once per word.",
      "Demultiplex the four positions, then evaluate the binary word by Horner\u2019s rule.",
      "Three Distributors separate the four channels. Use 2(2(2a+b)+c)+d. One Splitter can copy the source of 2 to the three Multipliers.",
      ["Unsigned word"],
      every(4, 1),
      (_x, _y, r3) => {
        const [a2, b2, c6, d] = last(r3, 4);
        return [r3.length % 4 === 0 ? 8 * a2 + 4 * b2 + 2 * c6 + d : 0];
      },
      0,
      1
    ),
    task(
      "Matrix signature",
      "(a,b,c,d) \u2192 det, trace",
      9,
      "Treat each four-item block as [[a,b],[c,d]]. D1 receives ad\u2212bc; D2 receives a+d. Use each complete block for both outputs.",
      "Share the diagonal entries, not the entire input stream.",
      "Demultiplex with three Distributors. Copy a and d using two Splitters. Route one copy of each to Add for trace, the other to Multiply for ad. Subtract bc to get the determinant.",
      ["Determinant", "Trace"],
      { ...every(4, 2), origins: (row, lane2) => lane2 === 1 ? [row - 3, row] : [row - 3, row - 2, row - 1, row] },
      (_x, _y, r3) => {
        const [a2, b2, c6, d] = last(r3, 4);
        return r3.length % 4 === 0 ? [a2 * d - b2 * c6, a2 + d] : [0, 0];
      },
      -5,
      5
    )
  ];
  var routingSlots = routingTasks.map((_, i2) => 105 + i2);

  // src/congruence-lab.ts
  var mod = (x2, m3) => (x2 % m3 + m3) % m3;
  var is = (x2, m3, r3) => mod(x2, m3) === r3;
  var one = (xs) => xs.map((x2) => [x2, 0]);
  var domain2 = (lo, hi) => one(Array.from({ length: hi - lo + 1 }, (_, i2) => lo + i2));
  var pairs = (lo, hi) => domain2(lo, hi).flatMap(([x2]) => domain2(lo, hi).map(([y2]) => [x2, y2]));
  var route = (name2, goal2, par, brief, lead, hint, outputs, dispatch2, range3, admissible, cases, pair2 = false) => ({
    name: name2,
    goal: goal2,
    par,
    brief,
    lead,
    hint,
    outputs,
    dispatch: dispatch2,
    range: range3,
    domain: admissible,
    cases,
    pair: pair2,
    batchSize: outputs.length === 1 ? 20 : 16,
    evaluate: (x2) => outputs.map(() => x2)
  });
  var yesNo = ["Matches", "Does not match"];
  var congruenceTasks = [
    route(
      "Double lock",
      "X \u2261 1 (mod 3) and X \u2261 2 (mod 4)",
      14,
      "Send the unchanged input X to D1 if both congruences hold, and to D2 otherwise. Do not lose or duplicate any item.",
      "Combine two Boolean equality tests, or use the Chinese remainder theorem to reduce the tests to one.",
      "The conditions are equivalent to X mod 12 = 10. Split X, test the remainder on one branch, feed the original X and the Boolean result into Switch. True goes forward, false clockwise.",
      yesNo,
      (x2) => is(x2, 3, 1) && is(x2, 4, 2) ? 0 : 1,
      "\u221224 \u2264 X \u2264 47.",
      domain2(-24, 47),
      one([10, -2, 22, 9, 13, 14, 0, -1])
    ),
    route(
      "Triple lock",
      "X \u2261 2 (mod 7); 4 (mod 11); 3 (mod 13)",
      33,
      "Send X to D1 only when all three congruences hold. All other inputs must go to D2. Negative inputs use Euclidean remainders.",
      "Each Tester returns 0 or 1. Their product is 1 exactly when all three congruences hold. The three moduli are coprime.",
      "Split the input into three tests and a data line. Test each remainder against its required residue, multiply the three flags, then route the untouched X with Switch. Alternatively reduce the three conditions to one CRT class.",
      yesNo,
      (x2) => is(x2, 7, 2) && is(x2, 11, 4) && is(x2, 13, 3) ? 0 : 1,
      "\u2212360 \u2264 X \u2264 660.",
      domain2(-360, 660),
      one([653, -348, 652, 654, 0])
    ),
    route(
      "Exclusive windows",
      "Exactly one: X \u2261 1 (mod 6), X \u2261 5 (mod 8)",
      21,
      "D1 receives X if exactly one congruence holds. D2 receives X if both hold or neither holds. An item must never reach both depots.",
      "The conditions can overlap. A sum of two Boolean flags equals 1 precisely when one condition holds.",
      "Test X mod 6 = 1 and X mod 8 = 5. Add the flags, compare that sum to 1, and send the original input through a Switch controlled by this result.",
      yesNo,
      (x2) => Number(is(x2, 6, 1)) + Number(is(x2, 8, 5)) === 1 ? 0 : 1,
      "\u221248 \u2264 X \u2264 71.",
      domain2(-48, 71),
      one([1, 5, 13, 0, -11, -7, 7, 21, 37])
    ),
    route(
      "Phase agreement",
      "X \u2261 Y (mod 4) and X \u2261 Y (mod 6)",
      11,
      "Send X unchanged to D1 when its phase agrees with Y modulo both 4 and 6. Otherwise send X to D2. Use both input streams for every decision.",
      "Translate congruence between two numbers into divisibility of their difference. The moduli need not be coprime.",
      "Subtract Y from a copy of X. The condition is (X\u2212Y) mod lcm(4,6) = 0. Use the resulting flag to route the original X.",
      yesNo,
      (x2, y2) => is(x2 - y2, 4, 0) && is(x2 - y2, 6, 0) ? 0 : 1,
      "\u221218 \u2264 X,Y \u2264 18.",
      pairs(-18, 18),
      [[0, 0], [12, 0], [-18, 6], [1, 5], [6, 0], [7, 1], [-12, 0], [18, -18]],
      true
    ),
    route(
      "Three-way inspection",
      "Both \xB7 exactly one \xB7 neither",
      22,
      "Test C1: X \u2261 1 (mod 3) and C2: X \u2261 2 (mod 5). D1 receives X when both are true, D2 when exactly one is true, D3 when neither is true. Preserve X and deliver once.",
      "Use the two flags to build both the intersection and union; the same intersection flag can split two synchronized streams.",
      "Compute AND and OR from copies of the flags. Split AND to route X and OR in two synchronized Switches. X on the true branch goes to D1; discard the corresponding OR flag (always 1) with an Even filter. On the false branches, use OR to route X to D2 or D3.",
      ["Both", "Exactly one", "Neither"],
      (x2) => 2 - Number(is(x2, 3, 1)) - Number(is(x2, 5, 2)),
      "\u221230 \u2264 X \u2264 59.",
      domain2(-30, 59),
      one([7, 1, 2, 0, -8, -3, -2, 22, 11])
    ),
    route(
      "Four-way sorter",
      "Both \xB7 C1 only \xB7 C2 only \xB7 neither",
      16,
      "Test C1: X \u2261 1 (mod 3) and C2: X \u2261 2 (mod 4). Route X to D1 if both are true, D2 if only C1 is true, D3 if only C2 is true, D4 if neither is true.",
      "Use a decision tree. A second test must stay synchronized with its branch of the original stream.",
      "Compute both flags. Split C1 to drive two Switches: one routes X, the other routes the C2 flag. Each resulting data branch receives its own synchronized C2 stream; use two more Switches for all four destinations.",
      ["Both", "C1 only", "C2 only", "Neither"],
      (x2) => (is(x2, 3, 1) ? 0 : 2) + (is(x2, 4, 2) ? 0 : 1),
      "\u221236 \u2264 X \u2264 47.",
      domain2(-36, 47),
      one([10, 1, 2, 0, -2, -5, -6, -1, 22])
    ),
    route(
      "Paired congruence gate",
      "X+Y \u2261 2 (mod 5); X\u2212Y \u2261 1 (mod 4)",
      18,
      "Route X unchanged to D1 if both the sum and the difference satisfy their specified congruences. Send X to D2 otherwise. Every decision must use the matching row of Y.",
      "The sum and difference provide independent tests. Copy the two input streams before computing them.",
      "Build X+Y and X\u2212Y on separate branches. Use Remainder and Tester to get two flags. Multiply them, then route an untouched copy of X with Switch.",
      yesNo,
      (x2, y2) => is(x2 + y2, 5, 2) && is(x2 - y2, 4, 1) ? 0 : 1,
      "\u221210 \u2264 X,Y \u2264 10.",
      pairs(-10, 10),
      [[4, 3], [2, 0], [1, 1], [0, 0], [-4, -5], [6, 1], [4, -1], [9, 8], [-1, -6]],
      true
    ),
    {
      name: "Residue reconstruction",
      goal: "0 \u2264 N < 35; N \u2261 X (mod 5); N \u2261 Y (mod 7)",
      par: 15,
      batchSize: 12,
      pair: true,
      range: "0 \u2264 X \u2264 4; 0 \u2264 Y \u2264 6.",
      brief: "For each pair of input residues, manufacture the unique simultaneous solution N between 0 and 34. Send it to D1.",
      lead: "Find two coefficients that are 1 modulo one modulus and 0 modulo the other.",
      hint: "Write N = X + 5k. Since 5\u207B\xB9 \u2261 3 (mod 7), choose k = 3(Y\u2212X) mod 7. Then N lies between 0 and 34 and meets both conditions.",
      outputs: ["Reconstructed integer"],
      domain: Array.from({ length: 5 }, (_, x2) => Array.from({ length: 7 }, (_2, y2) => [x2, y2])).flat(),
      cases: [[0, 0], [4, 6], [4, 0], [0, 6], [1, 1], [2, 3], [3, 5]],
      evaluate: (x2, y2) => [mod(21 * x2 + 15 * y2, 35)]
    },
    route(
      "Triple residue sieve",
      "X \u2261 2 (mod 3); 1 (mod 5); 4 (mod 7)",
      21,
      "Deliver only the inputs satisfying all three congruences to D1, in their original order. Discard every other input. Several different solutions occur in a batch.",
      "Reduce the three conditions to one CRT class. Multiplying X by a Boolean flag makes unwanted inputs zero.",
      "The conditions are equivalent to X mod 105 = 11. Multiply the original X by a Tester flag, then use a Filter set to Nonzero to remove the rejected items. Zero never satisfies these conditions.",
      ["Solutions"],
      (x2) => is(x2, 3, 2) && is(x2, 5, 1) && is(x2, 7, 4) ? 0 : -1,
      "\u2212220 \u2264 X \u2264 230.",
      domain2(-220, 230),
      one([11, -94, 116, 12, 0])
    ),
    route(
      "Zero-safe sieve",
      "X \u2261 0 (mod 4) and X \u2261 0 (mod 6)",
      15,
      "Deliver only inputs divisible by both 4 and 6. Preserve every solution, including zero and negative multiples. Reject all other items without delivering them.",
      "A Nonzero filter would discard a valid zero. Encode solutions so that the discarded sentinel cannot collide with any of them.",
      "Compute the flag for X mod 12 = 0. Multiply (X+1) by the flag; filter nonzero items, then subtract 1. This preserves even the valid input zero.",
      ["Solutions"],
      (x2) => is(x2, 4, 0) && is(x2, 6, 0) ? 0 : -1,
      "\u221236 \u2264 X \u2264 36.",
      domain2(-36, 36),
      one([0, 12, -12, 1, -1])
    )
  ];
  var congruenceSlots = congruenceTasks.map((_, i2) => 113 + i2);

  // src/laboratory.ts
  var seq = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i2) => i2 + lo);
  function scope(hi, pair2 = false, lo = 0) {
    const xs = seq(lo, hi);
    const domain3 = xs.flatMap((x2) => (pair2 ? xs : [0]).map((y2) => [x2, y2]));
    return { domain: domain3, pair: pair2, range: lo + " \u2264 " + (pair2 ? "X, Y" : "X") + " \u2264 " + hi + "." };
  }
  var one2 = (xs) => xs.map((x2) => [x2, 0]);
  var wt = (x2) => x2.toString(2).split("1").length - 1;
  function valuation(x2) {
    let n4 = 0;
    while (x2 % 2 === 0) {
      n4++;
      x2 /= 2;
    }
    return n4;
  }
  function factors(x2) {
    return seq(1, x2).filter((d) => x2 % d === 0).length;
  }
  var stream = { ...scope(9), history: true };
  var word = scope(15, true);
  var short = scope(7, true);
  var pairs2 = [
    [0, 0],
    [7, 7],
    [5, 2],
    [4, 6]
  ];
  var words = [
    [3, 5],
    [7, 8],
    [13, 9],
    [15, 0],
    [8, 8]
  ];
  function task2(s2, name2, goal2, par, brief, lead, hint, evaluate, cases, outputs = ["Result"]) {
    return { ...s2, name: name2, goal: goal2, par, brief, lead, hint, evaluate, cases, outputs };
  }
  var gray = (x2) => x2 ^ x2 >> 1;
  var binaryLead = "Isolate each bit with a remainder by 2, then pass the quotient by 2 to the next stage.";
  var bitHint = "Read bits from high to low. Rebuild the word by doubling the running result and adding the next bit.";
  var weighted = "A source of 1s feeding an Accumulator gives the row number, starting at 1.";
  var bitInput = scope(31);
  var ordered = { ...scope(12, true, 1), range: "1 \u2264 Y \u2264 X \u2264 12." };
  ordered.domain = ordered.domain.filter(([x2, y2]) => y2 <= x2);
  var easy = [
    task2(
      scope(999),
      "Digital root",
      "Repeat digit sums",
      18,
      "Keep summing the decimal digits of X until one digit remains. Zero stays zero.",
      "Digit sums preserve one residue class modulo 9.",
      "Use 1 + ((X \u2212 1) mod 9) for positive inputs. Subtract 9 \xD7 Tester(X,0) to fix zero.",
      (x2) => {
        while (x2 > 9) x2 = [...String(x2)].reduce((s2, d) => s2 + Number(d), 0);
        return [x2];
      },
      one2([0, 9, 10, 99, 999])
    ),
    task2(
      scope(63, false, 1),
      "Power of two",
      "Largest k with 2\u1D4F | X",
      38,
      "Count the factors of 2 in X, including multiplicity. For example, 40 gives 3.",
      "Count the successive powers of 2 that divide X.",
      "Sum Tester(X mod d, 0) for d = 2, 4, 8, 16, 32. Split the stream of divisors before doubling each one.",
      (x2) => [valuation(x2)],
      one2([1, 3, 8, 32, 48])
    ),
    task2(
      scope(199),
      "Factorial press",
      "Trailing zeros of X!",
      12,
      "Find the number of trailing decimal zeros of X factorial. Include 0! = 1.",
      "The factors of 5 are scarcer than the factors of 2.",
      "Chain three quotients by 5. Add all three outputs to count the multiples of 5, 25 and 125.",
      (x2) => {
        let n4 = 1n;
        for (let i2 = 2; i2 <= x2; i2++) n4 *= BigInt(i2);
        return [String(n4).match(/0*$/)[0].length];
      },
      one2([0, 5, 24, 25, 125])
    ),
    task2(
      scope(12, false, 1),
      "Divisor register",
      "Count positive divisors",
      52,
      "Count all positive divisors of X, including 1 and X once each if they coincide.",
      "Every positive divisor except X is at most X/2.",
      "Count divisors 1 to 6 using zero remainders. Add 1 for X itself only when X \u2265 7, using (X + 6) div 13.",
      (x2) => [factors(x2)],
      one2([1, 2, 4, 9, 12])
    ),
    task2(
      ordered,
      "Common cycle",
      "LCM of X and Y",
      29,
      "Send the smallest positive multiple shared by both inputs.",
      "Relate the common multiple to the common divisor.",
      "Branch both inputs before Euclid\u2019s workshop. Divide the product XY by the GCD using Quotient.",
      (x2, y2) => {
        let n4 = x2;
        while (n4 % y2) n4 += x2;
        return [n4];
      },
      [
        [8, 5],
        [10, 6],
        [9, 9],
        [12, 4]
      ]
    ),
    task2(
      scope(99),
      "Combined payroll",
      "Sum multiples of 3 or 5",
      38,
      "Sum all positive integers at most X that are divisible by 3 or 5. Count each integer only once.",
      "Whole arithmetic progressions can be summed in a few operations. Which terms overlap?",
      "For d = 3, 5 and 15 set n = X div d and S(d) = dn(n+1) div 2. Send S(3) + S(5) \u2212 S(15).",
      (x2) => [seq(1, x2).reduce((s2, k) => s2 + (k % 3 && k % 5 ? 0 : k), 0)],
      one2([0, 3, 5, 15, 30])
    ),
    task2(
      scope(63),
      "Odd core",
      "Largest odd divisor",
      48,
      "Strip every factor of two from X. Send 0 for X = 0.",
      "Remove factors of 16, 4 and 2 in descending order when possible.",
      "For d = 16, 4, 2 use n div (1 + (d \u2212 1) \xD7 Tester(n mod d,0)). Chain the stages.",
      (x2) => {
        while (x2 && x2 % 2 === 0) x2 /= 2;
        return [x2];
      },
      one2([0, 1, 16, 32, 48])
    )
  ];
  var bits = [
    task2(
      scope(15),
      "Complement",
      "NOT X \xB7 4 bits",
      6,
      "Flip all four bits, including leading zeros. Send the resulting unsigned integer.",
      "Which four-bit word has every bit set?",
      "Subtract X from 15. Build 15 as 3 \xD7 (2 + 3).",
      (x2) => [15 ^ x2],
      one2([0, 1, 7, 8, 15])
    ),
    task2(
      short,
      "Intersection",
      "X AND Y \xB7 3 bits",
      29,
      "Set a bit precisely when both corresponding input bits are 1.",
      binaryLead,
      "Multiply each matching bit pair. " + bitHint,
      (x2, y2) => [x2 & y2],
      pairs2
    ),
    task2(
      short,
      "Union",
      "X OR Y \xB7 3 bits",
      33,
      "Set a bit if either input has it set, including when both do.",
      "An ordinary sum overcounts the common bits.",
      "Compute W = X AND Y by multiplying corresponding bits and recombining. Deliver X + Y \u2212 W.",
      (x2, y2) => [x2 | y2],
      pairs2
    ),
    task2(
      word,
      "Exclusive choice",
      "X XOR Y \xB7 4 bits",
      51,
      "Set a bit exactly when the two input bits differ.",
      "What is the parity of the sum of two bits?",
      "Use (a+b) mod 2 at each bit. " + bitHint,
      (x2, y2) => [x2 ^ y2],
      words
    ),
    task2(
      word,
      "Rejection",
      "X NAND Y \xB7 4 bits",
      49,
      "Flip the four bits of the bitwise AND. Keep leading zeros before flipping.",
      "First find which positions must be zero.",
      "Build X AND Y by multiplying bit pairs. Subtract this four-bit word from 15.",
      (x2, y2) => [15 ^ x2 & y2],
      words
    ),
    task2(
      scope(15),
      "Mirror bus",
      "Reverse 4 bits",
      24,
      "Read the four-bit word backwards. For example, 3 is 0011 and gives 1100, or 12.",
      binaryLead,
      "Start with the low bit. Double the result and add the next bit, three times.",
      (x2) => [parseInt(x2.toString(2).padStart(4, "0").split("").reverse().join(""), 2)],
      one2([0, 1, 3, 8, 15])
    ),
    task2(
      word,
      "Mismatch",
      "Hamming distance",
      45,
      "Count positions where the four-bit representations differ.",
      "Give each disagreement the same weight.",
      "Add the four values (a+b) mod 2 for matching pairs of bits.",
      (x2, y2) => [wt(x2 ^ y2)],
      words
    ),
    task2(
      bitInput,
      "Gray encoder",
      "Binary \u2192 Gray \xB7 5 bits",
      48,
      "Produce the reflected Gray code of X. Start with 0,1. To add a bit, prefix the list with 0 and its reverse with 1, then concatenate. Index from zero.",
      "Adjacent binary digits determine a Gray digit.",
      "The top bit stays unchanged. For each lower bit, use the parity of that bit plus its immediate higher neighbour. " + bitHint,
      (x2) => [gray(x2)],
      one2([0, 1, 2, 7, 16, 31])
    ),
    task2(
      bitInput,
      "Gray decoder",
      "Gray \u2192 binary \xB7 5 bits",
      48,
      "Treat X as a reflected Gray word. Recover its zero-based index in the sequence from Gray encoder.",
      "Start from the most significant bit. Each 1 in the Gray word toggles the decoded bit.",
      "Copy the first bit. Each next decoded bit is the sum of the preceding decoded bit and the incoming Gray bit modulo 2. " + bitHint,
      (x2) => [seq(0, 31).find((n4) => gray(n4) === x2)],
      one2([0, 1, 3, 7, 16, 31])
    ),
    task2(
      word,
      "Overflow",
      "4-bit sum and carry",
      10,
      "Send the low four bits of X + Y to depot 1 and the carry out of the word to depot 2.",
      "Which modulus discards the overflow?",
      "Split X + Y. Use Remainder and Quotient with a shared 16.",
      (x2, y2) => [x2 + y2 & 15, x2 + y2 >> 4],
      [
        [0, 0],
        [7, 8],
        [9, 7],
        [15, 15]
      ],
      ["Sum", "Carry"]
    ),
    task2(
      short,
      "Interleave",
      "Weave X and Y \xB7 3 bits",
      35,
      "Build a six-bit word. From most significant to least significant, use X\u2082 Y\u2082 X\u2081 Y\u2081 X\u2080 Y\u2080.",
      "Each pair of digits forms one base-four digit.",
      "Extract three bits per input. Read from the top, doubling before appending each successive bit, alternating X and Y.",
      (x2, y2) => [seq(0, 2).reduce((s2, i2) => s2 + ((x2 >> i2 & 1) * 2 + (y2 >> i2 & 1)) * 4 ** i2, 0)],
      pairs2
    )
  ];
  var others = [
    task2(
      scope(11, true),
      "Clockwise race",
      "Shortest clock distance",
      21,
      "Return the smaller number of steps between X and Y around a twelve-position dial. Either direction is allowed.",
      "Compute both directed distances, then take the minimum.",
      "Use a = (X\u2212Y) mod 12, b = 12\u2212a and d = a\u2212b. Send b \u2212 d \xD7 (d div 16).",
      (x2, y2) => [Math.min(Math.abs(x2 - y2), 12 - Math.abs(x2 - y2))],
      [
        [11, 0],
        [0, 11],
        [1, 7],
        [5, 5]
      ]
    ),
    task2(
      scope(99),
      "Change machine",
      "Fewest 1, 3 and 4 coins",
      10,
      "Pay X with the fewest coins of values 1, 3 and 4. Unlimited supplies.",
      "For 6, two threes beat a four and two ones. Which totals cannot be paid with the theoretical minimum?",
      "Start from (X + 3) div 4. Add Tester(X,2) for the single exception.",
      (x2) => {
        const dp = [0];
        for (let i2 = 1; i2 <= x2; i2++)
          dp.push(1 + Math.min(...[1, 3, 4].filter((d) => d <= i2).map((d) => dp[i2 - d])));
        return [dp[x2]];
      },
      one2([0, 2, 5, 6, 9, 10])
    ),
    task2(
      scope(999),
      "Decimal lock",
      "Palindrome within 3 digits",
      26,
      "Send 1 if the decimal writing of X is a palindrome, otherwise 0. No leading zeros.",
      "The matching test depends on the number of digits.",
      "Let p = X div 10 and a = p div 10. Compare the units digit with a when a > 0, otherwise p when p > 0, otherwise X. Switch with Tester flags.",
      (x2) => [Number(String(x2) === String(x2).split("").reverse().join(""))],
      one2([0, 7, 10, 11, 101, 110, 999])
    ),
    task2(
      stream,
      "Peak watch",
      "Strict local peaks",
      20,
      "For each new value, send 1 if the preceding value is strictly higher than both neighbours. Send 0 for the first two rows.",
      "Delay a copy twice to compare three consecutive values.",
      "Use Lag for the previous value p and another Lag for q. Multiply the quotients (X\u2212p) div 10 and (q\u2212p) div 10. Suppress row two with a delayed stream of ones delayed twice.",
      (x2, y2, r3) => [Number(r3.length > 2 && r3.at(-2).input[0] > Math.max(x2, r3.at(-3).input[0]))],
      one2([6, 1, 7, 7, 2, 8, 0])
    ),
    task2(
      stream,
      "Moving window",
      "Last three \xB7 variance \xD7 9",
      22,
      "Send nine times the population variance of the last three values, padding missing values with zero on the left.",
      "Three times the sum of squares differs from the square of the sum.",
      "Use X, Lag(X), Lag(Lag(X)). Send 3 times their sum of squares minus the square of their sum.",
      (x2, y2, r3) => {
        const a2 = [0, 0, ...r3.map((v2) => v2.input[0])].slice(-3);
        return [a2.reduce((s2, n4, j) => s2 + (n4 - a2[(j + 1) % 3]) ** 2, 0)];
      },
      one2([3, 3, 3, 0, 9])
    ),
    task2(
      stream,
      "Convoy",
      "Weighted prefixes",
      2,
      "After n rows, send nX\u2081 + (n\u22121)X\u2082 + \u2026 + X\u2099. The oldest value has the largest weight.",
      "How much does the answer increase when the next value arrives?",
      "Chain two Sum accumulators. The second keeps adding each prefix sum.",
      (x2, y2, r3) => [r3.reduce((s2, a2, i2) => s2 + (r3.length - i2) * a2.input[0], 0)],
      one2([2, 0, 1, 3])
    )
  ];
  var PROBES = 5;
  function query(task3, values) {
    const rows = [];
    const samples2 = task3.history ? values.map((x2) => [x2]) : [values];
    return samples2.map((input) => {
      rows.push({ input });
      return task3.evaluate(input[0], input[1] ?? 0, rows)[0];
    });
  }
  function probeError(task3, history2, values) {
    if (!task3.box) return "Choose a black box.";
    if (task3.history ? values.length < 1 || values.length > 6 : values.length !== (task3.pair ? 2 : 1))
      return task3.history ? "Enter one to six values." : "Enter each input.";
    if (!values.every(Number.isSafeInteger) || !values.every(
      (x2, i2) => task3.history || i2 === 0 ? task3.domain.some((d) => d[0] === x2) : task3.domain.some((d) => d[0] === values[0] && d[1] === x2)
    ))
      return "Use whole numbers in the range shown.";
    if (history2.concat(task3.box).some((row) => row.join(",") === values.join(",")))
      return "Already tested. Choose another input.";
    if (history2.length >= PROBES) return "All five probes used.";
    return "";
  }
  var boxes = [];
  function box(spec2, examples, par, lead, hint, fn) {
    const number = boxes.length + 1;
    boxes.push({
      ...spec2,
      box: examples,
      par,
      lead,
      hint,
      evaluate: fn,
      outputs: ["Result"],
      name: (spec2.history ? "Silent stream " : "Black box ") + String(spec2.history ? number - 12 : number).padStart(2, "0"),
      goal: spec2.history ? "Infer the sequence" : "Infer the rule",
      brief: spec2.history ? "Build a line that reproduces every output in order. Each probe starts with empty memory. The factory must pass a hidden sequence of 24 values and additional independent 24-row histories." : "Reproduce this rule for all " + spec2.domain.length + " possible inputs. Each row is independent."
    });
  }
  var single = (...xs) => xs.map((n4) => [n4]);
  box(
    scope(99),
    single(7, 15, 20, 46, 73, 99),
    10,
    "Pay attention to decimal positions.",
    "Add X div 10 to X mod 10.",
    (x2) => [Math.floor(x2 / 10) + x2 % 10]
  );
  box(
    scope(63, false, 1),
    single(3, 6, 12, 16, 24, 40),
    38,
    "All odd inputs produce zero.",
    "Count the powers 2,4,8,16,32 dividing X. Use Tester on each remainder.",
    (x2) => [valuation(x2)]
  );
  box(
    scope(9, true),
    [
      [1, 4],
      [5, 2],
      [3, 3],
      [8, 7],
      [0, 9],
      [9, 9]
    ],
    13,
    "The order of the two inputs matters more than their size.",
    "Return the sign of X\u2212Y using ((X\u2212Y) div 10) \u2212 ((Y\u2212X) div 10).",
    (x2, y2) => [Math.sign(x2 - y2)]
  );
  box(
    scope(99),
    single(3, 10, 12, 34, 43, 99),
    14,
    "Exchanging digits changes nothing. Look at one-digit examples.",
    "Split the tens and units streams. Square each digit and add.",
    (x2) => [Math.floor(x2 / 10) ** 2 + (x2 % 10) ** 2]
  );
  box(
    scope(11, true),
    [
      [1, 8],
      [11, 1],
      [9, 9],
      [0, 6],
      [3, 11],
      [2, 1]
    ],
    7,
    "Lay the inputs out on a dial. Direction matters.",
    "Send (Y \u2212 X) mod 12. Use a positive divisor.",
    (x2, y2) => [(y2 - x2 + 12) % 12]
  );
  box(
    scope(36, false, 1),
    single(1, 8, 10, 18, 25, 30),
    24,
    "Some composites pass and some fail. Look for repeated prime factors.",
    "The answer is 1 for square-free integers. Multiply the remainders modulo 4, 9 and 25. Subtract Tester(product,0) from 1.",
    (x2) => [Number(![4, 9, 25].some((d) => x2 % d === 0))]
  );
  box(
    scope(12, true, 1),
    [
      [2, 8],
      [8, 5],
      [12, 9],
      [6, 9],
      [8, 12],
      [7, 7]
    ],
    33,
    "The output divides both inputs.",
    "Use Euclid\u2019s workshop with four protected stages after the initial remainder, since either input may be larger.",
    (x2, y2) => {
      while (y2) [x2, y2] = [y2, x2 % y2];
      return [x2];
    }
  );
  box(
    word,
    [
      [3, 5],
      [7, 8],
      [13, 9],
      [15, 0],
      [10, 5],
      [6, 6]
    ],
    45,
    "Compare the corresponding positions of four-bit words.",
    "Count the differing bits. Sum (a + b) mod 2 for the four bit pairs.",
    (x2, y2) => [wt(x2 ^ y2)]
  );
  box(
    short,
    [
      [1, 1],
      [3, 1],
      [7, 1],
      [5, 2],
      [4, 4],
      [6, 5]
    ],
    35,
    "Write out a column addition in base two. Watch what passes to the next column.",
    "Count the carries. Start with (X\u2080 + Y\u2080) div 2. Add each carry to the next pair of bits before dividing by 2. Sum all three carries.",
    (x2, y2) => [wt(x2) + wt(y2) - wt(x2 + y2)]
  );
  box(
    scope(20, false, 1),
    single(1, 2, 4, 7, 12, 16),
    92,
    "Primes have the same output. Squares have an odd output.",
    "Count positive divisors. Test 1 through 10, and add (X + 10) div 21 to count X itself when it exceeds 10.",
    (x2) => [factors(x2)]
  );
  box(
    scope(63),
    single(1, 2, 5, 8, 11, 18),
    14,
    "Separate the even and odd inputs before fitting the two patterns.",
    "Set h = X div 2. Send h + (X mod 2) \xD7 (2X + h + 2).",
    (x2) => [x2 % 2 ? 3 * x2 + 1 : x2 / 2]
  );
  box(
    word,
    [
      [1, 0],
      [0, 2],
      [3, 4],
      [4, 3],
      [7, 7],
      [9, 10]
    ],
    11,
    "The inputs are interchangeable. Increasing either by 7 preserves the output.",
    "Square both inputs, add the results and take the remainder modulo 7.",
    (x2, y2) => [(x2 * x2 + y2 * y2) % 7]
  );
  box(
    stream,
    [[4, 7, 2, 8, 3, 6]],
    3,
    "Only one earlier value is needed.",
    "Add X and Lag(X). Each sequence starts with a previous value of zero.",
    (x2, y2, r3) => [x2 + (r3.at(-2)?.input[0] ?? 0)]
  );
  box(
    stream,
    [[2, 5, 5, 1, 3, 6]],
    6,
    "Repeated inputs leave the total unchanged. Compare successive outputs.",
    "Subtract Lag(X) from X. Square the difference and accumulate. The previous value starts at zero.",
    (x2, y2, r3) => [r3.reduce((s2, v2, i2) => s2 + (v2.input[0] - (r3[i2 - 1]?.input[0] ?? 0)) ** 2, 0)]
  );
  box(
    stream,
    [[2, 0, 1, 4, 1, 2]],
    4,
    "The change in output depends on the position of the new input.",
    weighted + " Multiply by X and accumulate.",
    (x2, y2, r3) => [r3.reduce((s2, v2, i2) => s2 + (i2 + 1) * v2.input[0], 0)]
  );
  box(
    stream,
    [[2, 3, 1, 0, 4, 2]],
    5,
    "Each new value interacts with every earlier value once.",
    "Sum all pair products. Multiply X by the previous prefix sum using Lag(Sum(X)), then accumulate the products.",
    (x2, y2, r3) => {
      let s2 = 0;
      for (let i2 = 1; i2 < r3.length; i2++) for (let j = 0; j < i2; j++) s2 += r3[i2].input[0] * r3[j].input[0];
      return [s2];
    }
  );
  var additions = [...easy, ...bits, ...others, ...boxes];
  var sections = [
    {
      name: "Basics",
      ids: [1, 8, 11, 12],
      intro: "Four warm-ups. Blue stations send ten numbers each. Choose any section to skip ahead."
    },
    {
      name: "Arithmetic",
      ids: [33, 34, 35, 36, 13, 14, 37, 15, 16, 38, 39, 17],
      intro: "Build one circuit for every input. Check bounds and edge cases in the batch log."
    },
    {
      name: "Binary Logic",
      ids: [40, 49, 23, 41, 42, 43, 44, 45, 46, 47, 48, 50],
      intro: "Use integer machines to process bits. All words are unsigned, including leading zeros."
    },
    {
      name: "Algorithms",
      ids: [18, 19, 51, 52, 53, 20, 21, 22, 24, 25, 26, 27],
      intro: "Test extreme cases and build reusable stages. Crossings are free."
    },
    {
      name: "Streams",
      ids: [56, 28, 54, 55, 29, 30, 31, 32],
      intro: "Each answer depends on earlier rows. Lag returns the previous value, starting at zero."
    },
    {
      name: "Mystery Lab",
      ids: seq(57, 68),
      intro: "Study six examples. Choose five more inputs yourself. Your factory must pass every possible case."
    },
    {
      name: "Mystery Streams",
      ids: seq(69, 72),
      intro: "Probe with a sequence of up to six values. Reproduce the rule on independent longer hidden streams."
    }
  ];
  var integerSectionCount = sections.length;
  sections.push(
    { name: "Rationals", ids: seq(73, 80), intro: "Exact rational streams. Handle signs, fractions, inequalities and nonlinear maps." },
    { name: "Complex numbers", ids: seq(81, 88), intro: "Gaussian inputs, exact radicals and complex geometry. Different input rows can require different results." },
    { name: "Polynomials", ids: seq(89, 96), intro: "Blue X/Y supply whole polynomials or evaluation points. Raw X is the formal variable. Process the entire object." },
    { name: "Matrices", ids: seq(97, 104), intro: "Matrix inputs vary across rows. Use identities, preserve multiplication order and handle singular cases." }
  );
  var routingSection = sections.length;
  sections.push({ name: "Stream routing", ids: routingSlots, intro: "Demultiplex interleaved streams, combine consecutive inputs into blocks and deliver only the required outputs. Distributor is available without research." });
  var congruenceSection = sections.length;
  sections.push({ name: "Congruences", ids: congruenceSlots, intro: "Check simultaneous congruences, route or sieve variable inputs, and reconstruct residues using the Chinese remainder theorem. Every admissible input is independently validated." });
  var labIds = sections.flatMap((s2) => s2.ids);

  // src/advanced.ts
  function range(start2, end) {
    return Array.from({ length: end - start2 + 1 }, (_, i2) => start2 + i2);
  }
  function grid(xs, ys = [0], accept2 = (x2, y2) => true) {
    return xs.flatMap((x2) => ys.filter((y2) => accept2(x2, y2)).map((y2) => [x2, y2]));
  }
  function digits(n4) {
    return [Math.floor(n4 / 100), Math.floor(n4 / 10) % 10, n4 % 10];
  }
  function twiceArea(a2, b2, c6 = [0, 0]) {
    return (a2[0] - c6[0]) * (b2[1] - c6[1]) - (a2[1] - c6[1]) * (b2[0] - c6[0]);
  }
  function pairs3(rows, f2) {
    let answer = 0;
    for (let j = 1; j < rows.length; j++) for (let i2 = 0; i2 < j; i2++) answer += f2(rows[i2].input, rows[j].input);
    return answer;
  }
  var xy = grid(range(-3, 3), range(-3, 3));
  var points = { pair: true, domain: xy, history: true, range: "\u22123 \u2264 X, Y \u2264 3." };
  var byte = { domain: grid(range(0, 255)), range: "0 \u2264 X \u2264 255." };
  var decimal = { domain: grid(range(100, 999)), range: "100 \u2264 X \u2264 999." };
  var advanced = [
    {
      name: "Lowest terms",
      goal: "Reduce X / Y",
      par: 34,
      pair: true,
      range: "1 \u2264 Y \u2264 X \u2264 12.",
      domain: grid(range(1, 12), range(1, 12), (x2, y2) => y2 <= x2),
      cases: [
        [8, 5],
        [12, 4],
        [9, 9],
        [10, 6]
      ],
      outputs: ["Numerator", "Denominator"],
      brief: "Write X/Y in lowest terms. Send the numerator to depot 1 and the positive denominator to depot 2.",
      lead: "What quantity can divide both streams and leave no further common factor?",
      hint: "Copy X and Y before Euclid\u2019s workshop. Compute g = gcd(X,Y) on one branch. Split g and feed the two copies to the divisors of X div g and Y div g.",
      evaluate: (x2, y2) => {
        let g2 = y2;
        while (x2 % g2 || y2 % g2) g2--;
        return [x2 / g2, y2 / g2];
      }
    },
    {
      name: "Two clocks",
      goal: "N mod 7 = X, N mod 9 = Y",
      par: 17,
      pair: true,
      range: "0 \u2264 X < 7 and 0 \u2264 Y < 9.",
      domain: grid(range(0, 6), range(0, 8)),
      cases: [
        [6, 8],
        [0, 0],
        [1, 0],
        [0, 1]
      ],
      outputs: ["Least nonnegative N"],
      brief: "Two clocks show X and Y. Find the first tick N \u2265 0 giving both readings, starting from zero.",
      lead: "Start with the nine-hour reading. Adding whole turns of that clock changes only the other reading.",
      hint: "Write N = Y + 9k. Since 9 \xD7 4 leaves 1 modulo 7, take k = (4 \xD7 (X \u2212 Y)) mod 7. Use the nonnegative remainder even for negative differences.",
      evaluate: (x2, y2) => {
        let n4 = x2;
        while (n4 % 9 !== y2) n4 += 7;
        return [n4];
      }
    },
    {
      name: "Prime inspection",
      goal: "Prime \u2192 1, composite \u2192 0",
      par: 26,
      range: "11 \u2264 X \u2264 120.",
      domain: grid(range(11, 120)),
      cases: [
        [11, 0],
        [49, 0],
        [77, 0],
        [119, 0],
        [113, 0]
      ],
      outputs: ["Prime indicator"],
      brief: "Send 1 precisely when X has exactly two positive divisors. Send 0 otherwise.",
      lead: "A composite number has a prime divisor at most its square root. How many primes can matter here?",
      hint: "Multiply the four remainders of X modulo 2, 3, 5 and 7. Subtract Tester(product, 0) from 1. No input is itself one of those four primes.",
      evaluate: (x2) => [Number(!range(2, x2 - 1).some((d) => x2 % d === 0))]
    },
    {
      name: "Vanishing digits",
      goal: "Trailing zeros of C(X,Y)",
      par: 93,
      pair: true,
      range: "0 \u2264 Y \u2264 X \u2264 49.",
      domain: grid(range(0, 49), range(0, 49), (x2, y2) => y2 <= x2),
      cases: [
        [25, 2],
        [10, 3],
        [32, 1],
        [49, 24],
        [25, 0]
      ],
      outputs: ["Trailing zeros"],
      brief: "Count the zeros at the end of the decimal expansion of the binomial coefficient X choose Y.",
      lead: "Count factors of 2 and 5 separately. How many multiples of each prime power occur in a factorial?",
      hint: "For p = 2 and 5, form F(n) = (n div p) + (n div p\xB2) + \u2026 up to p\u1D4F \u2264 49 by chaining quotients. The exponent is F(X) \u2212 F(Y) \u2212 F(X \u2212 Y). Call these a and b. Set d = a \u2212 b and send b \u2212 d \xD7 (d div 9).",
      evaluate: (x2, y2) => {
        let c6 = 1;
        for (let i2 = 1; i2 <= y2; i2++) c6 = c6 * (x2 - i2 + 1) / i2;
        let z5 = 0;
        while (c6 % 10 === 0) {
          z5++;
          c6 /= 10;
        }
        return [z5];
      }
    },
    {
      name: "Sorting gate",
      goal: "Min \u2192 1, max \u2192 2",
      par: 14,
      pair: true,
      range: "\u221212 \u2264 X, Y \u2264 12.",
      domain: grid(range(-12, 12), range(-12, 12)),
      cases: [
        [-12, 12],
        [12, -12],
        [-5, -5],
        [-5, -9]
      ],
      outputs: ["Smaller value", "Larger value"],
      brief: "Sort each pair. The first depot takes the smaller value, the second the larger. Send equal inputs to both.",
      lead: "A Euclidean quotient with a large positive divisor distinguishes negative values from nonnegative ones.",
      hint: "Set d = X \u2212 Y. Build a divisor 27. The quotient d div 27 is \u22121 or 0. Put t = d \xD7 (d div 27). Send Y \u2212 t to the lower-value depot and X + t to the other.",
      evaluate: (x2, y2) => [Math.min(x2, y2), Math.max(x2, y2)]
    },
    {
      name: "Halfway rule",
      goal: "Round X / Y \xB7 ties to even",
      par: 17,
      pair: true,
      range: "\u221224 \u2264 X \u2264 24 and 1 \u2264 Y \u2264 8.",
      domain: grid(range(-24, 24), range(1, 8)),
      cases: [
        [-5, 2],
        [-3, 2],
        [5, 2],
        [7, 2],
        [-1, 3]
      ],
      outputs: ["Nearest integer"],
      brief: "Send the nearest integer to X/Y. If two integers are equally close, choose the even one. For example, \u22122.5 gives \u22122.",
      lead: "Separate the integer part and the remainder. Exactly halfway, the parity of the integer part matters.",
      hint: "Use q = X div Y and t = 2 \xD7 (X mod Y). Form u = q + (t div Y). Subtract Tester(t,Y) \xD7 (u mod 2) from u.",
      evaluate: (x2, y2) => {
        const a2 = x2 / y2, l = Math.floor(a2);
        return [a2 - l === 0.5 ? l + Math.abs(l % 2) : Math.round(a2) || 0];
      }
    },
    {
      name: "Hailstone relay",
      goal: "Four Collatz steps",
      par: 56,
      range: "1 \u2264 X \u2264 128.",
      domain: grid(range(1, 128)),
      cases: [
        [1, 0],
        [16, 0],
        [27, 0],
        [7, 0]
      ],
      outputs: ["Fourth iterate"],
      brief: "Start at X. Halve an even value or replace an odd value by three times the value plus one. Repeat for exactly four steps, even if you reach 1.",
      lead: "Use the parity bit as a switch. Build a reusable block with a single input and a single output.",
      hint: "For n, compute b = n mod 2. A stage can output n div 2 + b \xD7 (2n + n div 2 + 2). Copy the stage three times and connect them in series.",
      evaluate: (x2) => {
        for (let i2 = 0; i2 < 4; i2++) x2 = x2 % 2 ? 3 * x2 + 1 : x2 / 2;
        return [x2];
      }
    },
    {
      name: "Exact postage",
      goal: "Fewest 4s and 7s",
      par: 32,
      range: "0 \u2264 X \u2264 99.",
      domain: grid(range(0, 99)),
      cases: [
        [0, 0],
        [8, 0],
        [17, 0],
        [18, 0],
        [28, 0]
      ],
      outputs: ["Minimum count or \u22121"],
      brief: "Pay exactly X with stamps worth 4 or 7. Send the fewest stamps possible, or \u22121 if impossible. Zero costs zero stamps.",
      lead: "Minimizing the total count means minimizing the number of 4s. Work modulo 7 before checking feasibility.",
      hint: "The least candidate count of 4s is a = (2X) mod 7. Set b = (X \u2212 4a) div 7. For negative b return \u22121. With s = b div 27, use (a + b + 1) \xD7 (1 + s) \u2212 1.",
      evaluate: (x2) => {
        let best = Infinity;
        for (let a2 = 0; 4 * a2 <= x2; a2++) if ((x2 - 4 * a2) % 7 === 0) best = Math.min(best, a2 + (x2 - 4 * a2) / 7);
        return [Number.isFinite(best) ? best : -1];
      }
    },
    {
      name: "Last seat",
      goal: "Josephus \xB7 step 2",
      par: 68,
      range: "1 \u2264 X \u2264 63.",
      domain: grid(range(1, 63)),
      cases: [
        [1, 0],
        [16, 0],
        [31, 0],
        [32, 0],
        [33, 0]
      ],
      outputs: ["Surviving seat"],
      brief: "Number X seats from 1 to X around a circle. Remove seat 2 first, then skip one survivor and remove the next until one is left. For X = 1, send 1.",
      lead: "Study what happens when the number of seats doubles. The answer resets at powers of two.",
      hint: "Find the highest power p of 2 no greater than X. Start at 1 and add d/2 for each d = 2, 4, 8, 16, 32 with X div d nonzero. Deliver 2(X \u2212 p) + 1.",
      evaluate: (x2) => {
        const a2 = range(1, x2);
        let i2 = 0;
        while (a2.length > 1) {
          i2 = (i2 + 1) % a2.length;
          a2.splice(i2, 1);
        }
        return [a2[0]];
      }
    },
    {
      name: "Bit census",
      goal: "Ones in binary X",
      par: 28,
      ...byte,
      cases: [
        [0, 0],
        [128, 0],
        [127, 0],
        [255, 0],
        [170, 0]
      ],
      outputs: ["Number of ones"],
      brief: "Count the 1s in the binary representation of X. For example, 13 is 1101 in binary, so send 3.",
      lead: "Each quotient by 2 discards exactly one bit. There is also a way to count the bits using only quotients and subtraction.",
      hint: "Form q\u2081 = X div 2, q\u2082 = q\u2081 div 2 and so on through q\u2087. Send X \u2212 (q\u2081 + \u2026 + q\u2087). A bit of weight 2\u1D4F contributes 2\u1D4F \u2212 1 to the sum.",
      evaluate: (x2) => [x2.toString(2).split("1").length - 1]
    },
    {
      name: "Next mirror",
      goal: "Next palindrome > X",
      par: 34,
      ...decimal,
      cases: [
        [100, 0],
        [101, 0],
        [199, 0],
        [999, 0],
        [990, 0]
      ],
      outputs: ["Next palindrome"],
      brief: "Find the smallest decimal palindrome strictly greater than X. The answer may have four digits.",
      lead: "Reflect the leftmost digit onto the right. When is it necessary to increment the two-digit prefix first?",
      hint: "Let a = X div 100, c = X mod 10. Set p = X div 10 + 1 + ((c \u2212 a) div 10). The candidate is 10p + (p div 10). When p = 100, subtract 9 to get 1001.",
      evaluate: (x2) => {
        do
          x2++;
        while (String(x2) !== String(x2).split("").reverse().join(""));
        return [x2];
      }
    },
    {
      name: "Kaprekar mill",
      goal: "Descending \u2212 ascending",
      par: 54,
      ...decimal,
      cases: [
        [100, 0],
        [909, 0],
        [555, 0],
        [352, 0],
        [495, 0]
      ],
      outputs: ["Digit rearrangement gap"],
      brief: "Rearrange the three digits of X in descending and ascending order. Subtract the smaller number from the larger. Keep leading zeros. Perform one step.",
      lead: "The middle digit cancels. Only the gap between the largest and smallest digits matters.",
      hint: "Extract a,b,c. The answer is 99 \xD7 (|a\u2212b| + |b\u2212c| + |c\u2212a|) div 2. To make |d| for a digit difference, use d \xD7 (1 + 2 \xD7 (d div 10)).",
      evaluate: (x2) => {
        let [a2, b2, c6] = digits(x2).sort((a3, b3) => a3 - b3);
        return [100 * c6 + 10 * b2 + a2 - (100 * a2 + 10 * b2 + c6)];
      }
    },
    {
      name: "Square cutter",
      goal: "X = r\xB2 + s \xB7 largest r",
      par: 67,
      ...byte,
      cases: [
        [0, 0],
        [1, 0],
        [143, 0],
        [144, 0],
        [255, 0]
      ],
      outputs: ["Integer square root", "Remainder"],
      brief: "Find the largest nonnegative r with r\xB2 \u2264 X. Send r to depot 1 and X \u2212 r\xB2 to depot 2.",
      lead: "Determine the four binary digits of the root from the largest to the smallest. A rejected digit must leave the partial root unchanged.",
      hint: "Try adding 8, 4, 2 and 1 in turn. For a candidate t, 1 + ((X \u2212 t\xB2) div 256) is the keep bit. Multiply it by the increment. Split the final root to compute the remainder.",
      evaluate: (x2) => {
        const r3 = Math.floor(Math.sqrt(x2));
        return [r3, x2 - r3 * r3];
      }
    },
    {
      name: "Diagonal address",
      goal: "Invert Cantor pairing",
      par: 91,
      range: "0 \u2264 X \u2264 119.",
      domain: grid(range(0, 119)),
      cases: [
        [0, 0],
        [1, 0],
        [2, 0],
        [104, 0],
        [105, 0],
        [119, 0]
      ],
      outputs: ["First coordinate", "Second coordinate"],
      brief: "Recover the unique nonnegative pair (a,b) with X = (a+b)(a+b+1)/2 + b. Send a to depot 1 and b to depot 2.",
      lead: "Each diagonal a+b = t starts at a triangular number. Find which diagonal contains X.",
      hint: "Find the greatest t with t(t+1)/2 \u2264 X. Try the increments 8, 4, 2, 1. For a candidate u, the keep bit is 1 + ((X \u2212 u(u+1)/2) div 128). Send t \u2212 b and b, where b = X \u2212 t(t+1)/2.",
      evaluate: (x2) => {
        let a2 = 0, b2 = 0;
        while (x2--) {
          if (a2) {
            a2--;
            b2++;
          } else {
            a2 = b2 + 1;
            b2 = 0;
          }
        }
        return [a2, b2];
      }
    },
    {
      name: "Out of order",
      goal: "Count inversions so far",
      par: 6,
      history: true,
      range: "X is 0 or 1.",
      domain: grid([0, 1]),
      cases: [
        [1, 0],
        [0, 0],
        [0, 0],
        [1, 0]
      ],
      outputs: ["Running inversion count"],
      brief: "After each row, count all index pairs i < j seen so far with X\u1D62 = 1 and X\u2C7C = 0. Include the current row. Restart at zero for each batch.",
      lead: "A new 1 never creates an inversion. How many new pairs does a 0 create?",
      hint: "Split X. Use Accumulator in Sum mode to count the ones. Multiply that count by 1 \u2212 X, then accumulate this product on a second machine.",
      evaluate: (_x, _y, rows) => [pairs3(rows, (a2, b2) => Number(a2[0] > b2[0]))]
    },
    {
      name: "Spread meter",
      goal: "Sum of squared gaps",
      par: 11,
      history: true,
      range: "\u22129 \u2264 X \u2264 9.",
      domain: grid(range(-9, 9)),
      cases: [
        [3, 0],
        [3, 0],
        [-2, 0]
      ],
      outputs: ["Running sum of squared gaps"],
      brief: "After every row, sum (X\u1D62 \u2212 X\u2C7C)\xB2 over all pairs i < j seen so far. The first result is zero. Include repeated values as separate rows.",
      lead: "Expand the squares and collect equal terms. Three running totals suffice.",
      hint: "Use Sum accumulators for n = \u03A31, S = \u03A3X and Q = \u03A3(X\xB2). Send nQ \u2212 S\xB2. The counter can come from an ordinary source of 1s.",
      evaluate: (_x, _y, rows) => [pairs3(rows, (a2, b2) => (a2[0] - b2[0]) ** 2)]
    },
    {
      name: "Surveyor",
      goal: "Signed double area",
      par: 8,
      ...points,
      cases: [
        [2, 0],
        [0, 2],
        [-2, 0],
        [0, -2]
      ],
      outputs: ["Signed double area"],
      brief: "Each pair (X,Y) is a displacement from your last position, starting at (0,0). After each step, close the path to the origin and send twice its signed area. Counterclockwise is positive. Keep walking from the last position.",
      lead: "Each step contributes one oriented triangle. The closing edge to the origin contributes zero.",
      hint: "Accumulate X and Y as coordinates A and B. At each row, form AY \u2212 BX with the current displacement. Accumulate that difference. Using the updated position works since XY \u2212 YX cancels.",
      evaluate: (_x, _y, rows) => {
        let a2 = 0, b2 = 0, s2 = 0;
        for (const {
          input: [x2, y2]
        } of rows) {
          s2 += a2 * y2 - b2 * x2;
          a2 += x2;
          b2 += y2;
        }
        return [s2];
      }
    },
    {
      name: "Vector fan",
      goal: "Squared parallelogram areas",
      par: 14,
      ...points,
      cases: [
        [1, 2],
        [-1, -2],
        [2, 1],
        [0, 0]
      ],
      outputs: ["Running sum of squared areas"],
      brief: "Treat each row as a vector. For all pairs i < j received so far, sum the squares of the areas of their parallelograms. Send the new total after every row.",
      lead: "Expand (X\u1D62Y\u2C7C \u2212 X\u2C7CY\u1D62)\xB2. A determinant of order two collects all the pairs at once.",
      hint: "Accumulate A = \u03A3X\xB2, B = \u03A3XY and C = \u03A3Y\xB2 on three lines. Send AC \u2212 B\xB2. Do not square a sum in place of summing the squares.",
      evaluate: (_x, _y, rows) => [pairs3(rows, (a2, b2) => twiceArea(a2, b2) ** 2)]
    },
    {
      name: "Triangle census",
      goal: "Triples \xB7 \u03A3(2A)\xB2",
      par: 39,
      ...points,
      cases: [
        [1, 1],
        [2, 2],
        [3, 3],
        [0, -1]
      ],
      outputs: ["Running sum over triangles"],
      brief: "Treat each row as a point. After every row, sum the squares of the doubled areas of all triangles formed by three distinct row indices i < j < k. Send zero for the first two rows. A unit right triangle contributes 1.",
      lead: "Lift each point to the vector (1,X,Y). The determinant of three such vectors is twice the signed area. Apply Cauchy\u2013Binet.",
      hint: "Use six running sums n = \u03A31, A = \u03A3X, B = \u03A3Y, C = \u03A3X\xB2, D = \u03A3XY, E = \u03A3Y\xB2. Expand the Gram determinant as n(CE \u2212 D\xB2) \u2212 A(AE \u2212 BD) + B(AD \u2212 BC).",
      evaluate: (_x, _y, rows) => {
        let s2 = 0;
        for (let k = 2; k < rows.length; k++)
          s2 += pairs3(rows.slice(0, k), (a2, b2) => twiceArea(a2, b2, rows[k].input) ** 2);
        return [s2];
      }
    }
  ];

  // src/object-pars.ts
  var objectPars = [6, 6, 10, 12, 7, 11, 5, 6, 3, 5, 5, 12, 6, 4, 4, 5, 7, 12, 13, 12, 9, 5, 12, 9, 3, 5, 9, 8, 4, 6, 3, 7];

  // src/object-lab.ts
  var f = (id2, ...args) => ({ id: id2, args });
  var raw = (res2) => ({ id: "src", args: [], res: res2 });
  var x = f("X");
  var y = f("Y");
  var t = raw("X");
  var one3 = raw("1");
  var two = raw("2");
  var three = raw("3");
  var i = raw("i");
  var identity = raw("I");
  var add2 = (a2, b2) => f("add", a2, b2);
  var sub = (a2, b2) => f("sub", a2, b2);
  var mul2 = (a2, b2) => f("mul", a2, b2);
  var div = (a2, b2) => f("div", a2, b2);
  var inv2 = (a2) => f("inv", a2);
  var sq = (a2) => f("sq", a2);
  var diff = (a2) => f("diff", a2);
  var comp = (a2, b2) => f("comp", a2, b2);
  var conj = (a2) => f("conj", a2);
  var re = (a2) => f("re", a2);
  var im = (a2) => f("im", a2);
  var trans = (a2) => f("trans", a2);
  var det = (a2) => f("det", a2);
  var tr = (a2) => f("tr", a2);
  var quo = (a2, b2) => f("quo", a2, b2);
  var c0 = sub(one3, one3);
  var c4 = sq(two);
  var c12 = mul2(three, c4);
  var minusOne = sub(one3, two);
  var cmp = (mode, a2, b2) => ({ ...f("compare", a2, b2), mode });
  var ev = (formula, a2, b2) => {
    const { id: id2, args, res: res2, mode } = formula;
    if (id2 === "X") return a2;
    if (id2 === "Y") return b2;
    if (id2 === "src") return source(res2);
    const [u2, v2] = args.map((w2) => ev(w2, a2, b2));
    return id2 === "compare" ? compare(u2, v2, mode) : id2 === "test" ? num(+eq(u2, v2)) : op(id2, u2, v2);
  };
  var unique = (values) => [...new Map(values.map((v2) => [str(v2), v2])).values()];
  var range2 = (a2, b2) => Array.from({ length: b2 - a2 + 1 }, (_, j) => a2 + j);
  var fractions = unique([-3, -2, -1, 0, 1, 2, 3, 4, 5].flatMap((n4) => [1, 2, 3].map((d) => num(n4, d))));
  var positive = fractions.filter((v2) => v2.v[0][0] > 0n);
  var unit = fractions.filter((v2) => {
    const [n4, d] = v2.v[0];
    return n4 > -d && n4 < d;
  });
  var twelfths = range2(-24, 24).map((n4) => num(n4, 12));
  var gaussian = range2(-2, 2).flatMap((a2) => range2(-2, 2).map((b2) => vec("c", a2, b2)));
  var nonzero = gaussian.filter((v2) => !zero(v2));
  var polys = unique([
    ...range2(-2, 2).flatMap((a2) => [vec("p", a2, 1), vec("p", a2, -1, 1), vec("p", a2, 0, 1), vec("p", a2, 1, -1, 1)]),
    vec("p", 0),
    vec("p", 1),
    vec("p", 1, -2, 1),
    vec("p", 4, 4, 1),
    vec("p", 0, 0, 0, 1),
    vec("p", -1, 3, -3, 1),
    vec("p", 2, -3, 0, 2)
  ]);
  var quadratic = polys.filter((p4) => p4.k === "p" && p4.v.length === 3);
  var points2 = range2(-2, 2).map((n4) => num(n4));
  var mats = [
    ...[-1, 0, 1].flatMap((a2) => [-1, 0, 1].flatMap((b2) => [-1, 0, 1].flatMap((c6) => [-1, 0, 1].map((d) => vec("m", a2, b2, c6, d))))),
    vec("m", 2, 1, 0, 1),
    vec("m", 1, -2, 3, 0),
    vec("m", 3, 2, 2, 1),
    vec("m", 1, 2, 2, 4),
    vec("m", 3, 1, -2, 2)
  ];
  var invertible = mats.filter((m3) => !zero(op("det", m3)));
  var rankOne = mats.filter((m3) => !zero(m3) && zero(op("det", m3)));
  var cayley = mats.filter((m3) => !zero(op("det", op("add", m3, I))));
  var smallMatrices = [vec("m", 0, 1, 0, 0), vec("m", 1, 0, 0, 1), vec("m", 1, 2, 0, 1), vec("m", 0, -1, 1, 0), vec("m", 1, -1, 2, 0), vec("m", 2, 1, 1, 2), vec("m", 0, 0, 0, 0), vec("m", 1, 1, 1, 1), vec("m", -1, 0, 0, 1), vec("m", 0, 0, 1, 0), vec("m", 0, 3, -2, 1), vec("m", 3, 1, -2, 2)];
  var smallInvertible = smallMatrices.filter((m3) => !zero(op("det", m3)));
  var specs = [];
  function order(s2) {
    specs.push(s2);
  }
  var R = 1;
  var C = 2;
  var P = 3;
  var M2 = 4;
  var addOrder = (d, name2, goal2, brief, rangeText, lead, hint, xs, ys, target, outputs, reference2, admit, expected) => order({ d, name: name2, goal: goal2, brief, range: rangeText, lead, hint, xs, ys, target, outputs, reference: reference2, admit, expected });
  addOrder(R, "Harmonic workshop", "2XY / (X + Y)", "Send the harmonic mean of the two positive rational inputs.", "Both inputs are positive rational numbers.", "Average the reciprocals rather than the values.", "Invert X and Y, add, invert again, then multiply by 2.", positive, positive, [div(mul2(two, mul2(x, y)), add2(x, y))], void 0, [mul2(two, inv2(add2(inv2(x), inv2(y))))]);
  addOrder(R, "Newton workshop", "(X + 2/X) / 2", "Perform one Newton step for the positive square root of 2.", "X is strictly positive.", "Newton applies the tangent to t\xB2 \u2212 2.", "Divide 2 by X. Add X, divide the sum by 2.", positive, void 0, [div(add2(x, div(two, x)), two)]);
  var floor = quo(mul2(x, c12), c12);
  addOrder(R, "Fraction refinery", "D1: \u230AX\u230B \xB7 D2: {X}", "Split every rational into its floor and nonnegative fractional part, including negative inputs.", "\u22122 \u2264 X \u2264 2; 12X is always an integer.", "Clear the denominator without rounding.", "Multiply X by 12, use Euclidean Quotient by 12 for D1, subtract that floor from X for D2.", twelfths, void 0, [floor, sub(x, floor)], ["Floor", "Fractional part"]);
  var clipped = sub(mul2(x, cmp(4, x, c0)), mul2(sub(x, one3), cmp(4, x, one3)));
  addOrder(R, "Saturation gate", "min(1, max(0, X))", "Clamp the rational input into the interval [0,1]. Do not drop out-of-range items.", "X may be negative, zero, inside the interval or above one.", "Turn two comparisons into numerical 0/1 masks.", "Use X\xB7[X>0] \u2212 (X\u22121)\xB7[X>1]. Comparator modes produce the masks.", fractions, void 0, [clipped], void 0, void 0, void 0, (a2) => [a2.v[0][0] < 0n ? num(0) : a2.v[0][0] > a2.v[0][1] ? num(1) : a2]);
  addOrder(R, "Hyperbolic mixer", "(X + Y) / (1 + XY)", "Combine two inputs using the addition law of the hyperbolic tangent.", "Both inputs lie strictly between \u22121 and 1.", "Separate numerator and denominator.", "Add the inputs in one branch. Multiply them, then add 1 in the other. Divide.", unit, unit, [div(add2(x, y), add2(one3, mul2(x, y)))]);
  var gap = sub(x, y);
  var sign2 = sub(one3, mul2(two, cmp(2, x, y)));
  addOrder(R, "Relative error", "|X \u2212 Y| / (X + Y)", "Produce the normalized absolute difference between positive rational inputs.", "X,Y > 0. Both orderings and equality occur.", "The sign of the difference depends on a comparison.", "Multiply X\u2212Y by 1\u22122\xB7[X<Y]. Divide by X+Y.", positive, positive, [div(mul2(gap, sign2), add2(x, y))]);
  addOrder(R, "Projective ratio", "(X + Y) / (X \u2212 Y)", "Produce the signed projective ratio, without losing the sign when X < Y.", "Positive distinct inputs.", "Use both ports of the noncommutative operations carefully.", "Split X and Y; feed Add and Subtract, then Divide in that order.", positive, positive, [div(add2(x, y), sub(x, y))], void 0, void 0, (a2, b2) => !eq(a2, b2));
  addOrder(R, "Reciprocal secant", "Secant slope of t \u21A6 1/t", "Return the slope between two points on the reciprocal curve.", "Positive distinct rational inputs.", "Simplify the divided difference before building.", "The slope simplifies to \u22121/(XY). Multiply, invert, multiply by \u22121.", positive, positive, [div(sub(inv2(y), inv2(x)), sub(y, x))], void 0, [mul2(minusOne, inv2(mul2(x, y)))], (a2, b2) => !eq(a2, b2));
  addOrder(C, "Unit direction", "X / |X|", "Normalize each nonzero complex input exactly to the unit circle.", "Gaussian integers X \u2260 0, including all quadrants.", "Keep the direction and remove only the magnitude.", "Split X. Feed one branch into Modulus, then Divide X by |X|.", nonzero, void 0, [div(x, f("abs", x))]);
  var herm = mul2(conj(x), y);
  addOrder(C, "Oriented frame", "D1: Re(X\u0304Y) \xB7 D2: Im(X\u0304Y)", "Send the scalar product and signed oriented area of two planar vectors.", "Both X and Y are Gaussian integers.", "The real and imaginary parts of one Hermitian product encode the two quantities.", "Conjugate X, multiply by Y, split and extract Real part and Imaginary.", gaussian, gaussian, [re(herm), im(herm)], ["Dot product", "Signed area"]);
  addOrder(C, "Line mirror", "Y X\u0304 / Y\u0304", "Reflect the point X across the line through 0 with direction Y.", "X arbitrary Gaussian integer; Y \u2260 0.", "Rotate to the real axis, conjugate, rotate back.", "Multiply Y by Conjugate(X), divide by Conjugate(Y).", gaussian, nonzero, [div(mul2(y, conj(x)), conj(y))]);
  var projection = div(mul2(y, re(mul2(x, conj(y)))), re(mul2(y, conj(y))));
  addOrder(C, "Orthogonal decomposition", "D1: proj_Y(X) \xB7 D2: X \u2212 proj_Y(X)", "Resolve X into the component parallel to Y and the perpendicular remainder.", "X arbitrary; Y is nonzero.", "The scalar projection coefficient is Re(XY\u0304)/|Y|\xB2.", "Build Y\u0304; compute Re(XY\u0304) and Re(YY\u0304). Multiply their ratio by Y; split and subtract from X.", gaussian, nonzero, [projection, sub(x, projection)], ["Parallel", "Perpendicular"]);
  addOrder(C, "Cayley gate", "(X \u2212 i) / (X + i)", "Transform the complex plane by a M\xF6bius map; every real input lands on the unit circle.", "Gaussian integer X, excluding \u2212i.", "Build the two translations in parallel.", "Split X and i; subtract in one branch, add in the other. Divide.", gaussian, void 0, [div(sub(x, i), add2(x, i))], void 0, void 0, (a2) => !eq(a2, vec("c", 0, -1)));
  addOrder(C, "Cubic trace", "X\xB3 + X\u0304\xB3", "Produce the real cubic trace of each complex input.", "All Gaussian integers in the bank.", "Conjugation commutes with powers.", "Cube X, extract the real part, multiply it by 2.", gaussian, void 0, [add2(f("cube", x), f("cube", conj(x)))], void 0, [mul2(two, re(f("cube", x)))]);
  addOrder(C, "Gram area", "Squared parallelogram area", "Return the squared area of the parallelogram spanned by X and Y.", "Both inputs are Gaussian integers; collinear and zero cases occur.", "The two components of XY\u0304 satisfy a Pythagorean identity.", "Conjugate one input, multiply, extract the imaginary part, square it.", gaussian, gaussian, [sub(mul2(re(mul2(x, conj(x))), re(mul2(y, conj(y)))), sq(re(mul2(x, conj(y)))))], void 0, [sq(im(herm))]);
  addOrder(C, "Circle inversion", "4X / |X|\xB2", "Invert X in the circle of radius 2.", "X is a nonzero Gaussian integer.", "Use X\xB7X\u0304 = |X|\xB2.", "Conjugate X, invert, multiply by 4.", nonzero, void 0, [div(mul2(c4, x), re(mul2(x, conj(x))))], void 0, [mul2(c4, inv2(conj(x)))]);
  addOrder(P, "Wronskian", "P Q\u2032 \u2212 P\u2032 Q", "Compute the Wronskian of the polynomial inputs P and Q.", "Blue X supplies P, blue Y supplies Q. Both are of degree at most 3.", "Differentiate each input only once.", "Split P and Q. Build P\xB7Q\u2032 and P\u2032\xB7Q using Derivative and Multiply; subtract.", polys, polys, [sub(mul2(x, diff(y)), mul2(diff(x), y))]);
  addOrder(P, "Taylor remainder", "P(t) \u2212 P(0) \u2212 tP\u2032(0)", "Remove the constant and linear terms from P. The result vanishes to order two at zero.", "Blue X supplies P; the raw X source is the formal variable t.", "Evaluate P and its derivative at zero.", "Build zero as 1\u22121. Use Compose to evaluate P and P\u2032 at zero; multiply P\u2032(0) by the raw variable and subtract both terms.", polys, void 0, [sub(sub(x, comp(x, c0)), mul2(t, comp(diff(x), c0)))]);
  var reflected = comp(x, mul2(minusOne, t));
  addOrder(P, "Parity decomposition", "D1: even part \xB7 D2: odd part", "Split P into its even and odd polynomials.", "Blue X supplies P; the raw X source is the indeterminate t.", "Reflect the argument.", "Compose P with \u2212t. Send (P(t)+P(\u2212t))/2 to D1, (P(t)\u2212P(\u2212t))/2 to D2.", polys, void 0, [div(add2(x, reflected), two), div(sub(x, reflected), two)], ["Even part", "Odd part"]);
  addOrder(P, "Centred difference", "[P(t+1) \u2212 P(t\u22121)] / 2", "Calculate the centred finite difference as a polynomial, not a sampled number.", "P has degree at most 3.", "Build two shifted copies using Compose.", "Compose P with t+1 and t\u22121. Subtract, divide by 2.", polys, void 0, [div(sub(comp(x, add2(t, one3)), comp(x, sub(t, one3))), two)]);
  var derivative = diff(x);
  addOrder(P, "Discriminant identity", "P\u2032\xB2 \u2212 2PP\u2033", "For a quadratic polynomial P(t)=at\xB2+bt+c, return b\xB2\u22124ac as a constant.", "All supplied P have degree exactly 2.", "The t-dependent terms cancel identically.", "Split P and P\u2032; square P\u2032; differentiate P\u2032 and multiply by 2P. Subtract.", quadratic, void 0, [sub(sq(derivative), mul2(two, mul2(x, diff(derivative))))], void 0, void 0, void 0, (a2) => {
    const [c6, b2, k] = a2.v;
    return [op("sub", op("sq", { k: "n", v: [b2] }), op("mul", num(4), op("mul", { k: "n", v: [k] }, { k: "n", v: [c6] })))];
  });
  addOrder(P, "Composition commutator", "P \u2218 Q \u2212 Q \u2218 P", "Compose the two input polynomials in both possible orders and send their difference.", "P and Q both have degree at most 3.", "Composition need not be commutative.", "Split both inputs into two Compose machines with reversed A/B ports; subtract.", polys, polys, [sub(comp(x, y), comp(y, x))]);
  addOrder(P, "Double-root detector", "P(a)=0 and P\u2032(a)=0", "Send 1 if a is a root of multiplicity at least two (the zero polynomial qualifies); otherwise 0.", "Blue X supplies P; blue Y supplies the point a\u2208{\u22122,\u22121,0,1,2}.", "Test the value and derivative at a.", "Compose P and P\u2032 with a. Test each against zero, multiply the two Boolean results.", polys, points2, [mul2(f("test", comp(x, y), c0), f("test", comp(diff(x), y), c0))]);
  addOrder(P, "Tangent forge", "P(a) + P\u2032(a)(t\u2212a)", "Produce the full affine tangent polynomial at a.", "Blue X supplies P, blue Y a rational point; raw X is t.", "The tangent has slope P\u2032(a) and passes through (a,P(a)).", "Evaluate P and P\u2032 at a using Compose. Multiply the slope by t\u2212a and add P(a).", polys, points2, [add2(comp(x, y), mul2(comp(diff(x), y), sub(t, y)))]);
  addOrder(M2, "Adjugate press", "adj(A)", "Produce the adjugate even for singular matrices.", "Blue X supplies a 2\xD72 matrix A, including singular matrices.", "For a 2\xD72 matrix, use its trace rather than its inverse.", "Split A; compute Trace and subtract the original matrix from the scalar multiple of I. In this game scalar addition/subtraction with matrices uses I.", mats, void 0, [sub(tr(x), x)], void 0, void 0, void 0, (a2) => [vecAdj(a2)]);
  function vecAdj(a2) {
    const [w2, b2, c6, d] = a2.v;
    return { k: "m", v: [d, [-b2[0], b2[1]], [-c6[0], c6[1]], w2] };
  }
  addOrder(M2, "Commutator press", "AB \u2212 BA", "Produce the matrix commutator. Commuting and noncommuting input pairs both occur.", "Blue X,Y supply 2\xD72 matrices A,B.", "Matrix multiplication is not commutative.", "Split A and B. Build AB and BA using two Multiply machines with opposite input order; subtract.", smallMatrices, smallMatrices, [sub(mul2(x, y), mul2(y, x))]);
  var xt = trans(x);
  addOrder(M2, "Symmetry separator", "D1: (A+A\u1D40)/2 \xB7 D2: (A\u2212A\u1D40)/2", "Split every matrix into symmetric and skew-symmetric parts.", "A is an arbitrary matrix in the bank.", "Transpose once, share both A and A\u1D40.", "Use Add and Subtract with A,A\u1D40. Divide both outputs by 2.", mats, void 0, [div(add2(x, xt), two), div(sub(x, xt), two)], ["Symmetric", "Skew-symmetric"]);
  addOrder(M2, "Spectral discriminant", "Discriminant of \u03C7_A", "Determine the discriminant of the characteristic polynomial exactly.", "A includes matrices with real, repeated and complex eigenvalues.", "Use the coefficients of the characteristic polynomial.", "Square Trace; multiply Determinant by 4; subtract.", mats, void 0, [sub(sq(tr(x)), mul2(c4, det(x)))]);
  addOrder(M2, "Change of basis", "B\u207B\xB9AB", "Express A in the basis encoded by B.", "A arbitrary; B invertible.", "Respect the order of the three factors.", "Split B, invert one branch. Multiply B\u207B\xB9 by A, then multiply on the right by B.", smallMatrices, smallInvertible, [mul2(mul2(inv2(y), x), y)]);
  var gram = mul2(x, xt);
  addOrder(M2, "Projector forge", "Orthogonal projector onto im(A)", "Produce the orthogonal projector onto the image of a nonzero rank-one matrix.", "Every A has rank exactly 1.", "AA\u1D40 has one nonzero eigenvalue; its trace normalizes it.", "Multiply A by its transpose, split the result, compute Trace, divide the matrix by that scalar.", rankOne, void 0, [div(gram, tr(gram))]);
  addOrder(M2, "Frobenius gauge", "Frobenius inner product", "Return the exact Frobenius inner product of two matrices, including negative values.", "Blue X,Y supply 2\xD72 matrices.", "Apply the trace to an ordered product.", "Transpose A, multiply by B, take Trace.", smallMatrices, smallMatrices, [tr(mul2(xt, y))]);
  addOrder(M2, "Matrix Cayley map", "(A\u2212I)(A+I)\u207B\xB9", "Apply the rational Cayley transform to every admissible matrix.", "A+I is invertible, though A itself need not be.", "The two shifted matrices share A and I.", "Split A and I. Build A\u2212I and A+I; invert the sum and multiply in the displayed order.", cayley, void 0, [mul2(sub(x, identity), inv2(add2(x, identity)))]);
  var objectReferences = specs.map((s2) => s2.reference ?? s2.target);
  var objectTasks = specs.map((s2, index) => {
    const banks = s2.ys ? [s2.xs, s2.ys] : [s2.xs];
    const domain3 = s2.xs.flatMap((a2, u2) => (s2.ys ?? [num(0)]).map((b2, v2) => ({ a: a2, b: b2, u: u2, v: v2 }))).filter(({ a: a2, b: b2 }) => s2.admit?.(a2, b2) ?? true).map(({ u: u2, v: v2 }) => [u2, v2]);
    if (domain3.length < 10) throw Error("Insufficient object cases: " + s2.name);
    return {
      name: s2.name,
      goal: s2.goal,
      brief: s2.brief,
      range: s2.range + " \xB7 " + domain3.length + " admissible " + (s2.ys ? "pairs" : "values") + ".",
      lead: s2.lead,
      hint: s2.hint,
      outputs: s2.outputs ?? ["Result"],
      par: objectPars[index] ?? 99,
      pair: !!s2.ys,
      domain: domain3,
      object: { d: s2.d, banks, expected: s2.expected ?? ((a2, b2) => s2.target.map((w2) => ev(w2, a2, b2))) },
      evaluate: () => {
        throw Error("Object task requires object evaluation");
      }
    };
  });

  // src/inputs.ts
  function gcd2(a2, b2) {
    while (b2) [a2, b2] = [b2, a2 % b2];
    return a2;
  }
  var tasks = [
    {
      name: "Last digit",
      goal: "Units digit of X",
      par: 6,
      hint: "Build 10 from two threes and a one. Feed X into A and 10 into B of a Remainder machine.",
      outputs: ["Units digit"],
      evaluate: (x2) => [x2 % 10]
    },
    {
      name: "Odd or even",
      goal: "Even \u2192 0 \xB7 Odd \u2192 1",
      par: 2,
      hint: "What remains after grouping X into pairs?",
      fixed: [0, 1, 2, 7, 10, 19, 32, 55, 98, 101],
      outputs: ["Parity"],
      evaluate: (x2) => [x2 % 2]
    },
    {
      name: "Full crates",
      goal: "Full groups of 3 in X",
      par: 2,
      hint: "Only complete crates count. Use Quotient with a constant divisor.",
      fixed: [1, 2, 3, 4, 8, 9, 10, 26, 27, 100],
      outputs: ["Full crates"],
      evaluate: (x2) => [Math.floor(x2 / 3)]
    },
    {
      name: "Second dial",
      goal: "Tens digit of X",
      par: 9,
      hint: "Remove the units first. A splitter lets you use the same 10 twice.",
      outputs: ["Tens digit"],
      evaluate: (x2) => [Math.floor(x2 / 10) % 10]
    },
    {
      name: "Paired freight",
      goal: "X + Y",
      par: 1,
      pair: true,
      hint: "Route each blue input to a different side of one Add machine.",
      outputs: ["Total"],
      evaluate: (x2, y2) => [x2 + y2]
    },
    {
      name: "Squared gap",
      goal: "(X \u2212 Y)\xB2",
      par: 3,
      pair: true,
      hint: "Split the difference into two identical streams and multiply them together.",
      outputs: ["Squared gap"],
      evaluate: (x2, y2) => [(x2 - y2) ** 2]
    },
    {
      name: "Round trip",
      goal: "X mod Y,  Y > 0",
      par: 1,
      pair: true,
      signed: true,
      hint: "X may be negative. The Euclidean remainder stays between 0 and Y \u2212 1.",
      outputs: ["Remainder"],
      evaluate: (x2, y2) => [(x2 % y2 + y2) % y2]
    },
    {
      name: "Last shipment",
      goal: "Crates for X items, Y per crate",
      par: 5,
      pair: true,
      hint: "A partial crate still counts. For X > 0, set one item aside and count the full crates in the rest, then add one.",
      outputs: ["Crates needed"],
      evaluate: (x2, y2) => [Math.ceil(x2 / y2)]
    },
    {
      name: "Binary pair",
      goal: "Bit 0 \u2192 1, bit 1 \u2192 2",
      par: 7,
      hint: "Split X. Use the parity of X for depot 1 and the parity of its quotient by 2 for depot 2.",
      outputs: ["Units bit", "Twos bit"],
      evaluate: (x2) => [x2 % 2, Math.floor(x2 / 2) % 2]
    },
    {
      name: "Decimal pair",
      goal: "Tens \u2192 1, units \u2192 2",
      par: 12,
      hint: "Split X before removing digits. The tens digit is the last digit of the quotient by 10.",
      outputs: ["Tens digit", "Units digit"],
      evaluate: (x2) => [Math.floor(x2 / 10) % 10, x2 % 10]
    },
    {
      name: "Timekeeper",
      goal: "Hours \u2192 1, minutes \u2192 2",
      par: 13,
      hint: "Build 60 as 6 \xD7 10. Share both X and 60 between Quotient and Remainder.",
      outputs: ["Whole hours in X minutes", "Remaining minutes"],
      evaluate: (x2) => [Math.floor(x2 / 60), x2 % 60]
    },
    {
      name: "Euclidean works",
      goal: "X \xF7 Y \xB7 q \u2192 1, r \u2192 2",
      par: 4,
      pair: true,
      signed: true,
      hint: "Split both inputs. Connect X to A and Y to B on both machines. Route a belt around the outside to avoid crossing.",
      outputs: ["Euclidean quotient", "Remainder"],
      evaluate: (x2, y2) => [Math.floor(x2 / y2), (x2 % y2 + y2) % y2]
    },
    {
      name: "Euclid\u2019s workshop",
      goal: "GCD of X and Y",
      par: 29,
      pair: true,
      euclid: true,
      hint: "1 \u2264 Y \u2264 X \u2264 12. Start with (a,b) = (Y, X mod Y). For each next stage, build d = b + a \xD7 Tester(b, 0). Make zero with 1 \u2212 1. Send (d, a mod d) to the next stage. Two such stages and one final d suffice. When b is zero, d keeps the answer safe.",
      outputs: ["Greatest common divisor"],
      evaluate: (x2, y2) => [gcd2(x2, y2)]
    },
    ...advanced,
    ...additions
  ];
  tasks.forEach((task3, i2) => {
    task3.par = budgets.lab[i2];
  });
  var batchLength = (task3) => task3.batchSize ?? (task3.routing ? task3.routing.period * 4 : task3.box ? task3.history ? 24 : task3.domain.length : 10);
  var inputMission = (task3) => ({
    name: task3.name,
    goal: task3.goal,
    par: task3.par,
    hint: task3.hint,
    d: task3.object?.d ?? 0,
    count: batchLength(task3),
    task: task3,
    test: () => false
  });
  var inputOrders = [...tasks, ...objectTasks].map(inputMission);
  var routingOrders = routingTasks.map(inputMission);
  var congruenceOrders = congruenceTasks.map(inputMission);
  var isFixed = (c6) => c6.id === "feed" || c6.id === "hub";
  function terminals(task3) {
    const count = task3.pair ? 2 : 1;
    return [
      ...Array.from({ length: count }, (_, lane2) => ({
        id: "feed",
        dir: 0,
        x: -5,
        y: count === 1 ? 0 : lane2 ? 2 : -2,
        lane: lane2,
        res: lane2 ? "Y" : "X"
      })),
      ...task3.outputs.map((_, lane2) => ({
        id: "hub",
        dir: 0,
        x: 5,
        y: task3.outputs.length === 1 ? 0 : (2 * lane2 - task3.outputs.length + 1) * 2,
        lane: lane2
      }))
    ];
  }
  var asValue = (v2) => typeof v2 === "number" ? num(v2) : v2;
  var batchValue = (v2) => str(asValue(v2));
  var Batch = class {
    constructor(task3, seed, scenario) {
      this.task = task3;
      const roll = (max) => {
        seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
        return Math.floor(seed / 4294967296 * max);
      };
      this.next = task3.outputs.map(() => 0);
      this.emitted = Array(task3.pair ? 2 : 1).fill(0);
      if (scenario) {
        const history3 = [];
        this.rows = scenario.map(([x2, y2]) => {
          const input = task3.pair ? [x2, y2] : [x2];
          history3.push({ input });
          return this.makeRow(input, history3);
        });
        this.skipInactive();
        return;
      }
      const history2 = [];
      const drawn = /* @__PURE__ */ new Set();
      const groups = /* @__PURE__ */ new Map();
      if (task3.dispatch) for (const p4 of task3.domain) {
        const lane2 = task3.dispatch(p4[0], p4[1]);
        const list = groups.get(lane2) ?? [];
        list.push(p4);
        groups.set(lane2, list);
      }
      const classes = [...groups.values()];
      const hidden = task3.box && !task3.history ? task3.domain.slice() : void 0;
      if (hidden)
        for (let i2 = hidden.length - 1; i2 > 0; i2--) {
          const j = roll(i2 + 1);
          [hidden[i2], hidden[j]] = [hidden[j], hidden[i2]];
        }
      this.rows = Array.from({ length: hidden?.length ?? batchLength(task3) }, (_, i2) => {
        let x2 = task3.fixed?.[i2] ?? (task3.signed && i2 % 2 === 0 ? -(1 + roll(999)) : task3.pair ? 1 + roll(999) : roll(1e3));
        let y2 = task3.pair ? 2 + roll(38) : 0;
        if (task3.euclid) {
          [x2, y2] = [
            [8, 5],
            [12, 4],
            [9, 9],
            [10, 6]
          ][i2] ?? [1 + roll(12), 1 + roll(12)];
          if (x2 < y2) [x2, y2] = [y2, x2];
        }
        if (task3.domain) {
          let pick = hidden?.[i2] ?? task3.cases?.[i2];
          if (!pick && classes.length) {
            const options = classes[i2 % classes.length].filter((p4) => !drawn.has(p4.join(",")));
            if (options.length) pick = options[roll(options.length)];
          }
          if (!pick) {
            let index = roll(task3.domain.length);
            while (!task3.history && drawn.has(task3.domain[index].join(",")))
              index = (index + 1) % task3.domain.length;
            pick = task3.domain[index];
          }
          [x2, y2] = pick;
          drawn.add(pick.join(","));
        }
        const input = task3.pair ? [x2, y2] : [x2];
        history2.push({ input });
        return this.makeRow(input, history2);
      });
      this.skipInactive();
    }
    rows;
    tags = /* @__PURE__ */ new WeakMap();
    failure;
    next;
    emitted;
    delivered = 0;
    active(row, lane2) {
      const t3 = this.task;
      if (t3.dispatch) {
        const [x2, y2 = 0] = this.rows[row].input;
        return t3.dispatch(x2, y2) === lane2;
      }
      return t3.routing?.active(row, lane2) ?? true;
    }
    skipInactive() {
      if (this.task.routing || this.task.dispatch) for (let lane2 = 0; lane2 < this.next.length; lane2++) while (this.next[lane2] < this.rows.length && !this.active(this.next[lane2], lane2)) this.next[lane2]++;
    }
    get processed() {
      const n4 = Math.min(...this.next, ...this.task.dispatch ? this.emitted : []);
      return this.task.routing ? Math.floor(n4 / this.task.routing.period) * this.task.routing.period : n4;
    }
    get shipments() {
      return this.delivered;
    }
    makeRow(input, history2) {
      const spec2 = this.task.object;
      if (!spec2) return { input, expected: this.task.evaluate(input[0], input[1] ?? 0, history2), actual: [] };
      const objects = input.map((index, lane2) => spec2.banks[lane2][index]);
      return { input, objects, expected: spec2.expected(objects[0], objects[1] ?? num(0)), actual: [] };
    }
    get inputProgress() {
      return Math.min(...this.emitted);
    }
    get complete() {
      return this.next.every((n4) => n4 === this.rows.length) && (!this.task.dispatch || this.inputProgress === this.rows.length);
    }
    restoreComplete() {
      this.next.fill(this.rows.length);
      this.emitted.fill(this.rows.length);
      this.delivered = this.rows.reduce((n4, _, row) => n4 + this.task.outputs.filter((_2, lane2) => this.active(row, lane2)).length, 0);
    }
    emit(lane2, row) {
      const r3 = this.rows[row];
      this.emitted[lane2] = Math.max(this.emitted[lane2], row + 1);
      const v2 = r3.objects ? { ...r3.objects[lane2] } : num(r3.input[lane2]);
      this.tags.set(v2, { row, mask: 1 << lane2, ...this.task.routing ? { origins: [row] } : {} });
      return v2;
    }
    // An untagged constant may join any row. Preserve provenance across belts and splitters.
    trace(v2, args) {
      const tags = args.map((x2) => this.tags.get(x2)).filter((t3) => !!t3);
      if (!tags.length) return v2;
      const row = tags.every((t3) => t3.row === tags[0].row) ? tags[0].row : -1;
      const result = { ...v2 };
      const origins = this.task.routing ? [...new Set(tags.flatMap((t3) => t3.origins ?? [t3.row]))].sort((a2, b2) => a2 - b2) : void 0;
      this.tags.set(result, { row, mask: tags.reduce((m3, t3) => m3 | t3.mask, 0), ...origins ? { origins } : {} });
      return result;
    }
    receive(lane2, v2) {
      const tag = this.tags.get(v2);
      if (this.task.dispatch && tag && tag.row >= 0 && tag.row < this.rows.length && !this.active(tag.row, lane2)) {
        const [x2, y2 = 0] = this.rows[tag.row].input, correct = this.task.dispatch(x2, y2);
        this.failure = { lane: lane2, row: tag.row, reason: correct < 0 ? "This input must be discarded." : "Wrong destination. Send this input to D" + (correct + 1) + ".", actual: str(v2) };
        return false;
      }
      if (this.next[lane2] >= this.rows.length) {
        this.failure = { lane: lane2, row: this.rows.length - 1, reason: "Extra shipment after the final row.", actual: str(v2) };
        return false;
      }
      const row = this.next[lane2], entry3 = this.rows[row];
      entry3.actual[lane2] = str(v2);
      if (this.task.object) (entry3.received ??= [])[lane2] = v2;
      const reason = !tag ? "Connect the blue input." : (this.task.routing ? JSON.stringify(tag.origins) !== JSON.stringify(this.task.routing.origins(row, lane2)) : tag.row !== row) ? this.task.routing ? "Wrong input positions or block." : "Input rows out of order." : tag.mask !== (this.task.pair ? 3 : 1) ? "Use both X and Y." : !eq(v2, asValue(entry3.expected[lane2])) ? "Wrong value." : "";
      if (reason) this.failure = { lane: lane2, row, reason };
      else {
        this.next[lane2]++;
        this.delivered++;
        this.skipInactive();
      }
      return !reason;
    }
  };

  // src/quality-pars.ts
  var qualityPars = { "c168": 7, "c169": 7, "c170": 6, "c171": 9, "c172": 10, "c173": 11, "c174": 9, "c175": 7, "c176": 8, "c177": 8, "c178": 7, "c179": 9, "c180": 11, "c181": 9, "c182": 10, "c183": 18, "c200": 11, "c201": 9, "c202": 20, "c203": 5, "c204": 19, "c205": 11, "c206": 16, "c207": 22, "c208": 8, "c209": 13, "c210": 12, "c211": 13, "c212": 26, "c213": 12, "c214": 19, "c215": 10, "d0:0": 13, "d0:1": 26, "d0:2": 16, "d0:3": 18, "d0:4": 11, "d0:5": 23, "d0:6": 14, "d0:7": 17, "d1:0": 15, "d1:1": 24, "d1:2": 10, "d1:3": 12, "d1:4": 11, "d1:5": 38, "d1:6": 15, "d1:7": 26, "d2:0": 7, "d2:1": 20, "d2:2": 14, "d2:3": 9, "d2:4": 16, "d2:5": 15, "d2:6": 9, "d2:7": 21, "d3:0": 11, "d3:1": 24, "d3:2": 14, "d3:3": 22, "d3:4": 22, "d3:5": 30, "d3:6": 17, "d3:7": 28, "d4:0": 18, "d4:1": 27, "d4:2": 11, "d4:3": 15, "d4:4": 16, "d4:5": 41, "d4:6": 11, "d4:7": 21, "d5:0": 8, "d5:1": 7, "d5:2": 7, "d5:3": 13, "d5:4": 10, "d5:5": 9, "d5:6": 8, "d5:7": 17, "d6:0": 18, "d6:1": 13, "d6:2": 9, "d6:3": 24, "d6:4": 13, "d6:5": 19, "d6:6": 10, "d6:7": 27 };

  // src/quality-contracts.ts
  var s = (label2, recipe, lead, goal2) => [label2, recipe, lead, goal2];
  var job = (name2, ...shipments) => ({ name: name2, shipments });
  var rule = (name2, goal2, recipe, lead, test, other) => ({ name: name2, rule: { goal: goal2, recipe, lead, test, other } });
  var v = (recipe) => reference(recipe)[0];
  var n = (x2) => x2 < 0 ? "1 1 sub " + n(-x2) + " sub" : x2 === 0 ? "1 1 sub" : x2 <= 3 ? String(x2) : x2 % 3 ? n(Math.floor(x2 / 3)) + " 3 mul " + n(x2 % 3) + " add" : n(x2 / 3) + " 3 mul";
  var B2 = (a2, b2, id2) => a2 + " " + b2 + " " + id2;
  var plus2 = (a2, b2) => B2(a2, b2, "add");
  var minus2 = (a2, b2) => B2(a2, b2, "sub");
  var times2 = (a2, b2) => B2(a2, b2, "mul");
  var div2 = (a2, b2) => B2(a2, b2, "div");
  var sq2 = (a2) => a2 + " sq";
  var cube = (a2) => a2 + " cube";
  var inv3 = (a2) => a2 + " inv";
  var D = (a2) => a2 + " diff";
  var J = (a2) => a2 + " integrate";
  var frac = (a2, b2) => div2(n(a2), n(b2));
  var z = (a2, b2) => plus2(n(a2), times2(n(b2), "i"));
  var shift = (a2) => minus2("X", n(a2));
  var E = (k) => times2(n(k), "X") + " exp";
  var shear = (a2, upper = true) => plus2("I", times2(n(a2), upper ? "E12" : "E21"));
  var M3 = (a2, b2, c6, d) => n(a2) + " " + n(b2) + " row " + n(c6) + " " + n(d) + " row mat";
  var int = (x2) => x2.k === "n" && x2.v[0][1] === 1n;
  var positive2 = (x2) => int(x2) && x2.v[0][0] > 0n;
  var cmp2 = (x2, y2) => x2.k === "n" && y2.k === "n" && x2.v[0][0] * y2.v[0][1] < y2.v[0][0] * x2.v[0][1];
  var coeff = (x2, i2, a2, b2 = 1) => !!x2.v[i2] && x2.v[i2][0] * BigInt(b2) === BigInt(a2) * x2.v[i2][1];
  var at = (x2, k) => op("comp", x2, num(k));
  var deg = (x2, k) => x2.k === "p" && x2.v.length === k + 1;
  var rank1 = (x2) => x2.k === "m" && !zero(x2) && zero(op("det", x2));
  var subtract = (a2, b2) => op("sub", a2, b2);
  var f0 = (x2) => op("origin", x2);
  var deriv = (x2) => op("diff", x2);
  var ode = (a2, b2, rhs, y0, y1) => (x2) => x2.k === "f" && eq(f0(x2), num(y0)) && eq(f0(deriv(x2)), num(y1)) && eq(add(add(deriv(deriv(x2)), mul(num(a2), deriv(x2))), mul(num(b2), x2)), v(rhs));
  var first = (k, rhs, y0) => (x2) => x2.k === "f" && eq(f0(x2), num(y0)) && eq(subtract(deriv(x2), mul(num(k), x2)), v(rhs));
  var pairSumProduct = (a2, b2, kind, integer3 = false) => {
    const S4 = add(v(a2), v(b2)), P6 = mul(v(a2), v(b2));
    return { goal: "A + B = " + str(S4) + "; AB = " + str(P6) + (integer3 ? "; A,B positive integers" : ""), test: (x2, y2) => x2.k === kind && y2.k === kind && (!integer3 || positive2(x2) && positive2(y2)) && eq(add(x2, y2), S4) && eq(mul(x2, y2), P6) };
  };
  var coupled = (name2, a2, b2, kind, lead, integer3 = false) => {
    const p4 = pairSumProduct(a2, b2, kind, integer3);
    return rule(name2, p4.goal, a2, lead, p4.test, b2);
  };
  var seq2 = "1 sum";
  var rec = "2 1 rec";
  var fib = "1 1 rec";
  var alt = "1 2 sub prod";
  var S = (a2) => a2 + " sum";
  var P2 = (a2) => a2 + " prod";
  var delta = (a2) => a2 + " delta";
  var q2 = plus2(sq2(seq2), times2("2", seq2));
  var r = plus2(rec, seq2);
  var F = times2(plus2("X", "1"), E(2));
  var G = times2(sq2("X"), E(-1));
  var H = plus2(E(2), E(-1));
  var L = times2(plus2(sq2("X"), "1"), E(1));
  var seqOrder = [
    job("Triangular packing", s("Triangular stream", S(seq2), "One counter can supply the triangular and square streams.", "1, 3, 6, 10, \u2026"), s("Square stream", sq2(seq2), "Square the same counting stream."), s("Tetrahedral stream", S(S(seq2)), "Accumulate the triangular output once more.")),
    job("Binomial tower", s("Cube sequence", cube(seq2), "Use a common counter for both the cube and its increments."), s("First differences", delta(cube(seq2)), "Take differences of consecutive cubes."), s("Second differences", delta(delta(cube(seq2))), "Differentiate the previous stream once more.")),
    job("Pell transmission", s("Pell terms", rec, "Identify the second-order recurrence from the first terms."), s("Pell partial sums", S(rec), "Branch before accumulating."), s("Pell increments", delta(rec), "Use one recurrence to feed the original and the difference unit.")),
    job("Factorial gearbox", s("Factorial", P2(seq2), "Keep a monotonically increasing multiplicative input."), s("Rising factorial", P2(plus2(seq2, "1")), "Shift the factor stream by one before taking products."), s("Factorial squares", sq2(P2(seq2)), "The first exported product can supply the squared stream.")),
    job("Signed accumulator", s("Alternating squares", times2(sq2(seq2), alt), "Multiply a quadratic stream by powers of \u22121."), s("Cumulative alternating squares", S(times2(sq2(seq2), alt)), "Accumulate the signed values, not the magnitudes.")),
    job("Finite-difference recovery", s("Quadratic signal", q2, "A single counter provides both n\xB2 and 2n."), s("Linear increments", delta(q2), "The differences of the quadratic signal are linear."), s("Cumulative increments", S(delta(q2)), "A running sum recovers a translated copy of the original stream.")),
    job("Geometric bridge", s("Amplified clock", plus2(P2("2"), P2("3")), "Two product accumulators provide two exponential signals."), s("Interference clock", minus2(P2("3"), P2("2")), "Reverse the sign of one combination."), s("Compound clock", times2(P2("2"), P2("3")), "The product is itself a geometric progression.")),
    job("Harmonic moment", s("Harmonic sum", S(inv3(seq2)), "Generate consecutive reciprocals before summing."), s("Second moment", S(sq2(inv3(seq2))), "Square the reciprocal stream before accumulating."), s("Harmonic increment", inv3(seq2), "The same rational stream is exported directly.")),
    job("Coupled recurrence", s("Fibonacci signal", fib, "The recurrence machine begins at 0,1."), s("Offset signal", plus2(fib, seq2), "Combine the nth terms of both streams, starting with n=1."), s("Difference of offset", delta(plus2(fib, seq2)), "Take forward differences only after the two streams have combined.")),
    job("Complex oscillator", s("Rotating amplitude", times2(seq2, P2("i")), "Use powers of i and a separate counting stream."), s("Real channel", times2(seq2, P2("i")) + " re", "Split the complex result; the real channel has alternating zeros."), s("Imaginary channel", times2(seq2, P2("i")) + " im", "Extract the imaginary coefficient of the same signal.")),
    job("Gaussian growth", s("Gaussian signal", P2(plus2("1", "i")), "The modulus grows, while the phase advances by \u03C0/4."), s("Energy", P2(plus2("1", "i")) + " abs sq", "Squared modulus is an integer geometric sequence."), s("Conjugate signal", P2(plus2("1", "i")) + " conj", "Conjugate each original value.")),
    job("Polynomial inventory", s("Polynomial powers", P2(shift(-2)), "Keep multiplying by the same shifted linear factor."), s("Slopes", D(P2(shift(-2))), "Differentiate each polynomial object, not the sequence index."), s("Finite differences", delta(P2(shift(-2))), "The other branch subtracts consecutive polynomial objects.")),
    job("Noncommuting clock", s("Forward clock", P2(plus2("I", "E12")), "A unipotent matrix gives linear growth in its upper entry."), s("Reverse clock", P2(plus2("I", "E21")), "The lower shear is the transpose of the upper shear."), s("Ordered assembly", times2(P2(plus2("I", "E12")), P2(plus2("I", "E21"))), "The two ordered streams must combine at matching indices.")),
    job("Matrix recurrence", s("Fibonacci power", P2(plus2(plus2("E12", "E21"), "E22")), "A fixed matrix generates Fibonacci entries."), s("Trace clock", P2(plus2(plus2("E12", "E21"), "E22")) + " tr", "Trace gives the Lucas sequence with the corresponding offset."), s("Determinant clock", P2(plus2(plus2("E12", "E21"), "E22")) + " det", "The determinant alternates. A cheaper independent sequence may suffice.")),
    job("Cauchy sequence", s("Mixed recurrence", r, "Construct a linear drift and an independent recurrence."), s("Running sum", S(r), "A common intermediate supplies the accumulating branch."), s("Second difference", delta(delta(r)), "Two finite differences remove the linear drift.")),
    job("Clockworks dispatch", s("Integer clock", plus2(S(sq2(seq2)), P2("2")), "Join a sum of squares with a geometric clock."), s("Rational clock", div2(seq2, plus2(seq2, "1")), "Pair n and n+1 without losing their first terms."), s("Polynomial clock", times2(seq2, P2("X")), "Scale each monomial by its degree."), s("Complex clock", times2(seq2, P2("i")), "Reuse the counter with a periodic signal."))
  ];
  var funcOrder = [
    job("Response and slope", s("Response", F, "Build one exponential polynomial."), s("First derivative", D(F), "Reuse the response before differentiation."), s("Integral from zero", J(F), "A definite primitive is a different branch of the same function.")),
    rule("Driven initial value", "f\u2032 \u2212 3f = 2Xe\xB3\u02E3; f(0)=1", times2(plus2(sq2("X"), "1"), E(3)), "Remove the integrating factor e\xB3\u02E3; the residual is a polynomial derivative.", first(3, times2(times2("2", "X"), E(3)), 1)),
    job("Time-reversal symmetry", s("Even component", div2(plus2(L, B2(L, times2(n(-1), "X"), "comp")), "2"), "Reflect the same function in the origin, then average."), s("Odd component", div2(minus2(L, B2(L, times2(n(-1), "X"), "comp")), "2"), "Subtract instead of adding."), s("Original response", L, "One copy of the original function can supply both components.")),
    rule("Forced second order", "f\u2033 \u2212 2f\u2032 + f = 2e\u02E3; f(0)=0, f\u2032(0)=0", times2(sq2("X"), E(1)), "The repeated characteristic root eliminates the first derivatives of the polynomial factor.", ode(-2, 1, times2("2", E(1)), 0, 0)),
    job("Scaled measurement", s("Fast response", B2(G, times2("3", "X"), "comp"), "Compose the original response with 3X."), s("Slow response", B2(G, times2("2", "X"), "comp"), "Use the same original response at a different scale."), s("Fast slope", D(B2(G, times2("3", "X"), "comp")), "Differentiate after changing the time variable.")),
    rule("Boundary condition", "f\u2032 + 2f = 3e\u02E3; f(0)=4", plus2(E(1), times2("3", E(-2))), "A particular solution uses e\u02E3; adjust it with the homogeneous mode e\u207B\xB2\u02E3.", first(-2, times2("3", E(1)), 4)),
    job("Transfer network", s("Kernel", H, "Two exponential rates make a common kernel."), s("Impulse integral", J(H), "Integrate the kernel from zero."), s("Double integral", J(J(H)), "Reuse the first antiderivative."), s("Instant slope", D(H), "Differentiate the common kernel.")),
    rule("Three independent coefficients", "f\u2033 \u2212 5f\u2032 + 6f = 2; f(0)=3, f\u2032(0)=2", plus2(plus2(times2(frac(6, 1), E(2)), times2(frac(-10, 3), E(3))), frac(1, 3)), "Find the constant particular solution, then solve the two initial conditions.", ode(-5, 6, n(2), 3, 2)),
    job("Exponential algebra", s("Square response", sq2(minus2(E(1), "2")), "A difference of an exponential and a constant is the common base."), s("Cubic response", cube(minus2(E(1), "2")), "Share the same base."), s("Derivative of cubic", D(cube(minus2(E(1), "2"))), "Differentiate the cubic output rather than expanding it.")),
    rule("Zero-order feedback", "f\u2032 \u2212 2f = 3e\u207B\u02E3; f(0)=2", minus2(times2("3", E(2)), E(-1)), "The forcing exponential has a different rate; solve for a constant multiplier.", first(2, times2("3", E(-1)), 2)),
    job("Integration by parts", s("Weighted pulse", times2(cube("X"), E(2)), "Use a cubic polynomial envelope."), s("Pulse area", J(times2(cube("X"), E(2))), "The integral removes the primitive at zero."), s("Second moment area", J(times2(sq2("X"), times2(cube("X"), E(2)))), "Multiply the original pulse by X\xB2 before integrating.")),
    rule("Repeated eigenmode", "f\u2033 + 4f\u2032 + 4f = 0; f(0)=3, f\u2032(0)=\u22121", times2(plus2("3", times2(n(5), "X")), E(-2)), "Use the two solutions e\u207B\xB2\u02E3 and Xe\u207B\xB2\u02E3, then recover the coefficients.", ode(4, 4, n(0), 3, -1)),
    job("Product and Wronskian", s("Product", times2(F, G), "Multiply the two exponential-polynomial sources."), s("Wronskian", minus2(times2(F, D(G)), times2(D(F), G)), "Compute F\xB7G\u2032\u2212F\u2032\xB7G; both derivatives also use the original sources."), s("Product slope", D(times2(F, G)), "The sum of product-rule terms can use a separate derivative machine.")),
    rule("Resonant ramp", "f\u2033 \u2212 4f\u2032 + 4f = 6Xe\xB2\u02E3; f(0)=2, f\u2032(0)=7", times2(plus2(plus2(cube("X"), times2("3", "X")), "2"), E(2)), "Factor e\xB2\u02E3. The second derivative of the remaining polynomial is 6X.", ode(-4, 4, times2(times2(n(6), "X"), E(2)), 2, 7)),
    job("Jet factory", s("Response", times2(plus2(cube("X"), plus2(times2("2", "X"), "1")), E(-2)), "A cubic envelope feeds all the measurements."), s("Initial slope", D(times2(plus2(cube("X"), plus2(times2("2", "X"), "1")), E(-2))) + " origin", "Evaluate the derivative at zero."), s("Curvature", D(D(times2(plus2(cube("X"), plus2(times2("2", "X"), "1")), E(-2)))), "Apply two derivatives to the full product."), s("Integrated response", J(times2(plus2(cube("X"), plus2(times2("2", "X"), "1")), E(-2))), "Use the unmodified response for the integral.")),
    rule("Coupled modes", "A\u2032 = 2A + B; B\u2032 = 3B; A(0)=2, B(0)=1", plus2(E(2), E(3)), "Solve the second equation first, then use an integrating factor in the first.", (a2, b2) => a2.k === "f" && b2.k === "f" && eq(f0(a2), num(2)) && eq(f0(b2), num(1)) && eq(deriv(a2), add(mul(num(2), a2), b2)) && eq(deriv(b2), mul(num(3), b2)), E(3))
  ];
  function make59(d, design, key2, par = qualityPars[key2] ?? 1) {
    const count = d === 5 ? 12 : 10;
    if (design.rule) {
      const r3 = design.rule;
      return {
        d,
        name: design.name,
        goal: r3.goal,
        recipe: r3.recipe,
        otherRecipe: r3.other,
        paired: !!r3.other,
        lead: r3.lead,
        hint: r3.lead,
        count,
        par,
        test: (a2, b2) => {
          try {
            return r3.test(a2, b2);
          } catch {
            return false;
          }
        }
      };
    }
    const lanes2 = design.shipments.map(([name2, recipe, lead, goal2]) => {
      const stream2 = d === 5 ? reference(recipe, count + 2).slice(0, count) : void 0;
      const target = stream2 ? void 0 : v(recipe);
      return { d, name: name2, recipe, lead, hint: lead, stream: stream2, target, count, par, goal: goal2 ?? (stream2 ? stream2.slice(0, 4).map(str).join(", ") + " \u2026" : str(target)), test: (a2) => eq(a2, stream2?.[0] ?? target) };
    });
    return lanes2.length === 1 ? { ...lanes2[0], name: design.name } : { ...lanes2[0], name: design.name, goal: lanes2.length + " distinct simultaneous shipments", lanes: lanes2, target: void 0, stream: void 0, recipe: void 0 };
  }
  var qualityCampaign = /* @__PURE__ */ new Map();
  for (const [d, world2] of [[5, seqOrder], [6, funcOrder]]) for (const [j, design] of world2.entries()) {
    const i2 = d * 32 + 8 + j;
    qualityCampaign.set(i2, make59(d, design, "c" + i2));
  }
  var a0 = n(35);
  var b0 = n(27);
  var k0 = plus2(a0, b0);
  var k1 = minus2(a0, b0);
  var p0 = frac(13, 17);
  var p1 = frac(7, 19);
  var c02 = z(4, 3);
  var c1 = z(2, -3);
  var X0 = times2(sq2(shift(2)), shift(-3));
  var X1 = times2(shift(4), shift(-1));
  var A0 = times2(shear(4), shear(2, false));
  var A1 = M3(2, 1, 3, 2);
  var diag = (a2, b2) => plus2(times2(n(a2), "E11"), times2(n(b2), "E22"));
  var dailyDesigns = [
    [
      coupled("Freight dimensions", n(29), n(46), "n", "Find the two positive roots of the quadratic given by the sum and product.", true),
      job("Mixed-radix dispatch", s("Payload", plus2(times2(n(173), n(37)), n(29)), "Construct the packed integer from a block and a remainder."), s("Block", B2(plus2(times2(n(173), n(37)), n(29)), n(37), "quo"), "The divisor is the block size."), s("Tag", B2(plus2(times2(n(173), n(37)), n(29)), n(37), "mod"), "Use the remainder, not ordinary division.")),
      rule("Coprime certificates", "89A + 144B = 1; |A| \u2264 72; A,B integers", n(-55), "Back-substitute the Euclidean algorithm. The bound fixes the representative.", (a2, b2) => int(a2) && int(b2) && a2.v[0][0] >= -72n && a2.v[0][0] <= 72n && eq(add(mul(num(89), a2), mul(num(144), b2)), num(1)), n(34)),
      job("Square difference works", s("Sum", k0, "The common factors of two squares are their sum and difference."), s("Difference", k1, "Build the second factor."), s("Area", times2(k0, k1), "Multiply the two factors without calculating the squares.")),
      rule("Triple residue", "1000 \u2264 n < 1800; n \u2261 3 mod 11; n \u2261 2 mod 13; n \u2261 7 mod 17", n(1367), "Combine the first two congruences, then adjust by 143.", (x2) => positive2(x2) && x2.v[0][0] >= 1000n && x2.v[0][0] < 1800n && x2.v[0][0] % 11n === 3n && x2.v[0][0] % 13n === 2n && x2.v[0][0] % 17n === 7n),
      job("Radix conversion", s("Encoded word", n(2987), "Recognize the binary structure of a number near 3000."), s("Upper byte", B2(n(2987), n(256), "quo"), "Count complete 256 blocks."), s("Lower byte", B2(n(2987), n(256), "mod"), "Subtract those blocks, or use remainder."), s("Low octal digit", B2(n(2987), n(8), "mod"), "The last octal digit also follows from the lower byte.")),
      rule("Factor and sum", "AB = 1763; A + B = 84; A,B positive integers; A < B", n(41), "Recover two integer factors with the given sum.", (a2, b2) => positive2(a2) && positive2(b2) && cmp2(a2, b2) && eq(mul(a2, b2), num(1763)) && eq(add(a2, b2), num(84)), n(43)),
      rule("GCD and LCM specification", "gcd(A,B)=18; lcm(A,B)=1386; A+B=324; 0<A<B", n(126), "Divide both values by the GCD. The reduced factors are coprime and their product is 77.", (a2, b2) => {
        if (!positive2(a2) || !positive2(b2) || !cmp2(a2, b2)) return false;
        let x2 = a2.v[0][0], y2 = b2.v[0][0];
        while (y2) [x2, y2] = [y2, x2 % y2];
        return x2 === 18n && a2.v[0][0] * b2.v[0][0] === 18n * 1386n && eq(add(a2, b2), num(324));
      }, n(198))
    ],
    [
      coupled("Fractional dimensions", frac(8, 21), frac(13, 34), "n", "Use the discriminant of the quadratic with rational roots."),
      job("Pressure balance", s("Mixed pressure", plus2(p0, p1), "Both prime denominators occur in all three orders."), s("Pressure product", times2(p0, p1), "Reuse the two fractions."), s("Harmonic pressure", div2(times2("2", times2(p0, p1)), plus2(p0, p1)), "Express the harmonic mean using the other two outputs.")),
      rule("Narrow interval", "11/19 < x < 7/12; denominator \u2264 31", frac(18, 31), "The endpoints are Farey neighbours; test their mediant.", (a2) => a2.k === "n" && a2.v[0][1] <= 31n && cmp2(num(11, 19), a2) && cmp2(a2, num(7, 12))),
      job("Continued fraction exports", s("Inner ratio", plus2("2", inv3(plus2("3", inv3("2")))), "Work outward from the last denominator."), s("Outer ratio", inv3(plus2("3", inv3(plus2("2", inv3(plus2("3", inv3("2"))))))), "The same inner continued fraction appears in a longer chain.")),
      rule("Rational reciprocal pair", "A \u2212 B = 5/12; 1/B \u2212 1/A = 30/7; A,B > 0", frac(7, 12), "Use the reciprocal difference to determine AB, then solve a quadratic.", (a2, b2) => a2.k === "n" && b2.k === "n" && cmp2(num(0), b2) && eq(subtract(a2, b2), num(5, 12)) && eq(subtract(op("inv", b2), op("inv", a2)), num(30, 7)), frac(1, 6)),
      job("Reciprocal cube identity", s("Symmetric term", plus2(plus2(sq2(p0), times2(p0, p1)), sq2(p1)), "Factor the difference of cubes."), s("Difference of cubes", minus2(cube(p0), cube(p1)), "Multiply the symmetric factor by the difference."), s("Normalized difference", div2(minus2(p0, p1), plus2(p0, p1)), "Share the initial two fractions.")),
      rule("Linear ratio mixer", "2A + 3B = 17/21; 3A \u2212 B = 11/14", frac(19, 66), "Solve the linear system exactly before building the fractions.", (a2, b2) => a2.k === "n" && b2.k === "n" && eq(add(mul(num(2), a2), mul(num(3), b2)), num(17, 21)) && eq(subtract(mul(num(3), a2), b2), num(11, 14)), frac(6, 77)),
      job("Fraction network", s("Sum of three", plus2(plus2(inv3(n(7)), inv3(n(13))), inv3(n(17))), "Build the three unit fractions."), s("Product of three", times2(times2(inv3(n(7)), inv3(n(13))), inv3(n(17))), "Reuse the denominators."), s("Normalized difference", div2(minus2(inv3(n(7)), inv3(n(13))), inv3(n(17))), "Use the same base rational objects."))
    ],
    [
      rule("Gaussian square constraint", "z\xB2 = 45 \u2212 108i; Re(z)>0", times2("3", minus2("3", times2("2", "i"))), "Recover the real and imaginary parts from the square and its modulus; look for a common factor.", (x2) => x2.k === "c" && x2.v[0][0] > 0n && eq(op("sq", x2), v(z(45, -108)))),
      job("Quadrature transmitter", s("Signal", div2(c02, c1), "Use an exact complex quotient."), s("Rotated signal", times2(div2(c02, c1), "i"), "Rotate the common signal by \u03C0/2."), s("Energy", div2(c02, c1) + " abs sq", "Conjugate multiplication is another route to energy.")),
      coupled("Gaussian roots", z(7, 2), z(-3, 4), "c", "Recover the two roots of the quadratic over the Gaussian integers."),
      rule("Circle intersection", "|z \u2212 (2 + 3i)| = 13; Re(z)=7; Im(z)<3", z(7, -9), "Solve the shifted circle equation and choose the negative branch.", (x2) => x2.k === "c" && coeff(x2, 0, 7) && x2.v[1][0] < 3n * x2.v[1][1] && eq(op("abs", subtract(x2, v(z(2, 3)))), num(13))),
      job("Conjugate cancellation", s("Sum", plus2(inv3(c02), inv3(c1)), "Compute both reciprocal streams."), s("Difference", minus2(inv3(c02), inv3(c1)), "Subtract the same two streams."), s("Product", times2(inv3(c02), inv3(c1)), "A shared product can also supply both reciprocal denominators.")),
      rule("Unit vector angle", "|z|=1; Re(z)=\u22127/25; Im(z)>0", div2(z(-7, 24), n(25)), "Use the 7\u201324\u201325 Pythagorean triple.", (x2) => x2.k === "c" && coeff(x2, 0, -7, 25) && x2.v[1][0] > 0n && eq(op("abs", x2), num(1))),
      rule("Complex linear pair", "A+B=11\u22127i; B=(2\u2212i)A", div2(z(11, -7), z(3, -1)), "Substitute the second relation into the first to determine A.", (a2, b2) => a2.k === "c" && b2.k === "c" && eq(add(a2, b2), v(z(11, -7))) && eq(b2, mul(v(z(2, -1)), a2)), times2(z(2, -1), div2(z(11, -7), z(3, -1)))),
      job("Third-order interference", s("Cubic difference", minus2(cube(c02), cube(c1)), "Use the factorization of a difference of cubes."), s("Cross term", plus2(plus2(sq2(c02), times2(c02, c1)), sq2(c1)), "The symmetric factor is a separate export."), s("Phase ratio", div2(minus2(c02, c1), plus2(c02, c1)), "Reuse the two original complex streams."))
    ],
    [
      rule("Hermite contact", "Monic quartic P; P(2)=P\u2032(2)=P(\u22121)=P\u2032(\u22121)=0", times2(sq2(shift(2)), sq2(shift(-1))), "Use both linear factors twice.", (x2) => deg(x2, 4) && coeff(x2, 4, 1) && [2, -1].every((k) => zero(at(x2, k)) && zero(at(deriv(x2), k)))),
      job("Composition and chain", s("Composite", B2(X0, X1, "comp"), "Build two nontrivial polynomials."), s("Reverse composite", B2(X1, X0, "comp"), "Composition order matters."), s("Composite derivative", D(B2(X0, X1, "comp")), "Differentiate the first composite.")),
      rule("Slope interpolation", "Monic cubic P; P(\u22122)=P(3)=0; P\u2032(3)=20", times2(times2(shift(-2), shift(3)), shift(-1)), "Divide the polynomial by the two known linear factors; the derivative determines the last root.", (x2) => deg(x2, 3) && coeff(x2, 3, 1) && zero(at(x2, -2)) && zero(at(x2, 3)) && eq(at(deriv(x2), 3), num(20))),
      job("Translation station", s("Forward shift", B2(X0, shift(-1), "comp"), "Compose with X+1."), s("Backward shift", B2(X0, shift(1), "comp"), "Compose the common original with X\u22121."), s("Central difference", minus2(B2(X0, shift(-1), "comp"), B2(X0, shift(1), "comp")), "Subtract the translated branches.")),
      rule("Polynomial Bezout", "(X\u22121)A+(X\u22124)B=1; deg A=deg B=1; A(0)=1", plus2(frac(1, 3), times2(frac(-1, 6), shift(4))), "Start from the constant B\xE9zout identity and transfer a common multiple.", (a2, b2) => deg(a2, 1) && deg(b2, 1) && eq(at(a2, 0), num(1)) && eq(add(mul(v(shift(1)), a2), mul(v(shift(4)), b2)), num(1)), minus2(frac(-1, 3), times2(frac(-1, 6), shift(1)))),
      job("Symmetry decomposition", s("Even profile", div2(plus2(times2(X0, X1), B2(times2(X0, X1), times2(n(-1), "X"), "comp")), "2"), "Reflect the product and average."), s("Odd profile", div2(minus2(times2(X0, X1), B2(times2(X0, X1), times2(n(-1), "X"), "comp")), "2"), "The two components reconstruct the original."), s("Original profile", times2(X0, X1), "Share the common original.")),
      rule("Prescribed stationary points", "Monic cubic P; P\u2032(\u22122)=P\u2032(3)=0; P(0)=4", plus2(minus2(cube("X"), times2(frac(3, 2), sq2("X"))), minus2(n(4), times2(n(18), "X"))), "Factor the derivative and choose its leading coefficient from monicity.", (x2) => deg(x2, 3) && coeff(x2, 3, 1) && zero(at(deriv(x2), -2)) && zero(at(deriv(x2), 3)) && eq(at(x2, 0), num(4))),
      job("Product-rule exports", s("Product", times2(X0, X1), "Two factors feed all three outputs."), s("Product slope", D(times2(X0, X1)), "Differentiate the product."), s("Cross slope", minus2(times2(D(X0), X1), times2(X0, D(X1))), "The antisymmetric combination uses individual derivatives."))
    ],
    [
      rule("Oblique projection pair", "P+Q=I; PQ=0; rank P=rank Q=1; P\u2081\u2082=10/7; P\u2082\u2082=5/7", div2(M3(2, 10, 1, 5), n(7)), "Make a rank-one projector, then subtract it from I.", (a2, b2) => rank1(a2) && rank1(b2) && eq(add(a2, b2), I) && zero(mul(a2, b2)) && coeff(a2, 1, 10, 7) && coeff(a2, 3, 5, 7), minus2("I", div2(M3(2, 10, 1, 5), n(7)))),
      job("Commutator transmission", s("Forward product", times2(A0, A1), "Use the two factor matrices."), s("Reverse product", times2(A1, A0), "Swap the order of the same factors."), s("Commutator", minus2(times2(A0, A1), times2(A1, A0)), "Subtract the ordered products.")),
      rule("Involution", "A\xB2=I; tr A=0; A\u2081\u2082=8/3; A\u2082\u2081=1/3", div2(M3(1, 8, 1, -1), "3"), "For a trace-zero matrix use a\xB2+bc=1.", (a2) => a2.k === "m" && eq(op("sq", a2), I) && zero(op("tr", a2)) && coeff(a2, 1, 8, 3) && coeff(a2, 2, 1, 3)),
      job("Gram comparison", s("Left Gram", times2(A1, A1 + " trans"), "Transpose the common factor."), s("Right Gram", times2(A1 + " trans", A1), "Reverse the multiplication order."), s("Gram gap", minus2(times2(A1, A1 + " trans"), times2(A1 + " trans", A1)), "Subtract the two products.")),
      rule("Nilpotent calibration", "N\xB2=0; N\u2082\u2081=3; N\u2081\u2081=12", times2(times2(shear(4), times2("3", "E21")), inv3(shear(4))), "Conjugate a multiple of an elementary nilpotent.", (a2) => a2.k === "m" && zero(op("sq", a2)) && coeff(a2, 0, 12) && coeff(a2, 2, 3)),
      job("Spectral transformation", s("Conjugated diagonal", times2(times2(A0, diag(2, 5)), inv3(A0)), "Share the change-of-basis matrix and its inverse."), s("Squared operator", times2(times2(A0, diag(4, 25)), inv3(A0)), "Square the diagonal before conjugation."), s("Spectral inverse", inv3(times2(times2(A0, diag(2, 5)), inv3(A0))), "Invert the same operator.")),
      rule("Unimodular inverse pair", "AB=I; A\u2081\u2082=5; A\u2082\u2081=3; tr A=10; det A=1", M3(2, 5, 3, 8), "Find the two diagonal roots using trace and determinant.", (a2, b2) => a2.k === "m" && b2.k === "m" && eq(mul(a2, b2), I) && coeff(a2, 1, 5) && coeff(a2, 2, 3) && eq(op("tr", a2), num(10)) && eq(op("det", a2), num(1)), inv3(M3(2, 5, 3, 8))),
      job("Matrix polynomial network", s("Second power", sq2(A0), "Build a single transmission matrix."), s("Shifted polynomial", plus2(minus2(sq2(A0), times2(n(7), A0)), "I"), "A polynomial in the same matrix can be reduced using Cayley\u2013Hamilton."), s("Inverse response", inv3(plus2(minus2(sq2(A0), times2(n(7), A0)), "I")), "Invert the shifted operator."))
    ],
    [
      job("Cumulative cubes", s("Cube clock", cube(plus2(seq2, "2")), "Start the counter at three."), s("Cumulative clock", S(cube(plus2(seq2, "2"))), "Sum the cubic stream."), s("Difference clock", delta(cube(plus2(seq2, "2"))), "Take finite differences on the same input.")),
      job("Recurrence bridge", s("Recurrence", "3 2 rec", "Infer the coefficients from the initial terms."), s("Running recurrence", S("3 2 rec"), "Reuse one recurrence."), s("Second difference", delta(delta("3 2 rec")), "Differentiate the stream twice.")),
      job("Compound interest", s("Ratio growth", P2(frac(3, 2)), "Generate an exact geometric progression."), s("Accumulated growth", S(P2(frac(3, 2))), "Sum each successive term."), s("Discount clock", inv3(P2(frac(3, 2))), "Use the reciprocal of each term.")),
      job("Alternating drift", s("Signed signal", times2(plus2(sq2(seq2), "3"), alt), "A quadratic envelope changes sign on each step."), s("Partial charge", S(times2(plus2(sq2(seq2), "3"), alt)), "Accumulate the signed terms."), s("Sign-free energy", sq2(times2(plus2(sq2(seq2), "3"), alt)), "Squaring removes the alternating sign.")),
      job("Vector clock", s("Complex orbit", P2(z(2, 1)), "Multiply repeatedly by the same Gaussian number."), s("Energy clock", P2(z(2, 1)) + " abs sq", "Squared norm grows geometrically."), s("Cartesian drift", plus2(P2(z(2, 1)) + " re", seq2), "Combine the real channel with a counter.")),
      job("Rational telescoping", s("Rational increment", inv3(times2(seq2, plus2(seq2, "1"))), "Build 1/[n(n+1)] directly or as a difference of unit fractions."), s("Partial telescope", S(inv3(times2(seq2, plus2(seq2, "1")))), "The sum telescopes to a rational function of the index.")),
      job("Polynomial pulse train", s("Power stream", P2(plus2("X", "3")), "Repeated polynomial multiplication raises the degree."), s("Derivative stream", D(P2(plus2("X", "3"))), "Differentiate each polynomial separately."), s("Second difference stream", delta(delta(P2(plus2("X", "3")))), "Compare objects two index steps apart.")),
      job("Ordered matrix clocks", s("Upper powers", P2(shear(2)), "Use the powers of a fixed shear."), s("Lower powers", P2(shear(3, false)), "Use a second shear."), s("Matrix commutators", minus2(times2(P2(shear(2)), P2(shear(3, false))), times2(P2(shear(3, false)), P2(shear(2)))), "Combine both synchronized streams in both orders."))
    ],
    [
      rule("First-order forcing", "f\u2032 \u2212 2f = e\u207B\u02E3; f(0)=1", minus2(times2(frac(4, 3), E(2)), times2(frac(1, 3), E(-1))), "A forcing term with a different exponent admits a scalar multiple as particular solution.", first(2, E(-1), 1)),
      job("Integral and slope factory", s("Base function", times2(shift(2), E(-1)), "Use a polynomial envelope."), s("Integrated function", J(times2(shift(2), E(-1))), "Integrate from zero."), s("Slope", D(times2(shift(2), E(-1))), "Differentiate the same base.")),
      rule("Second-order resonance", "f\u2033 \u2212 6f\u2032 + 9f = 2e\xB3\u02E3; f(0)=1, f\u2032(0)=3", times2(plus2(sq2("X"), "1"), E(3)), "Factor out e\xB3\u02E3; the remaining second derivative is constant.", ode(-6, 9, times2("2", E(3)), 1, 3)),
      job("Symmetric response", s("Even response", div2(plus2(times2(shift(-3), E(2)), B2(times2(shift(-3), E(2)), times2(n(-1), "X"), "comp")), "2"), "Reflect the original in X=0."), s("Odd response", div2(minus2(times2(shift(-3), E(2)), B2(times2(shift(-3), E(2)), times2(n(-1), "X"), "comp")), "2"), "Subtract the reflected copy."), s("Odd slope", D(div2(minus2(times2(shift(-3), E(2)), B2(times2(shift(-3), E(2)), times2(n(-1), "X"), "comp")), "2")), "Differentiate the odd response.")),
      rule("Gradient recovery", "f\u2033 \u2212 f = 0; f(0)=5, f\u2032(0)=1", plus2(times2("3", E(1)), times2("2", E(-1))), "Use both characteristic roots and solve the initial-value system.", ode(0, -1, n(0), 5, 1)),
      job("Composed response", s("Slow response", B2(times2(sq2(shift(-1)), E(1)), times2("2", "X"), "comp"), "Compose the original with 2X."), s("Fast response", B2(times2(sq2(shift(-1)), E(1)), times2("3", "X"), "comp"), "Use a different time scale."), s("Fast accumulated response", J(B2(times2(sq2(shift(-1)), E(1)), times2("3", "X"), "comp")), "Integrate the fast copy.")),
      rule("Coupled initial conditions", "A\u2032=A+B; B\u2032=2B; A(0)=3, B(0)=2", plus2(E(1), times2("2", E(2))), "Solve B first, then recover A using the integrating factor.", (a2, b2) => a2.k === "f" && b2.k === "f" && eq(f0(a2), num(3)) && eq(f0(b2), num(2)) && eq(deriv(a2), add(a2, b2)) && eq(deriv(b2), mul(num(2), b2)), times2("2", E(2))),
      job("Exponential Wronskian", s("Product", times2(times2("X", E(-1)), times2(shift(-2), E(2))), "Two distinct envelope functions are the base."), s("Wronskian", minus2(times2(times2("X", E(-1)), D(times2(shift(-2), E(2)))), times2(D(times2("X", E(-1))), times2(shift(-2), E(2)))), "Compute the antisymmetric derivative combination."), s("Product integral", J(times2(times2("X", E(-1)), times2(shift(-2), E(2)))), "Integrate the product directly."))
    ]
  ];
  var qualityDays = dailyDesigns.map((world2, d) => world2.map((design, i2) => make59(d, design, "d" + d + ":" + i2)));

  // src/daily-structure-pars.ts
  var structuralPars = { "0:0:0": 11, "0:0:1": 10, "0:0:2": 7, "0:0:3": 12, "0:0:4": 10, "0:1:0": 18, "0:1:1": 19, "0:1:2": 21, "0:1:3": 22, "0:1:4": 21, "0:2:0": 11, "0:2:1": 13, "0:2:2": 13, "0:2:3": 17, "0:2:4": 15, "0:3:0": 20, "0:3:1": 19, "0:3:2": 16, "0:3:3": 22, "0:3:4": 25, "0:4:0": 9, "0:4:1": 10, "0:4:2": 10, "0:4:3": 11, "0:4:4": 11, "0:5:0": 25, "0:5:1": 26, "0:5:2": 29, "0:5:3": 30, "0:5:4": 30, "0:6:0": 12, "0:6:1": 13, "0:6:2": 11, "0:6:3": 12, "0:6:4": 12, "0:7:0": 18, "0:7:1": 18, "0:7:2": 20, "0:7:3": 21, "0:7:4": 21, "0:8:0": 18, "0:8:1": 21, "0:8:2": 22, "0:8:3": 27, "0:8:4": 25, "0:9:0": 11, "0:9:1": 14, "0:9:2": 17, "0:9:3": 16, "0:9:4": 21, "0:10:0": 11, "0:10:1": 10, "0:10:2": 9, "0:10:3": 13, "0:10:4": 12, "0:11:0": 29, "0:11:1": 30, "0:11:2": 35, "0:11:3": 26, "0:11:4": 30, "1:0:0": 25, "1:0:1": 20, "1:0:2": 28, "1:0:3": 20, "1:0:4": 23, "1:1:0": 5, "1:1:1": 4, "1:1:2": 6, "1:1:3": 6, "1:1:4": 7, "1:2:0": 17, "1:2:1": 19, "1:2:2": 16, "1:2:3": 17, "1:2:4": 19, "1:3:0": 11, "1:3:1": 9, "1:3:2": 13, "1:3:3": 9, "1:3:4": 12, "1:4:0": 16, "1:4:1": 17, "1:4:2": 18, "1:4:3": 16, "1:4:4": 17, "1:5:0": 11, "1:5:1": 9, "1:5:2": 13, "1:5:3": 9, "1:5:4": 12, "1:6:0": 19, "1:6:1": 17, "1:6:2": 24, "1:6:3": 20, "1:6:4": 22, "1:7:0": 11, "1:7:1": 9, "1:7:2": 13, "1:7:3": 9, "1:7:4": 12, "1:8:0": 18, "1:8:1": 10, "1:8:2": 22, "1:8:3": 19, "1:8:4": 9, "1:9:0": 26, "1:9:1": 23, "1:9:2": 30, "1:9:3": 32, "1:9:4": 27, "1:10:0": 6, "1:10:1": 7, "1:10:2": 8, "1:10:3": 8, "1:10:4": 6, "1:11:0": 17, "1:11:1": 10, "1:11:2": 14, "1:11:3": 12, "1:11:4": 13, "2:0:0": 7, "2:0:1": 8, "2:0:2": 10, "2:0:3": 8, "2:0:4": 9, "2:1:0": 24, "2:1:1": 25, "2:1:2": 26, "2:1:3": 23, "2:1:4": 24, "2:2:0": 14, "2:2:1": 13, "2:2:2": 15, "2:2:3": 15, "2:2:4": 18, "2:3:0": 10, "2:3:1": 9, "2:3:2": 11, "2:3:3": 13, "2:3:4": 12, "2:4:0": 15, "2:4:1": 12, "2:4:2": 15, "2:4:3": 16, "2:4:4": 25, "2:5:0": 12, "2:5:1": 14, "2:5:2": 15, "2:5:3": 17, "2:5:4": 16, "2:6:0": 12, "2:6:1": 15, "2:6:2": 17, "2:6:3": 12, "2:6:4": 19, "2:7:0": 18, "2:7:1": 20, "2:7:2": 22, "2:7:3": 19, "2:7:4": 15, "2:8:0": 12, "2:8:1": 10, "2:8:2": 11, "2:8:3": 12, "2:8:4": 15, "2:9:0": 31, "2:9:1": 29, "2:9:2": 32, "2:9:3": 30, "2:9:4": 31, "2:10:0": 10, "2:10:1": 11, "2:10:2": 12, "2:10:3": 12, "2:10:4": 11, "2:11:0": 17, "2:11:1": 15, "2:11:2": 22, "2:11:3": 17, "2:11:4": 14, "3:0:0": 11, "3:0:1": 12, "3:0:2": 13, "3:0:3": 13, "3:0:4": 14, "3:1:0": 23, "3:1:1": 26, "3:1:2": 26, "3:1:3": 25, "3:1:4": 27, "3:2:0": 15, "3:2:1": 15, "3:2:2": 17, "3:2:3": 17, "3:2:4": 17, "3:3:0": 19, "3:3:1": 24, "3:3:2": 26, "3:3:3": 26, "3:3:4": 27, "3:4:0": 19, "3:4:1": 21, "3:4:2": 23, "3:4:3": 25, "3:4:4": 24, "3:5:0": 31, "3:5:1": 32, "3:5:2": 33, "3:5:3": 33, "3:5:4": 33, "3:6:0": 21, "3:6:1": 18, "3:6:2": 21, "3:6:3": 20, "3:6:4": 23, "3:7:0": 27, "3:7:1": 30, "3:7:2": 30, "3:7:3": 29, "3:7:4": 31, "3:8:0": 10, "3:8:1": 11, "3:8:2": 12, "3:8:3": 12, "3:8:4": 13, "3:9:0": 22, "3:9:1": 25, "3:9:2": 25, "3:9:3": 24, "3:9:4": 26, "3:10:0": 11, "3:10:1": 10, "3:10:2": 11, "3:10:3": 13, "3:10:4": 14, "3:11:0": 21, "3:11:1": 25, "3:11:2": 25, "3:11:3": 24, "3:11:4": 25, "4:0:0": 12, "4:0:1": 11, "4:0:2": 15, "4:0:3": 15, "4:0:4": 16, "4:1:0": 21, "4:1:1": 31, "4:1:2": 34, "4:1:3": 32, "4:1:4": 32, "4:2:0": 12, "4:2:1": 13, "4:2:2": 14, "4:2:3": 14, "4:2:4": 16, "4:3:0": 19, "4:3:1": 23, "4:3:2": 23, "4:3:3": 21, "4:3:4": 23, "4:4:0": 12, "4:4:1": 16, "4:4:2": 16, "4:4:3": 14, "4:4:4": 15, "4:5:0": 41, "4:5:1": 51, "4:5:2": 47, "4:5:3": 47, "4:5:4": 52, "4:6:0": 12, "4:6:1": 11, "4:6:2": 13, "4:6:3": 13, "4:6:4": 14, "4:7:0": 16, "4:7:1": 20, "4:7:2": 20, "4:7:3": 18, "4:7:4": 20, "4:8:0": 25, "4:8:1": 23, "4:8:2": 27, "4:8:3": 18, "4:8:4": 20, "4:9:0": 13, "4:9:1": 15, "4:9:2": 12, "4:9:3": 15, "4:9:4": 16, "4:10:0": 14, "4:10:1": 16, "4:10:2": 16, "4:10:3": 16, "4:10:4": 18, "4:11:0": 19, "4:11:1": 21, "4:11:2": 23, "4:11:3": 21, "4:11:4": 23, "5:0:0": 9, "5:0:1": 10, "5:0:2": 11, "5:0:3": 11, "5:0:4": 12, "5:1:0": 9, "5:1:1": 10, "5:1:2": 11, "5:1:3": 11, "5:1:4": 12, "5:2:0": 11, "5:2:1": 12, "5:2:2": 14, "5:2:3": 15, "5:2:4": 15, "5:3:0": 8, "5:3:1": 8, "5:3:2": 10, "5:3:3": 10, "5:3:4": 11, "5:4:0": 12, "5:4:1": 13, "5:4:2": 14, "5:4:3": 14, "5:4:4": 15, "5:5:0": 7, "5:5:1": 8, "5:5:2": 9, "5:5:3": 9, "5:5:4": 10, "5:6:0": 11, "5:6:1": 12, "5:6:2": 13, "5:6:3": 13, "5:6:4": 14, "5:7:0": 10, "5:7:1": 11, "5:7:2": 12, "5:7:3": 12, "5:7:4": 13, "5:8:0": 9, "5:8:1": 10, "5:8:2": 11, "5:8:3": 10, "5:8:4": 10, "5:9:0": 10, "5:9:1": 11, "5:9:2": 12, "5:9:3": 12, "5:9:4": 13, "5:10:0": 9, "5:10:1": 10, "5:10:2": 11, "5:10:3": 11, "5:10:4": 12, "5:11:0": 8, "5:11:1": 9, "5:11:2": 10, "5:11:3": 10, "5:11:4": 11, "6:0:0": 9, "6:0:1": 10, "6:0:2": 11, "6:0:3": 11, "6:0:4": 12, "6:1:0": 11, "6:1:1": 12, "6:1:2": 13, "6:1:3": 13, "6:1:4": 14, "6:2:0": 9, "6:2:1": 10, "6:2:2": 12, "6:2:3": 13, "6:2:4": 13, "6:3:0": 22, "6:3:1": 22, "6:3:2": 23, "6:3:3": 23, "6:3:4": 24, "6:4:0": 13, "6:4:1": 13, "6:4:2": 14, "6:4:3": 14, "6:4:4": 15, "6:5:0": 19, "6:5:1": 20, "6:5:2": 21, "6:5:3": 20, "6:5:4": 19, "6:6:0": 10, "6:6:1": 11, "6:6:2": 12, "6:6:3": 12, "6:6:4": 13, "6:7:0": 26, "6:7:1": 27, "6:7:2": 28, "6:7:3": 28, "6:7:4": 29, "6:8:0": 11, "6:8:1": 13, "6:8:2": 13, "6:8:3": 13, "6:8:4": 14, "6:9:0": 14, "6:9:1": 15, "6:9:2": 16, "6:9:3": 15, "6:9:4": 15, "6:10:0": 13, "6:10:1": 13, "6:10:2": 14, "6:10:3": 14, "6:10:4": 15, "6:11:0": 13, "6:11:1": 14, "6:11:2": 16, "6:11:3": 15, "6:11:4": 17 };

  // src/daily-structure.ts
  var familyCount = 12;
  var variantCount = 5;
  var mod2 = (a2, b2) => B2(a2, b2, "mod");
  var quo2 = (a2, b2) => B2(a2, b2, "quo");
  var C2 = (a2, b2) => B2(a2, b2, "comp");
  var T = (a2) => a2 + " trans";
  var tr2 = (a2) => a2 + " tr";
  var det2 = (a2) => a2 + " det";
  var conj2 = (a2) => a2 + " conj";
  var abs = (a2) => a2 + " abs";
  var real2 = (x2) => x2.k === "n";
  var isC = (x2) => x2.k === "c";
  var same = (a2, r3) => eq(a2, v(r3));
  var goal = (r3) => str(v(r3));
  var gcd3 = (a2, b2) => {
    while (b2) [a2, b2] = [b2, a2 % b2];
    return a2 < 0n ? -a2 : a2;
  };
  var integerValue = (x2) => x2.v[0][0];
  var p = (a2, b2) => times2(shift(a2), shift(b2));
  var comp2 = (a2) => C2(a2, times2(n(-1), "X"));
  var sum3 = (a2, b2, c6) => plus2(plus2(a2, b2), c6);
  var make2 = (d, t3, j) => {
    const k = 3 + j, a2 = k + 2, b2 = k + 4, h2 = 2 + j, L3 = n(a2), R5 = n(b2);
    const u2 = frac(a2, 2 * k + 1), w2 = frac(b2, 2 * k + 3), g2 = z(a2, -k), f2 = z(k, b2);
    const U3 = times2(sq2(shift(k)), shift(-2)), V = times2(shift(-k), shift(3));
    const A4 = times2(shear(k), shear(2, false)), Q4 = times2(shear(h2, false), shear(3));
    const envelope = times2(plus2("X", n(k)), E(2)), pulse3 = times2(sq2("X"), E(-h2));
    const jobs = (name2, ...outputs) => job(name2, ...outputs.map(([label2, recipe, lead]) => s(label2, recipe, lead)));
    const rr = (name2, description, r3, lead, check2, other) => rule(name2, description, r3, lead, check2, other);
    switch (d) {
      case 0: {
        const x2 = 17 + 4 * j, y2 = 26 + 6 * j, X = n(x2), Y = n(y2), q5 = 11 + 2 * j, r3 = 5 + j, N3 = q5 * (37 + 8 * j) + r3, target = n(N3);
        switch (t3) {
          case 0:
            return rr("Bounded Diophantine freight", "" + (x2 + 2) + "A + " + (x2 + 3) + "B = 1; |A| \u2264 " + (x2 + 3) + "; A > 0", n(x2 + 2), "Back-substitute the Euclidean algorithm.", (a3, b3) => positive2(a3) && int(b3) && integerValue(a3) <= BigInt(x2 + 3) && eq(add(mul(num(x2 + 2), a3), mul(num(x2 + 3), b3)), num(1)), n(-(x2 + 1)));
          case 1:
            return jobs("Packet header", ["Packed payload", target, "A block count and a remainder encode the word."], ["Block count", quo2(target, n(q5)), "Divide the common payload."], ["Checksum", mod2(target, n(q5)), "Take the remainder."]);
          case 2: {
            const m3 = 2 * k + 1, nn = 2 * k + 3, scale2 = k + 1, aa = m3 * scale2, bb = nn * scale2;
            return rr("GCD\u2013LCM pair", "gcd(A,B)=" + scale2 + "; lcm(A,B)=" + m3 * nn * scale2 + "; A+B=" + (aa + bb) + "; 0<A<B", n(aa), "Remove the common divisor before factoring.", (a3, b3) => positive2(a3) && positive2(b3) && cmp2(a3, b3) && gcd3(integerValue(a3), integerValue(b3)) === BigInt(scale2) && integerValue(a3) * integerValue(b3) === BigInt(m3 * nn * scale2 * scale2) && same(add(a3, b3), n(aa + bb)), n(bb));
          }
          case 3: {
            const m3 = k + 4, nn = k + 1, aa = m3 * m3 - nn * nn, bb = 2 * m3 * nn, cc = m3 * m3 + nn * nn;
            return jobs("Right-angle fabrication", ["Hypotenuse", n(cc), "Parameterize a right triangle."], ["First leg", minus2(times2(n(m3), n(m3)), times2(n(nn), n(nn))), "Use the difference of two squares."], ["Second leg", times2(n(2 * m3), n(nn)), "The product gives the other leg."]);
          }
          case 4: {
            const m3 = 500 + 73 * j, lo = m3 - 50, hi = m3 + 50;
            return rr("Residue reconstruction", lo + " \u2264 n < " + hi + "; n \u2261 " + m3 % 7 + " (mod 7); " + m3 % 11 + " (mod 11); " + m3 % 13 + " (mod 13)", n(m3), "Use simultaneous congruences, not three unrelated numbers.", (a3) => positive2(a3) && integerValue(a3) >= BigInt(lo) && integerValue(a3) < BigInt(hi) && [7, 11, 13].every((q6) => integerValue(a3) % BigInt(q6) === BigInt(m3 % q6)));
          }
          case 5:
            return jobs("Shared cube and square mill", ["Difference of cubes", minus2(times2(times2(X, X), X), times2(times2(Y, Y), Y)), "Factor the difference of cubes."], ["Difference of squares", minus2(times2(X, X), times2(Y, Y)), "Reuse the difference."], ["Common factor", minus2(Y, X), "Share the two bases."]);
          case 6:
            return coupled("Container dimensions", n(x2), n(y2), "n", "Recover the two roots from their symmetric functions.", true);
          case 7:
            return jobs("Power exchange", ["Power of two", n(2 ** (k + 5)), "Use a small repeated power."], ["Power of three", n(3 ** (k + 2)), "Construct the second exponential."], ["Offset product", minus2(times2(n(2 ** (k + 5)), n(3 ** (k + 2))), "1"), "Reuse both production lines."]);
          case 8: {
            const m3 = 2 * k + 7;
            return jobs("Binomial freight", ["Pairs", n(m3 * (m3 - 1) / 2), "Count unordered pairs."], ["Triples", n(m3 * (m3 - 1) * (m3 - 2) / 6), "Choose three elements."], ["Ordered pair count", n(m3 * (m3 - 1)), "Twice the pair count."]);
          }
          case 9: {
            const m3 = 2 * k + 1, N4 = (k + 1) * m3 * m3 + (k - 1) * m3 + k;
            return jobs("Nested radix decoder", ["Packed radix blocks", n(N4), "Reconstruct the encoded word."], ["First digit", mod2(n(N4), n(m3)), "Remainder in the chosen base."], ["Second digit", mod2(quo2(n(N4), n(m3)), n(m3)), "Peel off one block."], ["Leading digit", quo2(quo2(n(N4), n(m3)), n(m3)), "Peel off a second block."]);
          }
          case 10: {
            const m3 = 5 * k + 2, nn = 3 * k + 1;
            return rr("Difference of squares", "A\xB2 \u2212 B\xB2 = " + (m3 * m3 - nn * nn) + "; A\u2212B=" + (m3 - nn) + "; A,B positive integers", n(m3), "Use the product of the sum and the difference.", (a3, b3) => positive2(a3) && positive2(b3) && same(subtract(a3, b3), n(m3 - nn)) && same(subtract(op("sq", a3), op("sq", b3)), n(m3 * m3 - nn * nn)), n(nn));
          }
          default:
            return jobs("Balanced warehouse", ["Total", plus2(n(x2 * x2), n(y2 * y2)), "Combine the two areas."], ["Net area", minus2(n(y2 * y2), n(x2 * x2)), "Reuse those two areas."], ["Cross product", times2(X, Y), "The underlying dimensions also feed this depot."]);
        }
      }
      case 1:
        switch (t3) {
          case 0:
            return jobs("Harmonic distributor", ["Arithmetic mean", div2(plus2(u2, w2), "2"), "Build both fractions."], ["Harmonic mean", div2("2", plus2(inv3(u2), inv3(w2))), "Average the reciprocals first."], ["Ratio", div2(u2, w2), "Use the same inputs."]);
          case 1:
            return rr("Farey gap", "1/" + (k + 1) + " < x < 1/" + k + "; denominator \u2264 " + (2 * k + 1), frac(2, 2 * k + 1), "Use the mediant of neighbouring fractions.", (x2) => real2(x2) && cmp2(num(1, k + 1), x2) && cmp2(x2, num(1, k)) && x2.v[0][1] <= BigInt(2 * k + 1));
          case 2: {
            const c6 = plus2(L3, inv3(R5)), d2 = plus2(n(k), inv3(c6));
            return jobs("Nested fraction train", ["Inner fraction", c6, "Work from the deepest denominator."], ["Outer convergent", inv3(d2), "Reuse the inner convergent."], ["Next convergent", inv3(plus2("2", inv3(d2))), "Continue one level outward."]);
          }
          case 3:
            return coupled("Fractional roots", u2, w2, "n", "Solve the quadratic using its sum and product.");
          case 4:
            return jobs("Telescoping pressure", ["First difference", minus2(inv3(L3), inv3(plus2(L3, "1"))), "Subtract consecutive reciprocals."], ["Second difference", minus2(inv3(plus2(L3, "1")), inv3(R5)), "Reuse the middle denominator."], ["Total", minus2(inv3(L3), inv3(R5)), "The middle fraction cancels."]);
          case 5: {
            const sum2 = plus2(u2, w2), diff2 = minus2(u2, w2);
            return rr("Reciprocal constraints", "A\u2212B=" + goal(diff2) + "; 1/B\u22121/A=" + goal(minus2(inv3(w2), inv3(u2))) + "; A,B>0", u2, "Use the reciprocal difference to recover the product.", (a3, b3) => real2(a3) && real2(b3) && cmp2(num(0), a3) && cmp2(num(0), b3) && same(subtract(a3, b3), diff2) && same(subtract(op("inv", b3), op("inv", a3)), minus2(inv3(w2), inv3(u2))), w2);
          }
          case 6:
            return jobs("Egyptian fraction network", ["Unit fraction sum", sum3(inv3(L3), inv3(R5), inv3(n(k))), "Build three reciprocal streams."], ["Product", times2(times2(inv3(L3), inv3(R5)), inv3(n(k))), "Reuse the reciprocals."], ["Difference", minus2(inv3(n(k)), plus2(inv3(L3), inv3(R5))), "Subtract two branches from the third."]);
          case 7: {
            const a3 = plus2(times2("2", u2), times2("3", w2)), b3 = minus2(times2("3", u2), w2);
            return rr("Rational linear system", "2A+3B=" + goal(a3) + "; 3A\u2212B=" + goal(b3), u2, "Solve the two linear equations over the rationals.", (x2, y2) => real2(x2) && real2(y2) && same(add(mul(num(2), x2), mul(num(3), y2)), a3) && same(subtract(mul(num(3), x2), y2), b3), w2);
          }
          case 8:
            return jobs("M\xF6bius mixer", ["Input ratio", u2, "The same fraction feeds both transforms."], ["Forward transform", div2(plus2(u2, "2"), minus2(times2("3", u2), "1")), "Form the fractional linear transformation."], ["Inverse branch", div2(minus2("2", u2), plus2(times2("3", u2), "1")), "Change the signs before dividing."]);
          case 9:
            return jobs("Difference of fractional powers", ["Cubic gap", minus2(cube(u2), cube(w2)), "Factor the cubic gap."], ["Quadratic gap", minus2(sq2(u2), sq2(w2)), "Reuse the first factor."], ["Ratio of gaps", div2(minus2(cube(u2), cube(w2)), minus2(sq2(u2), sq2(w2))), "Cancel a common factor."]);
          case 10: {
            const x2 = frac(k, k + 1);
            return rr("Rational square root", "x\xB2=" + goal(sq2(x2)) + "; x<0", times2(n(-1), x2), "Reduce the fraction and take the negative square root.", (a3) => real2(a3) && cmp2(a3, num(0)) && same(op("sq", a3), sq2(x2)));
          }
          default:
            return jobs("Reciprocal ladder", ["Growth", div2(R5, L3), "Begin with the base ratio."], ["Two periods", sq2(div2(R5, L3)), "Square the ratio."], ["Discounted difference", minus2(inv3(div2(R5, L3)), inv3(sq2(div2(R5, L3)))), "Invert both powers and subtract."]);
        }
      case 2:
        switch (t3) {
          case 0:
            return rr("Gaussian coordinate recovery", "z\xB2=" + goal(sq2(g2)) + "; Re(z)>0", g2, "Use modulus and sign; factor common integers.", (x2) => isC(x2) && x2.v[0][0] > 0n && same(op("sq", x2), sq2(g2)));
          case 1:
            return jobs("Quadrature exports", ["Quotient", div2(g2, f2), "Divide the Gaussian inputs."], ["Quarter turn", times2("i", div2(g2, f2)), "Rotate the same signal."], ["Energy", sq2(abs(div2(g2, f2))), "Compute the squared modulus."]);
          case 2:
            return coupled("Gaussian quadratic roots", g2, f2, "c", "Recover the roots using the sum and product.");
          case 3: {
            const m3 = k * k - 1, nn = 2 * k, rad = k * k + 1;
            return rr("Shifted circle", "|z\u2212(" + goal(z(2, 1)) + ")|=" + rad + "; Re(z)=" + (m3 + 2) + "; Im(z)>1", z(m3 + 2, nn + 1), "Select the correct branch of a Pythagorean triple.", (x2) => isC(x2) && coeff(x2, 0, m3 + 2) && x2.v[1][0] > x2.v[1][1] && eq(op("abs", subtract(x2, v(z(2, 1)))), num(rad)));
          }
          case 4:
            return jobs("Conjugate bridge", ["Product", times2(g2, conj2(f2)), "Conjugate one input."], ["Reflection", conj2(times2(g2, conj2(f2))), "Reflect the product."], ["Real interference", times2(g2, conj2(f2)) + " re", "Extract the real part from the common product."]);
          case 5: {
            const c6 = k * k + 1;
            return rr("Unit-circle rational point", "|z|=1; Re(z)=" + goal(frac(k * k - 1, c6)) + "; Im(z)<0", div2(z(k * k - 1, -2 * k), n(c6)), "Rationally parameterize the unit circle.", (x2) => isC(x2) && coeff(x2, 0, k * k - 1, c6) && x2.v[1][0] < 0n && eq(op("abs", x2), num(1)));
          }
          case 6: {
            const a3 = g2, b3 = times2(z(2, -1), g2);
            return rr("Complex linear pair", "A+B=" + goal(plus2(a3, b3)) + "; B=(2\u2212i)A", a3, "Eliminate B to solve one complex division.", (x2, y2) => isC(x2) && isC(y2) && same(add(x2, y2), plus2(a3, b3)) && eq(y2, mul(v(z(2, -1)), x2)), b3);
          }
          case 7:
            return jobs("Phase polynomial", ["Third power", cube(g2), "Build the Gaussian base."], ["Fourth power", sq2(sq2(g2)), "Reuse the square."], ["Rotating ratio", div2(cube(g2), sq2(sq2(g2))), "Simplify the common powers first."]);
          case 8: {
            const z0 = z(k, b2), z1 = times2("i", z0);
            return rr("Perpendicular signals", "A=" + goal(z0) + "; B=iA; Re(A\xB7conj(B))=0", z0, "A quarter-turn makes the vectors orthogonal.", (a3, b3) => isC(a3) && isC(b3) && same(a3, z0) && eq(b3, mul(v("i"), a3)) && zero(op("re", mul(a3, op("conj", b3)))), z1);
          }
          case 9:
            return jobs("Reciprocal interference", ["Reciprocal sum", plus2(inv3(g2), inv3(f2)), "Share the reciprocal inputs."], ["Reciprocal product", times2(inv3(g2), inv3(f2)), "Reuse their product."], ["Normalized difference", div2(minus2(g2, f2), plus2(g2, f2)), "Return to the original streams."]);
          case 10: {
            const r3 = div2(g2, n(k + 1));
            return rr("Complex M\xF6bius equation", "(z+1)/(z\u22121)=" + goal(div2(plus2(r3, "1"), minus2(r3, "1"))), r3, "Solve the fractional linear equation for z.", (x2) => isC(x2) && same(op("div", add(x2, num(1)), subtract(x2, num(1))), div2(plus2(r3, "1"), minus2(r3, "1"))));
          }
          default:
            return jobs("Gaussian norm factorization", ["Squared modulus A", sq2(abs(g2)), "A product with the conjugate removes the phase."], ["Squared modulus B", sq2(abs(f2)), "Use the other Gaussian base."], ["Squared modulus AB", sq2(abs(times2(g2, f2))), "Norm is multiplicative."]);
        }
      case 3:
        switch (t3) {
          case 0:
            return rr("Hermite contact", "Monic quartic P; P(" + k + ")=P\u2032(" + k + ")=P(\u22122)=P\u2032(\u22122)=0", times2(sq2(shift(k)), sq2(shift(-2))), "Both roots have multiplicity two.", (x2) => deg(x2, 4) && coeff(x2, 4, 1) && [k, -2].every((q5) => zero(at(x2, q5)) && zero(at(deriv(x2), q5))));
          case 1:
            return jobs("Composition order", ["P\u2218Q", C2(U3, V), "Construct the two base polynomials."], ["Q\u2218P", C2(V, U3), "Reverse order."], ["Derivative", D(C2(U3, V)), "Differentiate the composite."]);
          case 2: {
            const r3 = times2(p(k, -2), shift(-3));
            return rr("Slope interpolation", "Monic cubic P; P(" + k + ")=P(\u22122)=0; P\u2032(\u22122)=" + goal(n(-(k + 2))), r3, "Use the two factors, then solve for the third.", (x2) => deg(x2, 3) && coeff(x2, 3, 1) && zero(at(x2, k)) && zero(at(x2, -2)) && eq(at(deriv(x2), -2), num(-(k + 2))));
          }
          case 3:
            return jobs("Central difference", ["Forward translation", C2(U3, shift(-h2)), "Shift the original by h."], ["Backward translation", C2(U3, shift(h2)), "Use the opposite shift."], ["Central gap", minus2(C2(U3, shift(-h2)), C2(U3, shift(h2))), "Subtract the translated branches."]);
          case 4: {
            const r3 = plus2(frac(1, k - 1), times2(frac(1, k + 1), shift(k))), q5 = minus2(frac(-1, k - 1), times2(frac(1, k + 1), shift(1)));
            return rr("Linear B\xE9zout certificates", "(X\u22121)A+(X\u2212" + k + ")B=1; deg A=deg B=1; A(0)=" + goal(C2(r3, n(0))), r3, "Start from a constant B\xE9zout identity and exchange a common multiple.", (a3, b3) => deg(a3, 1) && deg(b3, 1) && same(at(a3, 0), C2(r3, n(0))) && eq(add(mul(v(shift(1)), a3), mul(v(shift(k)), b3)), num(1)), q5);
          }
          case 5: {
            const r3 = times2(U3, V);
            return jobs("Even and odd workshop", ["Even part", div2(plus2(r3, comp2(r3)), "2"), "Reflect the same polynomial."], ["Odd part", div2(minus2(r3, comp2(r3)), "2"), "Subtract instead of adding."], ["Original", r3, "Share the original branch."]);
          }
          case 6: {
            const r3 = plus2(plus2(cube("X"), times2(frac(3 * (2 - k), 2), sq2("X"))), minus2(n(b2), times2(n(6 * k), "X")));
            return rr("Stationary points", "Monic cubic P; P\u2032(" + k + ")=P\u2032(\u22122)=0; P(0)=" + b2, r3, "Integrate a quadratic with the prescribed roots.", (x2) => deg(x2, 3) && coeff(x2, 3, 1) && zero(at(deriv(x2), k)) && zero(at(deriv(x2), -2)) && eq(at(x2, 0), num(b2)));
          }
          case 7:
            return jobs("Wronskian workshop", ["Product", times2(U3, V), "Share the two originals."], ["Wronskian", minus2(times2(U3, D(V)), times2(D(U3), V)), "Form the antisymmetric derivative combination."], ["Product derivative", D(times2(U3, V)), "Differentiate the product."]);
          case 8: {
            const r3 = plus2(times2(n(k), sq2(shift(2))), plus2("X", "1"));
            return rr("Remainder and curvature", "Quadratic P; leading coefficient " + k + "; P(2)=3; P\u2032(2)=1", r3, "Recenter the polynomial at X=2.", (x2) => deg(x2, 2) && coeff(x2, 2, k) && eq(at(x2, 2), num(3)) && eq(at(deriv(x2), 2), num(1)));
          }
          case 9:
            return jobs("Polynomial divisibility", ["Dividend", times2(U3, V), "Form a factored polynomial."], ["First divisor", U3, "Export one factor."], ["Second divisor", V, "Export the other factor."], ["Common slope", D(times2(U3, V)), "Use the original product."]);
          case 10: {
            const r3 = plus2(times2(n(k), cube("X")), times2(n(b2), "X"));
            return rr("Odd polynomial jet", "Odd cubic P; P\u2032(0)=" + b2 + "; P(1)=" + (k + b2), r3, "An odd cubic has only two coefficients.", (x2) => deg(x2, 3) && zero(add(x2, op("comp", x2, v(times2(n(-1), "X"))))) && eq(at(deriv(x2), 0), num(b2)) && eq(at(x2, 1), num(k + b2)));
          }
          default:
            return jobs("Polynomial measurement", ["Original curve", U3, "Start with a factored polynomial."], ["At the origin", C2(U3, n(0)), "Evaluate the polynomial at zero."], ["At a second point", C2(U3, n(-k)), "Evaluate at a different point."], ["Slope at second point", C2(D(U3), n(-k)), "Differentiate before evaluating."]);
        }
      case 4:
        switch (t3) {
          case 0: {
            const r3 = div2(M3(1, k, 2, 2 * k), n(1 + 2 * k));
            return rr("Rank-one oblique projector", "P\xB2=P; rank P=1; P\u2081\u2082=" + goal(frac(k, 1 + 2 * k)) + "; P\u2082\u2082=" + goal(frac(2 * k, 1 + 2 * k)), r3, "A rank-one outer product becomes a projector after normalization.", (x2) => rank1(x2) && eq(op("sq", x2), x2) && coeff(x2, 1, k, 1 + 2 * k) && coeff(x2, 3, 2 * k, 1 + 2 * k));
          }
          case 1:
            return jobs("Noncommuting transmission", ["AB", times2(A4, Q4), "Build two distinct shear products."], ["BA", times2(Q4, A4), "Reverse the factor order."], ["Commutator", minus2(times2(A4, Q4), times2(Q4, A4)), "Subtract the two products."]);
          case 2: {
            const r3 = M3(k, 1 - k * k, 1, -k);
            return rr("Trace-zero involution", "A\xB2=I; tr A=0; A\u2081\u2081=" + k + "; A\u2082\u2081=1", r3, "Solve a\xB2+bc=1.", (x2) => x2.k === "m" && eq(op("sq", x2), I) && zero(op("tr", x2)) && coeff(x2, 0, k) && coeff(x2, 2, 1));
          }
          case 3:
            return jobs("Gram fabrication", ["AA\u1D40", times2(A4, T(A4)), "Transpose the common factor."], ["A\u1D40A", times2(T(A4), A4), "Reverse the order."], ["Difference", minus2(times2(A4, T(A4)), times2(T(A4), A4)), "Subtract both Gramians."]);
          case 4: {
            const r3 = times2(times2(shear(k), times2("2", "E21")), inv3(shear(k)));
            return rr("Nilpotent calibration", "N\xB2=0; N\u2082\u2081=2; N\u2081\u2081=" + 2 * k, r3, "Conjugate an elementary nilpotent.", (x2) => x2.k === "m" && zero(op("sq", x2)) && coeff(x2, 2, 2) && coeff(x2, 0, 2 * k));
          }
          case 5:
            return jobs("Spectral transformation", ["Operator", times2(times2(A4, diag(k, b2)), inv3(A4)), "Conjugate a diagonal operator."], ["Squared operator", times2(times2(A4, diag(k * k, b2 * b2)), inv3(A4)), "Square the eigenvalues."], ["Inverse operator", inv3(times2(times2(A4, diag(k, b2)), inv3(A4))), "Invert the common operator."]);
          case 6:
            return rr("Unimodular inverse pair", "AB=I; A\u2081\u2082=" + k + "; A\u2082\u2081=2; A\u2081\u2081=" + (1 + 2 * k) + "; det A=1", A4, "Use upper and lower shears.", (x2, y2) => x2.k === "m" && y2.k === "m" && eq(mul(x2, y2), I) && coeff(x2, 1, k) && coeff(x2, 2, 2) && coeff(x2, 0, 1 + 2 * k) && eq(op("det", x2), num(1)), inv3(A4));
          case 7:
            return jobs("Cayley\u2013Hamilton network", ["Transmission matrix", A4, "Build the unimodular matrix."], ["Trace", tr2(A4), "Find the trace from the same matrix."], ["Adjugate", minus2(times2(tr2(A4), "I"), A4), "Use the 2\xD72 Cayley\u2013Hamilton identity."]);
          case 8: {
            const r3 = times2(times2(A4, diag(1, 0)), inv3(A4));
            return rr("Complementary projections", "P+Q=I; PQ=0; rank P=rank Q=1; P\u2081\u2082=" + str(num(-k * (1 + 2 * k))), r3, "Conjugate the coordinate projection, then take its complement.", (x2, y2) => rank1(x2) && rank1(y2) && eq(add(x2, y2), I) && zero(mul(x2, y2)) && coeff(x2, 1, -k * (1 + 2 * k)), minus2("I", r3));
          }
          case 9:
            return jobs("Matrix measurement", ["Matrix", M3(k, b2, 2, h2), "Assemble rows or use units."], ["Trace", tr2(M3(k, b2, 2, h2)), "Measure the diagonal sum."], ["Determinant", det2(M3(k, b2, 2, h2)), "Measure the oriented area."]);
          case 10: {
            const r3 = times2(T(A4), A4);
            return rr("Positive Gram specification", "G=G\u1D40; det G=1; G\u2081\u2081=" + str(v(r3).k === "m" ? { k: "n", v: [v(r3).v[0]] } : v(r3)) + "; G\u2081\u2082=" + str({ k: "n", v: [v(r3).v[1]] }), r3, "Form a Gram matrix of a unimodular matrix.", (x2) => x2.k === "m" && eq(x2, op("trans", x2)) && eq(op("det", x2), num(1)) && x2.v[0][0] * v(r3).v[0][1] === v(r3).v[0][0] * x2.v[0][1] && x2.v[1][0] * v(r3).v[1][1] === v(r3).v[1][0] * x2.v[1][1]);
          }
          default:
            return jobs("Matrix polynomial response", ["Operator", plus2(sq2(A4), times2(n(k), A4)), "A single matrix supplies its square and linear term."], ["Inverse response", inv3(plus2(sq2(A4), times2(n(k), A4))), "Invert that response."], ["Trace response", tr2(plus2(sq2(A4), times2(n(k), A4))), "Measure the same response."]);
        }
      case 5: {
        const clock = plus2(seq2, n(k)), recur = n(k) + " " + n(h2) + " rec", geom = P2(frac(k + 1, k)), osc = times2(clock, P2("i")), poly = P2(shift(-h2)), mat3 = P2(shear(k));
        switch (t3) {
          case 0:
            return jobs("Figurate dispatch", ["Triangular clock", S(clock), "Accumulate the shifted counter."], ["Tetrahedral clock", S(S(clock)), "Accumulate the first output."], ["Squares", sq2(clock), "Square the same counter."]);
          case 1:
            return jobs("Higher finite differences", ["Cube stream", cube(clock), "Cube a shifted clock."], ["First differences", delta(cube(clock)), "Compute consecutive differences."], ["Second differences", delta(delta(cube(clock))), "Differentiate the first differences."]);
          case 2:
            return jobs("Recurrence drift", ["Recurrence", recur, "Infer the two recurrence coefficients."], ["Mixed drift", plus2(recur, clock), "Synchronize the recurrence with a clock."], ["Accumulated drift", S(plus2(recur, clock)), "Accumulate the combined stream."]);
          case 3:
            return jobs("Compound interest", ["Growth", geom, "Use a fractional geometric progression."], ["Discount", inv3(geom), "Invert each term."], ["Cumulative growth", S(geom), "Sum the original terms."]);
          case 4:
            return jobs("Signed charge", ["Alternating clock", times2(sq2(clock), alt), "Multiply a square stream by alternating signs."], ["Integrated charge", S(times2(sq2(clock), alt)), "Accumulate the signed values."]);
          case 5:
            return jobs("Factorial gear", ["Rising product", P2(clock), "Multiply consecutive integers."], ["Product square", sq2(P2(clock)), "Square the product."]);
          case 6:
            return jobs("Telescopic stream", ["Increment", inv3(times2(clock, plus2(clock, "1"))), "Make a reciprocal product."], ["Partial telescope", S(inv3(times2(clock, plus2(clock, "1")))), "Sum each increment."]);
          case 7:
            return jobs("Complex oscillator", ["Rotating amplitude", osc, "Use powers of i and a growing amplitude."], ["Real channel", osc + " re", "Extract the real part."], ["Imaginary channel", osc + " im", "Extract the imaginary part."]);
          case 8:
            return jobs("Polynomial inventory", ["Polynomial powers", poly, "Repeatedly multiply by a linear polynomial."], ["Slopes", D(poly), "Differentiate each polynomial."], ["Differences", delta(poly), "Subtract consecutive polynomials."]);
          case 9:
            return jobs("Matrix clock", ["Shear power", mat3, "Repeatedly multiply one shear."], ["Reverse shear", T(mat3), "Transpose each power."], ["Ordered square", times2(mat3, T(mat3)), "Combine matching terms."]);
          case 10:
            return jobs("Harmonic moments", ["Harmonic increments", inv3(clock), "Invert the shifted counter."], ["Harmonic moment", S(inv3(clock)), "Accumulate reciprocals."], ["Second moment", S(sq2(inv3(clock))), "Square before accumulation."]);
          default:
            return jobs("Mixed-radix timing", ["Remainder clock", mod2(clock, n(k)), "Take the cyclic remainder of the counter."], ["Block clock", quo2(clock, n(k)), "Use the Euclidean quotient."], ["Reconstructed clock", clock, "Export the unsplit counter too."]);
        }
      }
      default:
        switch (t3) {
          case 0: {
            const r3 = times2(plus2(sq2("X"), n(k)), E(2));
            return rr("Resonant initial value", "f\u2032\u22122f=2Xe\xB2\u02E3; f(0)=" + k, r3, "Factor out the integrating factor.", first(2, times2(times2("2", "X"), E(2)), k));
          }
          case 1:
            return jobs("Derivative and integral", ["Response", envelope, "Construct an exponential polynomial."], ["Slope", D(envelope), "Differentiate the same response."], ["Area", J(envelope), "Integrate from zero."]);
          case 2: {
            const r3 = times2(plus2(sq2("X"), n(k)), E(h2));
            return rr("Repeated-root equation", "f\u2033\u2212" + 2 * h2 + "f\u2032+" + h2 * h2 + "f=2e^(" + h2 + "X); f(0)=" + k + "; f\u2032(0)=" + h2 * k, r3, "The repeated characteristic root determines the exponential.", ode(-2 * h2, h2 * h2, times2("2", E(h2)), k, h2 * k));
          }
          case 3:
            return jobs("Time reversal", ["Even response", div2(plus2(envelope, comp2(envelope)), "2"), "Reflect the response."], ["Odd response", div2(minus2(envelope, comp2(envelope)), "2"), "Subtract the reflected copy."], ["Odd slope", D(div2(minus2(envelope, comp2(envelope)), "2")), "Differentiate the odd response."]);
          case 4: {
            const r3 = plus2(times2(n(k), E(1)), times2("2", E(-1)));
            return rr("Homogeneous boundary data", "f\u2033\u2212f=0; f(0)=" + (k + 2) + "; f\u2032(0)=" + (k - 2), r3, "Use the two characteristic modes.", ode(0, -1, n(0), k + 2, k - 2));
          }
          case 5:
            return jobs("Time-scale network", ["Fast response", C2(pulse3, times2("3", "X")), "Scale the time variable."], ["Slow response", C2(pulse3, times2("2", "X")), "Use another rate."], ["Fast slope", D(C2(pulse3, times2("3", "X"))), "Differentiate after composition."]);
          case 6: {
            const a3 = plus2(E(1), times2(n(k), E(2))), b3 = times2(n(k), E(2));
            return rr("Coupled modes", "A\u2032=A+B; B\u2032=2B; A(0)=" + (k + 1) + "; B(0)=" + k, a3, "Solve B before A.", (a4, b4) => a4.k === "f" && b4.k === "f" && eq(f0(a4), num(k + 1)) && eq(f0(b4), num(k)) && eq(deriv(a4), add(a4, b4)) && eq(deriv(b4), mul(num(2), b4)), b3);
          }
          case 7:
            return jobs("Exponential Wronskian", ["Product", times2(envelope, pulse3), "Construct two different envelopes."], ["Wronskian", minus2(times2(envelope, D(pulse3)), times2(D(envelope), pulse3)), "Use the two individual derivatives."], ["Product slope", D(times2(envelope, pulse3)), "Differentiate the product."]);
          case 8: {
            const r3 = times2(plus2(n(k), times2("3", "X")), E(-2));
            return rr("Repeated homogeneous mode", "f\u2033+4f\u2032+4f=0; f(0)=" + k + "; f\u2032(0)=" + (3 - 2 * k), r3, "Use a linear envelope with the repeated root.", ode(4, 4, n(0), k, 3 - 2 * k));
          }
          case 9:
            return jobs("Weighted area", ["Pulse", pulse3, "A quadratic envelope modulates an exponential."], ["Pulse area", J(pulse3), "Integrate from zero."], ["Moment area", J(times2(sq2("X"), pulse3)), "Weight by X\xB2 before integrating."]);
          case 10: {
            const r3 = plus2(times2(n(k), E(2)), E(-1));
            return rr("Nonresonant forcing", "f\u2032\u22122f=\u22123e\u207B\u02E3; f(0)=" + (k + 1), r3, "Find a particular solution, then adjust the homogeneous mode.", first(2, times2(n(-3), E(-1)), k + 1));
          }
          default:
            return jobs("Initial jet", ["Response", envelope, "Construct a shared exponential polynomial."], ["Initial slope", D(envelope) + " origin", "Evaluate the derivative at zero."], ["Curvature", D(D(envelope)), "Differentiate twice."], ["Primitive", J(envelope), "Integrate the original."]);
        }
    }
  };
  var structuralKey = (d, f2, j) => d + ":" + f2 + ":" + j;
  function structuralMission(d, f2, j) {
    const key2 = structuralKey(d, f2, j);
    return make59(d, make2(d, f2, j), key2, structuralPars[key2] ?? 1);
  }
  function structuralPosition(d, round) {
    const f2 = (round * [1, 5, 7, 11, 5, 7, 11][d] + d * 3) % familyCount;
    const j = (Math.floor(round / familyCount) * 2 + f2 * 3 + d) % variantCount;
    return { f: f2, j };
  }
  var dailyLabFamilies = [
    [33, 36, 13, 16, 39],
    // arithmetic
    [40, 49, 44, 47, 50],
    // bit circuits
    [19, 51, 53, 24, 27],
    // algorithms
    [56, 54, 29, 31, 32],
    // history
    [57, 60, 63, 66, 68],
    // black boxes
    [69, 70, 71, 72, 65],
    // sequence inference
    [73, 75, 76, 78, 80],
    [81, 83, 85, 87, 88],
    [89, 91, 93, 95, 96],
    [97, 99, 100, 102, 104],
    [106, 108, 109, 110, 112],
    // serial routing, fixed Distributor roster
    [114, 115, 118, 120, 122]
    // independent congruence checks
  ];
  function structuralLab(round) {
    const f2 = (round * 7 + 4) % familyCount, j = (Math.floor(round / familyCount) * 2 + f2 * 3) % variantCount;
    const labSlot = dailyLabFamilies[f2][j];
    const order3 = labSlot <= 104 ? inputOrders[labSlot - 1] : labSlot <= 112 ? routingOrders[labSlot - 105] : congruenceOrders[labSlot - 113];
    return { ...order3, labSlot, difficulty: order3.par <= 10 ? 1 : order3.par <= 20 ? 2 : order3.par <= 35 ? 3 : order3.par <= 50 ? 4 : 5 };
  }

  // src/daily-index.ts
  var deck = [
    [73, 41, 82, 123, 164, 205, 246, 287, 146, 114, 155, 196, 237, 278, 319, 360, 219, 187, 228, 269, 310, 351, 392, 433, 292, 260, 301, 342, 383, 424, 465, 506, 365, 406, 374, 488, 456, 497, 9, 50, 438, 169, 447, 32, 0, 41, 82, 123, 511, 242, 520, 105, 73, 114, 155, 196, 55, 315, 64, 178, 146, 187, 228, 269, 128, 388, 137, 251, 219, 260, 301, 342, 201, 461, 210, 324, 292, 333, 374, 415, 274, 5, 283, 397, 365, 406, 447, 488, 347, 78, 356, 470, 438, 479, 520, 32, 420, 151, 429, 14, 511, 23, 137, 105, 493, 224, 502, 87, 55, 96, 210, 178, 37, 297, 46, 160, 128, 169, 283, 251, 110, 370, 119, 233, 201, 242, 356, 324, 183, 443, 192, 306, 274, 315, 429, 397, 256, 516, 265, 379, 347, 388, 502, 470, 329, 60, 338, 452, 420, 461, 119, 87, 402, 133, 411, 525, 493, 5, 192, 160, 475, 206, 484, 69, 37, 78, 265, 233, 19, 279, 28, 142, 110, 151, 338, 306, 165, 352, 101, 215, 183, 224, 411, 379, 238, 425, 174, 288, 256, 297, 484, 452, 311, 498, 247, 361, 329, 370, 28, 525, 384, 42, 320, 434, 402, 443, 101, 215, 457, 115, 393, 507, 475, 516, 174, 288, 1, 188, 466, 51, 19, 60, 247, 361, 74, 261, 10, 124, 92, 206, 320, 434, 147, 334, 83, 197, 165, 279, 393, 507, 220, 480, 156, 270, 238, 352, 10, 124, 293, 170, 229, 343, 311, 425, 83, 197, 366, 243, 302, 416, 384, 498, 156, 270, 439, 316, 375, 489, 457, 42, 302, 343, 512, 462, 448, 33, 1, 115, 375, 489, 56, 6, 521, 106, 74, 188, 448, 179, 129, 152, 138, 179, 147, 261, 521, 252, 202, 225, 211, 252, 220, 334, 65, 325, 275, 298, 284, 398, 293, 407, 284, 398, 348, 371, 357, 471, 366, 480, 357, 307, 421, 444, 430, 15, 439, 24, 430, 380, 494, 517, 503, 88, 512, 97, 503, 453, 38, 61, 47, 234, 56, 170, 47, 526, 111, 134, 193, 307, 129, 243, 120, 143, 184, 207, 266, 380, 275, 316, 193, 289, 257, 280, 339, 453, 348, 389, 266, 362, 330, 353, 412, 526, 421, 462, 339, 508, 403, 426, 485, 70, 38, 6, 412, 125, 476, 499, 102, 143, 184, 152, 485, 271, 20, 116, 248, 216, 257, 225, 175, 344, 93, 262, 321, 289, 330, 298, 248, 417, 166, 408, 394, 362, 403, 371, 321, 490, 239, 25, 467, 435, 476, 444, 467, 107, 312, 244, 84, 52, 20, 517, 84, 180, 385, 317, 157, 125, 166, 61, 303, 253, 458, 390, 230, 198, 239, 134, 376, 326, 2, 463, 303, 271, 312, 207, 449, 399, 75, 80, 376, 344, 385, 280, 139, 472, 148, 372, 449, 490, 458, 353, 285, 89, 221, 445, 522, 107, 2, 426, 431, 162],
    [19, 60, 101, 142, 14, 128, 73, 137, 92, 133, 5, 119, 87, 32, 146, 114, 165, 37, 78, 23, 160, 105, 50, 18, 69, 110, 151, 96, 64, 9, 123, 91, 142, 14, 55, 146, 137, 82, 27, 164, 46, 87, 128, 50, 114, 155, 100, 68, 119, 160, 32, 123, 18, 59, 77, 141, 23, 64, 105, 27, 91, 132, 150, 45, 96, 137, 9, 77, 164, 36, 127, 118, 0, 41, 82, 150, 68, 109, 31, 22, 73, 114, 155, 127, 141, 86, 154, 95, 146, 18, 59, 31, 118, 159, 58, 168, 50, 91, 132, 8, 22, 63, 131, 72, 123, 164, 36, 81, 95, 136, 108, 122, 27, 68, 109, 131, 168, 40, 85, 26, 100, 141, 13, 35, 145, 113, 62, 99, 4, 45, 86, 108, 122, 17, 135, 3, 77, 118, 159, 12, 26, 90, 112, 76, 150, 22, 63, 158, 99, 163, 162, 149, 54, 95, 136, 62, 76, 67, 66, 53, 127, 168, 40, 135, 53, 140, 139, 126, 31, 72, 113, 39, 126, 44, 43, 7, 104, 145, 17, 16, 103, 117, 93, 57, 8, 122, 90, 89, 80, 21, 70, 107, 81, 26, 163, 162, 57, 94, 143, 11, 154, 99, 67, 66, 130, 71, 47, 84, 58, 76, 140, 139, 34, 144, 120, 157, 131, 149, 44, 43, 107, 48, 97, 61, 108, 53, 117, 20, 84, 121, 147, 134, 12, 126, 21, 93, 157, 25, 51, 38, 85, 30, 94, 143, 61, 98, 28, 111, 135, 103, 167, 47, 134, 2, 101, 15, 112, 80, 71, 120, 38, 75, 78, 88, 16, 153, 144, 24, 88, 148, 151, 161, 89, 57, 48, 97, 161, 52, 55, 42, 162, 130, 121, 1, 138, 29, 128, 115, 66, 34, 25, 74, 115, 102, 105, 92, 139, 107, 98, 147, 92, 6, 155, 142, 43, 84, 2, 51, 165, 79, 132, 46, 116, 157, 75, 124, 142, 152, 36, 119, 93, 61, 148, 28, 46, 56, 109, 23, 70, 134, 52, 101, 119, 129, 159, 73, 120, 38, 125, 5, 96, 33, 63, 146, 24, 111, 29, 78, 73, 106, 136, 50, 97, 88, 102, 151, 146, 10, 17, 100, 74, 161, 6, 55, 50, 156, 90, 4, 51, 65, 79, 105, 123, 60, 163, 77, 101, 138, 152, 9, 100, 133, 67, 127, 5, 42, 56, 59, 77, 37, 140, 31, 78, 115, 129, 132, 127, 110, 21, 104, 55, 19, 33, 36, 104, 14, 94, 8, 128, 92, 106, 13, 81, 87, 167, 154, 9, 165, 10, 86, 154, 160, 71, 131, 155, 69, 83, 159, 58, 64, 121, 12, 59, 142, 156, 63, 131, 137, 25, 85, 132, 46, 60, 40, 35, 114, 98, 135, 86, 119, 133, 113, 85, 18, 75, 112, 159, 23, 37, 90, 158, 91, 148, 16, 113, 96, 110, 163, 62, 164, 52, 162, 90, 73, 14, 44, 135, 68, 125, 139],
    [38, 79, 120, 161, 33, 74, 115, 156, 111, 152, 24, 65, 106, 147, 19, 60, 15, 56, 97, 138, 10, 51, 92, 133, 88, 129, 1, 42, 83, 124, 165, 37, 161, 33, 74, 115, 156, 28, 69, 110, 65, 106, 51, 19, 60, 101, 142, 14, 138, 10, 124, 92, 133, 5, 46, 87, 42, 83, 28, 165, 37, 78, 119, 160, 115, 156, 101, 69, 110, 151, 23, 64, 19, 60, 5, 142, 14, 55, 96, 137, 92, 133, 78, 46, 87, 128, 73, 41, 165, 37, 151, 119, 160, 32, 146, 114, 69, 110, 128, 23, 64, 105, 50, 18, 142, 14, 32, 96, 137, 9, 123, 91, 46, 87, 105, 0, 41, 82, 27, 164, 119, 160, 9, 73, 114, 155, 100, 68, 23, 64, 82, 146, 18, 59, 4, 141, 96, 137, 155, 50, 91, 132, 77, 45, 0, 41, 59, 123, 164, 36, 150, 118, 73, 114, 132, 100, 68, 109, 54, 22, 146, 18, 36, 77, 141, 13, 127, 95, 50, 91, 109, 150, 45, 86, 31, 168, 123, 164, 86, 127, 118, 159, 104, 72, 27, 68, 159, 104, 22, 63, 8, 145, 100, 141, 63, 8, 95, 136, 81, 122, 4, 45, 136, 81, 168, 40, 154, 26, 77, 118, 113, 154, 72, 113, 58, 99, 150, 22, 90, 58, 145, 17, 131, 3, 54, 95, 163, 131, 49, 90, 35, 76, 127, 168, 67, 35, 122, 163, 108, 149, 31, 72, 140, 108, 26, 67, 12, 53, 104, 145, 44, 12, 99, 140, 85, 126, 8, 49, 117, 85, 3, 44, 158, 30, 81, 122, 21, 158, 76, 117, 62, 103, 154, 26, 94, 62, 149, 21, 135, 7, 58, 99, 144, 135, 53, 94, 39, 80, 131, 3, 48, 39, 126, 167, 112, 153, 35, 76, 121, 112, 30, 71, 16, 57, 108, 149, 98, 16, 103, 144, 89, 34, 12, 53, 148, 89, 7, 48, 162, 107, 85, 126, 52, 162, 80, 121, 66, 11, 158, 30, 29, 43, 153, 25, 139, 84, 62, 103, 102, 116, 57, 98, 43, 157, 135, 7, 6, 20, 130, 2, 116, 61, 39, 80, 79, 166, 34, 75, 20, 134, 112, 153, 152, 70, 107, 148, 93, 38, 16, 57, 56, 143, 11, 52, 166, 111, 89, 130, 129, 24, 84, 125, 70, 15, 162, 34, 106, 74, 157, 29, 143, 88, 66, 107, 10, 51, 61, 102, 47, 161, 139, 11, 156, 124, 134, 6, 120, 65, 43, 84, 133, 28, 38, 79, 24, 138, 116, 157, 37, 5, 111, 152, 97, 42, 20, 61, 110, 78, 15, 56, 1, 115, 93, 134, 87, 151, 88, 129, 74, 19, 166, 38, 160, 128, 161, 33, 147, 92, 70, 111, 64, 32, 65, 106, 51, 165, 143, 15, 137, 9, 138, 10, 124, 69, 47, 88, 164, 82, 42, 83, 28, 142, 120, 161, 141, 59, 115, 156, 101, 46],
    [57, 98, 139, 11, 52, 93, 134, 6, 130, 2, 43, 84, 125, 166, 38, 79, 34, 75, 116, 157, 29, 70, 111, 152, 107, 148, 20, 61, 102, 143, 15, 56, 11, 52, 93, 134, 6, 47, 88, 129, 84, 125, 166, 38, 79, 120, 161, 33, 157, 29, 70, 111, 152, 24, 65, 106, 61, 102, 143, 15, 56, 97, 138, 10, 134, 6, 47, 88, 129, 1, 42, 83, 38, 79, 120, 161, 33, 74, 115, 156, 111, 152, 24, 65, 106, 147, 19, 60, 15, 56, 97, 138, 10, 51, 92, 133, 88, 129, 1, 42, 83, 124, 165, 37, 161, 33, 74, 115, 156, 28, 69, 110, 65, 106, 147, 19, 60, 101, 142, 14, 138, 10, 51, 92, 133, 5, 46, 87, 42, 83, 124, 165, 37, 78, 119, 160, 115, 156, 28, 69, 110, 151, 23, 64, 19, 60, 101, 142, 14, 55, 96, 137, 92, 133, 5, 46, 87, 128, 0, 41, 165, 37, 78, 119, 160, 32, 73, 114, 69, 110, 151, 23, 64, 105, 146, 18, 142, 14, 55, 96, 137, 9, 50, 91, 46, 87, 128, 0, 41, 82, 123, 164, 119, 160, 32, 73, 114, 155, 27, 68, 23, 64, 105, 146, 18, 59, 100, 141, 96, 137, 9, 50, 91, 132, 4, 45, 0, 41, 82, 123, 164, 36, 77, 118, 73, 114, 155, 27, 68, 109, 150, 22, 146, 18, 59, 100, 141, 13, 54, 95, 50, 91, 132, 4, 45, 86, 127, 168, 123, 164, 36, 77, 118, 159, 31, 72, 27, 68, 109, 150, 22, 63, 104, 145, 100, 141, 13, 54, 95, 136, 8, 49, 4, 45, 86, 127, 168, 40, 81, 122, 77, 118, 159, 31, 72, 113, 154, 26, 150, 22, 63, 104, 145, 17, 58, 99, 54, 95, 136, 8, 49, 90, 131, 3, 127, 168, 40, 81, 122, 163, 35, 76, 31, 72, 113, 154, 26, 67, 108, 149, 104, 145, 17, 58, 99, 140, 12, 53, 8, 49, 90, 131, 3, 44, 85, 126, 81, 122, 163, 35, 76, 117, 158, 30, 154, 26, 67, 108, 149, 21, 62, 103, 58, 99, 140, 12, 53, 94, 135, 7, 131, 3, 44, 85, 126, 167, 39, 80, 35, 76, 117, 158, 30, 71, 112, 153, 108, 149, 21, 62, 103, 144, 16, 57, 12, 53, 94, 135, 7, 48, 89, 130, 85, 126, 167, 39, 80, 121, 162, 34, 158, 30, 71, 112, 153, 25, 66, 107, 62, 103, 144, 16, 57, 98, 139, 11, 135, 7, 48, 89, 34, 2, 43, 84, 39, 80, 121, 162, 107, 75, 116, 157, 112, 153, 25, 66, 11, 148, 20, 61, 16, 57, 98, 139, 84, 52, 93, 134, 89, 130, 2, 43, 61, 125, 166, 38, 162, 34, 75, 116, 134, 29, 70, 111, 66, 107, 148, 20, 38, 102, 143, 15, 139, 11, 52, 93, 111, 6, 47, 88],
    [76, 117, 158, 30, 71, 112, 153, 25, 66, 107, 148, 20, 61, 149, 21, 62, 103, 144, 16, 57, 98, 139, 11, 52, 93, 134, 53, 94, 135, 7, 48, 89, 130, 2, 43, 84, 125, 166, 38, 126, 167, 39, 80, 121, 162, 34, 75, 116, 157, 29, 70, 111, 30, 71, 112, 153, 25, 66, 107, 148, 20, 61, 102, 143, 15, 103, 144, 16, 57, 98, 139, 11, 52, 93, 134, 6, 47, 88, 7, 48, 89, 130, 2, 43, 84, 125, 166, 38, 79, 120, 161, 80, 121, 162, 34, 75, 116, 157, 29, 70, 111, 152, 24, 65, 153, 25, 66, 107, 148, 20, 61, 102, 143, 15, 56, 97, 138, 57, 98, 139, 11, 52, 166, 134, 6, 47, 88, 129, 1, 42, 130, 2, 43, 84, 125, 70, 38, 79, 120, 161, 33, 74, 115, 34, 75, 116, 157, 29, 143, 111, 152, 24, 65, 106, 147, 19, 107, 148, 20, 61, 102, 24, 15, 56, 97, 138, 10, 51, 92, 11, 52, 93, 134, 6, 1, 88, 129, 1, 42, 83, 124, 165, 84, 125, 166, 38, 79, 74, 161, 33, 74, 115, 156, 28, 69, 157, 29, 70, 88, 152, 51, 65, 106, 147, 19, 60, 101, 142, 61, 102, 143, 161, 56, 124, 138, 10, 51, 92, 133, 5, 46, 134, 6, 47, 65, 129, 28, 42, 83, 124, 165, 37, 78, 119, 38, 79, 120, 138, 33, 5, 115, 156, 28, 69, 110, 151, 23, 111, 152, 24, 42, 106, 78, 19, 60, 101, 142, 14, 55, 96, 15, 56, 97, 115, 10, 151, 92, 133, 5, 46, 87, 128, 0, 88, 129, 1, 19, 83, 128, 165, 37, 78, 119, 160, 105, 73, 161, 33, 74, 92, 156, 32, 69, 14, 151, 23, 64, 9, 146, 65, 106, 147, 165, 60, 105, 142, 87, 55, 96, 137, 155, 50, 138, 10, 51, 142, 133, 9, 46, 160, 128, 0, 41, 59, 123, 42, 83, 124, 46, 37, 82, 119, 64, 32, 73, 114, 132, 27, 115, 156, 28, 119, 110, 59, 23, 137, 105, 146, 18, 36, 100, 19, 60, 101, 23, 14, 132, 96, 41, 9, 50, 91, 109, 4, 92, 133, 5, 96, 87, 36, 0, 114, 82, 123, 164, 13, 77, 165, 37, 78, 73, 160, 109, 73, 18, 155, 27, 68, 86, 150, 69, 110, 151, 146, 64, 86, 146, 91, 59, 100, 141, 159, 54, 142, 14, 55, 50, 137, 159, 50, 164, 132, 4, 45, 136, 127, 46, 87, 128, 123, 41, 63, 123, 141, 36, 77, 118, 113, 31, 119, 160, 32, 100, 114, 136, 27, 45, 109, 150, 22, 90, 104, 23, 64, 105, 77, 18, 40, 100, 118, 13, 54, 95, 163, 8, 96, 137, 9, 150, 91, 113, 4, 22, 86, 127, 168, 140, 81, 0, 41, 82, 127, 164, 90, 77, 95, 159, 31, 72, 44],
    [95, 136, 8, 49, 90, 131, 3, 44, 168, 40, 81, 122, 163, 35, 76, 117, 72, 113, 154, 26, 67, 108, 149, 94, 145, 17, 58, 99, 140, 12, 53, 167, 49, 90, 131, 3, 44, 85, 126, 71, 122, 163, 35, 76, 117, 158, 30, 144, 26, 67, 108, 149, 21, 62, 103, 48, 99, 140, 12, 53, 94, 135, 7, 121, 3, 44, 85, 126, 167, 39, 80, 25, 76, 117, 158, 30, 71, 112, 153, 98, 149, 21, 62, 103, 144, 16, 57, 2, 53, 94, 135, 7, 48, 89, 130, 75, 126, 167, 39, 80, 121, 162, 34, 148, 30, 71, 112, 153, 25, 66, 107, 52, 103, 144, 16, 57, 98, 139, 11, 125, 7, 48, 89, 130, 2, 43, 84, 29, 80, 121, 162, 34, 75, 116, 157, 102, 153, 25, 66, 107, 148, 20, 61, 6, 57, 98, 139, 11, 52, 93, 134, 79, 130, 2, 43, 84, 125, 166, 38, 152, 34, 75, 116, 157, 29, 70, 111, 56, 107, 148, 20, 61, 102, 143, 15, 129, 11, 52, 93, 134, 6, 47, 88, 33, 84, 125, 166, 38, 79, 120, 161, 106, 157, 29, 70, 111, 152, 24, 65, 10, 61, 102, 143, 15, 56, 97, 138, 83, 134, 6, 47, 88, 129, 1, 42, 156, 38, 79, 120, 161, 33, 74, 115, 60, 111, 152, 24, 65, 106, 147, 19, 133, 15, 56, 97, 138, 10, 51, 92, 37, 88, 129, 1, 42, 83, 124, 165, 14, 161, 33, 74, 115, 156, 28, 69, 87, 65, 106, 147, 19, 60, 101, 142, 160, 138, 10, 51, 92, 133, 5, 46, 64, 42, 83, 124, 165, 37, 78, 119, 137, 115, 156, 28, 69, 110, 151, 23, 41, 19, 60, 101, 142, 14, 55, 96, 114, 92, 133, 5, 46, 87, 128, 0, 18, 165, 37, 78, 119, 160, 32, 73, 91, 69, 110, 151, 23, 64, 105, 146, 164, 142, 14, 55, 96, 137, 9, 50, 141, 46, 87, 128, 0, 41, 82, 123, 45, 119, 160, 32, 73, 114, 155, 27, 118, 23, 64, 105, 146, 18, 59, 100, 22, 96, 137, 9, 50, 91, 132, 4, 168, 0, 41, 82, 123, 164, 36, 77, 72, 73, 114, 155, 27, 68, 109, 150, 145, 146, 18, 59, 100, 141, 13, 54, 122, 50, 91, 132, 4, 45, 86, 127, 99, 123, 164, 36, 77, 118, 159, 31, 3, 27, 68, 109, 150, 22, 63, 104, 149, 100, 141, 13, 54, 95, 136, 8, 126, 4, 45, 86, 127, 168, 40, 81, 30, 77, 118, 159, 31, 72, 113, 154, 103, 150, 22, 63, 104, 145, 17, 58, 7, 54, 95, 136, 8, 49, 90, 131, 153, 127, 168, 40, 81, 122, 163, 35, 57, 31, 72, 113, 154, 26, 67, 108, 107, 104, 145, 17, 58, 99, 140, 12, 11, 8, 49, 90, 131, 3, 44, 85, 84],
    [114, 155, 27, 68, 109, 150, 22, 63, 18, 59, 100, 141, 13, 54, 95, 136, 91, 132, 4, 45, 86, 127, 168, 40, 164, 36, 77, 118, 159, 31, 72, 113, 68, 109, 150, 22, 63, 104, 145, 17, 141, 13, 54, 95, 136, 8, 49, 90, 45, 86, 127, 168, 40, 81, 122, 163, 118, 159, 31, 72, 113, 154, 26, 67, 22, 63, 104, 145, 17, 58, 99, 140, 95, 136, 8, 49, 90, 131, 3, 44, 168, 40, 81, 122, 163, 35, 76, 117, 72, 113, 154, 26, 67, 108, 149, 21, 145, 17, 58, 99, 140, 12, 53, 94, 49, 90, 131, 3, 44, 85, 126, 167, 122, 163, 35, 76, 117, 158, 30, 71, 26, 67, 108, 149, 21, 62, 103, 144, 99, 140, 12, 53, 94, 135, 7, 48, 3, 44, 85, 126, 167, 39, 80, 121, 76, 117, 158, 30, 71, 112, 153, 25, 149, 21, 62, 103, 144, 16, 57, 98, 53, 94, 135, 7, 48, 89, 130, 2, 126, 167, 39, 80, 121, 162, 34, 75, 30, 71, 112, 153, 25, 66, 107, 148, 103, 144, 16, 57, 98, 139, 11, 52, 7, 48, 89, 130, 2, 43, 84, 125, 80, 121, 162, 34, 75, 116, 157, 29, 153, 98, 66, 107, 148, 20, 61, 102, 57, 75, 139, 84, 52, 93, 134, 79, 130, 148, 43, 61, 125, 166, 111, 152, 107, 52, 116, 134, 102, 70, 88, 56, 84, 125, 93, 88, 79, 143, 161, 129, 157, 102, 166, 161, 152, 47, 65, 106, 61, 79, 70, 65, 56, 120, 138, 83, 134, 152, 143, 138, 129, 24, 42, 156, 111, 56, 47, 42, 106, 97, 115, 60, 88, 129, 120, 115, 83, 1, 92, 133, 161, 106, 97, 92, 156, 74, 165, 110, 65, 83, 74, 165, 60, 147, 69, 87, 138, 156, 147, 142, 133, 51, 142, 160, 42, 60, 51, 46, 110, 124, 46, 64, 115, 133, 124, 119, 87, 28, 119, 137, 92, 110, 101, 96, 160, 101, 96, 41, 165, 87, 78, 73, 64, 5, 73, 114, 69, 160, 151, 146, 137, 78, 146, 91, 142, 64, 55, 50, 41, 151, 50, 164, 46, 137, 128, 123, 114, 55, 123, 68, 119, 41, 105, 100, 91, 128, 100, 141, 96, 114, 82, 77, 164, 32, 77, 45, 73, 91, 155, 150, 68, 105, 150, 118, 146, 164, 59, 54, 141, 9, 54, 95, 50, 68, 132, 127, 45, 82, 127, 168, 123, 141, 109, 104, 118, 155, 104, 72, 100, 45, 86, 81, 95, 59, 81, 145, 77, 118, 159, 154, 168, 132, 154, 49, 150, 95, 63, 58, 72, 36, 58, 122, 54, 168, 136, 131, 145, 109, 131, 99, 127, 72, 40, 108, 49, 13, 108, 76, 104, 145, 113, 85, 122, 86, 85, 149, 81, 49, 90, 158, 99, 159, 158, 53, 154, 122, 163, 62, 76, 63, 62, 126]
  ];

  // src/daily.ts
  var firstDay = "2026-01-01";
  var todayISO = () => (/* @__PURE__ */ new Date()).toLocaleDateString("sv-SE");
  var validDate = (s2) => /^\d{4}-\d{2}-\d{2}$/.test(s2) && Number.isFinite(Date.parse(s2)) && new Date(s2).toISOString().slice(0, 10) === s2;
  var dayOffset = (date) => Math.round((Date.parse(date) - Date.parse(firstDay)) / 864e5);
  function shiftMonth(date, step) {
    const d = new Date(date);
    d.setUTCMonth(d.getUTCMonth() + step, 1);
    return d.toISOString().slice(0, 10);
  }
  function monthGrid(date) {
    const first2 = shiftMonth(date, 0), next = shiftMonth(first2, 1);
    return { start: (new Date(first2).getUTCDay() + 6) % 7, days: dayOffset(next) - dayOffset(first2) };
  }
  var cost = (s2) => s2.split(" ").length;
  var labs = [
    33,
    34,
    35,
    36,
    13,
    14,
    37,
    15,
    16,
    38,
    39,
    17,
    40,
    49,
    23,
    41,
    42,
    43,
    44,
    45,
    46,
    47,
    48,
    50,
    18,
    19,
    51,
    52,
    53,
    20,
    21,
    22,
    24,
    25,
    26,
    27,
    56,
    28,
    54,
    55,
    29,
    30,
    31,
    32,
    ...Array.from({ length: 16 }, (_, i2) => 57 + i2)
  ];
  var literals = ["1 1 sub", "1", "2", "3"];
  var sizes = [3, 1, 1, 1];
  var compact = [
    "1 1 sub",
    "1",
    "2",
    "3",
    "2 sq",
    "2 3 add",
    "2 3 mul",
    "2 cube 1 sub",
    "2 cube",
    "3 sq",
    "3 sq 1 add",
    "3 sq 2 add",
    "3 sq 3 add",
    "3 sq 2 sq add",
    "3 sq 2 3 add add"
  ];
  function small(n4) {
    return n4 < 0 ? "1 " + small(1 - n4) + " sub" : compact[n4] ?? integer(n4);
  }
  function integer(n4) {
    if (n4 < 0) return "1 " + integer(1 - n4) + " sub";
    for (let i2 = literals.length; i2 <= n4; i2++) {
      let best = literals[i2 - 1] + " 1 add", size2 = sizes[i2 - 1] + 2;
      for (let k = 2; k <= i2 / 2; k++) {
        if (sizes[i2 - k] + sizes[k] + 1 < size2) {
          best = literals[i2 - k] + " " + literals[k] + " add";
          size2 = sizes[i2 - k] + sizes[k] + 1;
        }
        if (i2 % k === 0 && sizes[i2 / k] + sizes[k] + 1 < size2) {
          best = literals[i2 / k] + " " + literals[k] + " mul";
          size2 = sizes[i2 / k] + sizes[k] + 1;
        }
      }
      literals.push(best);
      sizes.push(size2);
    }
    return literals[n4];
  }
  var size = (n4) => n4 <= 7 ? 1 : n4 <= 10 ? 2 : n4 <= 14 ? 3 : n4 <= 21 ? 4 : 5;
  var entry = (v2, i2, x2) => v2.v[i2][0] === BigInt(x2) * v2.v[i2][1];
  var scalar2 = (v2) => entry(v2, 1, 0) && entry(v2, 2, 0) && v2.v[0][0] * v2.v[3][1] === v2.v[3][0] * v2.v[0][1];
  var mat = (f2) => (v2) => v2.k === "m" && f2(v2);
  function matrix(f2, a2, b2, j) {
    const A4 = small(a2), B5 = small(b2), C5 = small(-b2);
    const shear3 = (n4, upper) => "I " + (Math.abs(n4) === 1 ? "" : small(Math.abs(n4)) + " ") + (upper ? "E12" : "E21") + (Math.abs(n4) === 1 ? "" : " mul") + (n4 < 0 ? " sub" : " add");
    const u2 = shear3(a2, true), v2 = shear3(b2, false);
    const rotation = (sign3) => A4 + " I mul " + B5 + " E21 E12 sub mul " + sign3;
    switch (f2) {
      case 0:
      case 8:
      case 9:
      case 10: {
        const length = f2 === 0 ? 3 : f2 - 4;
        const factors2 = [a2, b2, 1 + j % 3, 1 + j % 2, 2, 1];
        const recipe = factors2.slice(0, length).map((k, i2) => shear3(k, (i2 + j) % 2 === 0) + (i2 ? " mul" : "")).join(" ");
        return [
          "Shear chain " + length,
          "Use integer row or column subtraction to undo alternating shears. Each quotient gives a shear coefficient.",
          recipe
        ];
      }
      case 1:
        return [
          "Signed volume",
          "Look for a diagonal scaling between two elementary shears.",
          u2 + " " + (j % 2 ? C5 : B5) + " E11 mul E22 add mul " + v2 + " mul"
        ];
      case 2:
        return [
          "Mirror plane",
          "A symmetric matrix can come from a matrix times its transpose. Look for an outer product.",
          A4 + " E11 mul " + B5 + " E21 mul add " + A4 + " E11 mul " + B5 + " E21 mul add trans mul"
        ];
      case 3:
        return [
          "Turntable",
          "Model a rational rotation with the matrix J = E\u2082\u2081 \u2212 E\u2081\u2082, where J\xB2 = \u2212I. Divide conjugate expressions.",
          rotation("add") + " " + rotation("sub") + " div"
        ];
      case 4:
        return [
          "Vanishing square",
          "Conjugation preserves nilpotence. Start with a multiple of E\u2082\u2081.",
          u2 + " " + B5 + " E21 mul mul " + shear3(-a2, true) + " mul",
          {
            goal: "A\xB2 = 0, A\u2081\u2081 = " + a2 * b2 + ", A\u2082\u2081 = " + b2,
            test: mat((x2) => zero(mul(x2, x2)) && entry(x2, 0, a2 * b2) && entry(x2, 2, b2))
          }
        ];
      case 5:
        return [
          "Oblique projection",
          "Choose a rank-one outer product with trace one. One row can be zero.",
          "E11 " + A4 + " " + B5 + " div E12 mul add",
          {
            goal: "P\xB2 = P, rank P = 1, P\u2081\u2082 = " + str(num(a2, b2)),
            test: mat(
              (x2) => eq(mul(x2, x2), x2) && eq(op("tr", x2), num(1)) && eq({ k: "n", v: [x2.v[1]] }, num(a2, b2))
            )
          }
        ];
      case 6:
        return [
          "Spectral data",
          "Factor the characteristic polynomial to find a triangular or diagonal solution.",
          A4 + " E11 mul " + B5 + " E22 mul sub",
          {
            goal: "tr A = " + (a2 - b2) + ", det A = \u2212" + a2 * b2,
            test: mat((x2) => eq(op("tr", x2), num(a2 - b2)) && eq(op("det", x2), num(-a2 * b2)))
          }
        ];
      case 7:
        return [
          "Quadratic law",
          "Use the roots of the scalar polynomial as eigenvalues. A repeated root needs a nonzero nilpotent part.",
          A4 + " E11 mul " + B5 + " E22 mul add E12 add",
          {
            goal: "A\xB2 \u2212 " + (a2 + b2) + "A + " + a2 * b2 + "I = 0, A non-scalar",
            test: mat((x2) => !scalar2(x2) && zero(add(add(mul(x2, x2), mul(num(-a2 - b2), x2)), mul(num(a2 * b2), I))))
          }
        ];
      case 11:
        return [
          "Two-way traffic",
          "Feed two sides of the depot. Use opposite off-diagonal matrix units to make the two products diagonal.",
          A4 + " E12 mul",
          {
            otherRecipe: B5 + " E21 mul",
            goal: "A\xB2 = B\xB2 = 0, AB \u2212 BA = diag(" + a2 * b2 + ", \u2212" + a2 * b2 + ")",
            test: (x2, y2) => x2.k === "m" && y2.k === "m" && zero(mul(x2, x2)) && zero(mul(y2, y2)) && eq(op("sub", mul(x2, y2), mul(y2, x2)), vec("m", a2 * b2, 0, 0, -a2 * b2))
          }
        ];
      default:
        return [
          "Matrix power",
          "Try factoring a square or a cube of a matrix with a simple off-diagonal entry.",
          u2 + " " + v2 + " mul " + (j % 2 ? "sq" : "cube")
        ];
    }
  }
  function spec(d, f2, j) {
    const a2 = 2 + (d === 0 ? j % 23 : j % 13), b2 = 1 + (d === 0 ? Math.floor(j / 23) % 23 : Math.floor(j / 13) % 13), c6 = 2 + (j * 7 + Math.floor(j / 13)) % 5;
    const constant = d === 0 ? integer : small;
    const A4 = constant(a2), B5 = constant(b2), C5 = constant(c6);
    const z5 = A4 + " " + B5 + " i mul add", x2 = "X " + A4 + " add", y2 = "X " + B5 + " sub", exp = A4 + " X mul exp";
    switch (d) {
      case 0: {
        if (f2 === 4 || f2 === 5) {
          const value = a2 * b2 + 3 * c6 + 24, low = 100 * Math.floor(value / 100), divisor = 7 + c6;
          const goal2 = f2 === 4 ? low + " \u2264 n < " + (low + 100) + ", n \u2261 " + value % 11 + " mod 11, n \u2261 " + value % 13 + " mod 13" : "n div " + divisor + " = " + Math.floor(value / divisor) + ", n mod 17 = " + value % 17;
          return [
            f2 === 4 ? "Residue hunt" : "Quotient line",
            f2 === 4 ? "Start at the first allowed residue modulo 11. Adding 11 subtracts 2 modulo 13." : "The quotient gives a short interval. Only one number there has the required remainder.",
            integer(value),
            { goal: goal2, test: (x3) => eq(x3, num(value)) }
          ];
        }
        return [
          [
            "Near a power",
            "Try a small correction to a perfect power.",
            A4 + " " + A4 + " mul " + A4 + " mul " + B5 + " add"
          ],
          [
            "Difference engine",
            "Look for two squares with the prescribed difference.",
            A4 + " " + A4 + " mul " + B5 + " " + B5 + " mul sub"
          ],
          [
            "Nested crates",
            "Work backwards from the last multiplication. A small remainder may reveal a useful factor.",
            A4 + " " + B5 + " mul " + C5 + " add " + B5 + " mul"
          ],
          [
            "Below the floor",
            "Build a large positive factor before the final subtraction.",
            B5 + " " + A4 + " " + A4 + " mul " + C5 + " mul sub"
          ],
          [
            "Parity split",
            "Check whether halving repeatedly reveals a small odd factor.",
            A4 + " " + B5 + " mul 2 mul 2 mul 2 mul"
          ],
          [
            "Offset product",
            "Try a product of two small factors followed by a single correction.",
            A4 + " " + B5 + " mul " + C5 + " sub"
          ]
        ][f2 < 4 ? f2 : f2 - 2];
      }
      case 1:
        return [
          [
            "Reciprocal sum",
            "Undo a common denominator by separating unit fractions.",
            A4 + " inv " + B5 + " inv add"
          ],
          [
            "Mixed ratio",
            "Separate the integer part and invert the remaining fraction.",
            A4 + " " + B5 + " inv add"
          ],
          [
            "Continued fraction",
            "Invert the target and peel away an integer at each step.",
            A4 + " " + B5 + " " + C5 + " inv add inv add inv"
          ],
          [
            "Negative slope",
            "The sign can be made with subtraction before dividing.",
            "1 " + A4 + " sq " + B5 + " add sub " + C5 + " div"
          ],
          [
            "Ratio squared",
            "Check if the reduced numerator and denominator are both squares.",
            A4 + " " + B5 + " div sq"
          ],
          [
            "Reciprocal gap",
            "Consider the difference of two reciprocal squares.",
            A4 + " sq inv " + B5 + " sq inv sub"
          ],
          [
            "Shifted cube",
            "Look for a cube close to a multiple of the numerator.",
            A4 + " cube 1 add " + B5 + " div"
          ],
          [
            "Harmonic workshop",
            "Invert first, then look for a sum of reciprocals.",
            A4 + " inv " + B5 + " inv add inv"
          ]
        ][f2];
      case 2:
        return [
          ["Gaussian square", "Look at the norm and a double angle.", z5 + " sq"],
          ["Third turn", "Look for a Gaussian integer whose cube is the target.", z5 + " cube"],
          [
            "Unit circle",
            "Divide a complex number by its modulus. The ratio of coordinates gives its direction.",
            z5 + " " + z5 + " abs div"
          ],
          [
            "Conjugate ratio",
            "A complex number divided by its conjugate has unit modulus.",
            z5 + " " + z5 + " conj div"
          ],
          ["Reciprocal plane", "What happens to the denominator when you invert the result?", z5 + " inv"],
          ["Quarter turn", "Multiplication by i swaps coordinates and changes one sign.", z5 + " i mul"],
          [
            "Gaussian product",
            "Factor the squared modulus. A small factor may correspond to a Gaussian divisor.",
            z5 + " " + C5 + " i sub mul"
          ],
          [
            "Complex quotient",
            "Clear the rational denominator by multiplying by a small complex number.",
            z5 + " " + C5 + " i add div"
          ]
        ][f2];
      case 3:
        return [
          ["Repeated root", "A repeated root is shared with the derivative.", x2 + " sq " + y2 + " mul"],
          [
            "Chain press",
            "Read the result as a shifted square inside another square.",
            x2 + " sq " + B5 + " sub sq"
          ],
          [
            "Slope factory",
            "Build a product first. Differentiate only at the end.",
            x2 + " cube " + y2 + " sq mul diff"
          ],
          [
            "Change of variable",
            "Look for a polynomial in a simpler expression.",
            x2 + " cube X sq " + B5 + " X mul sub comp"
          ],
          [
            "Three crossings",
            "Use integer roots of opposite signs. Divide out one linear factor at a time.",
            x2 + " " + y2 + " mul X " + C5 + " add mul"
          ],
          [
            "Even symmetry",
            "Replace X\xB2 by a new variable and factor the result.",
            "X sq " + A4 + " add X sq " + B5 + " sub mul"
          ],
          [
            "Difference of cubes",
            "Subtract two monic cubics so that the leading terms cancel.",
            x2 + " cube " + y2 + " cube sub"
          ],
          [
            "Scaled roots",
            "The rational root theorem helps when the leading coefficient is not one.",
            A4 + " X mul 1 sub " + y2 + " sq mul"
          ]
        ][f2];
      case 4:
        return matrix(f2, a2, b2, j);
      case 5:
        return [
          ["Memory line", "Use a second-order linear recurrence starting at 0, 1.", A4 + " " + B5 + " rec"],
          [
            "Cumulative pulse",
            "Undo a prefix sum by inspecting consecutive differences.",
            A4 + " " + B5 + " rec sum"
          ],
          [
            "Geometric drift",
            "Separate exponential growth from a constant increment per tick.",
            A4 + " prod " + B5 + " sum add"
          ],
          ["Rising factorial", "Look at the ratios of consecutive terms.", A4 + " sum " + B5 + " add prod"],
          [
            "Curved staircase",
            "Finite differences reduce polynomial growth by one degree.",
            A4 + " sum " + B5 + " add sq sum"
          ],
          [
            "Alternating signal",
            "Try a recurrence with a negative coefficient on the older term.",
            A4 + " " + small(-b2) + " rec"
          ],
          [
            "Difference signal",
            "A forward difference consumes one extra term at the start.",
            A4 + " " + B5 + " rec delta"
          ],
          ["Two clocks", "Check for a sum of two geometric progressions.", A4 + " prod " + B5 + " prod add"]
        ][f2];
      default: {
        const k = 1 + j % 7, h2 = 1 + Math.floor(j / 13) % 10, K2 = small(k), H3 = small(h2), e = K2 + " X mul exp", p4 = H3 + " X mul exp";
        const solution = A4 + " " + p4 + " mul";
        return [
          [
            "Initial value",
            "A constant logarithmic derivative suggests a single exponential.",
            solution,
            {
              goal: "f\u2032 = " + h2 + "f, f(0) = " + a2,
              test: (v2) => v2.k === "f" && eq(op("origin", v2), num(a2)) && eq(op("diff", v2), mul(num(h2), v2))
            }
          ],
          [
            "Product rule",
            "Differentiate a polynomial times an exponential in one step.",
            x2 + " sq " + p4 + " mul diff"
          ],
          [
            "Zero constant",
            "Find a simple derivative of the target, then integrate from zero.",
            p4 + " X " + A4 + " add mul integrate"
          ],
          ["Two frequencies", "Separate the two exponential terms before adding.", exp + " " + p4 + " sub"],
          [
            "Resonance",
            "Try X times an exponential before differentiating twice.",
            "X " + A4 + " add " + p4 + " mul diff diff"
          ],
          [
            "Rescaling",
            "Compose an exponential polynomial with a linear inner function.",
            x2 + " " + e + " mul " + small(1 + h2 % 4) + " X mul comp"
          ],
          ["Square pulse", "Look for a perfect square in exponential form.", p4 + " " + A4 + " sub sq"],
          [
            "Repeated integral",
            "Differentiate twice to remove the two integration constants.",
            p4 + " " + A4 + " mul integrate integrate"
          ]
        ][f2];
      }
    }
  }
  function candidate(d, f2, j) {
    const [name2, lead, witness, rule2] = spec(d, f2, j);
    let recipe = witness;
    if (d === 0 && !rule2) {
      const n4 = Number(str(reference(recipe)[0]));
      const scaled = (n5) => {
        if (Math.abs(n5) <= 600) return integer(n5);
        if (n5 < 0) return "1 " + scaled(1 - n5) + " sub";
        let best = "";
        for (let v2 = 2; v2 <= 9; v2++) {
          const r3 = n5 % v2, t3 = scaled((n5 - r3) / v2) + " " + integer(v2) + " mul" + (r3 ? " " + integer(r3) + " add" : "");
          if (!best || cost(t3) < cost(best)) best = t3;
        }
        return best;
      };
      const short2 = scaled(n4);
      if (cost(short2) < cost(recipe)) recipe = short2;
    }
    const count = 10;
    const stream2 = d === 5 ? reference(recipe, count + 1).slice(0, count) : void 0;
    const target = stream2 || rule2 ? void 0 : reference(recipe)[0];
    const par = cost(recipe) + (rule2?.otherRecipe ? cost(rule2.otherRecipe) : 0);
    return {
      name: name2,
      d,
      lead,
      recipe,
      par,
      count,
      stream: stream2,
      target,
      hint: lead,
      difficulty: size(par),
      goal: rule2?.goal ?? (stream2 ? stream2.slice(0, 4).map(str).join(", ") + " \u2026" : str(target)),
      paired: !!rule2?.otherRecipe,
      otherRecipe: rule2?.otherRecipe,
      test: rule2?.test ?? ((x2) => !!target && eq(x2, target))
    };
  }
  function position(date) {
    const day = dayOffset(date), round = Math.floor(day / 8);
    return { domain: (day % 8 + 3 * round + 3) % 8, index: round % 480 };
  }
  function legacyDaily(date) {
    if (!validDate(date) || date < firstDay) throw Error("Invalid calendar date");
    const { domain: d, index: i2 } = position(date);
    if (d === 7) {
      const labSlot = labs[(i2 * 37 + 17) % 60], order4 = inputOrders[labSlot - 1];
      return {
        ...order4,
        labSlot,
        difficulty: order4.par <= 10 ? 1 : order4.par <= 20 ? 2 : order4.par <= 35 ? 3 : order4.par <= 50 ? 4 : 5
      };
    }
    const order3 = calibrated({ ...candidate(d, i2 % (d === 4 ? 13 : 8), deck[d][i2]), par: budgets.days[d][i2] }, "day" + d + ":" + i2);
    return { ...order3, difficulty: size(order3.par) };
  }
  var qualityDayStart = "2026-12-27";
  var structuralDayStart = "2027-03-01";
  function daily(date) {
    if (!validDate(date) || date < firstDay) throw Error("Invalid calendar date");
    const { domain: domain3 } = position(date);
    if (date >= structuralDayStart) {
      const round2 = Math.floor((dayOffset(date) - dayOffset(structuralDayStart)) / 8);
      if (domain3 === 7) return structuralLab(round2);
      const { f: f2, j } = structuralPosition(domain3, round2), mission2 = structuralMission(domain3, f2, j);
      return { ...mission2, difficulty: size(mission2.par) };
    }
    const round = Math.floor((dayOffset(date) - dayOffset(qualityDayStart)) / 8);
    const selected2 = domain3 < 7 && round >= 0 ? qualityDays[domain3]?.[round] : void 0;
    return selected2 ? { ...selected2, difficulty: size(selected2.par) } : legacyDaily(date);
  }

  // src/game.ts
  var domains = [
    "Integers",
    "Rationals",
    "Complex numbers",
    "Polynomials",
    "Matrices",
    "Sequences",
    "Functions"
  ];
  var symbols = ["\u2124", "\u211A", "\u2102", "X", "M\u2082", "u\u2099", "\u0192"];
  var resources = (d) => [
    "1",
    "2",
    "3",
    ...d >= 2 ? ["i"] : [],
    ...d >= 3 ? ["X"] : [],
    ...d >= 4 ? ["I", "E11", "E12", "E21", "E22"] : []
  ];
  var catalog = {
    feed: ["Input", "X", 0, 0, "Input station. Sends one value per row."],
    belt: ["Belt", "\xBB", 1, 0, "Drag a path. Tap a belt to choose which side can feed it."],
    cross: ["Crossing", "\u21E2", 2, 0, "Two independent straight belts. Rotate to align both arrows. Free."],
    src: ["Source", "2", 0, 0, "Produces one raw item every three ticks."],
    add: ["Add", "+", 2, 0, "A + B. Scalars added to matrices multiply I."],
    mul: ["Multiply", "\xD7", 2, 0, "A \xD7 B, in that order."],
    sub: ["Subtract", "\u2212", 2, 0, "A \u2212 B. Swap inputs in the inspector."],
    quo: ["Quotient", "q", 2, 0, "Euclidean quotient of A by B."],
    mod: ["Remainder", "%", 2, 0, "Nonnegative remainder of A modulo B."],
    split: ["Splitter", "\u2442", 1, 0, "Copies to connected outputs in front and on both sides. Feed from behind."],
    lag: ["Lag", "z\u207B\xB9", 1, 0, "Output the previous value for each new item. Starts at zero."],
    sum: ["Accumulator", "\u03A3", 1, 0, "Running sum. Tap to switch to product or reset."],
    register: [
      "Register",
      "R",
      1,
      0,
      "Emits a seed once, then forwards input. Loop back through a splitter to generate a recurrence."
    ],
    merger: ["Merger", "\u21C9", 1, 0, "Combine up to three input streams into one. Round-robin arbitration; waits only when every input is empty."],
    distributor: ["Distributor", "\u21F6", 1, 0, "Alternates items evenly among connected outlets (front, clockwise, counterclockwise). Unlike Splitter, never copies cargo. A blocked selected outlet waits."],
    priorityMerger: ["Priority merger", "P\u2191", 1, 0, "Combine up to three streams. Prefer the rear input, then the counterclockwise and clockwise inputs."],
    overflow: ["Overflow valve", "\u21B3", 1, 0, "Feed from behind. Send each item forward if the next slot is free; otherwise divert clockwise. If both are blocked, wait."],
    tunnelIn: ["Tunnel entrance", "IN", 1, 0, "Send cargo to the first aligned Tunnel exit 1\u201312 tiles ahead. Other tunnel endpoints obstruct a pairing; ordinary machinery above is unaffected. Free."],
    tunnelOut: ["Tunnel exit", "OUT", 1, 0, "Receive only from the aligned paired Tunnel entrance behind. Output to the tile in front. Free."],
    constant: ["Constant Processor", "x\u22C6c", 1, 0, "One variable input; one built-in raw resource. Choose the operation, constant and operand order in the inspector. No free extra source."],
    dual: ["Dual Processor", "q/r", 2, 0, "One or two inputs, two distinct outputs. Unary modes feed from behind. Binary modes: A enters top, B behind. First result exits forward, second clockwise. Connect both outlets."],
    pipeline: ["Pipeline Processor", "P\xB2", 2, 0, "Two machining slots execute the selected operation concurrently. Same processing latency, FIFO output, one item per tick maximum. Unary or binary configuration. Requires sustained supply to beat a standard machine."],
    compare: ["Comparator", "\u2264", 2, 0, "Compare A and B. Output 1 if true, 0 otherwise. Equality works for all objects; order comparisons need rational scalars."],
    multiplexer: ["Multiplexer", "MUX", 3, 0, "Facing right: A enters top, B left, C bottom. C=1 consumes A; C=0 consumes B. Only the selected object and C are consumed. Waits for the selected stream."],
    selector: ["Selector", "?", 3, 0, "Facing right: A enters from top, B from left, C from bottom. Consume all three; output A for C=1, B for C=0."],
    switch: ["Switch", "\u21B3", 2, 0, "Facing right: data enters left, condition C enters top. Route data right if C=1, down if C=0. Unconnected selected exits block."],
    buffer: ["Buffer", "\u25A4", 1, 0, "FIFO storage. Absorb bursts and release them in input order. Tap to set capacity."],
    delay: ["Delay", "\u231B", 1, 0, "FIFO delay. Add a configurable number of ticks to each item without changing its value."],
    counter: ["Counter", "#", 1, 0, "Output 1, 2, 3\u2026 on successive input items. Restarts at zero when the factory resets."],
    test: ["Tester", "=", 2, 0, "Compare A and B exactly. Output 1 if equal or 0 otherwise."],
    program: ["Program", "\u0192", 1, 1, "Run a chain of up to four unary operations. Tap to program."],
    filter: ["Filter", "\u22C8", 1, 0, "Pass only matching items. Tap to configure."],
    div: ["Divide", "\xF7", 2, 1, "Exact A / B. For matrices, A times the inverse of B."],
    inv: ["Inverse", "1/a", 1, 1, "Reciprocal or matrix inverse."],
    sq: ["Square", "a\xB2", 1, 1, "Multiply an item by itself."],
    cube: ["Cube", "a\xB3", 1, 1, "Raise an item to the third power."],
    conj: ["Conjugate", "z\u0304", 1, 2, "Reverse the sign of the imaginary part."],
    abs: ["Modulus", "|z|", 1, 2, "Exact length. Use it as divisor B to normalize a nonzero complex number."],
    arg: ["Argument", "arg", 1, 2, "Principal angle in (\u2212\u03C0, \u03C0]. Symbolic angles ship directly."],
    re: ["Real part", "Re", 1, 2, "Extract the real component."],
    im: ["Imaginary", "Im", 1, 2, "Extract the imaginary coefficient."],
    diff: ["Derivative", "D", 1, 3, "Differentiate a polynomial or function."],
    comp: ["Compose", "\u2218", 2, 3, "Evaluate polynomial A at B. For exponential sums, B must be kX."],
    row: ["Row", "a b", 2, 4, "Pack two rational entries into a row."],
    mat: ["Assemble", "M", 2, 4, "Stack row A over row B."],
    trans: ["Transpose", "A\u1D40", 1, 4, "Exchange rows and columns."],
    det: ["Determinant", "det", 1, 4, "Compute ad \u2212 bc."],
    tr: ["Trace", "tr", 1, 4, "Add the two diagonal entries."],
    delta: [
      "Difference",
      "\u0394",
      1,
      5,
      "Outputs each term minus the previous one. The first input initializes the machine."
    ],
    rec: [
      "Recurrence",
      "u\u2099",
      2,
      5,
      "Starts at 0, 1. Each next term is A times the last plus B times the one before."
    ],
    exp: ["Exponential", "e\u02E3", 1, 6, "Send X or kX to produce exp(kX), for integer k."],
    integrate: ["Integral", "\u222B", 1, 6, "Integrate from 0 to X. The answer vanishes at zero."],
    origin: ["At zero", "f(0)", 1, 6, "Evaluate a polynomial or function at zero."],
    hub: ["Depot", "", 1, 0, "Deliver consecutive correct shipments to complete the order."]
  };
  var filters = [
    "Nonzero",
    "Positive scalar",
    "Even integer",
    "Integer",
    "Invertible matrix",
    "Idempotent"
  ];
  function accept(v2, f2) {
    const [x2, y2] = v2.v[0];
    switch (f2) {
      case 1:
        return v2.k === "sqrt" || v2.k === "n" && x2 > 0n;
      case 2:
        return v2.k === "n" && y2 === 1n && x2 % 2n === 0n;
      case 3:
        return v2.k === "n" && y2 === 1n;
      case 4:
        return v2.k === "m" && !zero(op("det", v2));
      case 5:
        return eq(mul(v2, v2), v2);
      default:
        return !zero(v2);
    }
  }
  var exact = (name2, d, target, hint, par, count = 8) => ({
    name: name2,
    d,
    target,
    goal: str(target),
    test: (a2) => eq(a2, target),
    hint,
    par,
    count
  });
  var z2 = (...v2) => vec("c", ...v2);
  var p2 = (...v2) => vec("p", ...v2);
  var m = (...v2) => vec("m", ...v2);
  var classic = [
    exact(
      "First shipment",
      0,
      num(5),
      "Place a right-facing belt in the orange gap. The adder combines 2 and 3. Keep the line running until eight crates reach the depot.",
      3
    ),
    exact(
      "Double shift",
      0,
      num(6),
      "Tap the adder and choose Replace. Select Multiply to turn 2 and 3 into 6.",
      3
    ),
    exact(
      "One more turn",
      0,
      num(9),
      "Tap the source marked 2 and change its output to 3. Use Multiply at the junction.",
      3
    ),
    exact(
      "Prime time",
      0,
      num(7),
      "Feed 2 and 3 to Multiply. Add another 1 to the result. Draw the second line from a new source into the side of Add.",
      5
    ),
    exact(
      "Heavy industry",
      0,
      num(17),
      "Build 3 \xD7 3, multiply by 2, then subtract 1. Swap the inputs of Subtract if needed.",
      7
    ),
    exact(
      "Split decision",
      1,
      num(2, 3),
      "Use Divide with 2 on input A and 3 on B. Tap the machine to swap A and B.",
      3
    ),
    exact("In reverse", 1, num(1, 9), "Square 3, then use Inverse. A single input is enough for each.", 3),
    exact("Fine balance", 1, num(5, 6), "Combine the reciprocals of 2 and 3.", 5),
    exact("Compound interest", 1, num(25, 4), "Square the sum of 1 and 3/2.", 6),
    exact("Precision work", 1, num(27, 8), "Cube a ratio of two adjacent integers.", 4),
    exact("Imaginary cargo", 2, z2(2, 1), "Set one source to i and add 2.", 3),
    exact("Mirror line", 2, z2(3, -2), "Build 3 + 2i and pass it through Conjugate. Subtraction also works.", 5),
    exact("Quarter turn", 2, z2(-3, 4), "Square a complex number with real part 1 and imaginary part 2.", 6),
    exact("True heading", 2, op("arg", z2(-1, 1)), "Feed i \u2212 1 to Argument. It lies in quadrant II.", 4),
    {
      name: "On the circle",
      d: 2,
      goal: "|z| = 1, Re(z) \xB7 Im(z) \u2260 0",
      hint: "Split 1 + i into two streams. Divide the original by its modulus, or divide 2 + i by its conjugate.",
      par: 6,
      count: 6,
      test: (a2) => (a2.k === "c" || a2.k === "rad") && !!a2.v[0][0] && !!a2.v[1][0] && eq(op("abs", a2), num(1))
    },
    exact("Variable supply", 3, p2(1, 1), "X is a raw resource. Add the constant 1.", 3),
    exact("Perfect square", 3, p2(1, 2, 1), "Route X + 1 through Square.", 4),
    exact("Chain rule", 3, p2(3, 6, 3), "Differentiate the cube of X + 1.", 5),
    exact(
      "Factor floor",
      3,
      p2(4, 10, 6),
      "Look for linear factors with constant terms 1 and 4, or 2 and 2. Try (3X + 2)(2X + 2).",
      10
    ),
    {
      name: "Three roots",
      d: 3,
      goal: "Cubic with 3 distinct real roots",
      hint: "A cubic with a positive discriminant qualifies. Try a difference of two odd powers of X.",
      par: 4,
      count: 6,
      test: cubic
    },
    exact("Off diagonal", 4, m(0, 1, 1, 0), "Add E12 and its transpose, or combine two elementary sources.", 3),
    {
      name: "Unit determinant",
      d: 4,
      goal: "det A = 1, A \u2260 \xB1I",
      hint: "Add a strictly upper triangular matrix to I.",
      par: 3,
      count: 8,
      test: (a2) => a2.k === "m" && !eq(a2, I) && !eq(a2, m(-1, 0, 0, -1)) && eq(op("det", a2), num(1))
    },
    {
      name: "Vanishing act",
      d: 4,
      goal: "A\xB2 = 0, A \u2260 0, tr(A\u1D40A) > 1",
      hint: "Double an off-diagonal matrix unit. The trace condition rules out a single unit.",
      par: 3,
      count: 6,
      test: (a2) => a2.k === "m" && !zero(a2) && zero(mul(a2, a2)) && accept(op("sub", op("tr", mul(op("trans", a2), a2)), num(1)), 1)
    },
    {
      name: "Projection",
      d: 4,
      goal: "A\xB2 = A, rank A = 1, A \u2260 A\u1D40",
      hint: "Make a projection with first row (1, 1) and second row zero.",
      par: 3,
      count: 6,
      test: (a2) => a2.k === "m" && eq(mul(a2, a2), a2) && eq(op("tr", a2), num(1)) && !eq(a2, op("trans", a2))
    },
    {
      name: "Order matters",
      d: 4,
      goal: "AB \u2260 BA, det A = det B = 1",
      hint: "Build two shear matrices by adding E12 and E21 separately to I. Feed two sides of the same depot.",
      par: 6,
      count: 6,
      paired: true,
      test: (a2, b2) => a2.k === "m" && b2.k === "m" && [a2, b2].every((v2) => eq(op("det", v2), num(1))) && !eq(mul(a2, b2), mul(b2, a2))
    }
  ];
  var baseOrders = expand(classic);
  baseOrders.forEach((m3, i2) => {
    m3.par = budgets.campaign[i2];
    Object.assign(m3, calibrated(m3, "base" + i2));
    if (m3.lanes) {
      const independent = budgets.independent[Math.floor(i2 / 32) * 8 + i2 % 32 - 24];
      m3.twoStar = Math.max(Math.ceil(m3.par * 1.25), independent);
    }
  });
  var industrialStart = baseOrders.length + inputOrders.length;
  var industrialEnd = industrialStart + industrialOrders.length;
  var routingStart = industrialEnd;
  var logisticsStart = routingStart + routingOrders.length + congruenceOrders.length;
  var logisticsRevisionStart = logisticsStart + logisticsOrders.length;
  var workshopStart = logisticsRevisionStart + logisticsRevisionOrders.length;
  var signalStart = workshopStart + workshopOrders.length;
  var levels = [...baseOrders, ...inputOrders, ...industrialOrders, ...routingOrders, ...congruenceOrders, ...logisticsOrders, ...logisticsRevisionOrders, ...workshopOrders, signalExchange];
  var labSlotIndex = (slot2) => slot2 <= inputOrders.length ? baseOrders.length + slot2 - 1 : routingStart + slot2 - inputOrders.length - 1;
  var labSlotNumber = (index) => index >= routingStart ? inputOrders.length + index - routingStart + 1 : index - baseOrders.length + 1;
  var sandbox = {
    name: "Open workshop",
    d: 6,
    goal: "Any output",
    hint: "All machines are available. Tap the depot to inspect the last delivery or turn it into a challenge.",
    par: 0,
    count: 0,
    test: () => true
  };
  function classicDaily(date) {
    let s2 = Number(date.replaceAll("-", "")), d = s2 % 5, a2 = 2 + s2 % 7, b2 = 1 + s2 * 13 % 5;
    return exact(
      "Daily challenge",
      d,
      [num(a2 * b2 + 7), num(a2 * a2 + 1, b2 + 3), z2(a2, -b2), p2(a2 * b2, a2 + b2, 1), m(1 + a2 * b2, a2, b2, 1)][d],
      [
        "Multiply " + a2 + " by " + b2 + ", then add 7. Build 7 as 2 \xD7 3 + 1.",
        "Square " + a2 + " and add 1. Divide the result by " + (b2 + 3) + ".",
        "Multiply i by " + b2 + ". Subtract that stream from " + a2 + ".",
        "Multiply (X + " + a2 + ") by (X + " + b2 + ").",
        "Build I + " + a2 + "E\u2081\u2082 on input A and I + " + b2 + "E\u2082\u2081 on B of Multiply. Keep this order."
      ][d],
      budgets.classic[d][s2 % 7],
      10
    );
  }
  function beltInlet(n4) {
    return n4.mode === 1 ? (n4.dir + 2) % 4 : n4.mode === 2 ? (n4.dir + 3) % 4 : n4.mode === 3 ? (n4.dir + 1) % 4 : void 0;
  }
  var dx = [1, 0, -1, 0];
  var dy = [0, 1, 0, -1];
  var key = (x2, y2) => x2 + "," + y2;
  function layout(i2, referenceFloor = false) {
    const cells = [];
    const put = (x2, y2, id2 = "belt", dir2 = 0, res2) => cells.push({ x: x2, y: y2, id: id2, dir: dir2, res: res2 });
    if (levels[i2]?.logistics) return logisticsFloor(levels[i2].logistics);
    if (levels[i2]?.industrial) return industrialFloor(levels[i2]);
    const task3 = levels[i2]?.task;
    if (task3) return terminals(task3);
    if (levels[i2]?.lanes)
      return levels[i2].lanes.map((_, lane2) => ({
        x: 5,
        y: referenceFloor ? lane2 * 48 - (levels[i2].d === 0 ? Math.min(lane2, 5) * 36 : 0) : lane2 * spacing,
        id: "hub",
        dir: 0,
        lane: lane2
      }));
    i2 = legacyIndex(i2);
    put(5, 0, "hub");
    if (i2 >= 0 && i2 < 6 || i2 === 10 || i2 === 15 || i2 === 20) {
      for (const s2 of [-1, 1]) {
        const r3 = i2 === 10 ? ["2", "i"] : i2 === 15 ? ["X", "1"] : i2 === 20 ? ["E12", "E21"] : ["2", "3"];
        put(-5, s2 * 2, "src", 0, r3[s2 === -1 ? 0 : 1]);
        for (let x2 = -4; x2 < -1; x2++) put(x2, s2 * 2);
        for (let j = 2; j > 0; j--) put(-1, j * s2, "belt", s2 === 1 ? 3 : 1);
      }
      if (i2 < 3) put(-1, 0, i2 === 2 ? "mul" : "add");
      for (let x2 = 0; x2 < 5; x2++) if (!(i2 === 0 && x2 === 2)) put(x2, 0);
    }
    return cells;
  }
  var Factory = class {
    constructor(cells, mission2, deliver2, cadence = 3, seed = 1, scenario, headless = false) {
      this.cells = cells;
      this.mission = mission2;
      this.deliver = deliver2;
      this.cadence = cadence;
      this.headless = headless;
      if (mission2.task) this.batch = new Batch(mission2.task, seed, scenario);
      if (mission2.logistics) this.freight = new FreightLedger(mission2.logistics);
      for (const c6 of cells)
        this.nodes.set(key(c6.x, c6.y), {
          ...c6,
          input: /* @__PURE__ */ new Map(),
          out: /* @__PURE__ */ new Map(),
          inlets: [],
          exits: this.outputs(c6)
        });
      this.nodeList = [...this.nodes.values()];
      for (const n4 of this.nodes.values()) if (n4.id === "tunnelIn") {
        for (let distance = 1; distance <= 12; distance++) {
          const end = this.at(n4.x + distance * dx[n4.dir], n4.y + distance * dy[n4.dir]);
          if (end?.id !== "tunnelIn" && end?.id !== "tunnelOut") continue;
          if (end.id === "tunnelOut" && end.dir === n4.dir && !this.tunnelOrigins.has(key(end.x, end.y))) {
            this.tunnelPairs.set(key(n4.x, n4.y), end);
            this.tunnelOrigins.set(key(end.x, end.y), n4);
          }
          break;
        }
      }
      for (const n4 of this.nodes.values()) n4.neighbors = dx.map((x2, d) => this.at(n4.x + x2, n4.y + dy[d]));
      for (const n4 of this.nodes.values()) {
        n4.inlets = this.ports(n4);
        n4.arityCount = this.arity(n4);
      }
      for (const n4 of this.nodes.values()) {
        n4.targets = dx.map((_, d) => {
          const t3 = this.outlet(n4, d);
          return this.connected(n4, d, t3) ? t3 : void 0;
        });
        if (["split", "distributor", "overflow", "dual"].includes(n4.id))
          n4.activeExits = n4.exits.filter((d) => this.connected(n4, d));
        else n4.activeExits = n4.exits;
        if (n4.id === "priorityMerger") n4.priorityPorts = [(n4.dir + 2) % 4, (n4.dir + 3) % 4, (n4.dir + 1) % 4].filter((d) => n4.inlets.includes(d));
      }
    }
    batch;
    freight;
    nodes = /* @__PURE__ */ new Map();
    moves = [];
    nodeList;
    tunnelPairs = /* @__PURE__ */ new Map();
    tunnelOrigins = /* @__PURE__ */ new Map();
    time = 0;
    at(x2, y2) {
      return this.nodes.get(key(x2, y2));
    }
    near(n4, d) {
      const neighbors = n4.neighbors;
      return neighbors ? neighbors[d] : this.at(n4.x + dx[d], n4.y + dy[d]);
    }
    outlet(n4, d) {
      return n4.id === "tunnelIn" ? this.tunnelPairs.get(key(n4.x, n4.y)) : this.near(n4, d);
    }
    inletSource(n4, d) {
      return n4.id === "tunnelOut" ? this.tunnelOrigins.get(key(n4.x, n4.y)) : this.near(n4, d);
    }
    tunnelPartner(n4) {
      return n4.id === "tunnelIn" ? this.tunnelPairs.get(key(n4.x, n4.y)) : this.tunnelOrigins.get(key(n4.x, n4.y));
    }
    outputs(n4) {
      if (n4.id === "cross" || n4.id === "switch" || n4.id === "overflow" || n4.id === "dual") return [n4.dir, (n4.dir + 1) % 4];
      return n4.id === "hub" ? [] : ["split", "distributor"].includes(n4.id) ? [n4.dir, (n4.dir + 1) % 4, (n4.dir + 3) % 4] : [n4.dir];
    }
    ports(n4) {
      if (n4.id === "src" || n4.id === "feed") return [];
      if (n4.id === "tunnelOut") return this.tunnelOrigins.has(key(n4.x, n4.y)) ? [(n4.dir + 2) % 4] : [];
      const ds = [3, 2, 1, 0].map((t3) => (t3 + n4.dir) % 4).filter((d) => {
        const other = this.near(n4, d);
        return other && !this.outputs(n4).includes(d) && this.outputs(other).includes((d + 2) % 4) && other.id !== "tunnelIn";
      });
      if (n4.id === "belt") {
        const side = beltInlet(n4);
        return side === void 0 ? ds : ds.filter((d) => d === side);
      }
      if (n4.id === "switch") return [(n4.dir + 2) % 4, (n4.dir + 3) % 4].filter((d) => ds.includes(d));
      if (["distributor", "overflow", "tunnelIn"].includes(n4.id)) return ds.filter((d) => d === (n4.dir + 2) % 4);
      if (n4.id === "pipeline" && pipelineArity(n4) === 1 || n4.id === "dual" && dualArity(n4) === 1) return ds.filter((d) => d === (n4.dir + 2) % 4);
      if (n4.id === "selector" || n4.id === "multiplexer") return ds;
      return n4.flip ? ds.reverse() : ds;
    }
    arity(n4) {
      return n4.id === "dual" ? dualArity(n4) : n4.id === "pipeline" ? pipelineArity(n4) : n4.id === "hub" && this.mission.paired ? 2 : catalog[n4.id][2];
    }
    connected(n4, d, t3 = this.outlet(n4, d)) {
      return !!t3 && t3.inlets.includes((d + 2) % 4) && (t3.id !== "tunnelOut" || this.tunnelOrigins.get(key(t3.x, t3.y)) === n4);
    }
    canTransfer(n4, d, t3 = this.outlet(n4, d)) {
      return !!t3 && !t3.input.has((d + 2) % 4) && this.connected(n4, d, t3);
    }
    step(drain = false) {
      if (!this.headless) this.moves = [];
      const batch = this.batch;
      if (batch?.failure || batch?.complete && !drain) return;
      this.time++;
      const sourceTick = (this.time - 1) % this.cadence === 0;
      for (const n4 of this.nodeList) {
        if (n4.id === "cross") {
          for (const d of n4.exits) {
            const back = (d + 2) % 4, item = n4.input.get(back);
            if (!item || n4.out.has(d)) continue;
            if (!this.headless) (n4.receivedPorts ??= /* @__PURE__ */ new Map()).set(back, item);
            n4.input.delete(back);
            n4.out.set(d, item);
            n4.tick = this.time;
          }
          continue;
        }
        if (n4.id === "pipeline") {
          const problem = processorProblem(n4, this.mission.d);
          if (problem) {
            n4.err = problem;
            continue;
          }
          const queue = n4.queue ??= [];
          const release = () => {
            if (!n4.out.size && queue[0]?.ready <= this.time) {
              const { v: v2 } = queue.shift();
              n4.out.set(n4.dir, v2);
              n4.last = v2;
            }
          };
          release();
          const ports2 = n4.inlets, l2 = n4.arityCount;
          if (ports2.length > l2) {
            n4.err = "Too many inputs";
            continue;
          }
          const siteCycle = this.freight?.spec.cycle;
          if (ports2.length === l2 && ports2.every((d) => n4.input.has(d)) && queue.length + n4.out.size < 2 && (!siteCycle || n4.tick === void 0 || this.time - n4.tick >= siteCycle)) {
            const args2 = ports2.map((d) => n4.input.get(d));
            if (!this.headless) n4.receivedPorts = new Map(n4.input);
            n4.input.clear();
            n4.tick = this.time;
            n4.err = void 0;
            try {
              let v2 = calculatePipeline(n4, args2[0], args2[1]);
              if (batch) v2 = batch.trace(v2, args2);
              if (this.freight?.spec.revision) v2 = this.freight.trace(v2, args2);
              queue.push({ v: v2, ready: this.time + processingTicks(n4, this.mission, args2) - 1 });
            } catch (e) {
              n4.err = e.message;
            }
            release();
          }
          continue;
        }
        if (n4.id === "buffer" || n4.id === "delay") {
          const ports2 = n4.inlets;
          if (ports2.length > 1) {
            n4.err = "Too many inputs";
            continue;
          }
          const queue = n4.queue ??= [];
          if (!n4.out.size && queue.length && queue[0].ready <= this.time) {
            const { v: v2 } = queue.shift();
            n4.out.set(n4.dir, v2);
            n4.last = v2;
            n4.tick = this.time;
          }
          const item = n4.input.get(ports2[0]);
          const lag = n4.id === "delay" ? delays[n4.mode ?? 0] ?? 1 : 0;
          const capacity = n4.id === "delay" ? lag + 1 : capacities[n4.mode ?? 0] ?? 4;
          if (item && queue.length < capacity) {
            if (!this.headless) n4.receivedPorts = /* @__PURE__ */ new Map([[ports2[0], item]]);
            n4.input.delete(ports2[0]);
            if (!lag && !queue.length && !n4.out.size) {
              n4.out.set(n4.dir, item);
              n4.last = item;
              n4.tick = this.time;
            } else queue.push({ v: item, ready: this.time + lag });
          }
          continue;
        }
        if (n4.id === "tunnelIn" || n4.id === "tunnelOut") {
          if (!this.tunnelPartner(n4)) {
            n4.err = "No aligned tunnel partner within 12 tiles";
            continue;
          }
        }
        if (n4.out.size || n4.readyAt !== void 0 && this.time <= n4.readyAt) continue;
        if (n4.id === "belt" || n4.id === "tunnelIn" || n4.id === "tunnelOut") {
          const ports2 = n4.inlets;
          if (ports2.length > 1) {
            n4.err = "Too many inputs";
            continue;
          }
          const item = n4.input.get(ports2[0]);
          if (!item) continue;
          if (!this.headless) {
            const received = n4.receivedPorts ??= /* @__PURE__ */ new Map();
            received.clear();
            for (const [d, v2] of n4.input) received.set(d, v2);
          }
          n4.input.clear();
          n4.err = void 0;
          n4.tick = this.time;
          n4.last = item;
          n4.out.set(n4.dir, item);
          continue;
        }
        if (n4.id === "merger" || n4.id === "priorityMerger") {
          const ports2 = n4.priorityPorts ?? n4.inlets;
          for (let i2 = 0; i2 < ports2.length; i2++) {
            const j = ((n4.id === "priorityMerger" ? 0 : n4.turn ?? 0) + i2) % ports2.length, d = ports2[j], v2 = n4.input.get(d);
            if (!v2) continue;
            n4.input.delete(d);
            if (!this.headless) n4.receivedPorts = /* @__PURE__ */ new Map([[d, v2]]);
            n4.out.set(n4.dir, v2);
            n4.last = v2;
            n4.tick = this.time;
            n4.turn = (j + 1) % ports2.length;
            break;
          }
          continue;
        }
        if (n4.id === "register" && !n4.last) {
          n4.last = source(n4.res || "1");
          n4.out.set(n4.dir, n4.last);
          n4.tick = this.time;
          continue;
        }
        if (n4.id === "distributor" || n4.id === "overflow") {
          const rear = (n4.dir + 2) % 4, item = n4.input.get(rear);
          if (!item) continue;
          const connected = n4.activeExits;
          if (!connected.length) {
            n4.err = "Connect an outlet";
            continue;
          }
          n4.err = void 0;
          const side = n4.id === "distributor" ? connected[(n4.turn ?? 0) % connected.length] : n4.dir;
          n4.out.set(side, item);
          n4.last = item;
          n4.tick = this.time;
          if (!this.headless) n4.receivedPorts = /* @__PURE__ */ new Map([[rear, item]]);
          n4.input.delete(rear);
          if (n4.id === "distributor") n4.turn = ((n4.turn ?? 0) + 1) % connected.length;
          continue;
        }
        if (n4.id === "multiplexer") {
          const [a3, b3, c6] = [(n4.dir + 3) % 4, (n4.dir + 2) % 4, (n4.dir + 1) % 4];
          if (!n4.inlets.includes(c6)) {
            n4.err = "Connect condition C";
            continue;
          }
          const command = n4.input.get(c6);
          if (!command) continue;
          if (this.freight?.spec.cycle && n4.tick !== void 0 && this.time - n4.tick < this.freight.spec.cycle) continue;
          let selected2;
          try {
            selected2 = flag(command) ? a3 : b3;
          } catch (e) {
            n4.input.delete(c6);
            if (!this.headless) n4.receivedPorts = /* @__PURE__ */ new Map([[c6, command]]);
            n4.err = e.message;
            n4.tick = this.time;
            continue;
          }
          if (!n4.inlets.includes(selected2)) {
            n4.err = "Connect selected input " + (selected2 === a3 ? "A" : "B");
            continue;
          }
          n4.err = void 0;
          const item = n4.input.get(selected2);
          if (!item) continue;
          if (!this.headless) n4.receivedPorts = /* @__PURE__ */ new Map([[selected2, item], [c6, command]]);
          n4.input.delete(selected2);
          n4.input.delete(c6);
          const v2 = batch ? batch.trace(item, [item, command]) : item;
          n4.out.set(n4.dir, v2);
          n4.last = v2;
          n4.tick = this.time;
          continue;
        }
        const ports = n4.inlets, l = n4.arityCount;
        if (l && ports.length > l) {
          n4.err = "Too many inputs";
          continue;
        }
        if (n4.id === "dual" && n4.activeExits.length !== 2) {
          n4.err = "Connect both result outlets";
          continue;
        }
        if (n4.id === "dual" || n4.id === "constant") {
          const error = processorProblem(n4, this.mission.d);
          if (error) {
            n4.err = error;
            continue;
          }
        }
        if (l && (ports.length < l || ports.some((d) => !n4.input.has(d)))) continue;
        if (n4.id === "hub" && this.freight && !pulse2(this.freight.spec.customers[n4.lane ?? 0].pattern, this.time)) continue;
        if (n4.id === "hub" && this.mission.depotService && !pulse2(this.mission.depotService[n4.lane ?? 0], this.time)) continue;
        if (!l && !(this.freight && n4.id === "feed" ? pulse2(this.freight.spec.sources[n4.lane].pattern, this.time) : sourceTick)) continue;
        if (this.freight?.spec.cycle && n4.tick !== void 0 && !["hub", "feed", "src", "split", "filter", "switch", "register"].includes(n4.id) && this.time - n4.tick < this.freight.spec.cycle) continue;
        const args = ports.map((d) => n4.input.get(d));
        if (this.mission.processing) {
          const duration = processingTicks(n4, this.mission, args);
          n4.readyAt = duration > 1 ? this.time + duration - 1 : void 0;
        }
        if (!this.headless && ports.length) n4.receivedPorts = new Map(n4.input);
        n4.input.clear();
        n4.err = void 0;
        n4.tick = this.time;
        const [a2, b2, condition] = args;
        try {
          if (n4.id === "hub") {
            n4.last = a2;
            n4.received = args;
            const lane2 = n4.lane ?? 0, order3 = this.mission.lanes?.[lane2] ?? this.mission;
            if (batch) {
              const ok2 = batch.receive(lane2, a2);
              if (!ok2) n4.err = batch.failure.reason;
              this.deliver(ok2, args, lane2);
              if (!ok2) return;
              continue;
            }
            if (this.freight) {
              const ok2 = this.freight.receive(lane2, a2, this.time);
              if (!ok2) n4.err = this.freight.lastIssue;
              this.deliver(ok2, args, lane2);
              continue;
            }
            const index = n4.sent ?? 0;
            if (order3.stream && index >= order3.stream.length) continue;
            const ok = order3.stream ? eq(a2, order3.stream[index]) : order3.cycle ? eq(a2, order3.cycle[index % order3.cycle.length]) : order3.test(a2, b2);
            if (!ok) n4.err = order3.stream || order3.cycle ? "Wrong term. Edit or restart the line." : "Rejected";
            if (order3.stream && !ok) n4.sent = order3.stream.length;
            else if (ok) n4.sent = index + 1;
            this.deliver(ok, args, lane2);
            continue;
          }
          if (n4.id === "dual") {
            const pair2 = calculateDual(n4, a2, b2).map((v3) => batch ? batch.trace(v3, args) : this.freight?.spec.revision ? this.freight.trace(v3, args) : v3);
            n4.last = pair2[0];
            n4.lastOutputs = /* @__PURE__ */ new Map([[n4.dir, pair2[0]], [(n4.dir + 1) % 4, pair2[1]]]);
            for (const [d, v3] of n4.lastOutputs) n4.out.set(d, v3);
            continue;
          }
          let v2 = a2;
          if (n4.id === "feed") {
            const row = n4.sent ?? 0;
            if (this.freight) v2 = this.freight.emit(n4.lane, this.time);
            else {
              if (!batch || row >= batch.rows.length) continue;
              v2 = batch.emit(n4.lane, row);
            }
            n4.sent = row + 1;
          } else if (n4.id === "src") v2 = batch ? source(n4.res) : n4.rawValue ??= source(n4.res);
          else if (n4.id === "lag") {
            v2 = n4.previous ?? num(0);
            n4.previous = a2;
          } else if (n4.id === "delta") {
            const prev = n4.previous;
            n4.previous = a2;
            if (!prev) continue;
            v2 = op("sub", a2, prev);
          } else if (n4.id === "rec") {
            const seq3 = n4.seq ??= [];
            v2 = seq3.length < 2 ? num(seq3.length) : add(mul(a2, seq3[1]), mul(b2, seq3[0]));
            seq3.push(v2);
            if (seq3.length > 2) seq3.shift();
          } else if (n4.id === "test") v2 = num(eq(a2, b2) ? 1 : 0);
          else if (n4.id === "compare") v2 = compare(a2, b2, n4.mode ?? 0);
          else if (n4.id === "selector") v2 = flag(condition) ? a2 : b2;
          else if (n4.id === "switch") {
            const side = flag(b2) ? n4.dir : (n4.dir + 1) % 4;
            v2 = batch ? batch.trace(a2, args) : a2;
            n4.last = v2;
            n4.out.set(side, v2);
            continue;
          } else if (n4.id === "constant") v2 = calculateConstant(n4, a2);
          else if (n4.id === "counter") v2 = counterValue(n4.sent = (n4.sent ?? 0) + 1);
          else if (n4.id === "program") {
            if (!batch && n4.memoA === a2 && n4.memoValue) v2 = n4.memoValue;
            else {
              for (const k of n4.program || ["sq"]) v2 = op(k, v2);
              if (!batch) {
                n4.memoA = a2;
                n4.memoValue = v2;
              }
            }
          } else if (n4.id === "filter") {
            if (!accept(a2, n4.mode || 0)) continue;
          } else if (n4.id === "sum") v2 = n4.acc = n4.acc ? (n4.mode ? mul : add)(n4.acc, a2) : a2;
          else if (n4.id !== "split" && n4.id !== "register") {
            if (!batch && n4.memoA === a2 && n4.memoB === b2 && n4.memoValue) v2 = n4.memoValue;
            else {
              v2 = op(n4.id, a2, b2);
              if (!batch) {
                n4.memoA = a2;
                n4.memoB = b2;
                n4.memoValue = v2;
              }
            }
          }
          if (batch && args.length && !["belt", "split", "tunnelIn", "tunnelOut"].includes(n4.id)) v2 = batch.trace(v2, args);
          if (this.freight?.spec.revision && args.length && !["split", "filter", "register"].includes(n4.id)) v2 = this.freight.trace(v2, args);
          n4.last = v2;
          for (const d of n4.activeExits) n4.out.set(d, v2);
        } catch (e) {
          n4.err = e.message;
        }
      }
      for (const n4 of this.nodeList)
        for (const [pending, v2] of n4.out) {
          if (n4.readyAt !== void 0 && this.time < n4.readyAt) continue;
          const front = n4.targets[n4.dir];
          const d = n4.id === "overflow" ? front && !front.input.has((n4.dir + 2) % 4) ? n4.dir : (n4.dir + 1) % 4 : pending;
          const t3 = n4.targets[d], back = (d + 2) % 4;
          if (!t3 || t3.input.has(back)) continue;
          t3.input.set(back, v2);
          n4.out.delete(pending);
          if (this.headless) {
            if (n4.transferTick !== this.time) {
              n4.transferTick = this.time;
              n4.transferCount = 0;
              n4.transferMask = 0;
            }
            n4.transferCount++;
            n4.transferMask |= 1 << d;
          } else this.moves.push({ x: n4.x, y: n4.y, d, v: v2 });
        }
    }
  };

  // src/pilot-reserves.ts
  var pilotReserves = { "83": [40, 40, 40, 60], "84": [60, 60, 40, 60], "113": [20, 40, 60], "145": [40, 20, 60], "146": [40, 40, 20, 60], "149": [60, 40, 40, 40, 40, 60] };

  // src/foundry-pars.ts
  var foundryPars = { "24": { "machines": 22, "compact": 347, "sources": 4 }, "25": { "machines": 35, "compact": 488, "sources": 6 }, "26": { "machines": 54, "compact": 1205, "sources": 4 }, "27": { "machines": 76, "compact": 1445, "sources": 9 }, "28": { "machines": 89, "compact": 1896, "sources": 11 }, "29": { "machines": 137, "compact": 2247, "sources": 38 }, "30": { "machines": 177, "compact": 3699, "sources": 39 }, "31": { "machines": 246, "compact": 4199, "sources": 44 }, "56": { "machines": 17, "compact": 269, "sources": 3 }, "57": { "machines": 25, "compact": 358, "sources": 6 }, "58": { "machines": 27, "compact": 463, "sources": 6 }, "59": { "machines": 59, "compact": 1001, "sources": 9 }, "60": { "machines": 78, "compact": 1403, "sources": 12 }, "61": { "machines": 121, "compact": 2071, "sources": 22 }, "62": { "machines": 133, "compact": 2493, "sources": 18 }, "63": { "machines": 210, "compact": 4475, "sources": 27 }, "88": { "machines": 8, "compact": 110, "sources": 2 }, "89": { "machines": 15, "compact": 163, "sources": 6 }, "90": { "machines": 17, "compact": 218, "sources": 6 }, "91": { "machines": 32, "compact": 470, "sources": 7 }, "92": { "machines": 48, "compact": 680, "sources": 10 }, "93": { "machines": 74, "compact": 1201, "sources": 14 }, "94": { "machines": 87, "compact": 1313, "sources": 19 }, "95": { "machines": 125, "compact": 2335, "sources": 21 }, "120": { "machines": 10, "compact": 131, "sources": 3 }, "121": { "machines": 18, "compact": 212, "sources": 6 }, "122": { "machines": 27, "compact": 385, "sources": 7 }, "123": { "machines": 34, "compact": 429, "sources": 10 }, "124": { "machines": 52, "compact": 749, "sources": 13 }, "125": { "machines": 77, "compact": 1418, "sources": 18 }, "126": { "machines": 144, "compact": 2287, "sources": 35 }, "127": { "machines": 199, "compact": 3918, "sources": 45 }, "152": { "machines": 12, "compact": 142, "sources": 3 }, "153": { "machines": 19, "compact": 264, "sources": 6 }, "154": { "machines": 26, "compact": 340, "sources": 10 }, "155": { "machines": 44, "compact": 603, "sources": 12 }, "156": { "machines": 65, "compact": 927, "sources": 21 }, "157": { "machines": 94, "compact": 1450, "sources": 27 }, "158": { "machines": 119, "compact": 2035, "sources": 29 }, "159": { "machines": 173, "compact": 3123, "sources": 46 } };

  // src/foundries.ts
  var designs3 = [
    {
      name: "Foundry",
      formulas: {
        U: "3 3 mul 3 mul 3 mul 3 mul 3 mul 2 2 mul 2 mul 2 mul 2 mul 2 mul add",
        V: "3 3 mul 3 mul 2 2 mul 2 mul 2 mul add",
        W: "U V add",
        Q: "U V quo",
        R: "U V mod",
        H: "W V mul",
        J: "V 1 add",
        K: "W 2 2 mul 2 mul 2 mul 2 mul 2 mul 2 mul 2 mul mul R add"
      },
      products: [
        ["Forged cores", "U", "Look for a sum of two prime powers."],
        ["Alloy billets", "W", "The core stream plus a common small alloy charge."],
        ["Reduction gears", "Q", "Euclidean quotient of the core by the alloy charge."],
        ["Trim inventory", "R", "The remainder of the same Euclidean division."],
        ["Heavy bearings", "H", "Scale the alloy billets by the alloy charge."],
        ["Oversize bearings", "W J mul", "Reuse the billets and vary the multiplier."],
        ["Precision rings", "H U sub", "The heavy bearing stream also supplies this order."],
        ["Square clearance", "U W V add mul", "Use a difference of two squares."],
        ["Packed tags", "K", "Use a binary shift and the remainder stream."],
        ["Packed quotient", "K V quo", "Carry the tagged parts through a reduction line."],
        ["Packed residue", "K V mod", "Recover the remainder from the tagged parts."],
        ["Reinforced frames", "W U R sub mul R add", "Combine the heavy bearings with the old quotient and residue."]
      ],
      briefs: [
        "Establish a core-and-alloy supply.",
        "Start the Euclidean reduction line and increase core production.",
        "Recover leftover material while increasing the alloy supply.",
        "Introduce a new bearing line without abandoning reduction.",
        "Scale up core output and diversify the bearing line.",
        "Use existing intermediates for two distinct finishing processes.",
        "Introduce binary packing and reuse the reduction line.",
        "Complete the packing network and reinforce the original bearings."
      ]
    },
    {
      name: "Refinery",
      formulas: {
        U: "3 cube 2 add 3 sq 2 add div",
        V: "3 sq 2 sub 3 cube 1 sub div",
        S: "U V add",
        D: "U V sub",
        P: "U V mul",
        Q: "U V div",
        H: "P 2 mul S div",
        K: "D S div"
      },
      products: [
        ["Pressure ratio", "U", "Factor the numerator and denominator independently."],
        ["Mixed pressure", "S", "Blend the first ratio with a second, smaller fraction."],
        ["Differential pressure", "D", "Share both fractions between the sum and difference."],
        ["Reciprocal mixture", "S inv", "Invert the blended pressure stream."],
        ["Compound pressure", "P", "Multiply the two base ratios."],
        ["Ratio transfer", "Q", "Divide the two base ratios."],
        ["Harmonic regulator", "H", "The harmonic mean uses the product and sum already in production."],
        ["Quadratic regulator", "S sq D sq sub", "Exploit the difference of squares of the sum and difference."],
        ["Cross-ratio", "K", "Divide the pressure difference by the mixture."],
        ["Cross-ratio return", "K inv", "The previous regulator can be inverted."],
        ["Cubic compensation", "K cube P mul", "Use the cross-ratio together with the old product."],
        ["Final calibration", "H K add inv", "Combine the harmonic regulator with the cross-ratio."]
      ],
      briefs: [
        "Build two related pressure products.",
        "Split the input ratios to make a differential line.",
        "Introduce inversion and raise the blend rate.",
        "Use both pressure streams in a compound product.",
        "Expand the pressure transfer network.",
        "Add harmonic and quadratic regulators without duplicating all ratios.",
        "Build a shared cross-ratio and its inverse.",
        "Finish the precision calibration network."
      ]
    },
    {
      name: "Signal works",
      formulas: {
        U: "3 i sub inv i add",
        V: "1 2 sq i mul add 2 i add div",
        S: "U V add",
        D: "U V sub",
        P: "U V mul",
        Q: "U V div",
        Z: "S S abs div"
      },
      products: [
        ["Optical amplitude", "U", "Form a single Gaussian quotient."],
        ["Squared amplitude", "U sq", "Share the amplitude before squaring it."],
        ["Mirrored amplitude", "U conj", "Conjugate the same optical stream."],
        ["Reciprocal amplitude", "U inv", "Invert the amplitude."],
        ["Interference sum", "S", "Mix the original amplitude with another Gaussian quotient."],
        ["Interference difference", "D", "Share the two amplitudes between add and subtract."],
        ["Modulated signal", "P", "Multiply the two amplitudes."],
        ["Phase compensation", "Q", "Divide the two amplitudes."],
        ["In-phase component", "S sq re", "Square the interference sum; extract its real component."],
        ["Quadrature component", "S sq im", "The same square supplies the imaginary component."],
        ["Signal intensity", "S abs sq", "The squared modulus is the signal intensity."],
        ["Unit direction", "Z", "Normalize the shared interference sum by its exact modulus."]
      ],
      briefs: [
        "Establish an amplitude and a transformed stream.",
        "Add conjugation and increase the original amplitude output.",
        "Supply reciprocals at the same time as the existing signals.",
        "Introduce a second amplitude and mix both signals.",
        "Use the same inputs to produce a differential signal.",
        "Build modulation and phase compensation on shared streams.",
        "Extract Cartesian components from the same nonlinear signal.",
        "Measure intensity and normalize the direction."
      ]
    },
    {
      name: "Profile mill",
      formulas: {
        U: "X 2 sub sq X 3 add mul",
        V: "X 1 add X 2 sub mul",
        W: "U V mul",
        T: "W X 2 add comp",
        R: "W X 2 mul comp"
      },
      products: [
        ["Machined profile", "U", "Factor the cubic with a double root."],
        ["Profile slope", "U diff", "Use a shared upstream polynomial."],
        ["Profile curvature", "U diff diff", "Differentiate the slope once more."],
        ["Translated profile", "U X 1 add comp", "Compose the original profile with a translation."],
        ["Composite profile", "W", "Share the profile and a new quadratic factor."],
        ["Composite slope", "W diff", "Derive the composite profile once."],
        ["Offset tooling", "T", "Translate the composite profile."],
        ["Scaled tooling", "R", "Compose with a scaling rather than a translation."],
        ["Even profile", "W W 1 2 sub X mul comp add 2 div", "Separate the even part of the composite profile."],
        ["Odd profile", "W W 1 2 sub X mul comp sub 2 div", "Share the reflected polynomial with the even-part line."],
        ["Offset curvature", "T diff diff", "Derive an existing offset product twice."],
        ["Final contour", "T R sub diff", "Differentiate the difference of two previous profiles."]
      ],
      briefs: [
        "Build a profile and its first derivative.",
        "Extract curvature and raise the base profile rate.",
        "Add translation without duplicating all upstream operations.",
        "Introduce a new factor and a composite profile.",
        "Supply the composite slope while increasing the base output.",
        "Reuse the composite product for two different compositions.",
        "Separate the even and odd parts using a shared reflection.",
        "Complete the finishing network with higher-order derivatives."
      ]
    },
    {
      name: "Matrix works",
      formulas: {
        U: "I 2 E12 mul add I 3 E21 mul add mul",
        V: "2 1 row 1 1 row mat",
        W: "U V mul",
        Z: "V U mul",
        P: "W E11 mul W inv mul"
      },
      products: [
        ["Transmission matrix", "U", "Compose an upper and a lower shear."],
        ["Reverse transmission", "U inv", "Invert the original transmission."],
        ["Transposed transmission", "U trans", "A common matrix feeds both branches."],
        ["Squared transmission", "U sq", "Reuse the original matrix before squaring."],
        ["Forward assembly", "W", "Multiply the transmission by a second matrix."],
        ["Reverse assembly", "Z", "Use the same matrices in reversed order."],
        ["Commutator", "W Z sub", "Subtract the forward and reverse products."],
        ["Change of basis", "W U inv mul", "Conjugate the second matrix by the first."],
        ["Assembly inverse", "W inv", "Invert the forward assembly."],
        ["Gram matrix", "W trans W mul", "Share the forward assembly with a transpose-and-product branch."],
        ["Oblique projection", "P", "Conjugate an elementary projection by the forward assembly."],
        ["Complementary projection", "I P sub", "Reuse the projection and subtract it from the identity."]
      ],
      briefs: [
        "Build an invertible transmission and its inverse.",
        "Add transposition and raise transmission output.",
        "Supply powers of the same transmission at a different rate.",
        "Introduce a second matrix and an ordered product.",
        "Supply the reverse product while scaling up the transmission.",
        "Use noncommutativity in two new assembly lines.",
        "Add matrix inversion and a Gram matrix.",
        "Build complementary projectors from one change of basis."
      ]
    }
  ];
  var foundrySizes = [2, 3, 4, 5, 6, 8, 10, 12];
  var raisesByWorld = [
    [[], [[0, 40]], [[1, 40]], [[2, 40]], [[0, 60]], [[4, 40], [6, 40]], [[1, 60], [5, 40]], [[2, 60], [8, 40]]],
    [[], [[1, 40]], [[0, 40]], [[3, 40]], [[1, 60]], [[4, 40]], [[2, 40], [5, 40]], [[0, 60], [3, 60], [6, 40], [9, 40]]],
    [[], [[1, 40]], [[2, 40]], [[0, 40]], [[1, 60]], [[4, 40], [7, 40]], [[0, 60], [5, 40]], [[2, 60], [6, 40], [9, 40], [11, 40]]],
    [[], [[1, 40]], [[0, 40]], [[2, 40]], [[1, 60]], [[4, 40], [5, 40]], [[3, 40], [6, 40]], [[4, 60], [7, 40], [8, 40], [11, 40]]],
    [[], [[1, 40]], [[0, 40]], [[2, 40]], [[1, 60]], [[4, 40], [5, 40]], [[0, 60], [3, 40]], [[4, 60], [6, 40], [8, 40], [9, 40]]]
  ];
  function expand2(recipe, formulas2) {
    return recipe.split(" ").map((t3) => Object.hasOwn(formulas2, t3) ? expand2(formulas2[t3], formulas2) : t3).join(" ");
  }
  function foundryIndex(d, stage) {
    return d * 32 + 24 + stage;
  }
  var foundries = designs3.map((design, d) => {
    const quotas = [];
    const products2 = design.products.map(([name2, formula, lead]) => {
      const recipe = expand2(formula, design.formulas), target = reference(recipe)[0];
      return { name: name2, d, goal: str(target), test: (v2) => eq(v2, target), target, recipe, lead, hint: lead, par: 0, count: 20 };
    });
    return foundrySizes.map((n4, stage) => {
      const previous = quotas.length;
      while (quotas.length < n4) quotas.push(20);
      for (const [lane2, rate2] of raisesByWorld[d][stage]) quotas[lane2] = rate2;
      const par = foundryPars[foundryIndex(d, stage)]?.machines ?? 1;
      return calibrateIndustry({
        name: design.name + " " + (stage + 1),
        d,
        goal: n4 + " continuous depots",
        lanes: products2.slice(0, n4),
        count: 20,
        par,
        processing: stage < 3 ? 1 : 2,
        industrial: { index: -1, quotas: quotas.map(timedQuota) },
        foundry: { stage, previous, brief: design.briefs[stage] },
        hint: design.briefs[stage],
        test: () => false
      }, d * 8 + stage);
    });
  });
  function foundryFloor(m3) {
    return m3.lanes.map((_, lane2) => {
      const district = Math.floor(lane2 / 4);
      return { id: "hub", dir: 0, lane: lane2, x: 5 + district % 2 * 18, y: Math.floor(district / 2) * 28 + lane2 % 4 * 6 };
    });
  }

  // src/late-foundry-pars.ts
  var lateFoundryPars = { "184": { "machines": 15, "compact": 181, "sources": 3 }, "185": { "machines": 22, "compact": 284, "sources": 6 }, "186": { "machines": 23, "compact": 367, "sources": 6 }, "187": { "machines": 38, "compact": 603, "sources": 9 }, "188": { "machines": 45, "compact": 686, "sources": 10 }, "189": { "machines": 56, "compact": 870, "sources": 14 }, "190": { "machines": 77, "compact": 1146, "sources": 19 }, "191": { "machines": 89, "compact": 1473, "sources": 20 }, "216": { "machines": 11, "compact": 131, "sources": 3 }, "217": { "machines": 18, "compact": 223, "sources": 6 }, "218": { "machines": 26, "compact": 462, "sources": 6 }, "219": { "machines": 46, "compact": 652, "sources": 9 }, "220": { "machines": 59, "compact": 880, "sources": 12 }, "221": { "machines": 93, "compact": 1830, "sources": 12 }, "222": { "machines": 129, "compact": 2466, "sources": 24 }, "223": { "machines": 144, "compact": 2785, "sources": 24 } };

  // src/late-foundries.ts
  var A2 = "1 sum 3 sq 2 sub mod";
  var B3 = "1 sum 2 3 add mod";
  var Q = A2 + " sq " + B3 + " add";
  var W = A2 + " 2 3 add mul " + B3 + " add";
  var Z2 = Q + " i prod mul";
  var J2 = "E21 E12 sub prod";
  var C3 = W + " " + J2 + " mul";
  var S2 = "I " + A2 + " E12 mul add";
  var sequences = [
    ["Seven-phase clock", A2, "n mod 7", 7, "Number the terms before reducing them modulo seven."],
    ["Phase energy", Q, "(n mod 7)\xB2 + (n mod 5)", 35, "Both clocks can be shared with separate customers."],
    ["Five-phase clock", B3, "n mod 5", 5, "Extract the other phase of the energy calculation."],
    ["Phase difference", A2 + " " + B3 + " sub", "(n mod 7) \u2212 (n mod 5)", 35, "Reuse both phase streams; preserve the order of subtraction."],
    ["Packed phase", W, "5(n mod 7) + (n mod 5)", 35, "Encode two residues as one mixed-radix value."],
    ["Rotating energy", Z2, "[(n mod 7)\xB2 + (n mod 5)] i\u207F", 140, "Multiply the energy by a repeating quarter-turn."],
    ["In-phase signal", Z2 + " re", "Re([(n mod 7)\xB2 + (n mod 5)] i\u207F)", 140, "Extract one component of the rotating energy."],
    ["Quadrature signal", Z2 + " im", "Im([(n mod 7)\xB2 + (n mod 5)] i\u207F)", 140, "Extract the complementary component without rebuilding the oscillator."],
    ["Rotation gear", J2, "J\u207F, J = E\u2082\u2081 \u2212 E\u2081\u2082", 4, "An accumulation in product mode can cycle through powers of a rotation."],
    ["Encoded rotations", C3, "[5(n mod 7) + (n mod 5)] J\u207F, J = E\u2082\u2081 \u2212 E\u2081\u2082", 140, "Combine the encoded phase and the matrix oscillator."],
    ["Shear commutator", S2 + " " + J2 + " mul " + J2 + " " + S2 + " mul sub", "SJ\u207F \u2212 J\u207FS, S = I + (n mod 7) E\u2081\u2082, J = E\u2082\u2081 \u2212 E\u2081\u2082", 28, "The two multiplication orders share the same moving shear and rotation."],
    ["Rotation energy", C3 + " det", "det([5(n mod 7) + (n mod 5)] J\u207F), J = E\u2082\u2081 \u2212 E\u2081\u2082", 140, "Exploit the determinant of a scalar multiple of a rotation."]
  ];
  var F2 = "X sq 1 add 2 X mul exp mul";
  var G2 = "X 2 sub X 1 2 sub mul exp mul";
  var P3 = F2 + " " + G2 + " mul";
  var R2 = P3 + " 1 2 sub X mul comp";
  var E2 = P3 + " " + R2 + " add 2 div";
  var O = P3 + " " + R2 + " sub 2 div";
  var functions = [
    ["Thermal response", F2, "", 0, "Produce a quadratic profile multiplied by an exponential."],
    ["Response slope", F2 + " diff", "", 0, "Derive the shared response."],
    ["Stored heat", F2 + " integrate", "", 0, "Integrate the response from zero."],
    ["Return pulse", G2, "", 0, "Build a linear polynomial times a decaying exponential."],
    ["Combined response", F2 + " " + G2 + " add", "", 0, "Combine the two original responses."],
    ["Coupled response", P3, "", 0, "The product has a simpler exponential rate."],
    ["Wronskian", F2 + " " + G2 + " diff mul " + F2 + " diff " + G2 + " mul sub", "", 0, "Combine the derivatives of both original signals in opposite products."],
    ["Accumulated coupling", P3 + " integrate", "", 0, "Integrate the coupled response from zero."],
    ["Symmetric response", E2, "", 0, "Reflect the coupled response across the vertical axis and average."],
    ["Antisymmetric response", O, "", 0, "Reuse the reflected response, but take a half-difference."],
    ["Curvature of coupling", P3 + " diff diff", "", 0, "The coupled response supports higher derivatives."],
    ["Balanced output", E2 + " diff " + O + " integrate add", "", 0, "Combine the derivative of the even part with the primitive of the odd part."]
  ];
  var seqBriefs = [
    "Commission two indexed streams. Each starts at n = 1, repeats indefinitely and must arrive in exact order.",
    "Export the second clock, and increase the capacity of the first clock.",
    "Add a signed phase difference using the synchronized clock streams.",
    "Encode both phases into a single mixed-radix stream.",
    "Introduce a complex oscillator while increasing the phase capacity.",
    "Extract both quadratures from the rotating energy without disturbing its order.",
    "Add a matrix rotation gear and combine it with the packed phase.",
    "Finish the synchronous factory with a moving matrix commutator and a determinant export."
  ];
  var funBriefs = [
    "Build a continuous exponential-polynomial response and its derivative.",
    "Add a zero-based primitive. Increase the response capacity.",
    "Introduce a second, decaying response with its own production line.",
    "Combine both responses while increasing the slope rate.",
    "Add their product. Reuse earlier processing or simplify the exponential algebra.",
    "Supply the Wronskian and an accumulated response at the same time.",
    "Reflect the coupled response and extract its even and odd parts.",
    "Finish with curvature and a balanced response, retaining every earlier customer."
  ];
  var products = (data, d) => data.map(([name2, recipe, formula, period, lead]) => {
    if (!period) {
      const target = reference(recipe)[0];
      return { name: name2, d, goal: str(target), target, recipe, lead, hint: lead, test: (v2) => eq(v2, target), par: 0, count: 20 };
    }
    const terms2 = reference(recipe, period * 2);
    if (!terms2.slice(period).every((v2, i2) => eq(v2, terms2[i2]))) throw Error("Nonperiodic product: " + name2);
    let length = period;
    for (let k = 1; k < period; k++) if (period % k === 0 && terms2.every((v2, i2) => eq(v2, terms2[i2 % k]))) {
      length = k;
      break;
    }
    return { name: name2, d, goal: formula, cycle: terms2.slice(0, length), recipe, lead, hint: lead, test: () => false, par: 0, count: 20 };
  });
  var lateFoundries = [sequences, functions].map((data, world2) => {
    const d = world2 + 5, lanes2 = products(data, d), quotas = [];
    return foundrySizes.map((n4, stage) => {
      const previous = quotas.length;
      while (quotas.length < n4) quotas.push(15);
      if (stage >= 1) quotas[0] = 25;
      if (stage >= 2) quotas[1] = 25;
      if (stage >= 3) quotas[2] = 20;
      if (stage >= 4) quotas[3] = 25;
      if (stage >= 5) quotas[4] = 25;
      if (stage >= 6) quotas[5] = 25;
      if (stage >= 7) quotas[6] = 25;
      const reserve = quotas.map((q5, i2) => i2 === previous ? 25 : i2 > previous ? 20 : q5);
      const brief = (world2 ? funBriefs : seqBriefs)[stage];
      return {
        name: (world2 ? "Calculus refinery" : "Sequence clockworks") + " " + (stage + 1),
        d,
        goal: n4 + " continuous depots",
        lanes: lanes2.slice(0, n4),
        count: 20,
        par: lateFoundryPars[foundryIndex(d, stage)]?.machines ?? 1,
        processing: stage < 3 ? 1 : 2,
        industrial: { index: -1, quotas: [...quotas], reserve, balanceVersion: 60 },
        foundry: { stage, previous, brief },
        hint: brief,
        lead: brief,
        test: () => false
      };
    });
  });
  var lateFoundrySlots = lateFoundries.flatMap((w2, j) => w2.map((_, stage) => foundryIndex(j + 5, stage)));

  // src/revised-pars.ts
  var revisedPars = { "4": 11, "5": 13, "6": 14, "7": 14, "8": 17, "9": 13, "10": 14, "11": 14, "12": 9, "13": 13, "16": 12, "17": 19, "34": 9, "35": 9, "36": 14, "37": 16, "38": 7, "39": 14, "40": 14, "41": 8, "42": 9, "43": 14, "45": 8, "48": 12, "50": 17, "54": 14, "65": 7, "66": 9, "67": 11, "68": 14, "69": 15, "71": 9, "72": 6, "73": 10, "74": 18, "75": 17, "76": 14, "77": 9, "78": 10, "79": 11, "80": 14, "81": 9, "82": 15, "83": 18, "84": 22, "85": 12, "86": 9, "87": 19, "98": 6, "99": 12, "100": 11, "101": 10, "102": 14, "103": 12, "104": 16, "105": 12, "106": 15, "107": 12, "108": 13, "109": 15, "113": 12, "114": 16, "130": 12, "131": 12, "132": 14, "133": 10, "134": 14, "135": 21, "136": 15, "137": 14, "138": 26, "139": 26, "143": 23, "145": 15, "150": 18 };

  // src/revisions.ts
  var c = (a2, b2) => a2 + " " + b2 + " i mul add";
  var shear2 = (a2, upper = true) => "I " + a2 + " " + (upper ? "E12" : "E21") + " mul add";
  var matrix2 = (a2, b2, c6, d) => a2 + " " + b2 + " row " + c6 + " " + d + " row mat";
  var z3 = c("2", "3");
  var w = c("3", "2 2 mul");
  var u = c("2 3 add", "3 2 mul 2 mul");
  var a = "3 3 mul 2 mul";
  var b = "3 2 add";
  var q3 = "3 2 add 3 2 mul div";
  var r2 = "3 2 mul 1 sub 3 sq div";
  var g = "X 2 sub";
  var h = "X 3 add";
  var t2 = g + " " + h + " mul";
  var m2 = matrix2("2", "3", "1", "2");
  var n2 = shear2("3 2 add") + " " + shear2("2", false) + " mul";
  var plans = [
    [
      [5, "Power station", "Use a common intermediate power to supply two different orders.", a + " 1 sub", a + " 3 mul 1 add"],
      [6, "Steel ratios", "Two nearby multiples share a factor.", a + " " + b + " mul", a + " " + b + " 1 add mul"],
      [7, "Square yard", "Look for a difference of squares and reuse the larger factor.", "3 3 mul 2 mul 1 sub 3 3 mul add", "3 3 mul 2 mul 1 sub 3 3 mul sub", "3 3 mul 2 mul 1 sub 3 3 mul add 3 3 mul 2 mul 1 sub 3 3 mul sub mul"],
      [8, "Three-way distribution", "Reuse the square of a common intermediate across the three lines.", "3 2 add 3 2 add mul", "3 2 add 3 2 add mul 3 mul 1 sub", "3 2 add 3 2 add mul 2 mul 1 add"],
      [9, "Factor constellation", "Factor all three orders before building separate lines.", "3 3 mul 1 add 3 2 add mul", "3 3 mul 1 add 3 2 mul 1 add mul", "3 2 add 3 2 mul 1 add mul"],
      [10, "Kilo plant", "The two large targets share a power of three.", "3 3 mul 3 mul 3 mul 3 mul 1 add", "3 3 mul 3 mul 3 mul 3 mul 2 mul 1 sub"],
      [11, "Double export", "Look for a common large factor and a small adjustment.", "3 3 mul 3 mul 3 mul 3 mul 2 mul 1 add", "3 3 mul 3 mul 3 mul 3 mul 3 mul 1 sub"],
      [12, "Packing split", "Find the shared difference of two powers.", "3 3 mul 3 mul 3 mul 2 2 mul 2 mul 2 mul sub", "3 3 mul 3 mul 3 mul 2 2 mul 2 mul 2 mul sub 3 mul 1 add"],
      [13, "Single large dispatch", "Look for an integer power with a small correction.", "3 3 mul 3 mul 3 mul 3 mul 3 mul 2 2 mul 2 mul 1 add mul 1 sub"],
      [14, "Bifurcation", "A common cubic product sits between the two exports.", "3 2 add 3 2 add mul 3 2 add mul 3 3 mul 1 add mul 1 sub", "3 2 add 3 2 add mul 3 2 add mul 3 3 mul 1 add mul 2 add"],
      [17, "Near perfect square", "Find a square of a number you can build cheaply.", "3 3 mul 3 mul 2 mul 1 add 3 3 mul 3 mul 2 mul 1 add mul 2 sub"],
      [18, "Balanced shipment", "Can all three exports reuse a single large common factor?", "3 3 mul 3 mul 3 mul 3 mul 2 mul", "3 3 mul 3 mul 3 mul 3 mul 2 3 add mul 1 sub", "3 3 mul 3 mul 3 mul 3 mul 3 3 mul mul 2 add"]
    ],
    [
      [3, "Reciprocal pair", "Build one ratio and send its reciprocal to the other depot.", q3, q3 + " inv"],
      [4, "Compound and reverse", "Find a common base; the requested exports are inverse powers.", r2 + " sq", r2 + " cube inv"],
      [5, "Harmonic workshop", "A sum and difference share two rational inputs.", q3 + " " + r2 + " add", q3 + " " + r2 + " sub"],
      [6, "Common denominator", "Look for a single rational denominator across all three targets.", q3 + " " + r2 + " mul", q3 + " " + r2 + " div", q3 + " " + r2 + " add"],
      [7, "Continued fraction", "Reverse the nesting and look for a short continued fraction.", "1 2 3 2 add inv add inv add inv"],
      [8, "Ratio network", "Generate one ratio; branch it into three distinct algebraic transformations.", q3 + " cube", q3 + " sq inv", q3 + " inv 1 add inv"],
      [9, "Fractional balance", "The outputs are related by inversion and a translation.", r2 + " 1 add inv", r2 + " 1 sub inv"],
      [10, "Fractional difference", "Use one common difference for both an inverse and a cube.", q3 + " " + r2 + " sub inv", q3 + " " + r2 + " sub cube"],
      [11, "Power exchange", "A common nontrivial fraction underlies both exports.", "3 2 add 3 sq div sq cube", "3 2 add 3 sq div cube inv"],
      [12, "Cross-ratio", "Look for two shared rational expressions and their cross-ratio.", q3 + " " + r2 + " add", q3 + " " + r2 + " sub", q3 + " " + r2 + " add " + q3 + " " + r2 + " sub div"],
      [14, "Difference of reciprocals", "A reciprocal difference is easier to factor before expanding.", q3 + " inv " + r2 + " inv sub sq", q3 + " inv " + r2 + " inv add sq"],
      [17, "Reciprocal cascade", "Try three successive inversions with a translation between each.", "1 3 2 add inv add inv 2 add inv 3 add inv", "1 3 2 add inv add inv 2 add inv 3 add"],
      [23, "Egyptian network", "Share three prime denominators across an inverse and a sum.", "2 inv 3 inv add 3 2 add inv add", "2 inv 3 inv add 3 2 add inv add inv", "2 inv 3 inv add 3 2 add inv sub"],
      [19, "Small denominator", "A single squared ratio can supply every branch.", q3 + " sq " + r2 + " add inv", q3 + " sq " + r2 + " sub inv", q3 + " sq " + r2 + " mul"]
    ],
    [
      [2, "Mirror works", "Make one complex number and use its reflection for the second output.", c("3", "2"), c("3", "2") + " conj"],
      [3, "Complex furnace", "Square one complex number, then recover both Cartesian components.", z3 + " sq", z3 + " sq re", z3 + " sq im"],
      [4, "Phase analyser", "A rotation leaves the modulus unchanged. Use a common complex stream.", z3 + " arg", z3 + " i mul arg", z3 + " abs"],
      [5, "Unit vector works", "Find the integer vector with length thirteen; use its modulus for normalization.", u, u + " abs", u + " " + u + " abs div"],
      [6, "Rotation workshop", "Use the same complex intermediate for a rotation and a reflection of its square.", z3 + " " + w + " mul i mul", z3 + " " + w + " mul sq conj"],
      // Order 7 (inverse of 1+i) is a useful discovery in optimization.
      [8, "Cartesian workshop", "One cube supplies the real part, the imaginary part and its squared length.", z3 + " cube re", z3 + " cube im", z3 + " cube abs sq"],
      [9, "Reciprocal offset", "Subtract i mentally, then invert the resulting complex number.", "3 i sub inv i add"],
      [10, "Power and phase", "A shared complex power can be used to obtain distinct outputs.", w + " cube", w + " cube inv", w + " cube arg"],
      [11, "Conjugate ratios", "Dividing by a complex number or its conjugate gives quotients of equal modulus.", z3 + " " + w + " div", z3 + " " + w + " conj div", z3 + " " + w + " div abs sq"],
      [12, "Complex decomposition", "Recombine two ratios further downstream instead of building each coordinate separately.", z3 + " " + w + " div re", z3 + " " + w + " div im", z3 + " " + w + " div i add inv"],
      [13, "Direction and distance", "Use a shared point and its inverse to provide independent measurements.", u + " inv arg", u + " inv abs", u + " inv"],
      [14, "Gaussian reciprocal", "Find a complex number whose reciprocal yields both output coordinates.", "3 sq 2 i mul add inv", "3 sq 2 i mul add inv sq"],
      [15, "Unit quotient", "The quotient of a number by its conjugate has unit modulus.", z3 + " " + z3 + " conj div", z3 + " " + z3 + " conj div sq"],
      [16, "Roots and angles", "Extract the angle before and after squaring a common normalized stream.", z3 + " " + z3 + " abs div", z3 + " sq arg", z3 + " cube arg"],
      [17, "Mixed coordinates", "Use a shared complex product and separate its real and imaginary parts.", z3 + " " + w + " mul re", z3 + " " + w + " mul im", z3 + " " + w + " mul inv"],
      [18, "Fourth power works", "A shared fourth power feeds an inverse and a phase analyser.", z3 + " sq sq", z3 + " sq sq inv", z3 + " sq sq arg"],
      [19, "Double mirror", "Use the reciprocal of a conjugate and compare it with the original ratio.", z3 + " " + w + " conj div", z3 + " " + w + " conj div inv", z3 + " " + w + " conj div conj"],
      [20, "Complex cancellation", "The sums and differences of two Gaussian ratios share both inputs.", z3 + " inv " + w + " inv add", z3 + " inv " + w + " inv sub", z3 + " inv " + w + " inv mul"],
      [21, "Orthogonal exports", "Scale a unit vector by a rational factor and rotate a second branch.", u + " " + u + " abs div 2 3 div mul", u + " " + u + " abs div i mul 3 2 div mul"],
      [22, "Quadratic identity", "Use conjugation to factor a quadratic evaluated at a Gaussian point.", z3 + " sq " + z3 + " 3 mul sub 2 add", z3 + " sq " + z3 + " 3 mul sub 2 add inv"],
      [23, "Long orbit works", "Reuse a sixth power, then derive two other exports from it.", z3 + " cube sq", z3 + " cube sq inv", z3 + " cube sq re"],
      [24, "Interference plant", "Two nontrivial complex powers meet at a shared central stage.", z3 + " cube " + w + " sq div", z3 + " cube " + w + " sq div conj", z3 + " cube " + w + " sq div inv", z3 + " cube " + w + " sq div abs sq"]
    ],
    [
      [3, "Derivative workshop", "Use a single shifted cubic as an intermediate for both outputs.", h + " cube", h + " cube diff"],
      [4, "Factor floor II", "Factor the two polynomials and reuse the common linear factor.", g + " " + h + " mul", g + " " + g + " sq 1 add mul"],
      [5, "Root catalogue", "Use a polynomial with three distinct roots and its derivatives.", "X " + g + " mul " + h + " mul", "X " + g + " mul " + h + " mul diff", "X " + g + " mul " + h + " mul diff diff"],
      [6, "Symmetric curve", "A shared quadratic supports two different translations.", t2 + " sq", t2 + " sq diff"],
      [7, "Composition workshop", "Notice the common inner polynomial.", t2 + " sq 1 add", t2 + " cube 2 sub"],
      [8, "Hermite works", "A repeated factor produces a polynomial and two successive derivatives.", g + " cube " + h + " sq mul", g + " cube " + h + " sq mul diff", g + " cube " + h + " sq mul diff diff"],
      [9, "Shift register", "Compose a common polynomial with two different linear arguments.", t2 + " cube X 1 add comp", t2 + " cube X 1 sub comp"],
      [10, "Even and odd", "Share a translated power across the sum and difference.", g + " cube " + h + " cube add", g + " cube " + h + " cube sub"],
      [11, "Tangent network", "Build the polynomial once and evaluate the derivative at two points.", t2 + " cube", t2 + " cube diff 1 comp", t2 + " cube diff 3 comp"],
      [12, "Nested composition", "Reuse a shared composition as a base for its derivative and square.", t2 + " " + t2 + " comp", t2 + " " + t2 + " comp diff", t2 + " " + t2 + " comp sq"],
      [13, "Double contact", "Build a polynomial with repeated roots and a translated copy.", g + " sq " + h + " sq mul", g + " sq " + h + " sq mul X 1 add comp"],
      [14, "Stationary points", "Start with a polynomial with repeated linear factors; differentiate before multiplying.", g + " cube " + h + " sq mul diff " + g + " mul", g + " cube " + h + " sq mul diff " + h + " mul"],
      [18, "Factor and differentiate", "All orders share two repeated linear factors.", g + " cube " + h + " cube mul", g + " cube " + h + " cube mul diff", g + " cube " + h + " cube mul diff diff"],
      [19, "Interpolation plant", "Construct a polynomial with known zeros and evaluate its translate at a nonzero argument.", t2 + " X mul 2 div", t2 + " X mul 2 div X 1 add comp", t2 + " X mul 2 div diff"]
    ],
    [
      [3, "Nilpotent workshop", "Build a nonzero nilpotent matrix by conjugating a matrix unit.", shear2("2") + " E21 mul " + shear2("2") + " inv mul", shear2("2") + " E21 mul " + shear2("2") + " inv mul trans"],
      [4, "Projection works", "Conjugate E11 by an invertible shear to obtain an oblique projection.", shear2("3 2 add", false) + " E11 mul " + shear2("3 2 add", false) + " inv mul", "I " + shear2("3 2 add", false) + " E11 mul " + shear2("3 2 add", false) + " inv mul sub"],
      [5, "Noncommuting products", "Make the same two shears available in both multiplication orders.", shear2("3") + " " + shear2("2", false) + " mul", shear2("2", false) + " " + shear2("3") + " mul"],
      [6, "Adjugate workshop", "Use one common matrix and its inverse.", m2, m2 + " inv", m2 + " trans"],
      [7, "Power line", "A single matrix supplies its inverse and square.", n2, n2 + " inv", n2 + " sq"],
      [8, "Change of basis", "Conjugate a diagonal matrix by a nontrivial change of basis.", n2 + " E11 E22 2 mul add mul " + n2 + " inv mul", n2 + " E11 E22 2 mul add mul " + n2 + " inv mul sq"],
      [9, "Matrix powers", "Reuse a matrix square as an intermediate in another export.", n2 + " sq", n2 + " cube", n2 + " sq inv"],
      [10, "Gram plant", "Build a matrix and use its transpose in two distinct products.", m2 + " " + m2 + " trans mul", m2 + " trans " + m2 + " mul", m2 + " sq"],
      [11, "Commutator works", "Two products share the same matrices in reversed order.", n2 + " " + m2 + " mul", m2 + " " + n2 + " mul", n2 + " " + m2 + " mul " + m2 + " " + n2 + " mul sub"],
      [12, "Similarity network", "Reuse one conjugation for further matrix exports.", n2 + " " + m2 + " mul " + n2 + " inv mul", n2 + " " + m2 + " mul " + n2 + " inv mul trans", n2 + " " + m2 + " mul " + n2 + " inv mul sq"],
      [16, "Shear refinery", "A common shear product feeds the upper and lower branches.", n2 + " sq " + shear2("2") + " mul", n2 + " sq " + shear2("2") + " trans mul", n2 + " sq inv"],
      [18, "Matrix refinery", "The inverse and fourth power share a common underlying matrix.", n2 + " sq sq", n2 + " sq sq inv", n2 + " sq sq trans"],
      [23, "Cayley plant", "Use the same matrix to generate a polynomial in that matrix and its inverse.", n2 + " sq " + n2 + " 3 mul sub I add", n2 + " sq " + n2 + " 3 mul sub I add inv"]
    ]
  ];
  var revisionKey = (i2) => "rev" + i2;
  var revised = /* @__PURE__ */ new Map();
  for (const [d, world2] of plans.entries()) for (const [order3, name2, lead, ...recipes] of world2) {
    const index = d * 32 + order3 - 1, par = revisedPars[index] ?? 1, count = order3 <= 4 ? 8 : order3 <= 12 ? 10 : 12;
    const lanes2 = recipes.map((recipe, j) => {
      const target = reference(recipe)[0];
      return { name: recipes.length === 1 ? name2 : "Shipment " + (j + 1), d, goal: str(target), target, test: (a2) => eq(a2, target), hint: lead, lead, recipe, par, count };
    });
    const first2 = lanes2[0];
    revised.set(index, calibrated(lanes2.length === 1 ? first2 : { ...first2, name: name2, goal: lanes2.length + " simultaneous shipments", target: void 0, recipe: void 0, lanes: lanes2 }, "rev" + index));
  }
  for (const [d, world2] of foundries.entries()) for (const [stage, m3] of world2.entries()) revised.set(foundryIndex(d, stage), m3);
  for (const [d, world2] of lateFoundries.entries()) for (const [stage, m3] of world2.entries()) revised.set(foundryIndex(d + 5, stage), m3);
  function revisionFloor(m3) {
    if (m3.foundry) return foundryFloor(m3);
    return Array.from({ length: m3.lanes?.length ?? 1 }, (_, lane2) => ({ id: "hub", dir: 0, x: 5, y: lane2 * 7, lane: lane2 }));
  }

  // src/campaign5-pars.ts
  var campaign5Pars = { "4": { "machines": 12, "compact": 139, "sources": 3 }, "5": { "machines": 10, "compact": 243, "sources": 2 }, "6": { "machines": 13, "compact": 183, "sources": 3 }, "7": { "machines": 11, "compact": 171, "sources": 2 }, "8": { "machines": 12, "compact": 270, "sources": 3 }, "9": { "machines": 25, "compact": 983, "sources": 3 }, "10": { "machines": 16, "compact": 225, "sources": 3 }, "11": { "machines": 16, "compact": 436, "sources": 3 }, "12": { "machines": 32, "compact": 503, "sources": 3 }, "13": { "machines": 14, "compact": 199, "sources": 3 }, "14": { "machines": 29, "compact": 522, "sources": 3 }, "15": { "machines": 9, "compact": 183, "sources": 1 }, "16": { "machines": 21, "compact": 262, "sources": 7 }, "17": { "machines": 23, "compact": 337, "sources": 7 }, "18": { "machines": 37, "compact": 491, "sources": 14 }, "19": { "machines": 54, "compact": 1501, "sources": 6 }, "20": { "machines": 59, "compact": 879, "sources": 17 }, "21": { "machines": 104, "compact": 1937, "sources": 14 }, "22": { "machines": 118, "compact": 2149, "sources": 16 }, "23": { "machines": 173, "compact": 3399, "sources": 32 }, "36": { "machines": 12, "compact": 152, "sources": 2 }, "37": { "machines": 10, "compact": 205, "sources": 2 }, "38": { "machines": 14, "compact": 290, "sources": 3 }, "39": { "machines": 6, "compact": 75, "sources": 2 }, "40": { "machines": 11, "compact": 156, "sources": 2 }, "41": { "machines": 8, "compact": 128, "sources": 2 }, "42": { "machines": 19, "compact": 553, "sources": 2 }, "43": { "machines": 19, "compact": 303, "sources": 2 }, "44": { "machines": 16, "compact": 365, "sources": 2 }, "45": { "machines": 29, "compact": 452, "sources": 3 }, "46": { "machines": 13, "compact": 261, "sources": 2 }, "47": { "machines": 18, "compact": 492, "sources": 3 }, "48": { "machines": 21, "compact": 321, "sources": 3 }, "49": { "machines": 38, "compact": 594, "sources": 5 }, "50": { "machines": 49, "compact": 716, "sources": 9 }, "51": { "machines": 56, "compact": 737, "sources": 19 }, "52": { "machines": 77, "compact": 987, "sources": 28 }, "53": { "machines": 95, "compact": 1222, "sources": 31 }, "54": { "machines": 128, "compact": 2451, "sources": 28 }, "55": { "machines": 185, "compact": 3039, "sources": 53 }, "68": { "machines": 13, "compact": 182, "sources": 3 }, "69": { "machines": 13, "compact": 186, "sources": 3 }, "71": { "machines": 15, "compact": 403, "sources": 4 }, "73": { "machines": 9, "compact": 165, "sources": 3 }, "74": { "machines": 11, "compact": 125, "sources": 3 }, "75": { "machines": 25, "compact": 468, "sources": 4 }, "76": { "machines": 11, "compact": 118, "sources": 3 }, "77": { "machines": 10, "compact": 193, "sources": 3 }, "78": { "machines": 19, "compact": 286, "sources": 3 }, "79": { "machines": 10, "compact": 269, "sources": 2 }, "80": { "machines": 18, "compact": 305, "sources": 3 }, "81": { "machines": 41, "compact": 499, "sources": 20 }, "82": { "machines": 46, "compact": 976, "sources": 8 }, "83": { "machines": 50, "compact": 742, "sources": 22 }, "84": { "machines": 76, "compact": 1958, "sources": 12 }, "85": { "machines": 97, "compact": 2156, "sources": 20 }, "86": { "machines": 101, "compact": 2217, "sources": 22 }, "87": { "machines": 130, "compact": 2794, "sources": 20 }, "100": { "machines": 12, "compact": 149, "sources": 3 }, "101": { "machines": 23, "compact": 389, "sources": 3 }, "102": { "machines": 11, "compact": 145, "sources": 3 }, "103": { "machines": 18, "compact": 257, "sources": 4 }, "104": { "machines": 10, "compact": 139, "sources": 2 }, "105": { "machines": 25, "compact": 433, "sources": 3 }, "106": { "machines": 24, "compact": 363, "sources": 3 }, "107": { "machines": 26, "compact": 481, "sources": 4 }, "108": { "machines": 21, "compact": 442, "sources": 5 }, "109": { "machines": 29, "compact": 552, "sources": 3 }, "110": { "machines": 9, "compact": 85, "sources": 3 }, "111": { "machines": 26, "compact": 483, "sources": 3 }, "112": { "machines": 12, "compact": 160, "sources": 3 }, "113": { "machines": 20, "compact": 291, "sources": 6 }, "114": { "machines": 20, "compact": 291, "sources": 6 }, "115": { "machines": 39, "compact": 564, "sources": 10 }, "116": { "machines": 61, "compact": 931, "sources": 14 }, "117": { "machines": 72, "compact": 1121, "sources": 23 }, "118": { "machines": 95, "compact": 1191, "sources": 54 }, "119": { "machines": 131, "compact": 1646, "sources": 70 }, "132": { "machines": 14, "compact": 229, "sources": 2 }, "133": { "machines": 12, "compact": 123, "sources": 5 }, "134": { "machines": 24, "compact": 371, "sources": 6 }, "135": { "machines": 9, "compact": 106, "sources": 3 }, "136": { "machines": 30, "compact": 804, "sources": 3 }, "137": { "machines": 14, "compact": 250, "sources": 2 }, "138": { "machines": 26, "compact": 383, "sources": 6 }, "139": { "machines": 22, "compact": 386, "sources": 3 }, "140": { "machines": 16, "compact": 337, "sources": 3 }, "141": { "machines": 24, "compact": 421, "sources": 3 }, "142": { "machines": 16, "compact": 236, "sources": 2 }, "143": { "machines": 22, "compact": 323, "sources": 6 }, "144": { "machines": 13, "compact": 171, "sources": 3 }, "145": { "machines": 28, "compact": 403, "sources": 10 }, "146": { "machines": 37, "compact": 566, "sources": 12 }, "147": { "machines": 52, "compact": 783, "sources": 16 }, "148": { "machines": 83, "compact": 1076, "sources": 40 }, "149": { "machines": 95, "compact": 1208, "sources": 48 }, "150": { "machines": 116, "compact": 1666, "sources": 49 }, "151": { "machines": 147, "compact": 2143, "sources": 55 } };

  // src/campaign5.ts
  var val = (r3) => reference(r3)[0];
  var n3 = (x2) => x2 < 0 ? "1 1 sub " + n3(-x2) + " sub" : x2 <= 3 && x2 >= 1 ? String(x2) : x2 === 0 ? "1 1 sub" : x2 % 3 ? n3(Math.floor(x2 / 3)) + " 3 mul " + n3(x2 % 3) + " add" : n3(x2 / 3) + " 3 mul";
  var pow = (base2, k) => k === 1 ? base2 : k % 2 ? pow(base2, k - 1) + " " + base2 + " mul" : pow(base2, k / 2) + " " + pow(base2, k / 2) + " mul";
  var frac2 = (a2, b2) => n3(a2) + " " + n3(b2) + " div";
  var z4 = (a2, b2) => n3(a2) + " " + n3(b2) + " i mul add";
  var shift2 = (a2) => "X " + n3(a2) + " sub";
  var sh = (a2, upper = true) => "I " + n3(a2) + " " + (upper ? "E12" : "E21") + " mul add";
  var mat2 = (a2, b2, c6, d) => n3(a2) + " " + n3(b2) + " row " + n3(c6) + " " + n3(d) + " row mat";
  var bin = (a2, b2, op2) => a2 + " " + b2 + " " + op2;
  var sum = (a2, b2) => bin(a2, b2, "add");
  var sub2 = (a2, b2) => bin(a2, b2, "sub");
  var prod = (a2, b2) => bin(a2, b2, "mul");
  var div3 = (a2, b2) => bin(a2, b2, "div");
  var sq3 = (a2) => a2 + " sq";
  var cube2 = (a2) => a2 + " cube";
  var inverse = (a2) => a2 + " inv";
  var trans2 = (a2) => a2 + " trans";
  var same2 = (a2, b2) => eq(a2, b2);
  var nonzero2 = (a2) => !zero(a2);
  var int2 = (v2) => v2.k === "n" && v2.v[0][1] === 1n;
  var positive3 = (v2) => int2(v2) && v2.v[0][0] > 0n;
  var pairEq = (a2, b2, s2, p4) => same2(add(a2, b2), s2) && same2(mul(a2, b2), p4);
  var safe = (f2) => (a2, b2) => {
    try {
      return f2(a2, b2);
    } catch {
      return false;
    }
  };
  var component = (a2, i2, x2, y2 = 1) => {
    const q5 = a2.v[i2];
    return !!q5 && q5[0] * BigInt(y2) === BigInt(x2) * q5[1];
  };
  var peval = (p4, x2) => op("comp", p4, num(x2));
  var degree = (p4, k) => p4.k === "p" && p4.v.length === k + 1;
  var rankOne2 = (m3) => m3.k === "m" && nonzero2(m3) && zero(op("det", m3));
  var proj = (m3) => rankOne2(m3) && same2(op("sq", m3), m3);
  var exact2 = (name2, lead, ...recipes) => ({ name: name2, lead, recipes });
  var property = (name2, goal2, lead, recipe, test) => ({ name: name2, goal: goal2, lead, recipes: [recipe], test });
  var pair = (name2, goal2, lead, a2, b2, test) => ({ name: name2, goal: goal2, lead, recipes: [a2, b2], test, paired: true });
  var quadraticPair = (name2, lead, a2, b2, kind) => {
    const A4 = val(a2), B5 = val(b2), S4 = add(A4, B5), P6 = mul(A4, B5);
    return pair(name2, "A + B = " + str(S4) + "; AB = " + str(P6), lead, a2, b2, (x2, y2) => (kind === "integer" ? positive3(x2) && positive3(y2) : x2.k === kind && y2.k === kind) && pairEq(x2, y2, S4, P6));
  };
  var p3 = pow("3", 5);
  var p22 = pow("2", 7);
  var u0 = sum(p3, p22);
  var v0 = sub2(p3, p22);
  var q1 = frac2(7, 12);
  var q22 = frac2(5, 18);
  var q32 = frac2(11, 17);
  var q4 = frac2(13, 19);
  var c13 = z4(3, 2);
  var c2 = z4(2, -5);
  var c3 = z4(4, 3);
  var c42 = z4(5, -2);
  var P4 = prod(sq3(shift2(2)), shift2(-3));
  var Q2 = prod(shift2(-1), shift2(4));
  var R3 = prod(shift2(2), shift2(-5));
  var U2 = prod(sh(3), sh(2, false));
  var W2 = mat2(2, 3, 1, 2);
  var T2 = prod(sh(5, false), sh(-2));
  var N = prod(prod(sh(3), "E21"), inverse(sh(3)));
  var J3 = prod(prod(U2, "E11"), inverse(U2));
  var challenges = [
    [
      exact2("Power junction", "Factor the difference of two squares rather than expanding it.", prod(sum(pow("3", 3), pow("2", 3)), sub2(pow("3", 3), pow("2", 3)))),
      quadraticPair("Packing dimensions", "The two positive dimensions are the roots of the same quadratic.", n3(21), n3(40), "integer"),
      exact2("Mixed radix", "Pack two independent quantities into one larger base.", sum(prod(n3(73), n3(64)), n3(29))),
      property("Residue specification", "500 < n < 800; n \u2261 2 (mod 7); n \u2261 4 (mod 11); n \u2261 3 (mod 13)", "First solve two congruences, then adjust by their common period.", n3(653), (a2) => positive3(a2) && a2.v[0][0] > 500n && a2.v[0][0] < 800n && a2.v[0][0] % 7n === 2n && a2.v[0][0] % 11n === 4n && a2.v[0][0] % 13n === 3n),
      pair("Difference of squares", "A + B = 77; A\xB2 \u2212 B\xB2 = 1155; A,B > 0", "Factor A\xB2 \u2212 B\xB2. The other factor gives the difference.", n3(46), n3(31), (a2, b2) => positive3(a2) && positive3(b2) && same2(add(a2, b2), num(77)) && same2(op("sub", op("sq", a2), op("sq", b2)), num(1155))),
      exact2("Euclidean warehouse", "The dividend and divisor share a useful intermediate; send a packed value and both reduction products.", u0, prod(u0, n3(19)), bin(prod(u0, n3(19)), n3(23), "quo"), bin(prod(u0, n3(19)), n3(23), "mod")),
      exact2("Nested factorization", "A sum of cubes can be manufactured from its factors.", sum(pow(n3(17), 3), pow(n3(23), 3))),
      pair("Bezout coefficients", "137A + 241B = 1; |A| \u2264 120; A,B \u2208 \u2124", "Use the extended Euclidean algorithm. The bound selects one representative.", n3(95), n3(-54), (a2, b2) => int2(a2) && int2(b2) && a2.v[0][0] >= -120n && a2.v[0][0] <= 120n && same2(add(mul(num(137), a2), mul(num(241), b2)), num(1))),
      exact2("Three prime powers", "A common outer factor connects three different exports.", prod(n3(31), sum(p3, p22)), prod(n3(31), sub2(p3, p22)), prod(n3(31), sum(p3, pow("2", 5)))),
      property("Consecutive factors", "n = k(k+1)(k+2), 9000 < n < 12000; k \u2208 \u2115", "Bound k using the cube, then exploit the three consecutive terms.", prod(prod(n3(21), n3(22)), n3(23)), (a2) => positive3(a2) && a2.v[0][0] > 9000n && a2.v[0][0] < 12000n && [20n, 21n, 22n].some((k) => a2.v[0][0] === k * (k + 1n) * (k + 2n))),
      exact2("Large-scale packing", "Recognize a binary place-value expansion with a signed correction.", sub2(prod(sum(pow("3", 7), n3(41)), pow("2", 9)), n3(53))),
      pair("Integer reconstruction", "A + B = 186; A \u2261 5 (mod 17); B \u2261 5 (mod 19); 30 < A,B < 150", "Translate the second congruence using the sum. Solve the resulting congruences for A.", n3(124), n3(62), (a2, b2) => positive3(a2) && positive3(b2) && same2(add(a2, b2), num(186)) && a2.v[0][0] > 30n && a2.v[0][0] < 150n && b2.v[0][0] > 30n && b2.v[0][0] < 150n && a2.v[0][0] % 17n === 5n && b2.v[0][0] % 19n === 5n)
    ],
    [
      exact2("Harmonic bridge", "Use the product and sum of two base fractions.", div3(prod(prod("2", q1), q22), sum(q1, q22))),
      quadraticPair("Rational roots", "Use the sum and product to solve a quadratic with rational roots.", q1, q22, "n"),
      exact2("Bilinear balance", "A common numerator and denominator may cancel before constructing either.", div3(sub2(sq3(q32), sq3(q4)), sum(q32, q4)), div3(sum(q32, q4), sub2(q32, q4))),
      property("Farey neighbours", "7/13 < x < 6/11; denominator \u2264 24", "The mediant is the first fraction between these neighbours.", frac2(13, 24), (a2) => a2.k === "n" && a2.v[0][1] <= 24n && 13n * a2.v[0][0] > 7n * a2.v[0][1] && 11n * a2.v[0][0] < 6n * a2.v[0][1]),
      exact2("Continued fraction tower", "Work from the bottom of the continued fraction.", sum("2", inverse(sum("3", inverse(sum("2", inverse(sum("1", inverse("3"))))))))),
      pair("Reciprocal constraints", "A \u2212 B = 11/30; 1/A \u2212 1/B = \u221233/8; A,B > 0", "The reciprocal difference determines the product. Solve a quadratic.", frac2(8, 15), frac2(1, 6), (a2, b2) => a2.k === "n" && b2.k === "n" && a2.v[0][0] > 0n && b2.v[0][0] > 0n && same2(op("sub", a2, b2), num(11, 30)) && same2(op("sub", op("inv", a2), op("inv", b2)), num(-33, 8))),
      exact2("Egyptian exchange", "Use three distinct denominators and a shared partial sum.", sum(sum(inverse(n3(7)), inverse(n3(11))), inverse(n3(13))), sub2(sum(inverse(n3(7)), inverse(n3(11))), inverse(n3(13))), inverse(sum(sum(inverse(n3(7)), inverse(n3(11))), inverse(n3(13))))),
      exact2("Mobius cascade", "Repeated translation and inversion transform the same ratio. Construct the two iterates.", inverse(sum("2", inverse(sum("3", q32)))), inverse(sum("2", inverse(sum("3", inverse(sum("2", inverse(sum("3", q32))))))))),
      pair("Linear mixing system", "3A + 5B = \u2212562/437; 7A \u2212 2B = 1545/437", "Solve the two simultaneous linear equations; reuse denominators when constructing the two fractions.", frac2(7, 19), frac2(-11, 23), (a2, b2) => a2.k === "n" && b2.k === "n" && same2(add(mul(num(3), a2), mul(num(5), b2)), num(-562, 437)) && same2(op("sub", mul(num(7), a2), mul(num(2), b2)), num(1545, 437))),
      exact2("Difference of cubes", "Factor before building long numerator and denominator streams.", div3(sub2(cube2(q32), cube2(q4)), sub2(q32, q4))),
      quadraticPair("Signed rational roots", "The roots have opposite signs. The discriminant is a rational square.", frac2(-11, 14), frac2(17, 15), "n"),
      exact2("Reciprocal network", "The first two exports combine into the third; look for a common denominator.", div3(sum(q32, q4), prod(q32, q4)), div3(sub2(q32, q4), prod(q32, q4)), div3(sum(q32, q4), sub2(q32, q4)))
    ],
    [
      property("Oblique unit vector", "|z| = 1; Re(z) = 5/13; Im(z) > 0", "Use a Pythagorean triple or the quotient of conjugate Gaussian integers.", div3(z4(5, 12), n3(13)), (a2) => a2.k === "c" && component(a2, 0, 5, 13) && a2.v[1][0] > 0n && same2(op("abs", a2), num(1))),
      exact2("Gaussian division", "Multiply by the conjugate, or build the quotient directly.", div3(cube2(c13), c2)),
      // The short inversion discovery at order 7 is deliberately retained.
      exact2("Inverse discovery placeholder", "Invert 1 + i.", inverse(z4(1, 1))),
      exact2("Cartesian recovery", "A single compound complex stream supplies two real coordinates and its norm.", sq3(prod(c13, c3)) + " re", sq3(prod(c13, c3)) + " im", prod(c13, c3) + " abs sq"),
      // The reciprocal offset (3/10 + 11/10 i) at order 9 is retained.
      exact2("Reciprocal offset placeholder", "Invert 3 \u2212 i and add i.", sum(inverse(z4(3, -1)), "i")),
      quadraticPair("Gaussian quadratic", "Find the two Gaussian integer roots from their sum and product.", c13, c42, "c"),
      property("Gaussian square root", "z\xB2 = \u221248 + 286i; Re(z) > 0", "Use the equations for both Cartesian coordinates and the modulus.", z4(11, 13), (a2) => a2.k === "c" && a2.v[0][0] > 0n && same2(op("sq", a2), val(z4(-48, 286)))),
      exact2("Orthogonal signal pair", "Normalize a Gaussian vector, rotate it by \u03C0/2 and scale the two streams differently.", prod(div3(c3, c3 + " abs"), frac2(7, 11)), prod(prod(div3(c3, c3 + " abs"), "i"), frac2(11, 7))),
      property("Circle with offset", "|z \u2212 (11 + 3i)| = 17; Re(z) = 19; Im(z) < 0", "Find the second coordinate using the circle equation and a Pythagorean triple.", z4(19, -12), (a2) => a2.k === "c" && component(a2, 0, 19) && a2.v[1][0] < 0n && same2(op("abs", op("sub", a2, val(z4(11, 3)))), num(17))),
      pair("Orthogonal Gaussian basis", "A + B = 7 + 9i; B = 2iA; A,B \u2208 \u2102", "Treat the second constraint as a linear relation in the first.", div3(z4(7, 9), z4(1, 2)), prod(div3(z4(7, 9), z4(1, 2)), z4(0, 2)), (a2, b2) => a2.k === "c" && b2.k === "c" && same2(add(a2, b2), val(z4(7, 9))) && same2(b2, mul(val(z4(0, 2)), a2))),
      exact2("Norm and phase decomposition", "A common quotient supplies two nonlinear exports and its argument.", cube2(div3(prod(c13, c42), c3)), inverse(cube2(div3(prod(c13, c42), c3))), div3(prod(c13, c42), c3) + " arg"),
      exact2("Complex interference network", "Factor the difference of two Gaussian squares and share both base signals.", sub2(sq3(c13), sq3(c42)), prod(sum(c13, c42), sum(c13, c42)), div3(sub2(c13, c42), sum(c13, c42)))
    ],
    [
      property("Hermite construction", "Monic quartic; double roots at 2 and \u22123", "Use each linear factor twice.", prod(sq3(shift2(2)), sq3(shift2(-3))), (a2) => degree(a2, 4) && component(a2, 4, 1) && [2, -3].every((r3) => zero(peval(a2, r3)) && zero(peval(op("diff", a2), r3)))),
      exact2("Polynomial division by design", "Build the exact quotient polynomial before multiplying by the divisor.", prod(P4, Q2), P4 + " diff", Q2 + " diff"),
      property("Interpolation from a slope", "deg P = 3; P(1)=P(4)=0; P\u2032(1)=\u22129; P(0)=8", "Write P as (X\u22121)(X\u22124) times an affine factor.", prod(prod(shift2(1), shift2(4)), sum("X", "2")), (a2) => degree(a2, 3) && zero(peval(a2, 1)) && zero(peval(a2, 4)) && same2(peval(op("diff", a2), 1), num(-9)) && same2(peval(a2, 0), num(8))),
      exact2("Composition in reverse", "Identify the quadratic inner polynomial from the coefficient pattern.", sum(cube2(Q2), prod(n3(3), Q2)), prod(Q2, Q2 + " diff")),
      property("Symmetric antiderivative", "Monic quintic, odd; P\u2032(1)=P\u2032(\u22121)=0; P(1)=\u22122", "Use the odd monomials and solve the two linear conditions.", sub2(sub2("X sq sq X mul", "X cube"), prod("2", "X")), (a2) => degree(a2, 5) && component(a2, 5, 1) && [0, 2, 4].every((i2) => component(a2, i2, 0)) && zero(peval(op("diff", a2), 1)) && zero(peval(op("diff", a2), -1)) && same2(peval(a2, 1), num(-2))),
      exact2("Finite difference calculus", "Shift the common polynomial by one and subtract; also export the second difference.", sub2(bin(cube2(Q2), sum("X", "1"), "comp"), cube2(Q2)), sum(sub2(bin(cube2(Q2), sum("X", "2"), "comp"), prod("2", bin(cube2(Q2), sum("X", "1"), "comp"))), cube2(Q2))),
      property("Prescribed stationary points", "Monic quartic; P\u2032(\u22121)=P\u2032(2)=P\u2032(3)=0; P(0)=7", "Factor the derivative and match coefficients of the antiderivative.", sum(sum(sub2("X sq sq", prod(frac2(16, 3), "X cube")), prod(n3(2), "X sq")), sum(prod(n3(24), "X"), n3(7))), (a2) => degree(a2, 4) && component(a2, 4, 1) && [-1, 2, 3].every((r3) => zero(peval(op("diff", a2), r3))) && same2(peval(a2, 0), num(7))),
      exact2("Shifted factor identity", "A common factor must survive a translation; build both sides together.", prod(P4, R3), bin(prod(P4, R3), shift2(1), "comp"), bin(P4, R3, "comp")),
      pair("Bezout pair", "A(X)(X\u22122) + B(X)(X\u22125) = 1; deg A = deg B = 1; A(0)=1", "Use a constant Bezout identity, then add a multiple of X\u22125 to A and subtract a multiple of X\u22122 from B.", sum(frac2(1, 3), prod(frac2(-2, 15), shift2(5))), sub2(frac2(-1, 3), prod(frac2(-2, 15), shift2(2))), (a2, b2) => degree(a2, 1) && degree(b2, 1) && same2(peval(a2, 0), num(1)) && same2(add(mul(a2, val(shift2(2))), mul(b2, val(shift2(5)))), num(1))),
      exact2("Even\u2013odd decomposition", "Reflect a non-even polynomial in X, then combine the original and reflected streams.", div3(sum(prod(P4, Q2), bin(prod(P4, Q2), prod(n3(-1), "X"), "comp")), "2"), div3(sub2(prod(P4, Q2), bin(prod(P4, Q2), prod(n3(-1), "X"), "comp")), "2")),
      property("Double contact interpolation", "Monic quartic; P(1)=P\u2032(1)=0; P(\u22121)=12; P\u2032(\u22121)=\u221220", "Factor out (X\u22121)\xB2 and solve for the remaining monic quadratic.", prod(sq3(shift2(1)), sum("X sq", "2")), (a2) => degree(a2, 4) && component(a2, 4, 1) && zero(peval(a2, 1)) && zero(peval(op("diff", a2), 1)) && same2(peval(a2, -1), num(12)) && same2(peval(op("diff", a2), -1), num(-20))),
      exact2("Composite tooling", "Compose two different polynomials in both orders and export their derivative difference.", bin(P4, Q2, "comp"), bin(Q2, P4, "comp"), sub2(bin(P4, Q2, "comp"), bin(Q2, P4, "comp")) + " diff")
    ],
    [
      property("Oblique projector", "P\xB2 = P; rank P = 1; P\u2081\u2082 = 6/13; P\u2082\u2082 = 9/13", "Use a rank-one outer product with a normalized scalar product.", div3(mat2(4, 6, 6, 9), n3(13)), (a2) => proj(a2) && component(a2, 1, 6, 13) && component(a2, 3, 9, 13)),
      property("Conjugated nilpotent", "N\xB2 = 0; N\u2082\u2081 = 2; N\u2081\u2081 = 6", "Conjugate a multiple of an elementary nilpotent by a shear.", prod(n3(2), N), (a2) => a2.k === "m" && same2(op("sq", a2), mul(num(0), I)) && component(a2, 2, 2) && component(a2, 0, 6)),
      exact2("Noncommuting transmission", "Produce two matrix products and the commutator; retain the order of factors.", prod(U2, W2), prod(W2, U2), sub2(prod(U2, W2), prod(W2, U2))),
      property("Trace and determinant", "tr A = 7; det A = 5; A\u2081\u2082 = 5; A\u2082\u2081 \u2260 0", "Use the two diagonal roots after choosing a nonzero off-diagonal entry.", mat2(2, 5, 1, 5), (a2) => a2.k === "m" && same2(op("tr", a2), num(7)) && same2(op("det", a2), num(5)) && component(a2, 1, 5) && a2.v[2][0] !== 0n),
      exact2("Inverse conjugation", "Conjugate a nontrivial matrix and export the conjugate and inverse.", prod(prod(U2, T2), inverse(U2)), inverse(prod(prod(U2, T2), inverse(U2)))),
      pair("Two-component inverse", "AB = I; A\u2081\u2082 = 7; A\u2082\u2081 = 4; tr A = 12; det A = 7", "Use determinant and trace to recover the diagonal, then form the adjugate.", mat2(5, 7, 4, 7), inverse(mat2(5, 7, 4, 7)), (a2, b2) => a2.k === "m" && b2.k === "m" && component(a2, 1, 7) && component(a2, 2, 4) && same2(op("tr", a2), num(12)) && same2(op("det", a2), num(7)) && same2(mul(a2, b2), I)),
      exact2("Gram decomposition", "Transpose the shared matrix product; build both Gram matrices and their difference.", prod(trans2(T2), T2), prod(T2, trans2(T2)), sub2(prod(trans2(T2), T2), prod(T2, trans2(T2)))),
      property("Nonorthogonal reflection", "A\xB2 = I; tr A = 0; A\u2081\u2082 = 12/5; A\u2082\u2081 = 4/15", "For a trace-zero matrix use a\xB2+bc=1.", frac2(3, 5) + " " + frac2(12, 5) + " row " + frac2(4, 15) + " " + frac2(-3, 5) + " row mat", (a2) => a2.k === "m" && same2(op("sq", a2), I) && zero(op("tr", a2)) && component(a2, 1, 12, 5) && component(a2, 2, 4, 15)),
      pair("Complementary projections", "P+Q=I; PQ=0; rank P=rank Q=1; P\u2081\u2082=\u22127/9; P\u2082\u2081=\u22122/9", "Construct one oblique projector from an outer product and subtract it from I.", div3(mat2(7, -7, -2, 2), n3(9)), sub2("I", div3(mat2(7, -7, -2, 2), n3(9))), (a2, b2) => proj(a2) && proj(b2) && same2(add(a2, b2), I) && zero(mul(a2, b2)) && component(a2, 1, -7, 9) && component(a2, 2, -2, 9)),
      exact2("Cayley\u2013Hamilton network", "Use trace and determinant to reduce the polynomial in the same matrix.", cube2(U2), sub2(sq3(U2), prod(n3(7), U2)), inverse(sub2(cube2(U2), prod("2", U2)))),
      property("Unimodular exchange", "det A = 1; A\u2081\u2082 = 13; A\u2082\u2081 = 8; tr A = 22", "Recover the two diagonal entries from their sum and product.", mat2(7, 13, 8, 15), (a2) => a2.k === "m" && same2(op("det", a2), num(1)) && same2(op("tr", a2), num(22)) && component(a2, 1, 13) && component(a2, 2, 8)),
      exact2("Projector algebra", "Conjugate one rank-one projector, then build a complementary projection and an involution.", J3, sub2("I", J3), sub2(prod("2", J3), "I"))
    ]
  ];
  var product = (name2, recipe, lead) => [name2, recipe, lead];
  var g0 = sum(pow("3", 6), pow("2", 5));
  var g1 = sum(pow("3", 3), n3(10));
  var pack0 = sum(prod(g0, n3(64)), g1);
  var r0 = frac2(17, 23);
  var r1 = frac2(11, 29);
  var rS = sum(r0, r1);
  var rD = sub2(r0, r1);
  var rP = prod(r0, r1);
  var o0 = div3(z4(3, 2), z4(2, -1));
  var o1 = z4(1, -2);
  var oS = sum(o0, o1);
  var oD = sub2(o0, o1);
  var p02 = prod(sq3(shift2(1)), shift2(-2));
  var p12 = prod(shift2(3), shift2(-4));
  var p2p = bin(p02, p12, "comp");
  var m0 = prod(sh(4), sh(3, false));
  var m1 = mat2(3, 1, 2, 1);
  var mP = prod(m0, m1);
  var mQ = prod(m1, m0);
  var mJ = prod(prod(mP, "E11"), inverse(mP));
  var plants = [
    { name: "Gearworks", products: [
      product("Core stock", g0, "Share the sum of two prime powers."),
      product("Machined stock", prod(g0, g1), "Use the same stock and a common gear ratio."),
      product("Trim parts", sub2(g0, g1), "Reuse the core and reduction charge."),
      product("Encoded batches", pack0, "Pack a base-64 block and a small tag."),
      product("Batch quotient", bin(pack0, n3(64), "quo"), "Recover the block through Euclidean division."),
      product("Batch residue", bin(pack0, n3(64), "mod"), "Recover the tag from the packing line."),
      product("Reduced stock", bin(prod(g0, g1), n3(19), "quo"), "Use the earlier machining line before reduction."),
      product("Reinforced stock", sum(prod(g0, g1), prod(g0, g0)), "Factor out the shared core stock.")
    ] },
    { name: "Precision hydraulics", products: [
      product("Base pressure", r0, "Factor the two prime ratios."),
      product("Mixed pressure", rS, "Share the first ratio with a second pressure input."),
      product("Pressure gap", rD, "Both original ratios also supply the difference."),
      product("Contact pressure", rP, "Produce a product from the same two lines."),
      product("Harmonic pressure", div3(prod("2", rP), rS), "Combine the pressure product and sum."),
      product("Return valve", inverse(rD), "Invert the differential pressure."),
      product("Compensation ratio", div3(rD, rS), "Use the shared sum and difference."),
      product("Calibrated return", inverse(sum(rP, div3(rD, rS))), "Combine the product and compensation ratio before inversion.")
    ] },
    { name: "Optical workshop", products: [
      product("Reference beam", o0, "Produce an exact Gaussian quotient."),
      product("Interference beam", oS, "Mix the reference beam with a second quotient."),
      product("Difference beam", oD, "Use both quotients at the subtractor."),
      product("Quadratic signal", sq3(oS), "Duplicate the interference beam before squaring."),
      product("Real channel", sq3(oS) + " re", "Extract the real part from the quadratic signal."),
      product("Imaginary channel", sq3(oS) + " im", "Use the same quadratic signal."),
      product("Intensity", oS + " abs sq", "Squared modulus of the interference beam."),
      product("Phase compensation", div3(oD, oS), "Divide the difference by the sum.")
    ] },
    { name: "Tooling workshop", products: [
      product("Base contour", p02, "Use a repeated linear factor."),
      product("Finish slope", p02 + " diff", "Differentiate the base contour."),
      product("Finish curvature", p02 + " diff diff", "The slope can also feed a second derivative."),
      product("Gear contour", p2p, "Compose the base contour with the new inner profile."),
      product("Gear slope", p2p + " diff", "Share the composed contour before differentiation."),
      product("Shifted contour", bin(p2p, shift2(2), "comp"), "Translate the composite profile."),
      product("Even tooling", div3(sum(p2p, bin(p2p, prod(n3(-1), "X"), "comp")), "2"), "Reflect the gear contour and average the two streams."),
      product("Odd tooling", div3(sub2(p2p, bin(p2p, prod(n3(-1), "X"), "comp")), "2"), "Reuse the same reflection and subtract.")
    ] },
    { name: "Transmission workshop", products: [
      product("Transmission", m0, "Compose two elementary shears."),
      product("Inverse transmission", inverse(m0), "Use the same transmission through inversion."),
      product("Transposed transmission", trans2(m0), "Supply the transpose from the original stream."),
      product("Forward gearing", mP, "Introduce a second transmission."),
      product("Reverse gearing", mQ, "Use both matrices in the opposite order."),
      product("Commutator", sub2(mP, mQ), "Subtract two existing gearing streams."),
      product("Oblique filter", mJ, "Conjugate E11 by the forward transmission."),
      product("Complementary filter", sub2("I", mJ), "Subtract the same rank-one filter from the identity.")
    ] }
  ];
  var pilotSizes = [
    [2, 3, 3, 4, 5, 5, 7, 8],
    [2, 3, 4, 4, 5, 6, 6, 8],
    [2, 2, 3, 4, 4, 6, 7, 8],
    [2, 3, 3, 4, 5, 6, 6, 8],
    [2, 3, 4, 5, 5, 6, 7, 8]
  ];
  var raises = [
    [[], [], [[0, 40], [1, 40]], [], [[2, 40]], [[0, 60], [3, 40], [4, 40]], [], [[1, 60], [5, 40], [6, 40]]],
    [[], [[0, 40]], [], [[1, 40], [2, 40]], [[3, 40]], [], [[0, 60], [4, 40], [5, 40]], [[1, 60]]],
    [[], [[0, 40], [1, 40]], [], [[2, 40]], [[0, 60], [3, 40]], [], [[3, 60]], [[4, 40], [5, 40]]],
    [[], [[1, 40]], [[0, 40], [2, 40]], [], [[3, 40]], [[0, 60]], [[3, 60], [4, 40], [5, 40]], []],
    [[], [[0, 40]], [[1, 40]], [], [[0, 60], [3, 40], [4, 40]], [[2, 40]], [[1, 60]], [[5, 40], [6, 40]]]
  ];
  var phaseBriefs = [
    [
      "Establish a core stock line and a machining branch.",
      "Add a trim customer without duplicating all core equipment.",
      "No new customer: double the two original rates. Parallelize sources and remove bottlenecks.",
      "Connect a base-64 packing branch to the existing stock.",
      "Supply packed quotients and scale trim production.",
      "No new customer: rebalance the three high-demand lines.",
      "Recover packed residues and connect the stock reduction line.",
      "Add reinforced stock while increasing three established quotas."
    ],
    [
      "Produce a reference ratio and a blended pressure.",
      "Use both pressure streams to supply the differential line and raise base output.",
      "Supply the product of the same two input ratios.",
      "No new customer: increase the blended and differential pressure rates.",
      "Use the product and sum to supply a harmonic regulator.",
      "Add a reciprocal return line without losing existing supply.",
      "No new customer: scale the base and both finishing lines.",
      "Complete compensation and calibration using shared upstream streams."
    ],
    [
      "Establish a Gaussian reference and an interference signal.",
      "No new customer: double both optical rates before adding processing branches.",
      "Create a differential signal from the same two input beams.",
      "Add a quadratic signal while scaling the difference beam.",
      "No new customer: increase reference and nonlinear signal capacity.",
      "Extract both Cartesian channels from the shared quadratic signal.",
      "Add intensity measurement and bring the quadratic branch to full rate.",
      "Produce phase compensation while doubling both Cartesian deliveries."
    ],
    [
      "Produce a profile and its slope from a common contour.",
      "Extract curvature and increase slope supply.",
      "No new customer: double contour and curvature capacity.",
      "Introduce a new inner polynomial and compose the two profiles.",
      "Differentiate the composite contour, increasing its upstream quota.",
      "Add a shifted contour and bring base production to full rate.",
      "No new customer: scale all three composite processing branches.",
      "Separate even and odd tooling via a shared reflection."
    ],
    [
      "Establish an invertible transmission and its inverse.",
      "Share the transmission with a transpose branch while doubling base output.",
      "Introduce a second matrix and raise inverse production.",
      "Build the reverse product without altering the forward multiplication order.",
      "No new customer: scale both ordered assemblies and the main transmission.",
      "Use the two assembly products to build the commutator.",
      "Conjugate a rank-one projector and bring inverse production to full rate.",
      "Deliver complementary projectors while increasing the finishing quotas."
    ]
  ];
  var campaign5 = /* @__PURE__ */ new Map();
  var pilotIndex = (d, phase2) => d * 32 + 16 + phase2;
  var campaign5Key = (i2) => "v5-order-" + i2;
  var activeOrderKey = (i2) => foundationCampaign.has(i2) ? foundationKey(i2) : campaign5.has(i2) ? campaign5Key(i2) : revised.has(i2) ? revisionKey(i2) : orderKey(i2);
  var activeMission = (i2, base2) => foundationCampaign.get(i2) ?? campaign5.get(i2) ?? revised.get(i2) ?? base2;
  function challengeMission(d, i2, ch) {
    const budget = campaign5Pars[i2]?.machines ?? 1, count = i2 % 32 < 8 ? 8 : 12;
    if (ch.paired || ch.test) {
      return {
        name: ch.name,
        d,
        goal: ch.goal,
        hint: ch.lead,
        lead: ch.lead,
        recipe: ch.recipes[0],
        otherRecipe: ch.paired ? ch.recipes[1] : void 0,
        paired: ch.paired,
        test: safe(ch.test),
        par: budget,
        count
      };
    }
    const lanes2 = ch.recipes.map((recipe, j) => {
      const target = val(recipe);
      return { name: ch.recipes.length === 1 ? ch.name : "Shipment " + (j + 1), d, recipe, target, goal: str(target), test: (a2) => eq(a2, target), hint: ch.lead, lead: ch.lead, par: budget, count };
    });
    return lanes2.length === 1 ? lanes2[0] : { ...lanes2[0], name: ch.name, goal: lanes2.length + " distinct simultaneous shipments", target: void 0, recipe: void 0, lanes: lanes2 };
  }
  for (const [d, world2] of challenges.entries()) {
    if (world2.length !== 12) throw Error("Missing campaign challenges " + d);
    for (const [j, ch] of world2.entries()) {
      if (d === 2 && (j === 2 || j === 4)) continue;
      const i2 = d * 32 + 4 + j;
      campaign5.set(i2, challengeMission(d, i2, ch));
    }
  }
  var pilots = plants.map((plant, d) => {
    const products2 = plant.products.map(([name2, recipe, lead]) => {
      const target = val(recipe);
      return { name: name2, d, recipe, lead, hint: lead, target, goal: str(target), test: (a2) => eq(a2, target), par: 0, count: 20 };
    });
    const quota = [];
    return pilotSizes[d].map((size2, stage) => {
      const previous = quota.length;
      while (quota.length < size2) quota.push(20);
      for (const [i3, rate2] of raises[d][stage]) quota[i3] = rate2;
      const i2 = pilotIndex(d, stage), par = campaign5Pars[i2]?.machines ?? 1;
      const m3 = {
        name: plant.name + " " + (stage + 1),
        d,
        goal: size2 + " continuous depots",
        lanes: products2.slice(0, size2),
        count: 20,
        par,
        industrial: { index: -1, quotas: [...quota], ...pilotReserves[i2] ? { reserve: [...pilotReserves[i2]] } : {} },
        foundry: { stage, previous, brief: phaseBriefs[d][stage], pilot: true, raised: raises[d][stage].map(([i3]) => i3) },
        hint: phaseBriefs[d][stage],
        test: () => false
      };
      campaign5.set(i2, m3);
      return m3;
    });
  });
  for (const [i2, m3] of qualityCampaign) campaign5.set(i2, m3);
  function campaign5Floor(m3) {
    if (m3.foundry) return revisionFloor(m3);
    const c6 = revisionFloor(m3);
    if (m3.paired) delete c6[0].lane;
    return c6;
  }

  // src/periodicity.ts
  var Periodicity = class {
    constructor(factory) {
      this.factory = factory;
    }
    objects = /* @__PURE__ */ new WeakMap();
    values = /* @__PURE__ */ new Map();
    seen = /* @__PURE__ */ new Map();
    value(v2) {
      if (!v2) return 0;
      let id2 = this.objects.get(v2);
      if (id2 === void 0) {
        const repr = v2.k + ":" + v2.v.map(([a2, b2]) => a2 + "/" + b2).join(",");
        id2 = this.values.get(repr);
        if (id2 === void 0) {
          id2 = this.values.size + 1;
          this.values.set(repr, id2);
        }
        this.objects.set(v2, id2);
      }
      return id2;
    }
    observe(window2) {
      const f2 = this.factory, time = f2.time;
      const entries = (m3) => Array.from(m3, ([d, v2]) => [d, this.value(v2)]);
      const state2 = JSON.stringify([
        time % f2.cadence,
        f2.mission.depotService?.map((p4) => time % p4.length) ?? [],
        f2.nodeList.map((n4) => {
          const cycle = n4.id === "hub" ? (f2.mission.lanes?.[n4.lane ?? 0] ?? f2.mission).cycle : void 0;
          const cursor = n4.id === "hub" ? cycle ? (n4.sent ?? 0) % cycle.length : 0 : n4.sent ?? 0;
          return [
            entries(n4.input),
            entries(n4.out),
            n4.id === "register" ? Number(!!n4.last) : 0,
            this.value(n4.acc),
            this.value(n4.previous),
            n4.seq?.map((v2) => this.value(v2)) ?? [],
            cursor,
            n4.turn ?? 0,
            Math.max(0, (n4.readyAt ?? 0) - time),
            n4.queue?.map((q5) => [this.value(q5.v), Math.max(0, q5.ready - time)]) ?? [],
            n4.err ?? ""
          ];
        })
      ]);
      const prior = this.seen.get(state2);
      this.seen.set(state2, window2);
      return prior;
    }
  };

  // src/diagnostics.ts
  var counts = () => [0, 0, 0, 0];
  var routing = /* @__PURE__ */ new Set(["cross", "belt", "tunnelIn", "tunnelOut"]);
  var optionalInputs = /* @__PURE__ */ new Set(["merger", "priorityMerger", "multiplexer", "buffer", "delay", "pipeline"]);
  var sides = ["right", "bottom", "left", "top"];
  var causeRank = { fault: 0, missing: 1, outlet: 2, service: 3, processing: 4, starvation: 5, supply: 7, congestion: 6 };
  var FlowDiagnostics = class {
    constructor(factory) {
      this.factory = factory;
      for (const n4 of factory.nodes.values()) {
        const missing = n4.id === "cross" ? 0 : n4.id === "multiplexer" ? Number(!n4.inlets.includes((n4.dir + 1) % 4)) + Number(!n4.inlets.some((d) => d === (n4.dir + 3) % 4 || d === (n4.dir + 2) % 4)) : ["merger", "priorityMerger"].includes(n4.id) ? +(n4.inlets.length === 0) : Math.max(0, factory.arity(n4) - n4.inlets.length);
        const m3 = { x: n4.x, y: n4.y, id: n4.id, sent: 0, blocked: 0, busy: 0, active: 0, faults: 0, missing, ports: n4.inlets.length, outletSent: counts(), held: counts(), waiting: counts(), service: 0 };
        const service = n4.id === "hub" ? factory.mission.logistics?.customers[n4.lane ?? 0]?.pattern ?? factory.mission.depotService?.[n4.lane ?? 0] : void 0;
        this.metrics.set(key(n4.x, n4.y), m3);
        this.pairs.push({ n: n4, m: m3, service });
      }
    }
    metrics = /* @__PURE__ */ new Map();
    ticks = 0;
    pairs = [];
    graph;
    traces = /* @__PURE__ */ new Map();
    sample() {
      this.ticks++;
      for (const move of this.factory.moves) {
        const m3 = this.metrics.get(key(move.x, move.y));
        m3.sent++;
        m3.outletSent[move.d]++;
      }
      const now = this.factory.time;
      for (const { n: n4, m: m3, service } of this.pairs) {
        if (this.factory.headless && n4.transferTick === now) {
          m3.sent += n4.transferCount;
          const mask = n4.transferMask ?? 0;
          for (let d = 0; d < 4; d++) if (mask & 1 << d) m3.outletSent[d]++;
        }
        const busy = n4.readyAt !== void 0 && now < n4.readyAt;
        if (busy) m3.busy++;
        else if (n4.out.size) {
          m3.blocked++;
          for (const d of n4.out.keys()) m3.held[d]++;
        }
        if (n4.tick === now) {
          m3.active++;
          if (n4.id === "hub") m3.sent++;
        } else if (!busy && !n4.out.size && n4.inlets.length && !optionalInputs.has(n4.id)) {
          for (const d of n4.inlets) if (!n4.input.has(d)) m3.waiting[d]++;
        }
        if (service && n4.input.size && !pulse2(service, now)) m3.service++;
        if (n4.err) {
          m3.faults++;
          m3.error = n4.err;
        }
      }
      this.traces.clear();
    }
    snapshot() {
      return this.pairs.map(({ m: m3 }) => [m3.sent, m3.blocked, m3.busy, m3.active, m3.faults, m3.service, ...m3.outletSent, ...m3.held, ...m3.waiting]);
    }
    repeat(snapshot2, repeats, ticks) {
      const fields = ["sent", "blocked", "busy", "active", "faults", "service"];
      this.pairs.forEach(({ m: m3 }, i2) => {
        const before = snapshot2[i2];
        fields.forEach((f2, j) => {
          m3[f2] += (m3[f2] - before[j]) * repeats;
        });
        [m3.outletSent, m3.held, m3.waiting].forEach((a2, k) => a2.forEach((v2, d) => {
          a2[d] += (v2 - before[6 + k * 4 + d]) * repeats;
        }));
      });
      this.ticks += ticks;
      this.traces.clear();
    }
    topology() {
      if (this.graph) return this.graph;
      const vertices = /* @__PURE__ */ new Map(), hubs = /* @__PURE__ */ new Map();
      const id2 = (n4, d) => key(n4.x, n4.y) + (n4.id === "cross" ? ":" + d : "");
      for (const { n: n4, m: m3 } of this.pairs) for (const d of n4.id === "cross" ? n4.exits : [void 0]) {
        const v2 = { id: id2(n4, d), n: n4, m: m3, exit: d, prev: [], next: /* @__PURE__ */ new Map() };
        vertices.set(v2.id, v2);
        if (n4.id === "hub") hubs.set(n4.lane ?? 0, v2);
      }
      for (const v2 of vertices.values()) {
        const n4 = v2.n;
        for (const d of v2.exit !== void 0 ? [v2.exit] : n4.activeExits ?? n4.exits) {
          const target = n4.targets?.[d];
          if (!target) continue;
          const t3 = vertices.get(id2(target, d));
          if (t3) {
            v2.next.set(d, t3);
            t3.prev.push(v2);
          }
        }
      }
      return this.graph = { vertices, hubs };
    }
    trace(lane2) {
      const cached = this.traces.get(lane2);
      if (cached) return cached;
      const { vertices, hubs } = this.topology(), hub2 = hubs.get(lane2);
      const upstream = /* @__PURE__ */ new Set(), stack = lane2 < 0 ? [...vertices.values()] : hub2 ? [hub2] : [];
      for (const v2 of stack) upstream.add(v2);
      for (let i2 = 0; i2 < stack.length; i2++) for (const p4 of stack[i2].prev) if (!upstream.has(p4)) {
        upstream.add(p4);
        stack.push(p4);
      }
      const related = new Set(upstream), queue = [...upstream];
      const held = (v2, d) => v2.m.held[d] >= Math.max(1, this.ticks * 0.2);
      for (let i2 = 0; i2 < queue.length; i2++) {
        const v2 = queue[i2];
        for (const [d, t3] of v2.next) if ((held(v2, d) || v2.n.id === "overflow" && v2.m.blocked >= this.ticks * 0.2) && !related.has(t3)) {
          related.add(t3);
          queue.push(t3);
        }
      }
      const causes = [], seen = /* @__PURE__ */ new Set(), tiles = /* @__PURE__ */ new Set(), crossings = /* @__PURE__ */ new Map();
      const add3 = (v2, kind, observed, title2, detail) => {
        const k = key(v2.n.x, v2.n.y) + ":" + kind;
        if (seen.has(k)) return;
        seen.add(k);
        causes.push({ x: v2.n.x, y: v2.n.y, id: v2.n.id, kind, observed, title: title2, detail });
      };
      const percent = (n4) => Math.round(n4 / Math.max(1, this.ticks) * 100) + "%";
      for (const v2 of related) {
        const { n: n4, m: m3 } = v2, pos = key(n4.x, n4.y);
        tiles.add(pos);
        if (v2.exit !== void 0) {
          const a2 = crossings.get(pos) ?? [];
          a2.push(v2.exit);
          crossings.set(pos, a2);
        }
        if (m3.faults) add3(v2, "fault", true, n4.id === "hub" ? "Rejected shipment" : "Machine error", m3.error ?? "Error observed during measurement");
        if (v2.exit !== void 0 && upstream.has(v2) && !v2.prev.length) add3(v2, "missing", true, "Missing crossing input", "The " + sides[(v2.exit + 2) % 4] + " inlet of this channel has no upstream connection.");
        if (m3.missing) add3(v2, "missing", true, "Missing connection", m3.missing + " required input connection" + (m3.missing === 1 ? " is" : "s are") + " absent.");
        if (m3.service) add3(v2, "service", true, "Depot collection closed", "Cargo queued during " + percent(m3.service) + " of test ticks while this depot was closed. Check the shared supply and buffering.");
        if (n4.id !== "overflow") {
          for (const d of v2.exit !== void 0 ? [v2.exit] : n4.exits)
            if (held(v2, d) && !v2.next.has(d)) add3(v2, "outlet", true, "Output has no receiver", "The " + sides[d] + " outlet held cargo during " + percent(m3.held[d]) + " of test ticks.");
        }
        const incomingPressure = v2.prev.some((p4) => [...p4.next].some(([d, t3]) => t3 === v2 && (held(p4, d) || p4.n.id === "overflow" && p4.m.blocked >= this.ticks * 0.2)));
        if (m3.busy >= this.ticks * 0.25 && incomingPressure) add3(v2, "processing", false, "Processing capacity to inspect", percent(m3.busy) + " of ticks spent machining, with held upstream output. This may limit throughput.");
        if (!routing.has(n4.id) && n4.id !== "hub" && !m3.missing && !m3.faults && incomingPressure) {
          const d = n4.inlets.filter((d2) => m3.waiting[d2] >= this.ticks * 0.25).sort((a2, b2) => m3.waiting[b2] - m3.waiting[a2])[0];
          if (d !== void 0) add3(v2, "starvation", false, "Uneven input supply", "The " + sides[d] + " input was empty during " + percent(m3.waiting[d]) + " of ticks while no result was held. Another incoming branch backed up.");
        }
      }
      if (!causes.some((c6) => c6.observed)) {
        if (!causes.length) for (const v2 of upstream) {
          const { n: n4, m: m3 } = v2;
          if ((n4.id === "src" || n4.id === "feed") && m3.sent > 0 && m3.blocked < this.ticks * 0.2)
            add3(v2, "supply", false, "Supply rate to inspect", Math.round(60 * m3.sent / Math.max(1, this.ticks)) + " emitted per 60 ticks. Check whether enough of this stream reaches the selected depot.");
        }
        for (const v2 of related) {
          const ports = v2.exit !== void 0 ? [v2.exit] : v2.n.exits;
          if (ports.some((d) => held(v2, d)) && !ports.some((d) => held(v2, d) && v2.next.has(d) && [...v2.next.get(d).next.keys()].some((k) => held(v2.next.get(d), k))))
            add3(v2, "congestion", false, "Held output near the end of a queue", "A held outlet was observed, but no unique downstream cause could be established.");
        }
      }
      causes.sort((a2, b2) => causeRank[a2.kind] - causeRank[b2.kind] || a2.y - b2.y || a2.x - b2.x);
      const trace = { upstream, related, tiles, crossings, causes };
      this.traces.set(lane2, trace);
      return trace;
    }
    upstream(lane2) {
      return new Set([...this.trace(lane2).upstream].map((v2) => key(v2.n.x, v2.n.y)));
    }
    scope(lane2) {
      return this.trace(lane2).tiles;
    }
    causes(lane2) {
      return this.ticks ? this.trace(lane2).causes : [];
    }
    status(m3, lane2) {
      if (m3.id !== "cross" || lane2 < 0) return flowStatus(m3, this.ticks);
      const ports = this.trace(lane2).crossings.get(key(m3.x, m3.y)) ?? [];
      const n4 = this.factory.at(m3.x, m3.y);
      if (ports.some((d) => !n4?.inlets.includes((d + 2) % 4))) return "missing";
      if (ports.some((d) => m3.held[d] >= this.ticks * 0.25)) return "blocked";
      return ports.some((d) => m3.outletSent[d] > 0) ? "running" : "idle";
    }
    scopedCounts(m3, lane2) {
      if (m3.id !== "cross" || lane2 < 0) return { sent: m3.sent, blocked: m3.blocked };
      const ports = this.trace(lane2).crossings.get(key(m3.x, m3.y)) ?? [];
      return { sent: ports.reduce((s2, d) => s2 + m3.outletSent[d], 0), blocked: Math.max(0, ...ports.map((d) => m3.held[d])) };
    }
  };
  function flowStatus(m3, ticks) {
    if (m3.faults) return "fault";
    if (m3.missing) return "missing";
    if (ticks > 0 && m3.blocked / ticks >= 0.25) return "blocked";
    if (m3.sent === 0) return "idle";
    return "running";
  }
  var flowRank = { fault: 0, missing: 1, blocked: 2, idle: 3, running: 4 };
  function rankDepots(quotas, windows, rejected = [], live2, originDeficits = [], liveRejected = []) {
    return quotas.map((quota, lane2) => {
      const worst = windows?.length ? Math.min(...windows.map((w2) => w2[lane2])) : void 0;
      const worstWindow = worst === void 0 ? void 0 : windows.findIndex((w2) => w2[lane2] === worst);
      const rejection = rejected[lane2] ?? 0, origin = originDeficits[lane2] ?? 0;
      const deficit = worst === void 0 ? 0 : Math.max(0, quota - worst);
      const liveDeficit = live2 ? Math.max(0, quota - live2[lane2]) : 0;
      const liveRejection = liveRejected[lane2] ?? 0;
      const priority = rejection || origin || deficit ? 0 : liveDeficit || liveRejection ? 1 : 2;
      return { lane: lane2, quota, worst, worstWindow, rejection, origin, deficit, live: live2?.[lane2], liveDeficit, liveRejection, priority };
    }).sort((a2, b2) => a2.priority - b2.priority || Number(b2.rejection > 0) - Number(a2.rejection > 0) || Number(b2.origin > 0) - Number(a2.origin > 0) || b2.deficit / Math.max(1, b2.quota) - a2.deficit / Math.max(1, a2.quota) || b2.deficit - a2.deficit || Number(b2.liveRejection > 0) - Number(a2.liveRejection > 0) || b2.liveDeficit / Math.max(1, b2.quota) - a2.liveDeficit / Math.max(1, a2.quota) || a2.lane - b2.lane);
  }

  // src/plans.ts
  var cloneCells = (cells) => cells.map((c6) => ({ ...c6, ...c6.program ? { program: [...c6.program] } : {} }));
  var legacyCostOf = (cells) => cells.filter((c6) => !["belt", "cross", "hub", "feed"].includes(c6.id)).length;
  var costOf = (cells) => cells.filter((c6) => !["belt", "cross", "hub", "feed", "tunnelIn", "tunnelOut"].includes(c6.id)).length;
  function repriceWorkshop(value) {
    if (!value || typeof value !== "object" || !Array.isArray(value.cells)) return value;
    const s2 = value;
    const reprice = (plan, cells) => {
      if (!plan || typeof plan.cost !== "number") return;
      try {
        const floor3 = Array.isArray(plan.tiles) ? unpack2(plan.tiles) : cells;
        if (floor3 && plan.cost === legacyCostOf(floor3)) plan.cost = costOf(floor3);
      } catch {
      }
    };
    if (s2.plan) {
      const old = s2.plan.cost;
      reprice(s2.plan, s2.cells);
      if (s2.plan.cost < old) {
        if (typeof s2.best === "number") s2.best = Math.min(s2.best, s2.plan.cost);
        else s2.best = s2.plan.cost;
        if (s2.finishedCost === old && s2.done) s2.finishedCost = s2.plan.cost;
      }
    }
    const record = (r3) => reprice(r3?.plan);
    const archives = (a2) => {
      record(a2?.compact);
      record(a2?.supply);
    };
    record(s2.production);
    archives(s2.engineering);
    if (Array.isArray(s2.growth?.records)) s2.growth.records.forEach(record);
    if (Array.isArray(s2.growth?.archives)) for (const a2 of s2.growth.archives) {
      record(a2?.production);
      archives(a2?.engineering);
    }
    return value;
  }
  function pack(cells) {
    return cells.map((c6) => {
      const tile = [c6.x, c6.y, c6.id, c6.dir];
      if (c6.res !== void 0) tile[4] = c6.res;
      if (c6.lane !== void 0) tile[5] = c6.lane;
      if (c6.flip !== void 0) tile[6] = c6.flip;
      if (c6.mode !== void 0) tile[7] = c6.mode;
      if (c6.program) tile[8] = [...c6.program];
      return tile;
    });
  }
  function unpack2(tiles) {
    return tiles.map(([x2, y2, id2, dir2, res2, lane2, flip, mode, program2]) => ({
      x: x2,
      y: y2,
      id: id2,
      dir: dir2,
      ...res2 != null ? { res: res2 } : {},
      ...lane2 != null ? { lane: lane2 } : {},
      ...flip != null ? { flip } : {},
      ...mode != null ? { mode } : {},
      ...program2 ? { program: [...program2] } : {}
    }));
  }
  function savedLayout(s2) {
    return s2?.plan ? s2.plan.tiles ? unpack2(s2.plan.tiles) : cloneCells(s2.cells) : void 0;
  }
  function materialize(s2) {
    if (s2.plan && !s2.plan.tiles) s2.plan = { ...s2.plan, tiles: pack(s2.cells) };
    return s2;
  }
  function archivePlan(s2, certified = false) {
    const cost2 = costOf(s2.cells), prior = s2.plan;
    const length = prior?.tiles?.length ?? s2.cells.length;
    if (prior && (prior.cost < cost2 || prior.cost === cost2 && length < s2.cells.length)) return false;
    s2.plan = { cost: cost2, tiles: pack(s2.cells), ...certified ? { certified: true } : {} };
    return true;
  }
  function compactSave(s2) {
    if (!s2.plan?.tiles || JSON.stringify(s2.plan.tiles) !== JSON.stringify(pack(s2.cells))) return s2;
    return { ...s2, plan: { ...s2.plan, tiles: void 0 } };
  }

  // src/production.ts
  var windowTicks = 60;
  var windowCount = 3;
  var sampleTicks = windowTicks * windowCount;
  var commissionVersion = 1;
  var stabilityWindowCount = 9;
  var testedWindows = (r3) => [...r3.windows ?? [], ...r3.stabilityWindows ?? []];
  var quotaRate = (n4) => Math.round(n4 * 6e4 / (350 * windowTicks));
  var benchmarkCadence = 3;
  var speedRate = (count) => Math.round(count * 6e4 / (350 * sampleTicks));
  function supportsBenchmark(m3) {
    return !!m3.count && !m3.task && !m3.stream && !m3.lanes?.some((l) => l.stream);
  }
  var minCount = (counts2) => Math.min(...counts2);
  var speedTier = (counts2) => Math.min(3, Math.floor(minCount(counts2) / 60));
  var compactTarget = (m3, terminals2) => m3.par * 2 + terminals2;
  function isBetterProduction(a2, b2) {
    if (!b2 || a2.cadence !== b2.cadence) return true;
    const min = minCount(a2.counts) - minCount(b2.counts);
    if (min) return min > 0;
    const sum2 = a2.counts.reduce((x2, y2) => x2 + y2, 0) - b2.counts.reduce((x2, y2) => x2 + y2, 0);
    return sum2 ? sum2 > 0 : a2.plan.cost < b2.plan.cost || a2.plan.cost === b2.plan.cost && a2.footprint < b2.footprint;
  }
  function legacyWarmupFor(factory) {
    const vertices = /* @__PURE__ */ new Map();
    const channel = (n4, d) => n4.x + "," + n4.y + (n4.id === "cross" ? ":" + d : "");
    for (const n4 of factory.nodes.values()) {
      const weight = n4.id === "delay" ? 1 + 2 ** (n4.mode ?? 0) : processingTicks(n4, factory.mission);
      for (const d of n4.id === "cross" ? n4.exits : [n4.dir]) vertices.set(channel(n4, d), { weight, next: [], degree: 0, depth: weight });
    }
    for (const n4 of factory.nodes.values()) for (const d of n4.exits) {
      const t3 = factory.outlet(n4, d);
      if (!t3?.inlets.includes((d + 2) % 4)) continue;
      const from = vertices.get(channel(n4, d)), to = channel(t3, d);
      if (!vertices.has(to)) continue;
      from.next.push(to);
      vertices.get(to).degree++;
    }
    const queue = [...vertices.keys()].filter((k) => vertices.get(k).degree === 0);
    let longest = 0;
    for (let i2 = 0; i2 < queue.length; i2++) {
      const n4 = vertices.get(queue[i2]);
      longest = Math.max(longest, n4.depth);
      for (const k of n4.next) {
        const t3 = vertices.get(k);
        t3.depth = Math.max(t3.depth, n4.depth + t3.weight);
        if (--t3.degree === 0) queue.push(k);
      }
    }
    return queue.length === vertices.size ? Math.max(120, 2 * longest + 60) : Math.max(60, factory.cells.length * 2 + 30);
  }
  var memoryDevices = /* @__PURE__ */ new Set(["counter", "sum", "lag", "delta", "rec", "register", "buffer", "delay", "multiplexer", "distributor", "priorityMerger", "overflow", "pipeline"]);
  function commissioningTopology(factory) {
    const vertices = /* @__PURE__ */ new Map();
    const channel = (n4, d) => n4.x + "," + n4.y + (n4.id === "cross" ? ":" + d : "");
    const depots2 = [];
    for (const n4 of factory.nodes.values()) {
      const weight = n4.id === "delay" ? 1 + 2 ** (n4.mode ?? 0) : processingTicks(n4, factory.mission);
      for (const d of n4.id === "cross" ? n4.exits : [n4.dir]) {
        const v2 = { id: n4.id, weight, next: [], prev: [], degree: 0, depth: weight };
        vertices.set(channel(n4, d), v2);
        if (n4.id === "hub") depots2.push(v2);
      }
    }
    for (const n4 of factory.nodes.values()) for (const d of n4.activeExits ?? n4.exits) {
      const t3 = factory.outlet(n4, d);
      if (!t3?.inlets.includes((d + 2) % 4) || t3.id === "tunnelOut" && factory.tunnelPartner(t3) !== n4) continue;
      const from = vertices.get(channel(n4, d)), to = vertices.get(channel(t3, d));
      if (!from || !to) continue;
      from.next.push(to);
      to.prev.push(from);
    }
    const seen = /* @__PURE__ */ new Set();
    let warmup = 120, longTest = !!factory.mission.cycle || !!factory.mission.lanes?.some((l) => l.cycle);
    for (const depot of depots2) {
      if (seen.has(depot)) continue;
      const component2 = [depot];
      seen.add(depot);
      for (let i2 = 0; i2 < component2.length; i2++) {
        const v2 = component2[i2];
        for (const other of [...v2.prev, ...v2.next]) if (!seen.has(other)) {
          seen.add(other);
          component2.push(other);
        }
        if (memoryDevices.has(v2.id)) longTest = true;
        v2.degree = v2.prev.length;
      }
      const queue = component2.filter((v2) => !v2.degree);
      let longest = 0;
      for (let i2 = 0; i2 < queue.length; i2++) {
        const v2 = queue[i2];
        longest = Math.max(longest, v2.depth);
        for (const t3 of v2.next) {
          t3.depth = Math.max(t3.depth, v2.depth + t3.weight);
          if (--t3.degree === 0) queue.push(t3);
        }
      }
      if (queue.length !== component2.length) {
        longTest = true;
        longest = component2.reduce((sum2, v2) => sum2 + v2.weight, 0);
      }
      warmup = Math.max(warmup, 2 * longest + 60);
    }
    return { warmup, longTest };
  }
  var ProductionTest = class _ProductionTest {
    constructor(cells, mission2, measureFlow = false, warmupOffset = 0, legacyProtocol = false, accelerate = true) {
      this.cells = cells;
      this.mission = mission2;
      this.legacyProtocol = legacyProtocol;
      this.accelerate = accelerate;
      if (!supportsBenchmark(mission2)) throw Error("This order has no continuous production benchmark");
      this.counts = Array.from({ length: mission2.lanes?.length ?? 1 }, () => 0);
      this.rejectedByLane = this.counts.map(() => 0);
      this.rejectionReason = this.counts.map(() => "");
      this.windows = Array.from({ length: windowCount }, () => this.counts.map(() => 0));
      this.origins = this.windows.map((w2) => w2.map(() => Array(mission2.logistics?.sources.length ?? 0).fill(0)));
      this.layoutError = mission2.logistics ? floorProblem(mission2.logistics, cells) : void 0;
      this.factory = new Factory(cells, mission2, (ok, _v, lane2) => {
        if (!ok) {
          this.rejected++;
          this.rejectedByLane[lane2]++;
          const reason = this.factory.freight?.lastIssue ?? ((mission2.lanes?.[lane2] ?? mission2).cycle ? "Wrong term or order" : "Wrong object");
          this.rejectionReason[lane2] = reason;
          if (this.factory.freight) this.freightError = reason;
        } else if (this.factory.time > this.warmup) {
          const w2 = Math.floor((this.factory.time - this.warmup - 1) / windowTicks);
          if (w2 < windowCount) {
            this.counts[lane2]++;
            this.windows[w2][lane2]++;
            const origin = this.factory.freight?.lastOrigin;
            if (origin !== void 0 && origin >= 0) this.origins[w2][lane2][origin]++;
          } else this.stabilityWindows[w2 - windowCount][lane2]++;
        }
      }, benchmarkCadence, 1, void 0, true);
      if (measureFlow) this.diagnostics = new FlowDiagnostics(this.factory);
      const topology2 = commissioningTopology(this.factory);
      this.warmup = (legacyProtocol ? mission2.industrial ? legacyWarmupFor(this.factory) : Math.max(60, cells.length * 2 + 30) : topology2.warmup) + warmupOffset + (mission2.depotService ? 180 : 0);
      this.stabilityWindows = Array.from({ length: !legacyProtocol && mission2.industrial && !mission2.logistics && (topology2.longTest || mission2.depotService) ? stabilityWindowCount : 0 }, () => this.counts.map(() => 0));
      if (!legacyProtocol && mission2.industrial && !mission2.logistics)
        this.periodicity = new Periodicity(this.factory);
      this.regimeTests = (mission2.logistics?.regimes ?? []).map((r3) => {
        const s2 = regimeSpec(mission2.logistics, r3);
        return new _ProductionTest(cells, { ...mission2, logistics: s2, industrial: { ...mission2.industrial, quotas: s2.customers.map((c6) => c6.quota) } }, measureFlow, 0, legacyProtocol, accelerate);
      });
    }
    factory;
    counts;
    warmup;
    windows;
    stabilityWindows;
    get allWindows() {
      return [...this.windows, ...this.stabilityWindows];
    }
    get measurementTicks() {
      return windowTicks * (windowCount + this.stabilityWindows.length);
    }
    diagnostics;
    origins;
    layoutError;
    freightError = "";
    rejected = 0;
    rejectedByLane;
    rejectionReason;
    done = false;
    regimeTests;
    phase = 0;
    periodicity;
    snapshots = /* @__PURE__ */ new Map();
    period = 0;
    /** A verified repeated state with all intervening quota windows passing. */
    get periodicWindows() {
      return this.qualified ? this.period : 0;
    }
    get phaseName() {
      return this.phase === 0 ? "Normal operation" : this.mission.logistics?.regimes?.[this.phase - 1]?.name ?? "Complete";
    }
    get currentTest() {
      return this.phase === 0 ? this : this.regimeTests[this.phase - 1] ?? this;
    }
    get progress() {
      return this.done ? 1 : (this.phase + this.currentTest.factory.time / (this.currentTest.warmup + this.currentTest.measurementTicks)) / (1 + this.regimeTests.length);
    }
    step() {
      if (this.done) return;
      if (this.layoutError) {
        this.done = true;
        return;
      }
      if (this.phase > 0) {
        const t3 = this.currentTest;
        t3.step();
        if (t3.done) {
          if (this.phase === this.regimeTests.length) this.done = true;
          else this.phase++;
        }
        return;
      }
      this.factory.step();
      if (this.factory.time > this.warmup) this.diagnostics?.sample();
      if (this.periodicity && this.factory.time >= this.warmup && (this.factory.time - this.warmup) % windowTicks === 0) this.checkPeriod();
      if (this.factory.time >= this.warmup + this.measurementTicks) {
        if (this.regimeTests.length) this.phase = 1;
        else this.done = true;
      }
    }
    checkPeriod() {
      const elapsed = (this.factory.time - this.warmup) / windowTicks;
      const prior = this.periodicity.observe(elapsed);
      const windows = this.allWindows;
      if (prior !== void 0 && prior < elapsed && !this.rejected && windows.slice(prior, elapsed).every((w2) => w2.every((n4, i2) => n4 >= this.mission.industrial.quotas[i2]))) {
        const period = elapsed - prior;
        this.period = period;
        const remaining = windows.length - elapsed;
        const snapshot2 = this.snapshots.get(prior);
        if (this.accelerate && remaining > 0 && remaining % period === 0 && (!this.diagnostics || snapshot2)) {
          for (let i2 = elapsed; i2 < windows.length; i2++) {
            const source2 = windows[prior + (i2 - elapsed) % period];
            for (let lane2 = 0; lane2 < source2.length; lane2++) {
              windows[i2][lane2] = source2[lane2];
              if (i2 < windowCount) this.counts[lane2] += source2[lane2];
            }
          }
          const ticks = remaining * windowTicks;
          if (snapshot2) this.diagnostics.repeat(snapshot2, remaining / period, ticks);
          for (const n4 of this.factory.nodeList) {
            if (n4.readyAt !== void 0) n4.readyAt += ticks;
            if (n4.tick !== void 0) n4.tick += ticks;
            if (n4.transferTick !== void 0) n4.transferTick += ticks;
            for (const q5 of n4.queue ?? []) q5.ready += ticks;
            if (n4.id === "hub") n4.sent = (n4.sent ?? 0) + windows.slice(elapsed).reduce((sum2, w2) => sum2 + w2[n4.lane ?? 0], 0);
          }
          this.factory.time += ticks;
        }
      }
      if (this.diagnostics) this.snapshots.set(elapsed, this.diagnostics.snapshot());
    }
    // Individual operating condition, distinct from the aggregate freight
    // commissioning verdict. This does not change certification criteria.
    get operationIssue() {
      if (this.layoutError) return this.layoutError;
      if (this.freightError) return this.freightError;
      const s2 = this.mission.logistics;
      if (!s2) return;
      if (this.windows.some((w2) => w2.reduce((a2, b2) => a2 + b2, 0) < s2.minTotal)) return "Total freight quota: " + s2.minTotal + " per window.";
      for (let i2 = 0; i2 < s2.customers.length; i2++) for (const [origin, n4] of Object.entries(s2.customers[i2].minimum ?? {})) {
        const worst = Math.min(...this.origins.map((w2) => w2[i2][+origin]));
        if (worst < n4) return "D" + (i2 + 1) + " requires " + n4 + " from S" + (+origin + 1) + " per window; lowest was " + worst + ".";
      }
      return void 0;
    }
    get operationQualified() {
      return this.done && !this.operationIssue && this.rejected === 0 && (this.mission.industrial ? this.allWindows.every((w2) => w2.every((n4, i2) => n4 >= this.mission.industrial.quotas[i2])) : minCount(this.counts) >= this.mission.count);
    }
    get logisticsIssue() {
      if (this.layoutError) return this.layoutError;
      if (this.freightError) return this.freightError;
      if (this.done) for (let i2 = 0; i2 < this.regimeTests.length; i2++) {
        const t3 = this.regimeTests[i2];
        if (!t3.qualified) return this.mission.logistics.regimes[i2].name + ": " + (t3.logisticsIssue ?? "Depot rate below quota");
      }
      return this.operationIssue;
    }
    get qualified() {
      return this.done && !this.logisticsIssue && this.rejected === 0 && (this.mission.industrial ? this.allWindows.every((w2) => w2.every((n4, i2) => n4 >= this.mission.industrial.quotas[i2])) : minCount(this.counts) >= this.mission.count);
    }
    record() {
      if (!this.qualified) return;
      return { cadence: benchmarkCadence, ...this.mission.industrial && !this.legacyProtocol ? { commissionVersion } : {}, ...this.stabilityWindows.length ? { stabilityWindows: this.stabilityWindows.map((w2) => [...w2]) } : {}, ...this.mission.processing ? { timingVersion } : {}, ...this.mission.industrial?.balanceVersion ? { balanceVersion: this.mission.industrial.balanceVersion } : {}, counts: [...this.counts], ...this.mission.logistics ? { freightOrigins: this.origins } : {}, ...this.regimeTests.length ? { freightRegimes: this.regimeTests.map((t3, i2) => ({ name: this.mission.logistics.regimes[i2].name, windows: t3.windows, origins: t3.origins })) } : {}, ...this.mission.industrial ? { windows: this.windows.map((w2) => [...w2]) } : {}, footprint: this.cells.length, plan: { cost: costOf(this.cells), tiles: pack(this.cells) } };
    }
  };

  // src/scoring.ts
  var scoreVersion = 43;
  function recordOf(s2) {
    if (!s2) return void 0;
    s2 = repriceWorkshop(s2);
    for (const n4 of [s2.best, s2.finishedCost]) {
      if (n4 !== void 0 && Number.isSafeInteger(n4) && (n4 > 0 || n4 === 0 && (s2.done || s2.cleared))) return n4;
    }
    return s2.done || s2.cleared ? Infinity : void 0;
  }
  function currentRecordOf(s2, m3) {
    const best = recordOf(s2);
    return best !== void 0 && !timingCurrent(s2?.production, m3) ? Infinity : best;
  }
  function recordsFor(store, key2) {
    return levels.map((_, i2) => {
      const raw2 = store.getItem(key2 + orderKey(i2));
      if (raw2) {
        try {
          return recordOf(JSON.parse(raw2));
        } catch {
        }
      }
      return void 0;
    });
  }
  function campaignScores(store, key2) {
    const records2 = recordsFor(store, key2);
    const grades2 = records2.map((best, i2) => rating(best, levels[i2]));
    for (const [i2, m3] of revised) {
      let best;
      try {
        best = currentRecordOf(JSON.parse(store.getItem(key2 + revisionKey(i2)) ?? "null"), m3);
      } catch {
      }
      if (best !== void 0) records2[i2] = records2[i2] ?? best;
      grades2[i2] = Math.max(grades2[i2], rating(best, m3));
    }
    for (const [i2, m3] of campaign5) {
      let best;
      try {
        best = recordOf(JSON.parse(store.getItem(key2 + campaign5Key(i2)) ?? "null"));
      } catch {
      }
      if (best !== void 0) records2[i2] = records2[i2] ?? best;
      grades2[i2] = Math.max(grades2[i2], rating(best, m3));
    }
    for (const [i2, m3] of foundationCampaign) {
      let best;
      try {
        best = recordOf(JSON.parse(store.getItem(key2 + foundationKey(i2)) ?? "null"));
      } catch {
      }
      if (best !== void 0) records2[i2] = records2[i2] ?? best;
      grades2[i2] = Math.max(grades2[i2], rating(best, m3));
    }
    return { records: records2, grades: grades2 };
  }
  function regrade(p4, records2, grades2) {
    const prior = p4.stars;
    p4.stars = grades2 ? grades2.reduce((a2, b2) => a2 + b2, 0) : records2.reduce((sum2, best, i2) => sum2 + rating(best, levels[i2]), 0);
    p4.starCredits = Math.max(p4.starCredits ?? 0, Math.floor(prior / 10), Math.floor(p4.stars / 10));
    p4.scoreVersion = scoreVersion;
  }
  var visibleOrder = (i2) => !!levels[i2] && !(i2 >= logisticsStart && i2 < logisticsRevisionStart) && (!levels[i2].task || labIds.includes(labSlotNumber(i2)));
  function currentScores(store, key2) {
    const records2 = levels.map((_, i2) => {
      if (!visibleOrder(i2)) return void 0;
      try {
        return currentRecordOf(JSON.parse(store.getItem(key2 + activeOrderKey(i2)) ?? "null"), activeMission(i2, levels[i2]));
      } catch {
        return void 0;
      }
    });
    const grades2 = records2.map((best, i2) => rating(best, activeMission(i2, levels[i2])));
    return { records: records2, grades: grades2 };
  }
  var goldenStar = (best, par) => best !== void 0 && Number.isSafeInteger(best) && best >= 0 && best < par;

  // src/campaign-path.ts
  var synthesisIndex = (domain3) => domain3 * 32 + (domain3 < 5 ? 16 : 24);
  var largeFoundryIndex = (domain3) => domain3 * 32 + 24;
  function commissioned(s2, m3) {
    const r3 = s2?.production, q5 = m3.industrial?.quotas;
    return !!(q5 && s2?.plan && r3?.plan?.tiles?.length && recordOf(s2) !== void 0 && timingCurrent(r3, m3) && (r3.commissionVersion === void 0 || r3.commissionVersion === commissionVersion) && r3.cadence === benchmarkCadence && r3.windows?.length === windowCount && testedWindows(r3).every((w2) => w2.length === q5.length && w2.every((n4, i2) => Number.isInteger(n4) && n4 >= q5[i2] && n4 <= windowTicks)));
  }
  function synthesisResults(store, prefix2) {
    return Array.from({ length: 7 }, (_, d) => {
      for (let i2 = synthesisIndex(d); i2 < synthesisIndex(d) + 8; i2++) {
        try {
          if (commissioned(JSON.parse(store.getItem(prefix2 + activeOrderKey(i2)) ?? "null"), activeMission(i2, levels[i2]))) return true;
        } catch {
        }
      }
      return false;
    });
  }
  function grandfatherAccess(records2, legacy) {
    for (let d = 1; d < 7; d++) {
      if (records2.slice((d - 1) * 32, (d - 1) * 32 + 8).filter((n4) => n4 !== void 0).length === 8 || records2.slice(d * 32, d * 32 + 32).some((n4) => n4 !== void 0)) legacy = Math.max(d, legacy);
    }
    return legacy;
  }
  function worldRequirement(d, foundations) {
    const name2 = ["Integers", "Rationals", "Complex numbers", "Polynomials", "Matrices", "Sequences", "Functions"][d];
    return foundations < 8 ? "Finish " + name2 + " foundations \xB7 " + foundations + "/8" : "Commission " + (d < 5 ? "pilot plant 1" : "foundry 1") + " \xB7 " + name2;
  }

  // src/load-trials.ts
  var legacyLoadTrialVersion = 1;
  var loadTrialVersion = 2;
  var loadTrialNames = ["Batch collection"];
  var verifiedCoreSites = /* @__PURE__ */ new Set([26, 27, 28, 29, 30, 31, 58, 59, 60, 61, 62, 90, 91, 123, 154, 155]);
  function supportsLegacyLoadTrial(m3) {
    return !!m3.foundry && !m3.foundry.pilot && m3.foundry.stage >= 2 && (m3.d >= 5 || verifiedCoreSites.has(m3.d * 32 + 24 + m3.foundry.stage));
  }
  var discriminatingSites = /* @__PURE__ */ new Set([26, 30, 90, 91, 123, 154, 218, 221, 223]);
  function supportsLoadTrial(m3) {
    return supportsLegacyLoadTrial(m3) && discriminatingSites.has(m3.d * 32 + 24 + m3.foundry.stage);
  }
  function loadScenarios(m3, version2 = loadTrialVersion) {
    if (version2 === legacyLoadTrialVersion ? !supportsLegacyLoadTrial(m3) : version2 !== loadTrialVersion || !supportsLoadTrial(m3)) return [];
    const n4 = m3.lanes.length, max = Math.max(...m3.industrial.quotas.filter((q5) => q5 < 55));
    const open = Math.min(windowTicks, Math.max(30, max + 5));
    const mask = (lane2, regime) => Array.from({ length: windowTicks }, (_, t3) => {
      const phase2 = regime ? 0 : Math.floor(lane2 * windowTicks / n4);
      const pos = (t3 + phase2) % windowTicks;
      return m3.industrial.quotas[lane2] >= 55 || pos < open;
    }).map((v2) => v2 ? "1" : "0").join("");
    return (version2 === legacyLoadTrialVersion ? [0, 1] : [1]).map((r3) => ({ ...m3, depotService: Array.from({ length: n4 }, (_, i2) => mask(i2, r3)) }));
  }
  var LoadTrial = class {
    constructor(cells, m3, measureFlow = false, version2 = loadTrialVersion) {
      this.version = version2;
      this.cells = cloneCells(cells);
      this.tests = loadScenarios(m3, version2).map((s2) => new ProductionTest(this.cells, s2, measureFlow));
      if (!this.tests.length) throw Error("No load trial for this contract");
    }
    tests;
    cells;
    index = 0;
    get active() {
      return this.tests[Math.min(this.index, this.tests.length - 1)];
    }
    get phase() {
      return Math.min(this.index, this.tests.length - 1);
    }
    get progress() {
      return this.done ? 1 : (this.index + this.active.progress) / this.tests.length;
    }
    get done() {
      return this.index >= this.tests.length;
    }
    step() {
      if (!this.done) {
        this.active.step();
        if (this.active.done) this.index++;
      }
    }
    record() {
      if (!this.done || !this.tests.every((t3) => t3.qualified)) return;
      return { version: this.version, plan: { cost: costOf(this.cells), tiles: pack(this.cells) }, windows: this.tests.map((t3) => t3.allWindows.map((w2) => [...w2])) };
    }
  };
  function loadTrialView(r3, m3) {
    if (r3?.version === loadTrialVersion && supportsLoadTrial(m3) && r3.windows?.length === 1) return r3;
    if (r3?.version === legacyLoadTrialVersion && supportsLegacyLoadTrial(m3) && r3.windows?.length === 2)
      return { ...r3, version: supportsLoadTrial(m3) ? loadTrialVersion : legacyLoadTrialVersion, windows: [r3.windows[1]] };
  }
  function betterLoadTrial(a2, b2) {
    return !b2 || b2.version !== loadTrialVersion || a2.plan.cost < b2.plan.cost || a2.plan.cost === b2.plan.cost && a2.plan.tiles.length < b2.plan.tiles.length;
  }

  // src/mastery.ts
  var masteryChallenges = [
    { index: 4, name: "Power junction", title: "Addition chains", description: "Deliver the original target using only addition and subtraction, sources and routing. No multiplication, other arithmetic or memory machines.", rule: "additive", budget: 22 },
    { index: 15, name: "Integer reconstruction", title: "From unity", description: "Complete the original order using only 1 as a raw resource. Constant Processors may embed only 1; Registers and Counters are not allowed.", rule: "only-ones", budget: 16 },
    { index: 42, name: "Egyptian exchange", title: "Single supply", description: "Deliver all three targets with at most one Source of each raw resource. No Constant Processor or Register; share the supply rather than duplicating it.", rule: "limited-sources", budget: 26 },
    { index: 75, name: "Orthogonal signal pair", title: "Geometric construction", description: "Deliver both signals without Modulus, including equivalent operations inside other processors.", rule: "no-modulus", budget: 29 },
    { index: 100, name: "Hermite construction", title: "Quartic without Multiply", description: "Construct the quartic without Multiply or an equivalent product processor. Square and Cube are permitted.", rule: "no-multiply", budget: 11 },
    { index: 246, name: "Bit census", title: "No copies", description: "Complete independent validation without any Splitter. Other routing machines are allowed.", rule: "no-splitters", budget: 25 },
    { index: 133, name: "Conjugated nilpotent", title: "Elementary construction", description: "Construct the nilpotent matrix without Inverse, Divide, Row or Assemble, including equivalent operations inside other processors.", rule: "no-inverse-or-assembly", budget: 15 }
  ];
  var transport = ["belt", "cross", "split", "tunnelIn", "tunnelOut", "merger", "distributor", "priorityMerger", "overflow", "hub", "src"];
  var masteryChallenge = (key2, name2) => masteryChallenges.find((c6) => activeOrderKey(c6.index) === key2 && c6.name === name2);
  function masterySatisfied(ch, cells) {
    if (ch.budget !== void 0 && costOf(cells) > ch.budget) return false;
    const ops = cells.map(primitiveOperations);
    if (ops.some((o) => !o?.length)) return false;
    const uses = (...ids) => ops.some((o) => o.some((k) => ids.includes(k)));
    switch (ch.rule) {
      case "additive":
        return ops.every((o) => o.every((k) => [...transport, "add", "sub"].includes(k)));
      case "only-ones":
        return cells.every((c6) => c6.id !== "src" || c6.res === "1") && !cells.some((c6) => c6.id === "register" || c6.id === "counter" || c6.id === "constant" && (c6.res ?? "1") !== "1");
      case "no-splitters":
        return !cells.some((c6) => c6.id === "split");
      case "limited-sources": {
        const sources2 = cells.filter((c6) => c6.id === "src").map((c6) => c6.res);
        return new Set(sources2).size === sources2.length && !cells.some((c6) => c6.id === "constant" || c6.id === "register");
      }
      case "no-modulus":
        return !uses("abs");
      case "no-multiply":
        return !uses("mul");
      case "no-inverse-or-assembly":
        return !uses("inv", "div", "row", "mat");
    }
  }

  // src/certification.ts
  function rng(seed) {
    return (max) => {
      seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
      return Math.floor(seed / 4294967296 * max);
    };
  }
  function shuffle(values, roll) {
    const list = [...values];
    for (let i2 = list.length - 1; i2 > 0; i2--) {
      const j = roll(i2 + 1);
      [list[i2], list[j]] = [list[j], list[i2]];
    }
    return list;
  }
  var unique2 = (pairs4) => [...new Map(pairs4.map((p4) => [p4.join(","), p4])).values()];
  function validationSuite(t3, seed) {
    const roll = rng(seed);
    let scenarios, description;
    if (t3.history) {
      const domain3 = t3.domain, n4 = batchLength(t3);
      const min = domain3[0], max = domain3.at(-1);
      const zero2 = domain3.find(([x2, y2]) => x2 === 0 && y2 === 0) ?? min;
      const complete = shuffle(domain3, roll);
      const blocks = [];
      for (let i2 = 0; i2 < complete.length; i2 += n4)
        blocks.push(Array.from({ length: n4 }, (_, j) => complete[(i2 + j) % complete.length]));
      const all = (p4) => Array.from({ length: n4 }, () => p4);
      scenarios = [
        all(min),
        all(max),
        all(zero2),
        Array.from({ length: n4 }, (_, i2) => i2 % 2 ? max : min),
        Array.from({ length: n4 }, (_, i2) => i2 % 2 ? min : max),
        Array.from({ length: n4 }, (_, i2) => domain3[i2 % domain3.length]),
        Array.from({ length: n4 }, (_, i2) => domain3[domain3.length - 1 - i2 % domain3.length]),
        ...blocks,
        ...Array.from({ length: 8 }, () => Array.from({ length: n4 }, () => domain3[roll(domain3.length)]))
      ];
      if (t3.routing) {
        const size2 = t3.routing.period, combinations = domain3.length ** size2;
        const alphabet = combinations <= 1500 ? domain3 : [min, zero2, max];
        const count = alphabet.length ** size2;
        const allBlocks = Array.from({ length: count }, (_, code) => Array.from({ length: size2 }, (_2, j) => alphabet[Math.floor(code / alphabet.length ** j) % alphabet.length]));
        const perm = shuffle(allBlocks, roll), blocksPerHistory = n4 / size2;
        for (let i2 = 0; i2 < perm.length; i2 += blocksPerHistory) scenarios.push(Array.from({ length: blocksPerHistory }, (_, j) => perm[(i2 + j) % perm.length]).flat());
      }
      if (domain3.length === 2 && !t3.routing) for (let k = 0; k < 64; k++)
        scenarios.push(Array.from({ length: n4 }, (_, j) => domain3[j < 6 ? k >> j & 1 : roll(2)]));
      scenarios = [...new Map(scenarios.map((s2) => [s2.map((p4) => p4.join(",")).join(";"), s2])).values()];
      description = scenarios.length + " independent histories";
    } else if (t3.domain || t3.euclid || !t3.pair) {
      let domain3;
      if (t3.domain) domain3 = t3.domain;
      else if (t3.euclid) domain3 = Array.from({ length: 12 }, (_, i2) => i2 + 1).flatMap((x2) => Array.from({ length: x2 }, (_, i2) => [x2, i2 + 1]));
      else domain3 = Array.from({ length: 1e3 }, (_, x2) => [x2, 0]);
      scenarios = [shuffle(domain3, roll)];
      if (t3.dispatch && t3.outputs.length === 1) {
        const matches = domain3.filter(([x2, y2]) => t3.dispatch(x2, y2) === 0), rejects = domain3.filter(([x2, y2]) => t3.dispatch(x2, y2) < 0);
        if (matches.length && rejects.length) {
          scenarios.push(
            Array.from({ length: 10 }, (_, i2) => rejects[i2 % rejects.length]),
            Array.from({ length: 10 }, (_, i2) => matches[Math.floor(i2 / 2) % matches.length]),
            Array.from({ length: 12 }, (_, i2) => i2 % 2 ? matches[(i2 >> 1) % matches.length] : rejects[(i2 >> 1) % rejects.length])
          );
        }
      }
      description = domain3.length + " inputs \xB7 full domain" + (scenarios.length > 1 ? " + independent batches" : "");
    } else {
      const xs = [1, 2, 3, 7, 9, 10, 99, 100, 998, 999].flatMap((x2) => t3.signed ? [x2, -x2] : [x2]);
      const pairs4 = xs.flatMap((x2) => [2, 3, 4, 10, 38, 39].map((y2) => [x2, y2]));
      const seen = new Set(pairs4.map((p4) => p4.join(",")));
      while (pairs4.length < 320) {
        const x2 = (1 + roll(999)) * (t3.signed && roll(2) ? -1 : 1), y2 = 2 + roll(38);
        const k = x2 + "," + y2;
        if (!seen.has(k)) {
          seen.add(k);
          pairs4.push([x2, y2]);
        }
      }
      scenarios = [shuffle(unique2(pairs4), roll)];
      description = scenarios[0].length + " boundary and sampled inputs";
    }
    return { scenarios, description, total: scenarios.reduce((n4, r3) => n4 + r3.length, 0) };
  }
  var Certification = class {
    constructor(cells, mission2, cadence, seed) {
      this.mission = mission2;
      this.cadence = cadence;
      this.cells = cloneCells(cells);
      this.suite = validationSuite(mission2.task, seed);
      this.restart();
    }
    suite;
    cells;
    factory;
    index = 0;
    accepted = 0;
    issue;
    complete = false;
    lastProgress = 0;
    lastDelivered = 0;
    drainTicks = 0;
    get processed() {
      return this.accepted + (this.complete ? 0 : this.factory.batch.processed);
    }
    restart() {
      this.factory = new Factory(this.cells, this.mission, () => {
      }, this.cadence, 1, this.suite.scenarios[this.index], true);
      this.lastProgress = 0;
      this.lastDelivered = 0;
      this.drainTicks = 0;
    }
    fail(reason, lane2, row) {
      const b2 = this.factory.batch;
      const r3 = b2.rows[Math.min(row, b2.rows.length - 1)];
      this.issue = {
        test: this.index + 1,
        row: row + 1,
        lane: lane2 + 1,
        reason,
        input: r3.input,
        ...b2.task.history ? { prefix: b2.rows.slice(0, row + 1).map((r4) => r4.input) } : {},
        expected: reason.startsWith("Extra shipment") || !b2.active(Math.min(row, b2.rows.length - 1), lane2) ? "No shipment" : typeof r3.expected[lane2] === "number" ? r3.expected[lane2] : batchValue(r3.expected[lane2]),
        ...r3.objects ? { objects: r3.objects.map(str) } : {},
        actual: b2.failure?.actual ?? r3.actual[lane2]
      };
    }
    step() {
      if (this.complete || this.issue) return;
      const f2 = this.factory, b2 = f2.batch;
      f2.step(b2.complete);
      if (b2.failure) {
        this.fail(b2.failure.reason, b2.failure.lane, b2.failure.row);
        return;
      }
      if (b2.complete) {
        const drain = b2.task.dispatch ? Math.min(4e3, Math.max(96, this.cells.length * 4)) : Math.min(96, Math.max(12, this.cells.length));
        if (++this.drainTicks < drain) return;
        this.accepted += b2.rows.length;
        this.index++;
        if (this.index === this.suite.scenarios.length) this.complete = true;
        else this.restart();
        return;
      }
      const delivered = b2.shipments + (b2.task.dispatch ? b2.inputProgress : 0);
      if (delivered !== this.lastDelivered) {
        this.lastDelivered = delivered;
        this.lastProgress = f2.time;
      }
      if (f2.time - this.lastProgress > Math.max(240, this.cells.length * 3) || f2.time > Math.max(600, this.cells.length * 4 + b2.rows.length * 120)) {
        const lane2 = b2.next.indexOf(Math.min(...b2.next));
        this.fail("Test timed out. Check for blocked inputs or long feedback loops.", lane2, b2.next[lane2]);
      }
    }
  };

  // src/engineering-pars.ts
  var engineeringPars = [{ "compact": 962, "sources": 6 }, { "compact": 3135, "sources": 23 }, { "compact": 508, "sources": 6 }, { "compact": 2391, "sources": 21 }, { "compact": 384, "sources": 13 }, { "compact": 2066, "sources": 36 }, { "compact": 481, "sources": 9 }, { "compact": 2270, "sources": 28 }, { "compact": 447, "sources": 15 }, { "compact": 2849, "sources": 39 }, { "compact": 3605, "sources": 48 }];

  // src/growth-pars.ts
  var growthPars = [{ "machines": 12, "compact": 122, "sources": 6 }, { "machines": 29, "compact": 455, "sources": 6 }, { "machines": 46, "compact": 676, "sources": 6 }, { "machines": 64, "compact": 1176, "sources": 9 }, { "machines": 90, "compact": 1370, "sources": 17 }, { "machines": 118, "compact": 1915, "sources": 26 }, { "machines": 140, "compact": 2237, "sources": 39 }, { "machines": 170, "compact": 2801, "sources": 51 }, { "machines": 201, "compact": 3671, "sources": 51 }, { "machines": 271, "compact": 5180, "sources": 75 }];

  // src/engineering.ts
  var sourceCount = (r3) => r3.plan.tiles?.filter((t3) => t3[2] === "src").length ?? Infinity;
  var reserveQuotas = (m3) => m3.industrial.reserve ?? (m3.logistics ? m3.industrial.quotas : m3.industrial.quotas.map((n4, i2) => m3.growthStage !== void 0 && i2 < m3.industrial.quotas.length - 2 || m3.foundry && i2 < m3.foundry.previous && !(m3.foundry.pilot && m3.foundry.previous === m3.industrial.quotas.length && m3.foundry.raised?.includes(i2)) ? n4 : Math.min(quotaCeiling(m3), n4 + quotaUnit(m3))));
  function reserveScore(record, m3) {
    if (!timingCurrent(record, m3) || !record?.windows || record.cadence !== benchmarkCadence) return 0;
    const quota = m3.industrial.quotas, targets = reserveQuotas(m3);
    const ratios = quota.map((n4, i2) => targets[i2] === n4 ? 1 : Math.max(0, Math.min(1, (Math.min(...testedWindows(record).map((w2) => w2[i2])) - n4) / (targets[i2] - n4))));
    return Math.min(...ratios);
  }
  function hasReserve(record, m3) {
    return reserveQuotas(m3).some((n4, i2) => n4 > m3.industrial.quotas[i2]) && timingCurrent(record, m3) && !!record?.windows && record.cadence === benchmarkCadence && testedWindows(record).every((w2) => w2.every((n4, i2) => n4 >= reserveQuotas(m3)[i2]));
  }
  var throughput = (r3) => r3.counts.reduce((sum2, n4) => sum2 + n4, 0);
  function betterIndustrialRate(candidate2, prior, m3) {
    if (!timingCurrent(prior, m3) || !prior?.windows || prior.cadence !== benchmarkCadence || candidate2.commissionVersion === commissionVersion && prior.commissionVersion !== commissionVersion) return true;
    const reserve = reserveScore(candidate2, m3) - reserveScore(prior, m3);
    if (reserve) return reserve > 0;
    const sum2 = throughput(candidate2) - throughput(prior);
    return sum2 ? sum2 > 0 : candidate2.plan.cost < prior.plan.cost || candidate2.plan.cost === prior.plan.cost && candidate2.footprint < prior.footprint;
  }
  function archiveEngineering(archive, record) {
    const result = { ...archive };
    const c6 = result.compact, s2 = result.supply;
    if (!c6 || !!record.balanceVersion && record.balanceVersion !== c6.balanceVersion || record.commissionVersion === commissionVersion && c6.commissionVersion !== commissionVersion || record.footprint < c6.footprint || record.footprint === c6.footprint && (record.plan.cost < c6.plan.cost || record.plan.cost === c6.plan.cost && sourceCount(record) < sourceCount(c6))) result.compact = record;
    if (!s2 || !!record.balanceVersion && record.balanceVersion !== s2.balanceVersion || record.commissionVersion === commissionVersion && s2.commissionVersion !== commissionVersion || sourceCount(record) < sourceCount(s2) || sourceCount(record) === sourceCount(s2) && (record.plan.cost < s2.plan.cost || record.plan.cost === s2.plan.cost && record.footprint < s2.footprint)) result.supply = record;
    return result;
  }
  function engineeringGoals(m3) {
    if (m3.logistics) return { machines: m3.par, compact: m3.logistics.footprint, sources: 0 };
    if (m3.signalExchange) return signalExchangePars;
    return m3.foundry?.pilot ? campaign5Pars[pilotIndex(m3.d, m3.foundry.stage)] : m3.foundry ? (m3.d >= 5 ? lateFoundryPars : foundryPars)[foundryIndex(m3.d, m3.foundry.stage)] : m3.growthStage !== void 0 ? growthPars[m3.growthStage] : engineeringPars[m3.industrial.index];
  }
  function distinctions(archive, record, m3) {
    const goals = engineeringGoals(m3);
    const valid = (r3) => timingCurrent(r3, m3) ? r3 : void 0;
    archive = { compact: valid(archive?.compact), supply: valid(archive?.supply) };
    record = valid(record);
    const compact2 = Math.min(archive?.compact?.footprint ?? Infinity, record?.footprint ?? Infinity);
    const sources2 = Math.min(archive?.supply ? sourceCount(archive.supply) : Infinity, record ? sourceCount(record) : Infinity);
    return { compact: !!goals && compact2 <= goals.compact, supply: !!goals && sources2 <= goals.sources, reserve: hasReserve(record, m3) };
  }

  // src/floor.ts
  var sameTile = (a2, b2) => a2.x === b2.x && a2.y === b2.y;
  var tileKey = (p4) => p4.x + "," + p4.y;
  var constructionLimit = 7e3;
  function relocateCell(cells, from, to) {
    const index = cells.findIndex((c6) => sameTile(c6, from));
    if (index < 0 || !Number.isSafeInteger(to.x) || !Number.isSafeInteger(to.y) || cells.some((c6) => sameTile(c6, to)))
      return;
    return cells.map((c6, i2) => i2 === index ? { ...c6, x: to.x, y: to.y } : c6);
  }
  function depotAt(cells, lane2 = 0) {
    return cells.find((c6) => c6.id === "hub" && (c6.lane ?? 0) === lane2);
  }
  function alignLine(source2, destination) {
    const hub2 = depotAt(source2);
    if (!hub2) return [];
    return source2.filter((c6) => c6.id !== "hub" && c6.id !== "feed").map((c6) => ({ ...c6, x: c6.x + destination.x - hub2.x, y: c6.y + destination.y - hub2.y }));
  }
  function extendPlant(previous, floor3, automatic = true) {
    const oldHubs = previous.filter((c6) => c6.id === "hub").sort((a2, b2) => (a2.lane ?? 0) - (b2.lane ?? 0));
    const targets = floor3.filter((c6) => c6.id === "hub").sort((a2, b2) => (a2.lane ?? 0) - (b2.lane ?? 0));
    if (!oldHubs.length || oldHubs.length >= targets.length || oldHubs.some((h2, i2) => h2.lane !== targets[i2].lane))
      return;
    const cells = [...previous, ...floor3.filter((c6) => c6.id !== "hub")].map((c6) => ({ ...c6 }));
    const keys = new Set(cells.map(tileKey));
    if (keys.size !== cells.length || cells.length + targets.length - oldHubs.length > constructionLimit)
      return;
    let last2 = oldHubs[oldHubs.length - 1];
    for (const target of targets.slice(oldHubs.length)) {
      const preferred = automatic ? { x: last2.x, y: last2.y + spacing } : target;
      let spot;
      const clear = (p4) => {
        for (let dx2 = -1; dx2 <= 1; dx2++)
          for (let dy2 = -1; dy2 <= 1; dy2++) if (keys.has(tileKey({ x: p4.x + dx2, y: p4.y + dy2 }))) return false;
        return true;
      };
      if (clear(preferred)) spot = preferred;
      for (let r3 = 1; !spot; r3++) {
        for (let x2 = -r3; x2 <= r3 && !spot; x2++)
          for (let y2 = -r3; y2 <= r3 && !spot; y2++) {
            if (Math.max(Math.abs(x2), Math.abs(y2)) !== r3) continue;
            const p4 = { x: preferred.x + x2, y: preferred.y + y2 };
            if (clear(p4)) spot = p4;
          }
      }
      cells.push({ ...target, x: spot.x, y: spot.y });
      keys.add(tileKey(spot));
      last2 = spot;
    }
    return cells;
  }
  function blockCells(cells, a2, b2, includeTerminals) {
    return cells.filter((c6) => (includeTerminals || c6.id !== "hub" && c6.id !== "feed") && c6.x >= Math.min(a2.x, b2.x) && c6.x <= Math.max(a2.x, b2.x) && c6.y >= Math.min(a2.y, b2.y) && c6.y <= Math.max(a2.y, b2.y));
  }
  function translateBlock(cells, selection, offset) {
    if (!selection.length || !Number.isSafeInteger(offset.x) || !Number.isSafeInteger(offset.y)) return;
    const keys = new Set(selection.map(tileKey));
    const occupied = new Set(cells.map(tileKey));
    if (keys.size !== selection.length || selection.some((c6) => !occupied.has(tileKey(c6)))) return;
    const others2 = new Set(cells.filter((c6) => !keys.has(tileKey(c6))).map(tileKey));
    if (selection.some((c6) => {
      const p4 = { x: c6.x + offset.x, y: c6.y + offset.y };
      return !Number.isSafeInteger(p4.x) || !Number.isSafeInteger(p4.y) || others2.has(tileKey(p4));
    })) return;
    return cells.map((c6) => keys.has(tileKey(c6)) ? { ...c6, x: c6.x + offset.x, y: c6.y + offset.y } : c6);
  }

  // src/growth.ts
  var growthId = -4;
  var growthSlot = "growth";
  var reviewSlot = (stage) => "growth-review-" + stage;
  var A3 = "3 2 mul 1 add 3 mul";
  var B4 = "A 2 2 mul mul";
  var C4 = "A 3 2 mul 1 add mul";
  var D2 = "A B mul";
  var E3 = "3 2 mul 1 add 3 2 2 mul mul div";
  var F3 = "B inv";
  var G3 = "E sq";
  var H2 = "1 F add";
  var I2 = "E 2 i mul add";
  var J4 = "I sq";
  var K = "I conj";
  var L2 = "I 1 i add div";
  var M4 = "X E add sq";
  var N2 = "M diff";
  var O2 = "M X F sub mul";
  var P5 = "O diff";
  var Q3 = "A E row 1 F row mat";
  var R4 = "Q inv";
  var S3 = "Q trans Q mul";
  var formulas = { A: A3, B: B4, C: C4, D: D2, E: E3, F: F3, G: G3, H: H2, I: I2, J: J4, K, L: L2, M: M4, N: N2, O: O2, P: P5, Q: Q3, R: R4, S: S3, T: "Q @I E12 add mul R mul" };
  function expand3(s2) {
    return s2.split(" ").map((t3) => t3 === "@I" ? "I" : formulas[t3] ? expand3(formulas[t3]) : t3).join(" ");
  }
  var growthStages = [
    { name: "Foundry startup", domain: 0, products: ["A", "B"], titles: ["Forged cores", "Rail sections"], raised: [], brief: "Establish the first two production lines.", hint: "One common intermediate supplies both customers." },
    { name: "Heavy fabrication", domain: 0, products: ["C", "D"], titles: ["Reduction gears", "Industrial frames"], raised: [[0, 40]], brief: "Supply two new customers while doubling the output of the original foundry.", hint: "Reuse the forged cores and rail sections rather than duplicating every operation." },
    { name: "Hydraulic division", domain: 1, products: ["E", "F"], titles: ["Pressure ratios", "Calibration fractions"], raised: [], brief: "Rational arithmetic becomes available. The foundry remains under contract.", hint: "The old rail sections can act as a denominator." },
    { name: "Precision engineering", domain: 1, products: ["G", "H"], titles: ["Squared ratios", "Calibrated tolerances"], raised: [[1, 40]], brief: "Expand the hydraulic division and double heavy fabrication output.", hint: "Use the existing rational values as intermediate products." },
    { name: "Optical division", domain: 2, products: ["I", "J"], titles: ["Optical amplitudes", "Signal transforms"], raised: [[2, 40]], brief: "Complex arithmetic opens; hydraulic output must double.", hint: "Use the pressure ratio as a real component. Share the complex stream before further processing." },
    { name: "Signal processing", domain: 2, products: ["K", "L"], titles: ["Mirrored amplitudes", "Phase compensation"], raised: [[4, 40]], brief: "Develop signal processing without interrupting optical exports.", hint: "The existing optical amplitude is a common input." },
    { name: "Profile division", domain: 3, products: ["M", "N"], titles: ["Machined profiles", "Profile slopes"], raised: [[3, 40]], brief: "Add symbolic polynomial production and increase precision engineering output.", hint: "The pressure ratio shifts the polynomial variable." },
    { name: "Advanced machining", domain: 3, products: ["O", "P"], titles: ["Composite profiles", "Composite slopes"], raised: [[6, 40]], brief: "Use existing profiles in larger expressions and double profile production.", hint: "Combine a profile and a linear polynomial; derive the result." },
    { name: "Matrix assembly", domain: 4, products: ["Q", "R"], titles: ["Transmission matrices", "Inverse transmissions"], raised: [[0, 60]], brief: "Open matrix assembly. Original foundry exports must now run at maximum rate.", hint: "Several scalar products from earlier phases can be assembled into rows." },
    { name: "Industrial metropolis", domain: 4, products: ["S", "T"], titles: ["Gram matrices", "Conjugated shears"], raised: [[5, 40], [8, 40]], brief: "Deliver twenty simultaneous mathematical products at sustained rates. Increase signal and matrix output.", hint: "The existing transmission matrix and its inverse are useful for both new contracts." }
  ];
  var growthRecipes = growthStages.map((s2) => s2.products.map(expand3));
  var growthOrders = growthStages.map((s2, stage) => {
    const quotas = [], lanes2 = [];
    for (let i2 = 0; i2 <= stage; i2++) {
      const g2 = growthStages[i2];
      quotas.push(20, 20);
      for (const [pair2, n4] of g2.raised) quotas[pair2 * 2] = quotas[pair2 * 2 + 1] = n4;
      for (let j = 0; j < 2; j++) {
        const recipe = growthRecipes[i2][j], target = reference(recipe)[0];
        lanes2.push({ name: g2.titles[j], d: g2.domain, recipe, target, goal: str(target), test: (v2) => eq(v2, target), par: 0, count: 20, lead: g2.hint, hint: g2.hint });
      }
    }
    return calibrateIndustry({
      name: s2.name,
      d: s2.domain,
      goal: lanes2.length + " continuous production lines",
      lanes: lanes2,
      count: 20,
      par: growthPars[stage]?.machines ?? 0,
      growthStage: stage,
      processing: stage < 3 ? 1 : 2,
      industrial: { index: -1, quotas: quotas.map(timedQuota) },
      hint: s2.hint,
      test: () => false
    }, 51 + stage);
  });
  var growthMaxDepots = growthOrders.at(-1).lanes.length;
  var validGrowthStage = (stage) => typeof stage === "number" && Number.isSafeInteger(stage) && stage >= 0 && stage < growthStages.length;
  function growthFloor(stage) {
    return growthOrders[stage].lanes.map((_, lane2) => {
      const g2 = Math.floor(lane2 / 2);
      return { id: "hub", dir: 0, lane: lane2, x: 5 + g2 % 2 * 18, y: Math.floor(g2 / 2) * 15 + lane2 % 2 * 5 };
    });
  }
  function growSite(cells, stage) {
    const hubs = cells.filter((c6) => c6.id === "hub").length, desired = growthFloor(stage);
    if (hubs === desired.length) return cloneCells(cells);
    if (hubs > desired.length || cells.length + desired.length - hubs > constructionLimit) return;
    return extendPlant(cells, desired, false);
  }
  function recordMilestone(g2, record, production, engineering) {
    const records2 = [...g2.records], archives = [...g2.archives], prior = records2[g2.stage];
    if (!prior || !timingCurrent(prior, growthOrders[g2.stage]) || record.plan.cost < prior.plan.cost || record.plan.cost === prior.plan.cost && record.footprint < prior.footprint || record.plan.cost === prior.plan.cost && record.footprint === prior.footprint && prior.commissionVersion !== commissionVersion && record.commissionVersion === commissionVersion) records2[g2.stage] = record;
    archives[g2.stage] = { production, engineering };
    return { stage: g2.stage, records: records2, archives };
  }
  function reviewMilestone(g2, stage, record) {
    if (!validGrowthStage(stage) || stage >= g2.stage || !g2.records[stage]) return g2;
    const mission2 = growthOrders[stage], previous = g2.archives[stage];
    const current = timingCurrent(previous?.production, mission2);
    const production = current && !betterIndustrialRate(record, previous.production, mission2) ? previous.production : record;
    const engineering = archiveEngineering(current ? previous.engineering : void 0, record);
    const revised2 = recordMilestone({ ...g2, stage }, record, production, engineering);
    return { ...revised2, stage: g2.stage };
  }

  // src/achievements.ts
  var achievements = [
    { id: "three-star", bit: 1, title: "Three-star engineering", icon: "star", description: "Complete a contract at or below its three-star machine target." },
    { id: "below-par", bit: 2, title: "Beyond the reference", icon: "target", description: "Complete a contract with strictly fewer machines than its three-star reference." },
    { id: "direct", bit: 4, title: "Direct assembly", icon: "link", description: "Complete a three-star contract without belts, crossings or tunnels. Its reference must require at least four machines." },
    { id: "compact", bit: 8, title: "Compact industry", icon: "fit", description: "Commission an industrial factory within its verified occupied-tile target." },
    { id: "supply", bit: 16, title: "Lean supply", icon: "machine", description: "Commission an industrial factory within its raw-source target. Fixed freight supply is excluded." },
    { id: "reserve", bit: 32, title: "Reserve power", icon: "speed", description: "Meet the additional reserve quotas of an industrial contract in all three commissioning windows." },
    { id: "mastery", bit: 64, title: "Contract mastery", icon: "trophy", description: "Complete a special constraint on a selected contract. Its challenge is revealed only after the first completed order." }
  ];
  var allBits = achievements.reduce((n4, a2) => n4 | a2.bit, 0);
  var awardCount = (mask) => achievements.filter((a2) => !!(mask & a2.bit)).length;
  function achievementTotals(ledger2) {
    const masks = Object.values(ledger2);
    return { contracts: masks.length, total: masks.reduce((sum2, m3) => sum2 + awardCount(m3), 0), counts: achievements.map((a2) => masks.filter((m3) => !!(m3 & a2.bit)).length) };
  }
  var currentCatalogue;
  var currentKeys = () => currentCatalogue ??= new Map(levels.flatMap((m3, i2) => visibleOrder(i2) ? [[activeOrderKey(i2), { mission: activeMission(i2, m3), index: i2 }]] : []));
  var frontierKey = (stage) => "growth-phase-" + stage;
  function validAchievementLedger(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const entries = Object.entries(value), keys = currentKeys();
    return entries.length <= 2e4 && entries.every(([key2, mask]) => (keys.has(key2) || /^growth-phase-\d+$/.test(key2) && validGrowthStage(Number(key2.slice(13))) && frontierKey(Number(key2.slice(13))) === key2 || /^daily\d{4}-\d{2}-\d{2}$/.test(key2) && validDate(key2.slice(5)) && key2.slice(5) >= firstDay) && typeof mask === "number" && Number.isInteger(mask) && mask > 0 && mask <= allBits && (!(mask & 64) || !!masteryChallenge(key2, keys.get(key2)?.mission.name ?? "")));
  }
  function scoreAwards(m3, best) {
    if (best === void 0 || !Number.isSafeInteger(best) || best < 0) return 0;
    return (best <= m3.par ? 1 : 0) | (goldenStar(best, m3.par) ? 2 : 0);
  }
  function directAward(m3, cells) {
    return m3.par >= 4 && costOf(cells) <= m3.par && cells.length > 0 && cells.every((c6) => !["belt", "cross", "tunnelIn", "tunnelOut"].includes(c6.id)) ? 4 : 0;
  }
  function qualified(r3, m3) {
    if (!m3.industrial || !r3 || !timingCurrent(r3, m3) || r3.cadence !== benchmarkCadence || !r3.plan?.tiles?.length || r3.footprint !== r3.plan.tiles.length || !r3.windows || r3.windows.length !== windowCount || !testedWindows(r3).every((w2) => w2.length === m3.industrial.quotas.length && w2.every((n4, i2) => Number.isInteger(n4) && n4 >= m3.industrial.quotas[i2] && n4 <= windowTicks))) return false;
    if (r3.plan.cost !== costOf(unpack2(r3.plan.tiles))) return false;
    return true;
  }
  function industrialAwards(m3, production, engineering) {
    if (!m3.industrial) return 0;
    const records2 = [production, engineering?.compact, engineering?.supply].filter((r3) => qualified(r3, m3));
    if (!records2.length) return 0;
    const goal2 = engineeringGoals(m3);
    let mask = 0;
    if (goal2 && records2.some((r3) => r3.footprint <= goal2.compact)) mask |= 8;
    if (!m3.logistics && goal2 && records2.some((r3) => sourceCount(r3) <= goal2.sources)) mask |= 16;
    const reserve = reserveQuotas(m3);
    if (!m3.logistics && reserve.some((n4, i2) => n4 > m3.industrial.quotas[i2]) && records2.some((r3) => testedWindows(r3).every((w2) => w2.every((n4, i2) => n4 >= reserve[i2])))) mask |= 32;
    if (records2.some((r3) => directAward(m3, unpack2(r3.plan.tiles)))) mask |= 4;
    return mask;
  }
  var masteryAward = (m3, key2, cells) => {
    const challenge = masteryChallenge(key2, m3.name);
    return challenge && masterySatisfied(challenge, cells) ? 64 : 0;
  };
  function validMasteryEvidence(m3, key2, e, replay2 = false) {
    try {
      if (!e.plan.tiles?.length || ![1, 2, 3].includes(e.cadence) || m3.task && !e.plan.certified) return false;
      const c6 = unpack2(e.plan.tiles);
      if (costOf(c6) !== e.plan.cost || !masteryAward(m3, key2, c6)) return false;
      if (!replay2) return true;
      if (m3.task) {
        const cert = new Certification(c6, m3, e.cadence, 31337);
        while (!cert.complete && !cert.issue) cert.step();
        return cert.complete;
      }
      const counts2 = Array(m3.lanes?.length ?? 1).fill(0);
      const f2 = new Factory(c6, m3, (ok, _, lane2) => {
        if (ok) counts2[lane2]++;
      }, e.cadence, 1, void 0, true);
      const limit = Math.max(500, c6.length * 4 + m3.count * 120);
      for (let i2 = 0; i2 < limit && counts2.some((n4) => n4 < m3.count); i2++) f2.step();
      return counts2.every((n4) => n4 >= m3.count);
    } catch {
      return false;
    }
  }
  function archiveMastery(m3, s2, certified, key2, cadence) {
    if (m3.task && !certified || !masteryAward(m3, key2, s2.cells)) return;
    const e = { plan: { cost: costOf(s2.cells), tiles: pack(s2.cells), ...certified ? { certified: true } : {} }, cadence };
    if (!m3.task && !validMasteryEvidence(m3, key2, e, true)) return;
    if (!s2.masteryEvidence || !validMasteryEvidence(m3, key2, s2.masteryEvidence) || e.plan.cost < s2.masteryEvidence.plan.cost)
      s2.masteryEvidence = e;
  }
  function recordedAwards(m3, s2, key2 = "") {
    const best = currentRecordOf(s2, m3);
    if (best === void 0) return 0;
    let mask = scoreAwards(m3, best);
    try {
      if (s2.plan && (!m3.task || s2.plan.certified) && (!m3.industrial || qualified(s2.production, m3))) {
        const cells = savedLayout(s2);
        if (cells?.length && costOf(cells) === s2.plan.cost) mask |= directAward(m3, cells);
      }
      if (s2.masteryEvidence && validMasteryEvidence(m3, key2, s2.masteryEvidence)) mask |= 64;
      else if (masteryChallenge(key2, m3.name) && s2.plan && (!m3.task || s2.plan.certified)) {
        const cells = savedLayout(s2);
        if (cells?.length && masteryAward(m3, key2, cells)) {
          const cadence = [3, 2, 1].find((cadence2) => validMasteryEvidence(m3, key2, { plan: { ...s2.plan, tiles: pack(cells) }, cadence: cadence2 }, true));
          if (cadence) {
            s2.masteryEvidence = { plan: { ...s2.plan, tiles: pack(cells) }, cadence };
            mask |= 64;
          }
        }
      }
      mask |= industrialAwards(m3, s2.production, s2.engineering);
    } catch {
    }
    return mask;
  }
  function completedAwards(m3, s2, certified, key2 = "", cadence = 3) {
    if (m3.task && !certified) return 0;
    archiveMastery(m3, s2, certified, key2, cadence);
    return recordedAwards(m3, s2, key2) | directAward(m3, s2.cells) | scoreAwards(m3, costOf(s2.cells));
  }
  function addAwards(ledger2, key2, mask) {
    const before = ledger2[key2] ?? 0, added = mask & ~before & allBits;
    if (added) ledger2[key2] = before | added;
    return added;
  }
  function migrateAchievements(store, prefix2, keys, prior, today = todayISO(), persist) {
    const result = {}, retained = prior && typeof prior === "object" && !Array.isArray(prior) ? prior : {}, catalogue = currentKeys();
    const oldMask = (key2) => {
      const n4 = retained[key2];
      return typeof n4 === "number" && Number.isInteger(n4) && n4 > 0 && n4 <= allBits ? n4 : 0;
    };
    const read2 = (key2) => {
      try {
        return JSON.parse(store.getItem(prefix2 + key2) ?? "null");
      } catch {
        return null;
      }
    };
    for (const [key2, { mission: mission2 }] of catalogue) {
      const s2 = read2(key2);
      if (!s2 || recordOf(s2) === void 0) continue;
      const priorEvidence = s2.masteryEvidence;
      addAwards(result, key2, oldMask(key2) & 63 | recordedAwards(mission2, s2, key2));
      if (!priorEvidence && s2.masteryEvidence) persist?.(key2, s2);
    }
    for (const full of keys) {
      if (!full.startsWith(prefix2)) continue;
      const key2 = full.slice(prefix2.length), iso = key2.slice(5);
      if (!/^daily\d{4}-\d{2}-\d{2}$/.test(key2) || !validDate(iso) || iso < firstDay || iso > today) continue;
      const s2 = read2(key2);
      if (!s2 || recordOf(s2) === void 0) continue;
      try {
        addAwards(result, key2, oldMask(key2) & 63 | recordedAwards(daily(iso), s2, key2));
      } catch {
      }
    }
    const growth2 = read2(growthSlot)?.growth;
    if (growth2?.records && Array.isArray(growth2.records)) for (let i2 = 0; i2 < Math.min(growth2.records.length, growthOrders.length); i2++) {
      const m3 = growthOrders[i2], record = growth2.records[i2], archive = growth2.archives?.[i2];
      try {
        const key2 = frontierKey(i2);
        if (!qualified(record, m3)) {
          if (record && !timingCurrent(record, m3)) addAwards(result, key2, oldMask(key2) & 63);
          continue;
        }
        addAwards(result, key2, oldMask(key2) & 63 | scoreAwards(m3, record.plan.cost) | directAward(m3, unpack2(record.plan.tiles)) | industrialAwards(m3, archive?.production ?? record, archive?.engineering));
      } catch {
      }
    }
    return result;
  }
  function achievementLabel(key2) {
    const order3 = currentKeys().get(key2);
    if (order3) {
      const m3 = order3.mission;
      return { title: m3.name, kind: m3.logistics ? "Logistics Lab" : m3.task ? "Input Lab" : m3.industrial && !m3.foundry ? "Industrial Contracts" : "Campaign" };
    }
    if (key2.startsWith("growth-phase-") && validGrowthStage(Number(key2.slice(13)))) return { title: growthOrders[Number(key2.slice(13))].name, kind: "Industrial Frontier" };
    if (/^daily\d{4}-\d{2}-\d{2}$/.test(key2) && validDate(key2.slice(5))) return { title: key2.slice(5), kind: "Daily challenge" };
  }

  // src/optimization-report.ts
  var pure = /* @__PURE__ */ new Set(["add", "sub", "mul", "quo", "mod", "div", "inv", "sq", "cube", "conj", "abs", "arg", "re", "im", "diff", "comp", "row", "mat", "trans", "det", "tr", "exp", "integrate", "origin"]);
  var transport2 = /* @__PURE__ */ new Set(["belt", "cross", "split", "tunnelIn", "tunnelOut", "buffer", "delay", "distributor", "overflow"]);
  var free = /* @__PURE__ */ new Set(["belt", "cross", "hub", "feed", "tunnelIn", "tunnelOut"]);
  function analyzeOptimization(cells, mission2) {
    const sim2 = new Factory(cells, mission2, () => {
    });
    const channels = /* @__PURE__ */ new Map();
    const channel = (n4, d) => key(n4.x, n4.y) + (n4.id === "cross" ? ":" + d : "");
    for (const n4 of sim2.nodes.values()) for (const d of n4.id === "cross" ? n4.exits : [n4.dir]) channels.set(channel(n4, d), { n: n4, d, in: [], out: [] });
    for (const [from, ch] of channels) {
      const n4 = ch.n;
      for (const d of n4.id === "cross" ? [ch.d] : n4.exits) {
        const t3 = sim2.outlet(n4, d), port = (d + 2) % 4;
        if (!t3 || t3.id === "src" || t3.id === "feed" || !t3.inlets.includes(port) || t3.id === "tunnelOut" && sim2.inletSource(t3, port) !== n4) continue;
        const to = channel(t3, d), next = channels.get(to);
        if (!next) continue;
        const edge = { from, to, port };
        ch.out.push(edge);
        next.in.push(edge);
      }
    }
    const connected = /* @__PURE__ */ new Set(), queue = [...channels].filter(([_, c6]) => c6.n.id === "hub").map(([k]) => k);
    for (let i2 = 0; i2 < queue.length; i2++) {
      const k = queue[i2];
      if (connected.has(k)) continue;
      connected.add(k);
      for (const e of channels.get(k).in) if (!connected.has(e.from)) queue.push(e.from);
    }
    const disconnected = cells.filter((c6) => !free.has(c6.id) && !connected.has(key(c6.x, c6.y)));
    const constant = !mission2.logistics && !mission2.task && !mission2.stream && !mission2.cycle && !mission2.lanes?.some((l) => l.stream || l.cycle);
    const repetitions = [];
    if (constant) {
      const indegree = new Map([...channels].map(([k, c6]) => [k, c6.in.length]));
      const work = [...indegree].filter(([_, v2]) => v2 === 0).map(([k]) => k), values = /* @__PURE__ */ new Map();
      const groups = /* @__PURE__ */ new Map();
      for (let i2 = 0; i2 < work.length; i2++) {
        const k = work[i2], c6 = channels.get(k), n4 = c6.n;
        const args = c6.in.slice().sort((a2, b2) => n4.inlets.indexOf(a2.port) - n4.inlets.indexOf(b2.port)).map((e) => values.get(e.from));
        let v2;
        try {
          if (n4.id === "src") v2 = source(n4.res);
          else if (args.length && args.every((a2) => a2)) {
            if (transport2.has(n4.id) && args.length === 1) v2 = args[0];
            else if (["merger", "priorityMerger"].includes(n4.id) && args.every((a2) => eq(a2, args[0]))) v2 = args[0];
            else if (n4.id === "constant" && args.length === 1) v2 = calculateConstant(n4, args[0]);
            else if (n4.id === "pipeline" && (args.length === 1 || args.length === 2)) v2 = calculatePipeline(n4, args[0], args[1]);
            else if (n4.id === "program" && args.length === 1 && n4.program?.length && n4.program.every((p4) => pure.has(p4))) v2 = n4.program.reduce((x2, p4) => op(p4, x2), args[0]);
            else if (pure.has(n4.id) && args.length === catalog[n4.id][2]) v2 = op(n4.id, args[0], args[1]);
          }
        } catch {
        }
        if (v2) {
          values.set(k, v2);
          if (connected.has(k) && (n4.id === "src" || pure.has(n4.id) || n4.id === "program" || n4.id === "constant" || n4.id === "pipeline")) {
            const h2 = v2.k + ":" + v2.v.map(([a2, b2]) => a2 + "/" + b2).join(",");
            const group = groups.get(h2) ?? { value: v2, cells: [] };
            group.cells.push(n4);
            groups.set(h2, group);
          }
        }
        for (const e of c6.out) {
          const d = indegree.get(e.to) - 1;
          indegree.set(e.to, d);
          if (d === 0) work.push(e.to);
        }
      }
      repetitions.push(...[...groups.values()].filter((g2) => g2.cells.length > 1).sort((a2, b2) => b2.cells.length - a2.cells.length || str(a2.value).localeCompare(str(b2.value))));
    }
    return {
      machines: costOf(cells),
      sources: cells.filter((c6) => c6.id === "src").length,
      logistics: cells.filter((c6) => !free.has(c6.id) && !pure.has(c6.id) && !["src", "program", "dual", "constant", "pipeline"].includes(c6.id)).length,
      belts: cells.filter((c6) => ["belt", "cross", "tunnelIn", "tunnelOut"].includes(c6.id)).length,
      disconnected,
      repetitions,
      constant
    };
  }

  // src/blueprints.ts
  var blueprintLimit = 100;
  var fixed = (c6) => c6.id === "hub" || c6.id === "feed";
  var blueprintCells = (b2) => unpack2(b2.tiles);
  function dimensions(cells) {
    return { width: Math.max(...cells.map((c6) => c6.x)) + 1, height: Math.max(...cells.map((c6) => c6.y)) + 1 };
  }
  function normalizeBlock(cells) {
    const keep = cloneCells(cells.filter((c6) => !fixed(c6)));
    if (!keep.length) return [];
    const x2 = Math.min(...keep.map((c6) => c6.x)), y2 = Math.min(...keep.map((c6) => c6.y));
    return keep.map((c6) => ({ ...c6, x: c6.x - x2, y: c6.y - y2 }));
  }
  function rotateBlock(cells) {
    if (!cells.length) return [];
    const { height } = dimensions(cells);
    return normalizeBlock(cells.map((c6) => ({ ...c6, x: height - 1 - c6.y, y: c6.x, dir: (c6.dir + 1) % 4 })));
  }
  function createBlueprint(id2, name2, cells) {
    const result = { id: id2, name: name2.trim(), tiles: pack(normalizeBlock(cells)) };
    if (!validBlueprint(result)) throw Error("Choose a name and a valid block of equipment.");
    return result;
  }
  var integer2 = (n4, min, max) => Number.isSafeInteger(n4) && Number(n4) >= min && Number(n4) <= max;
  var unaryProgram = (id2) => Object.hasOwn(catalog, id2) && catalog[id2][2] === 1 && !["program", "belt", "split", "lag", "sum", "filter", "register", "delta", "hub", ...controlIds].includes(id2);
  function validBlueprint(b2) {
    if (!b2 || typeof b2 !== "object") return false;
    const { id: id2, name: name2, tiles } = b2;
    if (typeof id2 !== "string" || !/^[a-z0-9-]{1,60}$/.test(id2) || typeof name2 !== "string" || !name2.trim() || name2.length > 60 || !Array.isArray(tiles) || !tiles.length || tiles.length > constructionLimit) return false;
    if (tiles.some((t3) => !Array.isArray(t3) || t3.length < 4 || t3.length > 9 || t3[8] !== void 0 && t3[8] !== null && !Array.isArray(t3[8]))) return false;
    let cells;
    try {
      cells = unpack2(tiles);
    } catch {
      return false;
    }
    const keys = /* @__PURE__ */ new Set();
    for (const c6 of cells) {
      if (!integer2(c6.x, 0, 1e9) || !integer2(c6.y, 0, 1e9) || typeof c6.id !== "string" || !Object.hasOwn(catalog, c6.id) || fixed(c6) || !integer2(c6.dir, 0, 3) || c6.lane !== void 0 || c6.mode !== void 0 && !integer2(c6.mode, 0, (modeCount(c6.id) ?? (c6.id === "sum" ? 2 : filters.length)) - 1) || c6.flip !== void 0 && typeof c6.flip !== "boolean" || c6.res !== void 0 && typeof c6.res !== "string" || c6.id === "src" && !c6.res || (c6.id === "src" || c6.id === "register") && c6.res !== void 0 && !resources(6).includes(c6.res) && !/^[-+]?\d{1,9}$/.test(c6.res) || c6.program !== void 0 && (!Array.isArray(c6.program) || c6.program.length > 4 || c6.program.some((k2) => typeof k2 !== "string" || !unaryProgram(k2)))) return false;
      if (processorProblem(c6, 6)) return false;
      const k = c6.x + "," + c6.y;
      if (keys.has(k)) return false;
      keys.add(k);
    }
    return Math.min(...cells.map((c6) => c6.x)) === 0 && Math.min(...cells.map((c6) => c6.y)) === 0;
  }
  function validBlueprints(v2) {
    return Array.isArray(v2) && v2.length <= blueprintLimit && v2.every(validBlueprint) && new Set(v2.map((b2) => b2.id)).size === v2.length;
  }
  function blueprintRestriction(cells, p4) {
    for (const c6 of cells) {
      if (!Object.hasOwn(catalog, c6.id) || fixed(c6)) return "Fixed stations cannot be copied.";
      if (catalog[c6.id][3] > p4.domain) return catalog[c6.id][0] + " is locked in this domain.";
      if (machineTechnology(c6.id)) {
        if (!technologyAllowed(c6.id, p4.research ?? [], p4.technologyMode ?? "research", p4.wins)) return catalog[c6.id][0] + " needs " + machineTechnology(c6.id).title + " licence or research (or is unavailable in this challenge).";
      } else if (!controlUnlocked(c6.id, p4.wins, p4.allControl)) return catalog[c6.id][0] + " needs an engineering licence.";
      const config = processorProblem(c6, p4.domain);
      if (config) return config;
      if (c6.id === "lag" && !p4.history) return "Lag is unavailable for this order.";
      if ((c6.id === "src" || c6.id === "register") && c6.res !== void 0 && !resources(p4.domain).includes(c6.res)) return "Source " + c6.res + " is unavailable in this domain.";
      if (c6.id === "buffer" && !p4.allControl && (c6.mode ?? 0) > (p4.wins >= 32 ? 3 : p4.wins >= 24 ? 2 : 1)) return "This Buffer capacity is not unlocked yet.";
      if (c6.id === "program" && (c6.program ?? ["sq"]).some((k) => !unaryProgram(k) || catalog[k][3] > p4.domain)) return "A Program operation is locked in this domain.";
    }
  }
  function pasteBlock(floor3, cells, at2) {
    if (!cells.length || floor3.length + cells.length > constructionLimit || !Number.isSafeInteger(at2.x) || !Number.isSafeInteger(at2.y)) return;
    const keys = new Set(floor3.map((c6) => c6.x + "," + c6.y));
    const result = cloneCells(cells).map((c6) => ({ ...c6, x: c6.x + at2.x, y: c6.y + at2.y }));
    for (const c6 of result) {
      const k = c6.x + "," + c6.y;
      if (fixed(c6) || keys.has(k) || !integer2(c6.x, -1e9, 1e9) || !integer2(c6.y, -1e9, 1e9)) return;
      keys.add(k);
    }
    return [...floor3, ...result];
  }
  function blueprintArray(cells, columns, rows, gap3) {
    if (!cells.length || cells.some(fixed) || !integer2(columns, 1, 8) || !integer2(rows, 1, 8) || !integer2(gap3, 0, 12) || cells.length * columns * rows > constructionLimit) return;
    const module = normalizeBlock(cells), { width, height } = dimensions(module), result = [];
    for (let y2 = 0; y2 < rows; y2++) for (let x2 = 0; x2 < columns; x2++) for (const c6 of cloneCells(module))
      result.push({ ...c6, x: c6.x + x2 * (width + gap3), y: c6.y + y2 * (height + gap3) });
    return result;
  }

  // src/storage.ts
  var profileIndex = "mf:profiles:v2";
  var migrationFlag = "mf:storage:v1";
  var schema = "@schema";
  var database = "mathematica-factory";
  var table = "entries";
  var FactoryStorage = class {
    mode = "loading";
    error = "";
    values = /* @__PURE__ */ new Map();
    baseline = /* @__PURE__ */ new Map();
    pending = /* @__PURE__ */ new Map();
    db;
    fallback;
    flight;
    onChange = () => {
    };
    get dirty() {
      return this.pending.size > 0 || !!this.flight;
    }
    getItem(key2) {
      return this.values.get(key2) ?? null;
    }
    keys() {
      return [...this.values.keys()];
    }
    entries(prefix2) {
      return [...this.values].filter(([k]) => k.startsWith(prefix2));
    }
    get bytes() {
      return [...this.values].reduce((n4, [k, v2]) => n4 + 2 * (k.length + v2.length), 0);
    }
    get status() {
      if (this.mode === "loading") return "Opening save database\u2026";
      if (this.mode === "blocked") return "Save database unavailable";
      if (this.error) return this.error;
      if (this.mode === "memory") return "Temporary session \xB7 Export a backup";
      if (this.dirty) return "Saving\u2026";
      return this.mode === "indexeddb" ? "Saved on this device" : "Saved \xB7 limited browser storage";
    }
    async open(idb, legacy) {
      this.fallback = legacy;
      const old = /* @__PURE__ */ new Map();
      let migrated = false;
      try {
        migrated = legacy?.getItem(migrationFlag) === "1";
        if (legacy) for (let i2 = 0; i2 < legacy.length; i2++) {
          const key2 = legacy.key(i2);
          if (key2?.startsWith("mf:") && key2 !== migrationFlag) {
            const v2 = legacy.getItem(key2);
            if (v2 !== null) old.set(key2, v2);
          }
        }
      } catch {
        this.fallback = void 0;
      }
      try {
        if (!idb) throw Error("IndexedDB unavailable");
        const db = await new Promise((ok, fail2) => {
          const req = idb.open(database, 1);
          let ended = false;
          const timer = setTimeout(() => {
            ended = true;
            fail2(Error("Database opening timed out"));
          }, 5e3);
          req.onupgradeneeded = () => {
            if (!req.result.objectStoreNames.contains(table)) req.result.createObjectStore(table);
          };
          req.onerror = () => {
            clearTimeout(timer);
            ended = true;
            fail2(req.error ?? Error("Database blocked"));
          };
          req.onblocked = () => {
            clearTimeout(timer);
            ended = true;
            fail2(Error("Database blocked"));
          };
          req.onsuccess = () => {
            clearTimeout(timer);
            if (ended) req.result.close();
            else ok(req.result);
          };
        });
        const values = await new Promise((ok, fail2) => {
          const tx = db.transaction(table, "readwrite"), store = tx.objectStore(table);
          const keys = store.getAllKeys(), records2 = store.getAll();
          const data = /* @__PURE__ */ new Map();
          records2.onsuccess = () => {
            if (keys.readyState !== "done") return;
            for (let i2 = 0; i2 < keys.result.length; i2++) {
              const k = keys.result[i2], v2 = records2.result[i2];
              if (typeof k === "string" && typeof v2 === "string") data.set(k, v2);
            }
            if (!data.has(schema)) {
              if (migrated) {
                tx.abort();
                return;
              }
              for (const [k, v2] of old) if (!data.has(k)) {
                store.put(v2, k);
                data.set(k, v2);
              }
              store.put("1", schema);
              data.set(schema, "1");
            }
          };
          tx.oncomplete = () => ok(data);
          tx.onabort = tx.onerror = () => fail2(tx.error ?? Error("Migration failed"));
        });
        if (!values.has(schema)) {
          db.close();
          throw Error("Database initialization failed");
        }
        values.delete(schema);
        this.db = db;
        this.values = values;
        this.baseline = new Map(values);
        this.mode = "indexeddb";
        db.onversionchange = () => {
          db.close();
          this.db = void 0;
          this.error = "Save database changed \xB7 Export before reloading";
          this.onChange();
        };
        try {
          legacy?.setItem(migrationFlag, "1");
        } catch {
        }
      } catch {
        if (migrated) {
          this.mode = "blocked";
          this.error = "Save database unavailable \xB7 Please retry";
        } else {
          this.values = old;
          this.baseline = new Map(old);
          this.mode = this.fallback ? "local" : "memory";
        }
      }
      this.onChange();
    }
    setMany(entries) {
      if (this.mode === "blocked" || this.mode === "loading") return;
      for (const [key2, value] of entries) {
        if (this.getItem(key2) === value) continue;
        if (value === null) this.values.delete(key2);
        else this.values.set(key2, value);
        this.pending.set(key2, value);
      }
      if (this.pending.size && !this.error) void this.kick();
      this.onChange();
    }
    kick() {
      if (this.flight) return this.flight;
      if (!this.pending.size) return Promise.resolve(!this.error && this.mode !== "memory" && this.mode !== "blocked");
      if (this.mode === "memory" || this.mode === "blocked") {
        this.error = "Not saved \xB7 Export a backup";
        this.onChange();
        return Promise.resolve(false);
      }
      const writes = [...this.pending];
      let conflict = false;
      const task3 = async () => {
        try {
          if (this.mode === "indexeddb") {
            if (!this.db) throw Error("Database closed");
            await new Promise((ok, fail2) => {
              const tx = this.db.transaction(table, "readwrite"), store = tx.objectStore(table);
              let left = writes.length;
              for (const [key2] of writes) {
                const req = store.get(key2);
                req.onsuccess = () => {
                  if ((req.result ?? null) !== (this.baseline.get(key2) ?? null)) {
                    conflict = true;
                    tx.abort();
                    return;
                  }
                  if (--left === 0) for (const [k, v2] of writes) if (v2 === null) store.delete(k);
                  else store.put(v2, k);
                };
              }
              tx.oncomplete = () => ok();
              tx.onabort = tx.onerror = () => fail2(tx.error ?? Error("Commit aborted"));
            });
          } else {
            const storage = this.fallback;
            if (!storage) throw Error("Local storage unavailable");
            for (const [k] of writes) if (storage.getItem(k) !== (this.baseline.get(k) ?? null)) {
              conflict = true;
              throw Error("Conflict");
            }
            const applied = [];
            try {
              for (const [k, v2] of writes) {
                applied.push([k, storage.getItem(k)]);
                if (v2 === null) storage.removeItem(k);
                else storage.setItem(k, v2);
              }
            } catch (e) {
              for (const [k, v2] of applied.reverse()) try {
                if (v2 === null) storage.removeItem(k);
                else storage.setItem(k, v2);
              } catch {
              }
              throw e;
            }
          }
          for (const [k, v2] of writes) {
            if (v2 === null) this.baseline.delete(k);
            else this.baseline.set(k, v2);
            if (this.pending.get(k) === v2) this.pending.delete(k);
          }
          this.error = "";
          return true;
        } catch {
          this.error = conflict ? "Another tab changed these saves \xB7 Export before reloading" : "Save failed \xB7 Export a backup";
          return false;
        }
      };
      this.flight = task3().then((ok) => {
        this.flight = void 0;
        this.onChange();
        if (ok && this.pending.size) void this.kick();
        return ok;
      });
      this.onChange();
      return this.flight;
    }
    async flush() {
      if (this.mode === "memory" || this.mode === "blocked" || this.mode === "loading") return false;
      while (this.pending.size || this.flight) {
        if (!await this.kick()) return false;
      }
      return !this.error;
    }
    // Old records were retained for recovery; an explicitly deleted profile
    // should not be left in the legacy store after its primary delete commits.
    removeLegacy(prefix2) {
      if (this.mode !== "indexeddb" || !this.fallback) return;
      try {
        const keys = Array.from({ length: this.fallback.length }, (_, i2) => this.fallback.key(i2));
        for (const k of keys) if (k?.startsWith(prefix2)) this.fallback.removeItem(k);
        const old = JSON.parse(this.fallback.getItem(profileIndex) ?? "null");
        if (Array.isArray(old)) this.fallback.setItem(profileIndex, JSON.stringify(old.filter((p4) => p4?.key !== prefix2)));
      } catch {
      }
    }
  };

  // src/minimap.ts
  function mapProjection(cells, width, height) {
    let x0 = cells[0]?.x ?? 0, x1 = x0, y0 = cells[0]?.y ?? 0, y1 = y0;
    for (const c6 of cells) {
      x0 = Math.min(x0, c6.x);
      x1 = Math.max(x1, c6.x);
      y0 = Math.min(y0, c6.y);
      y1 = Math.max(y1, c6.y);
    }
    const w2 = Math.max(12, x1 - x0 + 5), h2 = Math.max(9, y1 - y0 + 5), scale2 = Math.min(width / w2, height / h2);
    return { scale: scale2, left: width / 2 - (x0 + x1) / 2 * scale2, top: height / 2 - (y0 + y1) / 2 * scale2, width, height };
  }
  function mapPoint(p4, x2, y2) {
    return { x: (x2 - p4.left) / p4.scale, y: (y2 - p4.top) / p4.scale };
  }
  function cameraView(cam2, width, height) {
    return { x: (width / 2 - cam2.x) / cam2.s, y: (height / 2 - cam2.y) / cam2.s, s: cam2.s };
  }
  function cameraFromView(view, width, height) {
    return { x: width / 2 - view.x * view.s, y: height / 2 - view.y * view.s, s: view.s };
  }
  function validView(v2) {
    const a2 = v2;
    return !!a2 && Number.isFinite(a2.x) && Number.isFinite(a2.y) && Math.abs(a2.x) <= 1e9 && Math.abs(a2.y) <= 1e9 && Number.isFinite(a2.s) && a2.s >= 0.1 && a2.s <= 220;
  }
  function drawMinimapBase(ctx2, p4, cells, site) {
    const { scale: scale2, left, top } = p4;
    ctx2.clearRect(0, 0, p4.width, p4.height);
    ctx2.fillStyle = "#e3e7df";
    ctx2.fillRect(0, 0, p4.width, p4.height);
    if (site?.bounds) {
      const [x2, y2, z5, w2] = site.bounds;
      ctx2.fillStyle = "#74827d44";
      ctx2.fillRect(0, 0, p4.width, p4.height);
      ctx2.fillStyle = "#e3e7df";
      ctx2.fillRect(left + (x2 - 0.5) * scale2, top + (y2 - 0.5) * scale2, (z5 - x2 + 1) * scale2, (w2 - y2 + 1) * scale2);
      ctx2.strokeStyle = "#6e8580";
      ctx2.strokeRect(left + (x2 - 0.5) * scale2, top + (y2 - 0.5) * scale2, (z5 - x2 + 1) * scale2, (w2 - y2 + 1) * scale2);
      ctx2.fillStyle = "#c2a27d";
      for (const [a2, b2, d, e] of site.walls ?? []) ctx2.fillRect(left + (a2 - 0.5) * scale2, top + (b2 - 0.5) * scale2, (d - a2 + 1) * scale2, (e - b2 + 1) * scale2);
    }
    const marker = (c6) => ({ x: left + c6.x * scale2, y: top + c6.y * scale2 });
    const tile = Math.max(1.15, Math.min(11, scale2 * 0.86));
    for (const c6 of cells) {
      if (c6.id === "hub" || c6.id === "feed") continue;
      const { x: x2, y: y2 } = marker(c6);
      ctx2.fillStyle = c6.id === "belt" || c6.id === "cross" ? "#61777b" : c6.id === "src" ? "#248b74" : "#cb7440";
      ctx2.fillRect(x2 - tile / 2, y2 - tile / 2, tile, tile);
    }
  }
  function drawMinimapOverlay(ctx2, p4, terminals2, cam2, width, height, focus, failed) {
    const { scale: scale2, left, top } = p4;
    const marker = (c6) => ({ x: left + c6.x * scale2, y: top + c6.y * scale2 });
    const tile = Math.max(1.15, Math.min(11, scale2 * 0.86));
    ctx2.fillStyle = "#c44938";
    for (const c6 of failed) {
      if (c6.id === "hub" || c6.id === "feed") continue;
      const { x: x3, y: y3 } = marker(c6);
      ctx2.fillRect(x3 - tile / 2, y3 - tile / 2, tile, tile);
    }
    const v2 = cameraView(cam2, width, height);
    const x2 = left + (v2.x - width / (2 * cam2.s)) * scale2, y2 = top + (v2.y - height / (2 * cam2.s)) * scale2, w2 = width / cam2.s * scale2, h2 = height / cam2.s * scale2;
    ctx2.fillStyle = "#fbfff838";
    ctx2.fillRect(x2, y2, w2, h2);
    ctx2.strokeStyle = "#167b65";
    ctx2.lineWidth = 1.5;
    ctx2.strokeRect(x2, y2, w2, h2);
    for (const c6 of terminals2) {
      const { x: x3, y: y3 } = marker(c6), r3 = Math.max(3, Math.min(6, scale2 * 0.5));
      ctx2.beginPath();
      ctx2.arc(x3, y3, r3, 0, Math.PI * 2);
      ctx2.fillStyle = c6.id === "hub" ? "#ffc63d" : "#5cc3ff";
      ctx2.fill();
      ctx2.strokeStyle = c6.id === "hub" && (c6.lane ?? 0) === focus ? "#26363a" : "#6d7773";
      ctx2.lineWidth = c6.id === "hub" && (c6.lane ?? 0) === focus ? 2 : 1;
      ctx2.stroke();
      if (scale2 >= 3 || terminals2.every((t3) => t3 === c6 || Math.hypot(t3.x - c6.x, t3.y - c6.y) * scale2 >= 13)) {
        ctx2.font = "700 9px Space, sans-serif";
        ctx2.textAlign = "left";
        ctx2.textBaseline = "middle";
        ctx2.fillStyle = "#243139";
        const text = c6.id === "hub" ? c6.lane === void 0 ? "D" : "D" + (c6.lane + 1) : c6.res ?? "X";
        const tx = x3 + r3 + 2;
        if (tx + ctx2.measureText(text).width > p4.width) {
          ctx2.textAlign = "right";
          ctx2.fillText(text, x3 - r3 - 2, y3);
        } else ctx2.fillText(text, tx, y3);
      }
    }
    if (x2 + w2 < 0 || y2 + h2 < 0 || x2 > p4.width || y2 > p4.height) {
      ctx2.fillStyle = "#243139";
      ctx2.font = "700 10px Space, sans-serif";
      ctx2.textAlign = "center";
      ctx2.textBaseline = "top";
      ctx2.fillText("View outside map", p4.width / 2, 4);
    }
  }

  // src/backups.ts
  var ordersBySlot = new Map(levels.map((m3, i2) => [orderKey(i2), m3]));
  for (const [i2, m3] of revised) ordersBySlot.set(revisionKey(i2), m3);
  for (const [i2, m3] of campaign5) ordersBySlot.set(campaign5Key(i2), m3);
  for (const [i2, m3] of foundationCampaign) ordersBySlot.set(foundationKey(i2), m3);
  var orderSlots = new Set(ordersBySlot.keys());
  var dateSlot = (s2) => /^(?:day|daily)\d{4}-\d{2}-\d{2}$/.test(s2) && validDate(s2.slice(-10));
  var reviewStage = (s2) => {
    const n4 = Number(s2.slice(14));
    return validGrowthStage(n4) && s2 === reviewSlot(n4) ? n4 : void 0;
  };
  var workshopSlot = (s2) => s2 === growthSlot || reviewStage(s2) !== void 0 || orderSlots.has(s2) || /^map-[123]$/.test(s2) || dateSlot(s2) || s2.startsWith("build[") && s2.length <= 1805;
  var object = (a2) => typeof a2 === "object" && a2 !== null && !Array.isArray(a2);
  var int3 = (n4, min, max) => Number.isSafeInteger(n4) && Number(n4) >= min && Number(n4) <= max;
  var numberField = (o, k, min, max) => o[k] === void 0 || int3(o[k], min, max);
  function validCells(cells) {
    if (!Array.isArray(cells) || !cells.length || cells.length > constructionLimit) return false;
    const keys = /* @__PURE__ */ new Set(), hubs = /* @__PURE__ */ new Set(), feeds = /* @__PURE__ */ new Set();
    for (const c6 of cells) {
      if (!object(c6) || !int3(c6.x, -1e9, 1e9) || !int3(c6.y, -1e9, 1e9) || typeof c6.id !== "string" || !Object.hasOwn(catalog, c6.id) || !int3(c6.dir, 0, 3) || !numberField(c6, "lane", 0, Math.max(31, growthMaxDepots - 1)) || !numberField(c6, "mode", 0, (modeCount(c6.id) ?? filters.length) - 1) || c6.flip !== void 0 && typeof c6.flip !== "boolean") return false;
      if ((c6.id === "src" || c6.id === "register") && c6.res !== void 0 && !resources(6).includes(c6.res) && !/^[-+]?\d{1,9}$/.test(String(c6.res))) return false;
      if (c6.id === "src" && typeof c6.res !== "string") return false;
      if (processorProblem(c6, 6)) return false;
      if (c6.id === "feed") {
        if (!int3(c6.lane, 0, 31) || c6.res !== "S" + (c6.lane + 1) && (c6.lane > 1 || c6.res !== (c6.lane ? "Y" : "X")) || feeds.has(c6.lane)) return false;
        feeds.add(c6.lane);
      }
      if (c6.id === "hub") {
        const lane2 = c6.lane ?? 0;
        if (hubs.has(lane2)) return false;
        hubs.add(lane2);
      }
      if (c6.program !== void 0 && (!Array.isArray(c6.program) || c6.program.length > 4 || c6.program.some((id2) => typeof id2 !== "string" || !Object.hasOwn(catalog, id2) || catalog[id2][2] !== 1 || ["program", "belt", "split", "lag", "sum", "filter", "register", "delta", "hub", ...controlIds].includes(id2)))) return false;
      const k = c6.x + "," + c6.y;
      if (keys.has(k)) return false;
      keys.add(k);
    }
    return hubs.size > 0 && [...hubs].every((n4) => n4 < hubs.size) && [...feeds].every((n4) => n4 < feeds.size);
  }
  function expectedTerminals(slot2) {
    let mission2 = ordersBySlot.get(slot2);
    if (!mission2 && dateSlot(slot2) && slot2.slice(-10) >= firstDay) {
      try {
        mission2 = slot2.startsWith("day") ? classicDaily(slot2.slice(-10)) : daily(slot2.slice(-10));
      } catch {
        return;
      }
    }
    if (mission2) return { hubs: mission2.task?.outputs.length ?? mission2.lanes?.length ?? 1, feeds: mission2.logistics?.sources.length ?? (mission2.task ? mission2.task.pair ? 2 : 1 : 0) };
    if (slot2 === "map-1" || slot2.startsWith("build[")) return { hubs: 1, feeds: 0 };
  }
  function processorFloor(cells, slot2, mission2) {
    const d = mission2?.d ?? ordersBySlot.get(slot2)?.d ?? 6;
    return !cells.some((c6) => c6.id === "multiplexer" && dateSlot(slot2) || isProcessor(c6.id) && (dateSlot(slot2) || !!processorProblem(c6, d)));
  }
  function topology(cells, expected) {
    return !expected || cells.filter((c6) => c6.id === "hub").length === expected.hubs && cells.filter((c6) => c6.id === "feed").length === expected.feeds;
  }
  function validProduction(r3, slot2, expected, mission2) {
    if (!object(r3) || r3.commissionVersion !== void 0 && r3.commissionVersion !== commissionVersion || r3.timingVersion !== void 0 && r3.timingVersion !== timingVersion || r3.cadence !== void 0 && r3.cadence !== benchmarkCadence || !Array.isArray(r3.counts) || r3.counts.length !== (expected?.hubs ?? 1) || r3.counts.some((n4) => !int3(n4, 1, sampleTicks)) || !object(r3.plan) || !int3(r3.plan.cost, 0, constructionLimit) || !Array.isArray(r3.plan.tiles) || !int3(r3.footprint, 1, constructionLimit) || r3.plan.tiles.length !== r3.footprint || r3.plan.tiles.some((a2) => !Array.isArray(a2) || a2.length < 4 || a2.length > 9)) return false;
    const industry = (mission2 ?? ordersBySlot.get(slot2))?.industrial;
    if (r3.balanceVersion !== void 0 && r3.balanceVersion !== industry?.balanceVersion) return false;
    const validQuotas = industry && (r3.balanceVersion === void 0 ? industry.previousQuotas ?? industry.quotas : industry.quotas);
    if (industry) {
      if (r3.cadence !== benchmarkCadence || !Array.isArray(r3.windows) || r3.windows.length !== windowCount || r3.windows.some((w2) => !Array.isArray(w2) || w2.length !== industry.quotas.length || w2.some((n4, i2) => !int3(n4, validQuotas[i2], windowTicks))) || r3.counts.some((n4, i2) => n4 !== r3.windows.reduce((sum2, w2) => sum2 + w2[i2], 0))) return false;
    }
    if (r3.stabilityWindows !== void 0 && (!industry || r3.commissionVersion !== commissionVersion || !Array.isArray(r3.stabilityWindows) || r3.stabilityWindows.length !== stabilityWindowCount || r3.stabilityWindows.some((w2) => !Array.isArray(w2) || w2.length !== industry.quotas.length || w2.some((n4, i2) => !int3(n4, validQuotas[i2], windowTicks))))) return false;
    const logistics = (mission2 ?? ordersBySlot.get(slot2))?.logistics;
    if (logistics && r3.stabilityWindows !== void 0) return false;
    if (logistics) {
      const o = r3.freightOrigins;
      if (!Array.isArray(o) || o.length !== windowCount || o.some((w2, j) => !Array.isArray(w2) || w2.length !== logistics.customers.length || w2.some((a2, i2) => !Array.isArray(a2) || a2.length !== logistics.sources.length || a2.some((n4, k) => !int3(n4, 0, windowTicks) || !logistics.customers[i2].allowed.includes(k) && n4 !== 0) || a2.reduce((s2, n4) => s2 + n4, 0) !== (logistics.customers[i2].product !== void 0 ? 0 : r3.windows[j][i2]) || Object.entries(logistics.customers[i2].minimum ?? {}).some(([k, n4]) => a2[+k] < n4))) || r3.windows.some((w2) => w2.reduce((a2, b2) => a2 + b2, 0) < logistics.minTotal)) return false;
    }
    try {
      const c6 = unpack2(r3.plan.tiles);
      if (!validCells(c6) || !topology(c6, expected) || !processorFloor(c6, slot2, mission2) || costOf(c6) !== r3.plan.cost || logistics && floorProblem(logistics, c6)) return false;
      const m3 = mission2 ?? ordersBySlot.get(slot2);
      if (industry && !logistics && r3.commissionVersion === commissionVersion && m3) {
        const requires = commissioningTopology(new Factory(c6, m3, () => {
        })).longTest;
        if (requires !== !!r3.stabilityWindows) return false;
      }
      if (m3?.lanes?.some((l) => l.cycle)) {
        const test = new ProductionTest(c6, m3);
        while (!test.done) test.step();
        const actual = test.record();
        if (!actual || JSON.stringify(actual.windows) !== JSON.stringify(r3.windows) || JSON.stringify(actual.stabilityWindows) !== JSON.stringify(r3.stabilityWindows)) return false;
      }
      if (logistics?.revision) {
        const m4 = mission2 ?? ordersBySlot.get(slot2);
        const test = new ProductionTest(c6, m4, false, 0, r3.commissionVersion === void 0);
        while (!test.done) test.step();
        const actual = test.record();
        if (!actual || JSON.stringify(actual.windows) !== JSON.stringify(r3.windows) || JSON.stringify(actual.freightOrigins) !== JSON.stringify(r3.freightOrigins) || JSON.stringify(actual.freightRegimes) !== JSON.stringify(r3.freightRegimes)) return false;
      }
    } catch {
      return false;
    }
    return true;
  }
  function validWorkshop(v2, slot2) {
    if (!object(v2) || v2.commissionVersion !== void 0 && v2.commissionVersion !== commissionVersion || !validCells(v2.cells) || !int3(v2.count ?? 0, 0, 1e9) || v2.done !== void 0 && typeof v2.done !== "boolean" || v2.cleared !== void 0 && typeof v2.cleared !== "boolean" || !numberField(v2, "best", 0, constructionLimit) || !numberField(v2, "finishedCost", 0, constructionLimit) || !numberField(v2, "seed", 0, 4294967295) || !numberField(v2, "compactBest", 1, constructionLimit) || v2.view !== void 0 && !validView(v2.view) || v2.viewpoints !== void 0 && (!Array.isArray(v2.viewpoints) || v2.viewpoints.length > 12 || v2.viewpoints.some((m4) => !object(m4) || typeof m4.name !== "string" || !m4.name.trim() || m4.name.length > 24 || !validView(m4.view)))) return false;
    const growth2 = slot2 === growthSlot ? v2.growth : void 0;
    if (slot2 === growthSlot) {
      if (!object(growth2) || !validGrowthStage(growth2.stage) || !Array.isArray(growth2.records) || !Array.isArray(growth2.archives) || growth2.records.length < growth2.stage || growth2.records.length > growth2.stage + 1 || growth2.archives.length !== growth2.records.length) return false;
      for (let i2 = 0; i2 < growth2.records.length; i2++) {
        const m4 = growthOrders[i2], term = { hubs: m4.lanes.length, feeds: 0 }, archive = growth2.archives[i2];
        if (!validProduction(growth2.records[i2], slot2, term, m4) || !object(archive) || !validProduction(archive.production, slot2, term, m4) || !object(archive.engineering) || Object.keys(archive.engineering).some((k) => !["compact", "supply"].includes(k)) || !archive.engineering.compact || !archive.engineering.supply || !Object.values(archive.engineering).every((r3) => validProduction(r3, slot2, term, m4))) return false;
      }
      const current = growth2.records[growth2.stage];
      if ((v2.done || v2.cleared || v2.best > 0 || v2.plan || v2.production || v2.engineering) && !current) return false;
      if (current && (!v2.production || !v2.plan || (timingCurrent(current, growthOrders[growth2.stage]) ? v2.best !== current.plan.cost : v2.best !== void 0 && v2.best !== current.plan.cost))) return false;
    } else if (v2.growth !== void 0) return false;
    const review = reviewStage(slot2);
    const m3 = slot2 === growthSlot ? growthOrders[growth2.stage] : review !== void 0 ? growthOrders[review] : ordersBySlot.get(slot2);
    const expected = slot2 === growthSlot || review !== void 0 ? { hubs: m3.lanes.length, feeds: 0 } : expectedTerminals(slot2);
    if (!topology(v2.cells, expected) || !processorFloor(v2.cells, slot2, m3) || m3?.logistics && floorProblem(m3.logistics, v2.cells)) return false;
    if (v2.probes !== void 0 && (!Array.isArray(v2.probes) || v2.probes.length > 5 || v2.probes.some((a2) => !Array.isArray(a2) || a2.length < 1 || a2.length > 6 || a2.some((n4) => !int3(n4, -1e9, 1e9))))) return false;
    if (v2.plan !== void 0) {
      if (!object(v2.plan) || !int3(v2.plan.cost, 0, constructionLimit) || v2.plan.certified !== void 0 && typeof v2.plan.certified !== "boolean") return false;
      if (v2.plan.tiles !== void 0 && (!Array.isArray(v2.plan.tiles) || v2.plan.tiles.length > constructionLimit || v2.plan.tiles.some((a2) => !Array.isArray(a2) || a2.length < 4 || a2.length > 9))) return false;
      try {
        const cells = v2.plan.tiles ? unpack2(v2.plan.tiles) : v2.cells;
        if (!validCells(cells) || !topology(cells, expected) || !processorFloor(cells, slot2, m3) || costOf(cells) !== v2.plan.cost || m3?.logistics && floorProblem(m3.logistics, cells)) return false;
      } catch {
        return false;
      }
    }
    if (v2.masteryEvidence !== void 0) {
      const e = v2.masteryEvidence;
      if (!m3 || !object(e) || !object(e.plan) || !int3(e.plan.cost, 0, constructionLimit) || !Array.isArray(e.plan.tiles) || e.plan.tiles.length > constructionLimit || e.plan.tiles.some((a2) => !Array.isArray(a2) || a2.length < 4 || a2.length > 9)) return false;
      try {
        const c6 = unpack2(e.plan.tiles);
        if (!validCells(c6) || !topology(c6, expected) || !processorFloor(c6, slot2, m3) || !validMasteryEvidence(m3, slot2, { plan: { cost: e.plan.cost, tiles: e.plan.tiles, certified: e.plan.certified }, cadence: e.cadence }, true)) return false;
      } catch {
        return false;
      }
    }
    if (m3?.industrial && (v2.done || v2.cleared || v2.best > 0) && (!v2.production || !v2.plan)) return false;
    if (v2.production !== void 0 && !validProduction(v2.production, slot2, expected, m3)) return false;
    if (v2.loadTrial !== void 0) {
      const r3 = v2.loadTrial;
      if (!m3 || !object(r3) || !(r3.version === loadTrialVersion && supportsLoadTrial(m3) || r3.version === legacyLoadTrialVersion && supportsLegacyLoadTrial(m3)) || !object(r3.plan) || !int3(r3.plan.cost, 0, constructionLimit) || !Array.isArray(r3.plan.tiles) || r3.plan.tiles.length > constructionLimit || r3.plan.tiles.some((a2) => !Array.isArray(a2) || a2.length < 4 || a2.length > 9)) return false;
      try {
        const cells = unpack2(r3.plan.tiles);
        if (!validCells(cells) || !topology(cells, expected) || !processorFloor(cells, slot2, m3) || costOf(cells) !== r3.plan.cost) return false;
        const t3 = new LoadTrial(cells, m3, false, r3.version);
        while (!t3.done) t3.step();
        const actual = t3.record();
        if (!actual || JSON.stringify(actual.windows) !== JSON.stringify(r3.windows)) return false;
      } catch {
        return false;
      }
    }
    if (v2.engineering !== void 0) {
      if (!m3?.industrial || !object(v2.engineering) || Object.keys(v2.engineering).some((k) => !["compact", "supply"].includes(k))) return false;
      for (const r3 of Object.values(v2.engineering)) if (!validProduction(r3, slot2, expected, m3)) return false;
    }
    return true;
  }
  function makeBackup(profile2, entries) {
    const { name: name2, last: last2, completed, active, legacy, stars: stars2, guided, lab64, dailySlot, starCredits, scoreVersion: scoreVersion2, activeClassic, campaign5: campaign52, activeEdition, campaignPath } = profile2;
    return {
      format: "mathematica-factory-save",
      schema: 1,
      created: (/* @__PURE__ */ new Date()).toISOString(),
      profile: { name: name2, last: last2, completed, active, legacy, stars: stars2, guided, lab64, dailySlot, starCredits, scoreVersion: scoreVersion2, activeClassic, campaign5: campaign52, activeEdition, campaignPath },
      entries
    };
  }
  var backupLimit = 64 * 1024 * 1024;
  function serializeBackup(backup) {
    const text = JSON.stringify(backup);
    if (new TextEncoder().encode(text).byteLength > backupLimit) throw Error("This game exceeds the 64 MB backup limit. The saved game has not changed.");
    return text;
  }
  function parseBackup(text) {
    if (text.length > backupLimit || new TextEncoder().encode(text).byteLength > backupLimit) throw Error("Backup exceeds the 64 MB import limit.");
    const b2 = JSON.parse(text);
    if (!object(b2) || b2.format !== "mathematica-factory-save" || b2.schema !== 1 || !object(b2.profile) || !Array.isArray(b2.entries) || b2.entries.length > 2e4) throw Error("Not a supported Mathematica Factory backup.");
    const p4 = b2.profile;
    if (typeof p4.name !== "string" || !p4.name.trim() || p4.name.length > 128 || (!int3(p4.active, growthId, levels.length - 1) || p4.active === -3) || !int3(p4.legacy, 0, 6) || !int3(p4.stars, 0, 1e4) || !numberField(p4, "starCredits", 0, 1e4) || p4.campaignPath !== void 0 && typeof p4.campaignPath !== "boolean" || p4.campaign5 !== void 0 && typeof p4.campaign5 !== "boolean" || p4.activeEdition !== void 0 && !["current", "revision4", "original"].includes(p4.activeEdition) || p4.dailySlot !== void 0 && (typeof p4.dailySlot !== "string" || !dateSlot(p4.dailySlot))) throw Error("Invalid profile metadata.");
    const seen = /* @__PURE__ */ new Set();
    for (const row of b2.entries) {
      if (!Array.isArray(row) || row.length !== 2 || typeof row[0] !== "string" || typeof row[1] !== "string" || seen.has(row[0])) throw Error("Invalid or duplicate save entry.");
      const [key2, raw2] = row;
      seen.add(key2);
      let value;
      try {
        value = JSON.parse(raw2);
      } catch {
        throw Error("Unreadable entry: " + key2.slice(0, 40));
      }
      let valid = false;
      if (workshopSlot(key2)) {
        value = repriceWorkshop(value);
        valid = validWorkshop(value, key2);
        if (valid) row[1] = JSON.stringify(value);
      } else if (key2 === "achievements") {
        if (object(value)) {
          const oldSlots = new Set([...qualityCampaign.keys(), ...lateFoundrySlots, ...foundationCampaign.keys()].map(orderKey));
          value = Object.fromEntries(Object.entries(value).filter(([k, mask]) => !oldSlots.has(k) || !int3(mask, 1, 63)));
        }
        valid = validAchievementLedger(value);
        if (valid) row[1] = JSON.stringify(value);
      } else if (key2 === "blueprints") valid = validBlueprints(value);
      else if (key2 === "labels" || key2 === "compactHUD" || key2 === "landscapeHUD") valid = typeof value === "boolean";
      else if (key2 === "graphics") valid = ["auto", "full", "economy"].includes(value);
      else if (key2 === "minimap") valid = ["auto", "always", "off", "hidden"].includes(value);
      else if (key2 === "research") valid = validResearch(value);
      else if (key2 === "active") valid = int3(value, growthId, levels.length - 1);
      else if (key2 === "lastCampaign") valid = int3(value, 0, 223);
      else if (key2 === "hints") valid = object(value) && Object.entries(value).every(([k, n4]) => (orderSlots.has(k) || dateSlot(k) || /^growth-phase-\d+$/.test(k) && validGrowthStage(Number(k.slice(13)))) && int3(n4, 0, 3));
      if (!valid) throw Error("Invalid save entry: " + key2.slice(0, 40));
    }
    for (const [key2] of b2.entries) {
      const stage = reviewStage(key2);
      if (stage !== void 0) {
        const site = b2.entries.find(([k]) => k === growthSlot);
        if (!site || JSON.parse(site[1]).growth?.stage <= stage || !JSON.parse(site[1]).growth?.records?.[stage]) throw Error("Review has no matching Frontier checkpoint.");
      }
    }
    return makeBackup({
      name: p4.name.trim(),
      last: Date.now(),
      completed: int3(p4.completed, 0, 1e4) ? p4.completed : 0,
      active: p4.active,
      legacy: p4.legacy,
      stars: p4.stars,
      starCredits: p4.starCredits,
      campaignPath: p4.campaignPath,
      guided: !!p4.guided,
      lab64: !!p4.lab64,
      dailySlot: p4.dailySlot,
      activeClassic: typeof p4.activeClassic === "boolean" ? p4.activeClassic : void 0,
      campaign5: p4.campaign5,
      activeEdition: p4.activeEdition
    }, b2.entries);
  }

  // src/optimization-hints.ts
  var optimizedHints = { "rev5": ["Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.", "Sources: S1 = 3. T1 = Multiply(S1, S1); T2 = Multiply(S1, T1); T3 = Multiply(S1, T2); T4 = Add(T3, T1); T5 = Add(T3, T2). Deliver D1 \u2190 T4; D2 \u2190 T5. Use Splitters to supply each repeated named stream: S1, T1, T3, T2."], "rev6": ["Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.", "Sources: S1 = 3; S2 = 1. T1 = Multiply(S1, S1); T2 = Multiply(T1, S1); T3 = Subtract(T2, S2); T4 = Subtract(T1, S2); T5 = Multiply(T4, T3). Deliver D1 \u2190 T3; D2 \u2190 T4; D3 \u2190 T5. Use Splitters to supply each repeated named stream: S1, T1, S2, T4, T3."], "rev8": ["Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.", "Sources: S1 = 2; S2 = 3; S3 = 1. T1 = Add(S1, S2); T2 = Multiply(S2, T1); T3 = Multiply(S2, T2); T4 = Add(T1, T3); T5 = Subtract(T2, S3); T6 = Multiply(T1, T5); T7 = Multiply(S1, T2); T8 = Add(T1, T7). Deliver D1 \u2190 T4; D2 \u2190 T6; D3 \u2190 T8. Use Splitters to supply each repeated named stream: S2, T1, T2, S1."], "rev34": ["Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S1); T2 = Inverse(S2); T3 = Add(T1, T2); T4 = Inverse(T3). Deliver D1 \u2190 T3; D2 \u2190 T4. Use Splitters to supply each repeated named stream: T3."], "rev36": ["Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.", "Sources: S1 = 3; S2 = 2. T1 = Divide(S1, S2); T2 = Program [Square \u2192 Inverse](S1); T3 = Subtract(T1, T2); T4 = Program [Square \u2192 Inverse](S2); T5 = Multiply(S2, S1); T6 = Program [Square \u2192 Inverse](T5); T7 = Add(T4, T6). Deliver D1 \u2190 T3; D2 \u2190 T7. Use Splitters to supply each repeated named stream: S1, S2."], "rev37": ["Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.", "Sources: S1 = 3; S2 = 2. T1 = Divide(S1, S2); T2 = Program [Square \u2192 Inverse](S1); T3 = Subtract(T1, T2); T4 = Divide(T3, S1). Deliver D1 \u2190 T4; D2 \u2190 T1; D3 \u2190 T3. Use Splitters to supply each repeated named stream: S1, T1, T3."], "rev38": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Square \u2192 Inverse](S1); T2 = Add(S1, T1); T3 = Divide(T2, S2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "rev40": ["Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.", "Sources: S1 = 2; S2 = 3; S3 = 1. T1 = Program [Square \u2192 Inverse](S2); T2 = Add(S2, T1); T3 = Divide(S1, T2); T4 = Subtract(T1, S3); T5 = Divide(S1, T4). Deliver D1 \u2190 T3; D2 \u2190 T5. Use Splitters to supply each repeated named stream: S2, S1, T1."], "rev43": ["Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.", "Sources: S1 = 3; S2 = 2. T1 = Divide(S1, S2); T2 = Program [Square \u2192 Inverse](S1); T3 = Subtract(T1, T2); T4 = Multiply(S2, S1); T5 = Inverse(T4); T6 = Add(T2, T5); T7 = Add(S1, S2). Deliver D1 \u2190 T3; D2 \u2190 T6; D3 \u2190 T7. Use Splitters to supply each repeated named stream: S1, T2, S2."], "rev45": ["Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S2); T2 = Subtract(S1, T1); T3 = Program [Square \u2192 Inverse](T2); T4 = Square(S2). Deliver D1 \u2190 T3; D2 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "base46": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Square \u2192 Inverse](S1); T2 = Subtract(T1, S1); T3 = Inverse(T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "base49": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 1; S2 = 2. T1 = Program [Square \u2192 Square](S2); T2 = Subtract(S2, T1); T3 = Inverse(T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "base52": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Inverse](S1); T2 = Subtract(T1, S1); T3 = Divide(T2, S2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "rev73": ["Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.", "Sources: S1 = 2; S2 = i. T1 = Add(S1, S2); T2 = Program [Square \u2192 Cube](T1); T3 = Inverse(T2); T4 = Program [Square \u2192 Cube \u2192 Argument](T1). Deliver D1 \u2190 T2; D2 \u2190 T3; D3 \u2190 T4. Use Splitters to supply each repeated named stream: T2, T1."], "rev75": ["Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.", "Sources: S1 = i; S2 = 3; S3 = 2. T1 = Inverse(S2); T2 = Add(S1, T1); T3 = Program [Square \u2192 Inverse \u2192 Real part \u2192 Modulus](T2); T4 = Add(S2, S3); T5 = Program [Square \u2192 Inverse](T4); T6 = Add(S2, S1); T7 = Program [Cube \u2192 Inverse](T6); T8 = Divide(T7, T5). Deliver D1 \u2190 T3; D2 \u2190 T5; D3 \u2190 T8. Use Splitters to supply each repeated named stream: S2, S1, T5."], "rev85": ["Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.", "Sources: S1 = 3; S2 = i. T1 = Subtract(S2, S1); T2 = Multiply(S1, T1); T3 = Inverse(T2). Deliver D1 \u2190 T2; D2 \u2190 T3. Use Splitters to supply each repeated named stream: S1, T2."], "rev99": ["Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.", "Sources: S1 = X; S2 = 2; S3 = 3. T1 = Subtract(S1, S2); T2 = Add(S1, S3); T3 = Multiply(T1, T2); T4 = Cube(T1); T5 = Add(T1, T4). Deliver D1 \u2190 T3; D2 \u2190 T5. Use Splitters to supply each repeated named stream: S1, T1."], "base110": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = X; S2 = 2. T1 = Program [Square \u2192 Square](S1); T2 = Program [Cube \u2192 Derivative](S1); T3 = Subtract(S2, T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "base111": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = X; S2 = 1. T1 = Subtract(S1, S2); T2 = Cube(T1); T3 = Subtract(T2, T1). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: T1."], "base112": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = X; S2 = 3. T1 = Program [Square \u2192 Square \u2192 Derivative](S1); T2 = Multiply(S2, S1); T3 = Subtract(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "base116": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = X; S2 = 2. T1 = Square(S1); T2 = Subtract(T1, S1); T3 = Divide(T2, S2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "base119": ["For a compact construction, try finishing with Program [Cube \u2192 Derivative]. Work backward from the target.", "Sources: S1 = X; S2 = 1. T1 = Square(S1); T2 = Subtract(T1, S2); T3 = Program [Cube \u2192 Derivative](T2). Deliver D1 \u2190 T3. Use separate sources as named."], "rev131": ["Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.", "Sources: S1 = E21; S2 = E22; S3 = 1; S4 = E12. T1 = Subtract(S1, S2); T2 = Add(S3, S4); T3 = Program [Square \u2192 Square \u2192 Transpose](T2); T4 = Add(T1, T3); T5 = Subtract(S3, T4). Deliver D1 \u2190 T4; D2 \u2190 T5. Use Splitters to supply each repeated named stream: S3, T4."], "rev139": ["Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.", "Sources: S1 = 2; S2 = 3; S3 = 1. T1 = Square(S1); T2 = Cube(T1); T3 = Subtract(T2, S2); T4 = Subtract(S1, T3); T5 = Cube(S2); T6 = Subtract(T5, S3); T7 = Square(T6); T8 = Quotient(T7, S1); T9 = Row(T4, T8); T10 = Multiply(T1, S2); T11 = Subtract(S3, T10); T12 = Subtract(T2, S3); T13 = Row(T11, T12); T14 = Assemble(T9, T13); T15 = Transpose(T14); T16 = Square(T14). Deliver D1 \u2190 T14; D2 \u2190 T15; D3 \u2190 T16. Use Splitters to supply each repeated named stream: S1, S2, S3, T1, T2, T14."], "base147": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = E11; S2 = E22. T1 = Subtract(S1, S2); T2 = Add(T1, T1). Deliver D1 \u2190 T2. Use Splitters to supply each repeated named stream: T1."], "day0:25": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Multiply(S1, S1); T2 = Subtract(S2, T1); T3 = Multiply(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1, T1."], "day0:38": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = 1. T1 = Multiply(S2, S2); T2 = Add(S1, T1); T3 = Subtract(T1, S3); T4 = Multiply(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2, T1."], "day0:59": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = 1. T1 = Multiply(S2, S2); T2 = Multiply(S2, T1); T3 = Multiply(S2, T2); T4 = Add(S1, T3); T5 = Subtract(S3, T2); T6 = Multiply(T4, T5). Deliver D1 \u2190 T6. Use Splitters to supply each repeated named stream: S2, T2."], "day0:73": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = 1. T1 = Multiply(S2, S2); T2 = Multiply(S2, T1); T3 = Multiply(S1, T2); T4 = Subtract(S3, T1); T5 = Multiply(T3, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S2, T1."], "day0:169": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = 1. T1 = Multiply(S2, S2); T2 = Multiply(S1, T1); T3 = Subtract(S3, T1); T4 = Multiply(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2, T1."], "day0:174": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 3; S2 = 1. T1 = Multiply(S1, S1); T2 = Multiply(S1, T1); T3 = Multiply(S1, T2); T4 = Subtract(T3, S2); T5 = Multiply(T2, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1, T2."], "day0:177": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Multiply(S1, S1); T2 = Multiply(S1, T1); T3 = Subtract(T2, S2); T4 = Subtract(S2, T1); T5 = Multiply(T3, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1, S2, T1."], "day0:193": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Add(S2, S1); T2 = Multiply(S1, T1); T3 = Subtract(S2, T2); T4 = Multiply(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1, S2, T2."], "day0:307": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Multiply(S1, S1); T2 = Multiply(S1, T1); T3 = Subtract(S2, T2); T4 = Multiply(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1, T1."], "day0:313": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = 1. T1 = Multiply(S2, S2); T2 = Add(S1, T1); T3 = Subtract(S3, T1); T4 = Multiply(S2, T3); T5 = Multiply(T2, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S2, T1."], "day0:327": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = 1. T1 = Multiply(S2, S2); T2 = Multiply(S2, T1); T3 = Add(S1, T2); T4 = Subtract(T1, S3); T5 = Multiply(T3, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S2, T1."], "day0:387": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Multiply(S1, S1); T2 = Multiply(S1, T1); T3 = Subtract(S2, T1); T4 = Multiply(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1, T1."], "day0:417": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3. T1 = Multiply(S1, S1); T2 = Add(T1, S1). Deliver D1 \u2190 T2. Use Splitters to supply each repeated named stream: S1."], "day0:426": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = 2; S3 = 1. T1 = Multiply(S1, S1); T2 = Add(S2, T1); T3 = Multiply(S1, T2); T4 = Multiply(S1, T3); T5 = Multiply(S1, T4); T6 = Subtract(T5, S3). Deliver D1 \u2190 T6. Use Splitters to supply each repeated named stream: S1."], "day0:454": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 1; S2 = 3. T1 = Multiply(S2, S2); T2 = Multiply(S2, T1); T3 = Add(S1, T2); T4 = Multiply(S2, T2); T5 = Subtract(T4, S1); T6 = Multiply(T3, T5). Deliver D1 \u2190 T6. Use Splitters to supply each repeated named stream: S2, T2, S1."], "day0:473": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 1; S2 = 3; S3 = 2. T1 = Add(S1, S2); T2 = Multiply(S2, S2); T3 = Multiply(S2, T2); T4 = Subtract(S3, T3); T5 = Multiply(S2, T4); T6 = Multiply(T1, T5). Deliver D1 \u2190 T6. Use Splitters to supply each repeated named stream: S2."], "day1:2": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Cube \u2192 Inverse](S1); T2 = Program [Square \u2192 Cube](S2); T3 = Add(S2, T2); T4 = Divide(S1, T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1, S2."], "day1:3": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Divide(S1, S2); T2 = Cube(S1); T3 = Cube(S2); T4 = Add(T2, T3); T5 = Subtract(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1, S2."], "day1:10": ["For a compact construction, try finishing with Inverse. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Cube(S1); T2 = Inverse(S2); T3 = Subtract(T1, T2); T4 = Inverse(T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day1:11": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2. T1 = Cube(S1); T2 = Program [Square \u2192 Inverse](S1); T3 = Add(T1, T2); T4 = Subtract(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:15": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Square](S1); T2 = Program [Square \u2192 Inverse](S2); T3 = Add(S2, T2); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day1:16": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Divide(S1, S2); T2 = Square(S1); T3 = Program [Square \u2192 Square \u2192 Inverse](S2); T4 = Subtract(T2, T3); T5 = Divide(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1, S2."], "day1:22": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Cube \u2192 Cube](S1); T2 = Program [Square \u2192 Square](S2); T3 = Divide(T2, S1); T4 = Subtract(T3, S2); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1, S2."], "day1:23": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Square \u2192 Inverse](S1); T2 = Add(S1, T1); T3 = Divide(T2, S2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:27": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Square](S1); T2 = Subtract(S1, T1); T3 = Divide(S2, T2); T4 = Divide(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:28": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2. T1 = Cube(S1); T2 = Inverse(S1); T3 = Add(S1, T2); T4 = Program [Square \u2192 Inverse](T3); T5 = Subtract(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:35": ["For a compact construction, try finishing with Inverse. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Square \u2192 Inverse](S1); T2 = Program [Square \u2192 Inverse](S2); T3 = Subtract(T1, T2); T4 = Inverse(T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day1:36": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Square \u2192 Inverse](S2); T2 = Subtract(S2, T1); T3 = Divide(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S2."], "day1:39": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Multiply(S1, S2); T2 = Program [Cube \u2192 Inverse](S1); T3 = Subtract(T2, S2); T4 = Inverse(T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1, S2."], "day1:41": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Cube \u2192 Inverse](S1); T2 = Program [Square \u2192 Cube \u2192 Inverse](S1); T3 = Subtract(T1, T2); T4 = Inverse(T3); T5 = Add(S1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:47": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Inverse](S1); T2 = Subtract(S2, T1); T3 = Divide(S1, T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:48": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Inverse](S1); T2 = Subtract(S1, T1); T3 = Add(S1, S2); T4 = Divide(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:51": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Square](S2); T2 = Divide(T1, S1); T3 = Subtract(S1, T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:55": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Cube \u2192 Inverse](S2); T2 = Divide(T1, S1); T3 = Subtract(S1, T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:56": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Inverse(S1); T2 = Program [Square \u2192 Inverse](S2); T3 = Add(T1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day1:59": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Inverse(S1); T2 = Square(S2); T3 = Subtract(T1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day1:66": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Divide(S1, S2); T2 = Cube(S1); T3 = Program [Square \u2192 Inverse](S2); T4 = Subtract(T2, T3); T5 = Divide(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1, S2."], "day1:67": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 1; S2 = 2. T1 = Program [Square \u2192 Cube](S2); T2 = Subtract(S1, T1); T3 = Divide(T2, S2); T4 = Subtract(T3, S2). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day1:71": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Inverse](S1); T2 = Add(S2, T1); T3 = Inverse(T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:75": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Divide(S1, S2); T2 = Program [Square \u2192 Square](S1); T3 = Subtract(T1, T2); T4 = Multiply(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:76": ["For a compact construction, try finishing with Square. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S1); T2 = Inverse(S2); T3 = Add(T1, T2); T4 = Square(T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day1:77": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Square \u2192 Square](S1); T2 = Program [Square \u2192 Inverse](S1); T3 = Subtract(T1, T2); T4 = Square(T3); T5 = Divide(S1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:79": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Inverse](S1); T2 = Add(S2, T1); T3 = Inverse(T2); T4 = Subtract(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:80": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2. T1 = Inverse(S1); T2 = Program [Cube \u2192 Inverse](S1); T3 = Subtract(S1, T2); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:87": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 1; S3 = 2. T1 = Program [Cube \u2192 Inverse](S3); T2 = Subtract(S2, T1); T3 = Divide(S1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day1:88": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Cube \u2192 Inverse](S1); T2 = Subtract(S1, T1); T3 = Inverse(T2); T4 = Program [Square \u2192 Inverse](S1); T5 = Subtract(T3, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:89": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2. T1 = Cube(S1); T2 = Inverse(S1); T3 = Subtract(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:91": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S1); T2 = Square(S2); T3 = Subtract(T1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day1:93": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Square(S1); T2 = Program [Square \u2192 Square](S2); T3 = Program [Square \u2192 Inverse](S2); T4 = Add(T2, T3); T5 = Square(T4); T6 = Divide(T1, T5). Deliver D1 \u2190 T6. Use Splitters to supply each repeated named stream: S2."], "day1:99": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Multiply(S2, S1); T2 = Square(T1); T3 = Subtract(S1, T2); T4 = Inverse(S1); T5 = Subtract(T3, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:102": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Square(S1); T2 = Program [Square \u2192 Square \u2192 Inverse](S1); T3 = Add(S1, T2); T4 = Divide(S2, T3); T5 = Subtract(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:107": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 1; S2 = 3; S3 = 2. T1 = Program [Square \u2192 Inverse](S2); T2 = Program [Square \u2192 Inverse](S3); T3 = Subtract(T1, T2); T4 = Inverse(T3); T5 = Add(S1, T4). Deliver D1 \u2190 T5. Use separate sources as named."], "day1:110": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3. T1 = Cube(S1); T2 = Program [Square \u2192 Inverse](S1); T3 = Subtract(T2, S1); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:113": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Square](S1); T2 = Inverse(S1); T3 = Subtract(T1, T2); T4 = Divide(T3, S2). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:115": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Inverse](S1); T2 = Add(S1, S2); T3 = Subtract(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:121": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Cube(S1); T2 = Program [Square \u2192 Square \u2192 Inverse](S2); T3 = Add(S2, T2); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day1:130": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Cube(S1); T2 = Program [Square \u2192 Square](S2); T3 = Program [Square \u2192 Inverse](S2); T4 = Add(T2, T3); T5 = Divide(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S2."], "day1:131": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Divide(S1, S2); T2 = Cube(S1); T3 = Subtract(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:132": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Add(S1, S2); T2 = Program [Square \u2192 Inverse](T1); T3 = Subtract(S1, T2); T4 = Square(S1); T5 = Divide(T3, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:133": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3. T1 = Program [Square \u2192 Inverse](S1); T2 = Inverse(S1); T3 = Subtract(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:134": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Square \u2192 Inverse](S1); T2 = Program [Cube \u2192 Inverse](S2); T3 = Subtract(T1, T2); T4 = Inverse(T3); T5 = Cube(S1); T6 = Subtract(T4, T5). Deliver D1 \u2190 T6. Use Splitters to supply each repeated named stream: S1."], "day1:135": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S1); T2 = Inverse(S2); T3 = Add(T1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day1:145": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Cube(S1); T2 = Divide(T1, S2); T3 = Subtract(T2, S2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S2."], "day1:147": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Add(S1, S2); T2 = Inverse(T1); T3 = Subtract(T2, S2); T4 = Multiply(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1, S2."], "day1:151": ["For a compact construction, try finishing with Inverse. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Inverse(S1); T2 = Program [Cube \u2192 Inverse](S2); T3 = Subtract(T1, T2); T4 = Inverse(T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day1:154": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 1; S3 = 3. T1 = Program [Cube \u2192 Inverse](S1); T2 = Program [Square \u2192 Cube](S3); T3 = Subtract(S2, T2); T4 = Inverse(T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use separate sources as named."], "day1:159": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Cube \u2192 Inverse](S1); T2 = Subtract(S1, T1). Deliver D1 \u2190 T2. Use Splitters to supply each repeated named stream: S1."], "day1:160": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 1. T1 = Program [Square \u2192 Inverse](S1); T2 = Program [Square \u2192 Square](S1); T3 = Subtract(S2, T2); T4 = Inverse(T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:162": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 1. T1 = Program [Square \u2192 Inverse](S1); T2 = Program [Square \u2192 Square](S1); T3 = Add(S2, T2); T4 = Inverse(T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:164": ["For a compact construction, try finishing with Program [Square \u2192 Inverse]. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S2); T2 = Subtract(S1, T1); T3 = Program [Square \u2192 Inverse](T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day1:171": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Divide(S1, S2); T2 = Subtract(T1, S2). Deliver D1 \u2190 T2. Use Splitters to supply each repeated named stream: S2."], "day1:178": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Cube \u2192 Inverse](S1); T2 = Program [Square \u2192 Cube](S1); T3 = Divide(S1, T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:181": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Cube(S1); T2 = Inverse(S2); T3 = Add(T1, T2); T4 = Divide(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:183": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Divide(S1, S2); T2 = Program [Square \u2192 Inverse](T1); T3 = Add(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: T1."], "day1:185": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 1; S3 = 3. T1 = Cube(S1); T2 = Program [Square \u2192 Inverse](S3); T3 = Add(S2, T2); T4 = Inverse(T3); T5 = Subtract(T1, T4). Deliver D1 \u2190 T5. Use separate sources as named."], "day1:187": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Square \u2192 Square](S1); T2 = Program [Square \u2192 Square \u2192 Square](S2); T3 = Subtract(T1, T2); T4 = Multiply(S2, S1); T5 = Divide(T3, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S2, S1."], "day1:192": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Square(S1); T2 = Program [Square \u2192 Inverse](S2); T3 = Subtract(T1, T2); T4 = Divide(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:196": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Add(S1, S2); T2 = Program [Square \u2192 Inverse](T1); T3 = Subtract(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:199": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 1; S2 = 2. T1 = Program [Square \u2192 Square](S2); T2 = Subtract(S2, T1); T3 = Inverse(T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day1:203": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Square \u2192 Inverse](S1); T2 = Subtract(T1, S1); T3 = Multiply(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:206": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Inverse](S1); T2 = Add(S1, S2); T3 = Cube(T2); T4 = Multiply(S1, T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:207": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2. T1 = Cube(S1); T2 = Program [Square \u2192 Cube \u2192 Inverse](S1); T3 = Program [Square \u2192 Inverse](S1); T4 = Subtract(T2, T3); T5 = Inverse(T4); T6 = Add(T1, T5). Deliver D1 \u2190 T6. Use Splitters to supply each repeated named stream: S1."], "day1:209": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Cube(S1); T2 = Divide(T1, S2); T3 = Inverse(S1); T4 = Subtract(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:211": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 1; S2 = 2; S3 = 3. T1 = Program [Square \u2192 Inverse](S2); T2 = Add(S1, T1); T3 = Inverse(T2); T4 = Cube(S3); T5 = Subtract(T3, T4). Deliver D1 \u2190 T5. Use separate sources as named."], "day1:215": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2. T1 = Inverse(S1); T2 = Program [Square \u2192 Square \u2192 Inverse](S1); T3 = Subtract(S1, T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:217": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Cube(S1); T2 = Program [Square \u2192 Inverse](S1); T3 = Divide(T2, S2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:222": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Cube \u2192 Inverse](S1); T2 = Program [Square \u2192 Cube](S1); T3 = Add(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:223": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Divide(S1, S2); T2 = Program [Square \u2192 Square \u2192 Inverse](S2); T3 = Subtract(S2, T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day1:228": ["For a compact construction, try finishing with Program [Square \u2192 Inverse]. Work backward from the target.", "Sources: S1 = 1; S2 = 2. T1 = Program [Cube \u2192 Inverse](S2); T2 = Subtract(S1, T1); T3 = Program [Square \u2192 Inverse](T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day1:229": ["For a compact construction, try finishing with Program [Square \u2192 Inverse]. Work backward from the target.", "Sources: S1 = 2. T1 = Cube(S1); T2 = Inverse(S1); T3 = Subtract(T1, T2); T4 = Program [Square \u2192 Inverse](T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:230": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Square](S1); T2 = Program [Square \u2192 Inverse](S1); T3 = Divide(T2, S2); T4 = Add(S1, T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:231": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 1. T1 = Program [Square \u2192 Square \u2192 Inverse](S1); T2 = Add(S2, T1); T3 = Divide(S1, T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:233": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3. T1 = Program [Square \u2192 Inverse](S1); T2 = Program [Square \u2192 Square \u2192 Inverse](S1); T3 = Add(T1, T2); T4 = Inverse(T3); T5 = Add(S1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:235": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Cube \u2192 Inverse](S2); T2 = Subtract(T1, S2); T3 = Divide(S1, T2); T4 = Subtract(T3, S1). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2, S1."], "day1:236": ["For a compact construction, try finishing with Program [Square \u2192 Inverse]. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Square(S1); T2 = Inverse(S2); T3 = Add(T1, T2); T4 = Program [Square \u2192 Inverse](T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day1:237": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Square \u2192 Square](S1); T2 = Subtract(S1, T1); T3 = Program [Square \u2192 Inverse](T2); T4 = Program [Square \u2192 Inverse](S1); T5 = Subtract(T3, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:240": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2. T1 = Cube(S1); T2 = Program [Cube \u2192 Inverse](S1); T3 = Subtract(T1, T2); T4 = Divide(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:241": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3. T1 = Inverse(S1); T2 = Add(S1, T1); T3 = Add(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:243": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Cube \u2192 Inverse](S1); T2 = Subtract(T1, S1); T3 = Multiply(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:248": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Square(S1); T2 = Program [Square \u2192 Square](S1); T3 = Divide(T2, S2); T4 = Subtract(T3, S2); T5 = Divide(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1, S2."], "day1:249": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Cube \u2192 Inverse](S1); T2 = Program [Square \u2192 Square](S1); T3 = Subtract(T2, S1); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:251": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 1; S3 = 3. T1 = Program [Square \u2192 Inverse](S1); T2 = Cube(S3); T3 = Subtract(S2, T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day1:252": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Cube(S1); T2 = Cube(S2); T3 = Program [Square \u2192 Inverse](S2); T4 = Subtract(T2, T3); T5 = Divide(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S2."], "day1:258": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Inverse](S1); T2 = Add(S1, S2); T3 = Program [Square \u2192 Inverse](T2); T4 = Add(S1, T3); T5 = Divide(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:259": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3. T1 = Inverse(S1); T2 = Subtract(T1, S1); T3 = Subtract(T2, S1). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:261": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Cube \u2192 Inverse](S1); T2 = Cube(S1); T3 = Subtract(S1, T2); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:262": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Inverse(S1); T2 = Add(S2, T1); T3 = Divide(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:263": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Square \u2192 Inverse](S1); T2 = Add(S2, T1); T3 = Divide(S1, T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:267": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 1; S2 = 2; S3 = 3. T1 = Program [Square \u2192 Square \u2192 Square](S2); T2 = Subtract(S1, T1); T3 = Square(S3); T4 = Divide(T2, T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day1:268": ["For a compact construction, try finishing with Program [Square \u2192 Inverse]. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Inverse](S1); T2 = Inverse(S2); T3 = Add(T1, T2); T4 = Program [Square \u2192 Inverse](T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day1:271": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Inverse(S1); T2 = Program [Cube \u2192 Inverse](S2); T3 = Subtract(T1, T2); T4 = Inverse(T3); T5 = Program [Square \u2192 Inverse](S2); T6 = Subtract(T4, T5). Deliver D1 \u2190 T6. Use Splitters to supply each repeated named stream: S2."], "day1:273": ["For a compact construction, try finishing with Inverse. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Inverse](S1); T2 = Program [Square \u2192 Inverse](S2); T3 = Subtract(T1, T2); T4 = Inverse(T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day1:275": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3. T1 = Inverse(S1); T2 = Cube(S1); T3 = Subtract(S1, T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:282": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Cube \u2192 Inverse](S1); T2 = Cube(S2); T3 = Program [Cube \u2192 Inverse](S2); T4 = Subtract(T2, T3); T5 = Inverse(T4); T6 = Add(T1, T5). Deliver D1 \u2190 T6. Use Splitters to supply each repeated named stream: S2."], "day1:283": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = 1. T1 = Program [Square \u2192 Inverse](S2); T2 = Subtract(T1, S3); T3 = Divide(S1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day1:291": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Add(S1, S2); T2 = Inverse(T1); T3 = Subtract(T2, S2); T4 = Program [Square \u2192 Inverse](S2); T5 = Divide(T3, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S2."], "day1:299": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S1); T2 = Cube(S2); T3 = Subtract(S2, T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day1:302": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Square \u2192 Square](S1); T2 = Program [Square \u2192 Inverse](S1); T3 = Cube(S2); T4 = Add(T2, T3); T5 = Subtract(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:303": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Multiply(S1, S2); T2 = Inverse(S1); T3 = Add(S1, T2); T4 = Program [Square \u2192 Inverse](T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:304": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 1; S2 = 2; S3 = 3. T1 = Program [Square \u2192 Inverse](S2); T2 = Add(S1, T1); T3 = Divide(T2, S3). Deliver D1 \u2190 T3. Use separate sources as named."], "day1:307": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 1; S3 = 3. T1 = Inverse(S1); T2 = Square(S3); T3 = Add(S2, T2); T4 = Square(T3); T5 = Subtract(T1, T4). Deliver D1 \u2190 T5. Use separate sources as named."], "day1:315": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Divide(S1, S2); T2 = Cube(S1); T3 = Subtract(S1, T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:319": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S2); T2 = Add(S1, T1); T3 = Divide(S1, T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:321": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2. T1 = Cube(S1); T2 = Program [Square \u2192 Inverse](S1); T3 = Program [Square \u2192 Square \u2192 Inverse](S1); T4 = Add(T2, T3); T5 = Inverse(T4); T6 = Add(T1, T5). Deliver D1 \u2190 T6. Use Splitters to supply each repeated named stream: S1."], "day1:323": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Square(S1); T2 = Inverse(S2); T3 = Subtract(T2, S1); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:324": ["For a compact construction, try finishing with Program [Square \u2192 Square \u2192 Inverse]. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Divide(S1, S2); T2 = Program [Square \u2192 Square \u2192 Inverse](T1). Deliver D1 \u2190 T2. Use separate sources as named."], "day1:327": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Square \u2192 Inverse](S2); T2 = Subtract(S2, T1); T3 = Divide(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S2."], "day1:331": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Divide(S1, S2); T2 = Inverse(S1); T3 = Cube(S1); T4 = Subtract(T2, T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:332": ["For a compact construction, try finishing with Program [Square \u2192 Inverse]. Work backward from the target.", "Sources: S1 = 2. T1 = Inverse(S1); T2 = Add(S1, T1); T3 = Program [Square \u2192 Inverse](T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:334": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Square(S1); T2 = Program [Square \u2192 Inverse](S1); T3 = Subtract(S1, T2); T4 = Divide(S2, T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:335": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Square \u2192 Inverse](S1); T2 = Subtract(S1, T1); T3 = Add(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:339": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S1); T2 = Cube(S2); T3 = Subtract(S1, T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:343": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Square \u2192 Inverse](S1); T2 = Subtract(S2, T1); T3 = Inverse(T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:347": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S1); T2 = Subtract(T1, S2). Deliver D1 \u2190 T2. Use separate sources as named."], "day1:348": ["For a compact construction, try finishing with Square. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S2); T2 = Subtract(S1, T1); T3 = Square(T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day1:351": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Inverse](S2); T2 = Subtract(S1, T1); T3 = Divide(S1, T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:353": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Cube \u2192 Inverse](S2); T2 = Program [Square \u2192 Cube \u2192 Inverse](S2); T3 = Subtract(T1, T2); T4 = Inverse(T3); T5 = Add(S1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S2."], "day1:355": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Inverse(S1); T2 = Program [Cube \u2192 Inverse](S2); T3 = Subtract(T1, T2); T4 = Inverse(T3); T5 = Cube(S1); T6 = Subtract(T4, T5). Deliver D1 \u2190 T6. Use Splitters to supply each repeated named stream: S1."], "day1:356": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Square \u2192 Inverse](S1); T2 = Program [Square \u2192 Square \u2192 Inverse](S2); T3 = Add(T1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day1:358": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Square \u2192 Cube](S1); T2 = Program [Cube \u2192 Cube](S2); T3 = Subtract(T1, T2); T4 = Divide(T3, S2). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day1:360": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2. T1 = Inverse(S1); T2 = Square(S1); T3 = Program [Cube \u2192 Inverse](S1); T4 = Add(T2, T3); T5 = Inverse(T4); T6 = Subtract(T1, T5). Deliver D1 \u2190 T6. Use Splitters to supply each repeated named stream: S1."], "day1:361": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Cube(S1); T2 = Program [Square \u2192 Inverse](S1); T3 = Add(S2, T2); T4 = Divide(S2, T3); T5 = Subtract(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S2, S1."], "day1:362": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Square \u2192 Inverse](S2); T2 = Subtract(S1, T1); T3 = Inverse(T2); T4 = Subtract(T3, T1). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: T1."], "day1:363": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S1); T2 = Program [Square \u2192 Square](S1); T3 = Divide(T2, S2); T4 = Subtract(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:367": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S2); T2 = Add(S1, T1); T3 = Divide(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:371": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S1); T2 = Subtract(T1, S2); T3 = Inverse(T2); T4 = Subtract(T3, S2). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day1:372": ["For a compact construction, try finishing with Program [Square \u2192 Inverse]. Work backward from the target.", "Sources: S1 = 1; S2 = 2. T1 = Program [Square \u2192 Inverse](S2); T2 = Add(S1, T1); T3 = Program [Square \u2192 Inverse](T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day1:376": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Inverse(S1); T2 = Program [Cube \u2192 Inverse](S2); T3 = Subtract(T1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day1:377": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Square(S1); T2 = Program [Square \u2192 Inverse](S2); T3 = Subtract(S1, T2); T4 = Divide(S1, T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:379": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Add(S2, S1); T2 = Inverse(T1); T3 = Subtract(S1, T2); T4 = Cube(S1); T5 = Subtract(T3, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:380": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Square \u2192 Cube \u2192 Inverse](S1); T2 = Program [Cube \u2192 Inverse](S1); T3 = Subtract(S1, T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:383": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Square(S1); T2 = Program [Square \u2192 Square \u2192 Inverse](S1); T3 = Add(S1, T2); T4 = Divide(S2, T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:384": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Square \u2192 Inverse](S1); T2 = Subtract(S1, T1); T3 = Divide(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:386": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Square \u2192 Inverse](S1); T2 = Add(S1, T1); T3 = Inverse(T2); T4 = Divide(T3, S2). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:387": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Inverse](S1); T2 = Program [Square \u2192 Cube](S1); T3 = Subtract(T1, T2); T4 = Divide(T3, S2). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:392": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Inverse](S2); T2 = Add(S2, T1); T3 = Divide(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S2."], "day1:396": ["For a compact construction, try finishing with Program [Square \u2192 Inverse]. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S1); T2 = Inverse(S2); T3 = Add(T1, T2); T4 = Program [Square \u2192 Inverse](T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day1:403": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3. T1 = Cube(S1); T2 = Inverse(S1); T3 = Add(T1, T2); T4 = Subtract(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:406": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Square \u2192 Square](S1); T2 = Program [Square \u2192 Inverse](S1); T3 = Subtract(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:411": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2. T1 = Inverse(S1); T2 = Program [Square \u2192 Inverse](S1); T3 = Subtract(T2, S1); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:412": ["For a compact construction, try finishing with Inverse. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Add(S1, S2); T2 = Program [Square \u2192 Inverse](T1); T3 = Subtract(S1, T2); T4 = Inverse(T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:415": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Square \u2192 Inverse](S1); T2 = Program [Square \u2192 Square \u2192 Inverse](S1); T3 = Add(T1, T2); T4 = Program [Square \u2192 Inverse](T3); T5 = Square(S1); T6 = Subtract(T4, T5). Deliver D1 \u2190 T6. Use Splitters to supply each repeated named stream: S1."], "day1:416": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Square \u2192 Inverse](S2); T2 = Subtract(S1, T1); T3 = Divide(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:417": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Inverse(S1); T2 = Program [Square \u2192 Square \u2192 Inverse](S2); T3 = Subtract(T1, T2); T4 = Divide(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:418": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Cube \u2192 Cube](S1); T2 = Program [Cube \u2192 Cube](S2); T3 = Quotient(T1, T2); T4 = Divide(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:420": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 1; S3 = 2. T1 = Program [Square \u2192 Inverse](S1); T2 = Program [Square \u2192 Square \u2192 Inverse](S3); T3 = Add(S2, T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day1:422": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Divide(S1, S2); T2 = Program [Square \u2192 Square](S1); T3 = Add(S1, T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:423": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Program [Square \u2192 Inverse](S1); T2 = Add(S1, T1); T3 = Divide(S2, T2); T4 = Subtract(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:427": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Cube(S1); T2 = Program [Square \u2192 Cube](S2); T3 = Subtract(T1, T2); T4 = Divide(T3, S2). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day1:428": ["For a compact construction, try finishing with Program [Square \u2192 Inverse]. Work backward from the target.", "Sources: S1 = 2. T1 = Inverse(S1); T2 = Program [Cube \u2192 Inverse](S1); T3 = Add(T1, T2); T4 = Program [Square \u2192 Inverse](T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:431": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Inverse(S1); T2 = Subtract(S2, T1); T3 = Inverse(T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: T1."], "day1:435": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S1); T2 = Program [Square \u2192 Square \u2192 Square](S1); T3 = Quotient(T2, S2); T4 = Add(S1, T3); T5 = Subtract(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:436": ["For a compact construction, try finishing with Program [Square \u2192 Inverse]. Work backward from the target.", "Sources: S1 = 3; S2 = 2. T1 = Divide(S2, S1); T2 = Add(S1, T1); T3 = Program [Square \u2192 Inverse](T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:439": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Square \u2192 Square \u2192 Inverse](S1); T2 = Subtract(S1, T1); T3 = Add(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day1:443": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Square(S1); T2 = Inverse(S2); T3 = Subtract(T2, S1); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:447": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S1); T2 = Program [Square \u2192 Inverse](S2); T3 = Subtract(S1, T2); T4 = Multiply(S1, T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:451": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S1); T2 = Cube(S1); T3 = Multiply(S2, T2); T4 = Subtract(S1, T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:459": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Square](S1); T2 = Program [Square \u2192 Square \u2192 Square](S1); T3 = Divide(T2, S2); T4 = Subtract(S1, T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:463": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2. T1 = Program [Square \u2192 Inverse](S1); T2 = Subtract(T1, S1); T3 = Inverse(T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day1:468": ["For a compact construction, try finishing with Inverse. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Square \u2192 Inverse](S1); T2 = Program [Square \u2192 Inverse](S2); T3 = Add(T1, T2); T4 = Inverse(T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day1:474": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Inverse(S1); T2 = Add(S1, T1); T3 = Inverse(T2); T4 = Program [Square \u2192 Inverse](S2); T5 = Subtract(T3, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day1:475": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3. T1 = Program [Square \u2192 Cube](S1); T2 = Divide(T1, S2); T3 = Subtract(S1, T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day2:4": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = i. T1 = Add(S1, S2); T2 = Inverse(T1); T3 = Divide(T2, S1). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:5": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Add(S1, S2); T2 = Cube(T1); T3 = Cube(S1); T4 = Subtract(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day2:11": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = i; S2 = 2. T1 = Subtract(S1, S2); T2 = Divide(S2, T1); T3 = Add(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1, S2."], "day2:13": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = i. T1 = Multiply(S1, S2); T2 = Subtract(S3, S1); T3 = Multiply(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:18": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 1; S2 = i. T1 = Add(S1, S2); T2 = Modulus(T1); T3 = Divide(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: T1."], "day2:28": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 1; S2 = i; S3 = 2. T1 = Subtract(S1, S2); T2 = Program [Square \u2192 Square](S3); T3 = Subtract(T2, S3); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S3."], "day2:31": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = i. T1 = Add(S1, S2); T2 = Subtract(S3, S1); T3 = Divide(S1, T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day2:37": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = i; S2 = 2; S3 = 3. T1 = Square(S2); T2 = Multiply(S1, T1); T3 = Subtract(T2, S3). Deliver D1 \u2190 T3. Use separate sources as named."], "day2:44": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = i. T1 = Add(S1, S2); T2 = Inverse(T1); T3 = Add(S1, S3); T4 = Divide(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day2:45": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = i; S3 = 2. T1 = Multiply(S1, S2); T2 = Subtract(T1, S3); T3 = Program [Square \u2192 Inverse](S3); T4 = Divide(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S3."], "day2:53": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 1; S2 = i. T1 = Add(S1, S2); T2 = Program [Square \u2192 Cube \u2192 Conjugate](T1); T3 = Subtract(T2, T1). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: T1."], "day2:54": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Add(S1, S2); T2 = Program [Square \u2192 Square \u2192 Imaginary](T1); T3 = Subtract(T2, T1). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: T1."], "day2:58": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = i; S2 = 3. T1 = Subtract(S1, S2); T2 = Conjugate(T1); T3 = Divide(T2, T1). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: T1."], "day2:61": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = i; S2 = 1; S3 = 3. T1 = Subtract(S1, S2); T2 = Cube(T1); T3 = Square(S3); T4 = Subtract(T2, T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day2:64": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Add(S1, S2); T2 = Program [Square \u2192 Cube](T1); T3 = Divide(S2, S1); T4 = Divide(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2, S1."], "day2:77": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = i; S4 = 1. T1 = Add(S1, S2); T2 = Subtract(S3, S4); T3 = Multiply(T1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day2:84": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = i; S2 = 2; S3 = 3. T1 = Square(S2); T2 = Add(S1, T1); T3 = Inverse(T2); T4 = Add(S3, S1); T5 = Divide(T3, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day2:87": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Add(S1, S2); T2 = Inverse(T1); T3 = Add(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: T1."], "day2:93": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 1; S2 = i; S3 = 3. T1 = Add(S1, S2); T2 = Program [Square \u2192 Cube \u2192 Conjugate](T1); T3 = Subtract(T2, S3). Deliver D1 \u2190 T3. Use separate sources as named."], "day2:95": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = i; S3 = 2. T1 = Add(S1, S2); T2 = Divide(T1, S3); T3 = Add(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: T1."], "day2:101": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 3; S2 = i. T1 = Subtract(S2, S1); T2 = Multiply(S1, T1). Deliver D1 \u2190 T2. Use Splitters to supply each repeated named stream: S1."], "day2:103": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Square(S1); T2 = Subtract(S2, T1); T3 = Program [Inverse \u2192 Conjugate](T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day2:109": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 1; S2 = i; S3 = 2. T1 = Subtract(S2, S3); T2 = Cube(T1); T3 = Add(S1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day2:110": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 3; S2 = i. T1 = Add(S1, S2); T2 = Square(S1); T3 = Add(S2, T2); T4 = Multiply(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2, S1."], "day2:115": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = i; S2 = 2. T1 = Subtract(S1, S2); T2 = Conjugate(T1); T3 = Divide(T2, T1). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: T1."], "day2:117": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 1; S2 = 3; S3 = i. T1 = Add(S2, S3); T2 = Program [Square \u2192 Conjugate](T1); T3 = Subtract(S1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day2:118": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = i. T1 = Square(S1); T2 = Add(S2, S3); T3 = Square(T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day2:124": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = i. T1 = Divide(S1, S2); T2 = Add(S2, S3); T3 = Square(T2); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day2:127": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = i. T1 = Add(S1, S2); T2 = Divide(S1, T1); T3 = Subtract(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1, T1."], "day2:133": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = i; S2 = 3; S3 = 2. T1 = Square(S2); T2 = Multiply(S1, T1); T3 = Add(S3, S2); T4 = Subtract(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day2:141": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = i; S2 = 2; S3 = 3. T1 = Subtract(S1, S2); T2 = Subtract(S1, S3); T3 = Multiply(S3, T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1, S3."], "day2:143": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = i; S3 = 2. T1 = Subtract(S1, S2); T2 = Divide(S1, S3); T3 = Subtract(T2, S2); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1, S2."], "day2:149": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = i; S2 = 1; S3 = 2. T1 = Subtract(S1, S2); T2 = Subtract(S1, S3); T3 = Cube(T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day2:157": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = i; S2 = 2; S3 = 1. T1 = Cube(S2); T2 = Add(S1, T1); T3 = Subtract(S1, S3); T4 = Multiply(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day2:158": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = 1; S4 = i. T1 = Add(S1, S2); T2 = Add(S3, S4); T3 = Program [Cube \u2192 Cube](T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day2:165": ["For a compact construction, try finishing with Cube. Work backward from the target.", "Sources: S1 = 1; S2 = i. T1 = Add(S1, S2); T2 = Cube(T1). Deliver D1 \u2190 T2. Use separate sources as named."], "day2:172": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Program [Square \u2192 Inverse](S1); T2 = Add(S1, S2); T3 = Divide(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:182": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = i. T1 = Add(S1, S2); T2 = Cube(T1); T3 = Subtract(T2, T1). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: T1."], "day2:188": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Add(S1, S2); T2 = Program [Cube \u2192 Inverse \u2192 Conjugate](T1); T3 = Divide(T2, S2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S2."], "day2:196": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Add(S1, S2); T2 = Program [Square \u2192 Inverse](T1); T3 = Divide(T2, S1). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:197": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Square(S1); T2 = Add(S2, T1); T3 = Program [Square \u2192 Conjugate](T2); T4 = Subtract(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: T1."], "day2:201": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Add(S1, S2); T2 = Cube(T1); T3 = Program [Square \u2192 Cube \u2192 Inverse](S1); T4 = Divide(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day2:204": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 1; S2 = i; S3 = 3. T1 = Subtract(S1, S2); T2 = Cube(S3); T3 = Subtract(T2, S2); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day2:205": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = i; S2 = 2. T1 = Add(S2, S1); T2 = Program [Square \u2192 Inverse](T1); T3 = Divide(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:212": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2; S3 = i. T1 = Inverse(S1); T2 = Multiply(S2, S3); T3 = Add(S1, T2); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day2:216": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = i; S3 = 3. T1 = Add(S1, S2); T2 = Program [Square \u2192 Square](T1); T3 = Program [Square \u2192 Inverse](S3); T4 = Divide(T2, T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day2:217": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Add(S1, S2); T2 = Program [Cube \u2192 Cube \u2192 Conjugate](T1); T3 = Divide(T2, S2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S2."], "day2:218": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Add(S1, S2); T2 = Modulus(T1); T3 = Divide(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: T1."], "day2:220": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = i; S3 = 3. T1 = Program [Square \u2192 Inverse](S1); T2 = Divide(T1, S2); T3 = Subtract(S3, S2); T4 = Divide(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day2:221": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = i; S3 = 2. T1 = Multiply(S1, S2); T2 = Subtract(T1, S3); T3 = Add(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: T1."], "day2:223": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Subtract(S2, S1); T2 = Inverse(T1); T3 = Add(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:225": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = i. T1 = Add(S1, S2); T2 = Program [Square \u2192 Cube \u2192 Conjugate](T1); T3 = Divide(T2, S2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S2."], "day2:228": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = i. T1 = Program [Square \u2192 Inverse](S1); T2 = Add(S2, S3); T3 = Divide(T1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day2:230": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = i; S2 = 2. T1 = Square(S2); T2 = Add(S1, T1); T3 = Program [Cube \u2192 Imaginary](T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day2:237": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 1; S2 = i; S3 = 2. T1 = Add(S1, S2); T2 = Subtract(S2, S3); T3 = Program [Cube \u2192 Inverse](T2); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day2:245": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = i; S2 = 3; S3 = 2. T1 = Subtract(S1, S3); T2 = Multiply(S2, T1); T3 = Add(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:247": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Add(S1, S2); T2 = Divide(S2, T1); T3 = Add(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S2, T1."], "day2:257": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = i; S3 = 2. T1 = Add(S1, S2); T2 = Cube(T1); T3 = Program [Square \u2192 Cube \u2192 Inverse](S3); T4 = Divide(T2, T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day2:261": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2; S2 = i; S3 = 3. T1 = Multiply(S1, S2); T2 = Subtract(T1, S3); T3 = Subtract(S1, S2); T4 = Multiply(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1, S2."], "day2:269": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2; S2 = i; S3 = 3. T1 = Subtract(S2, S3); T2 = Subtract(T1, S1); T3 = Multiply(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:276": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = i. T1 = Program [Square \u2192 Inverse](S1); T2 = Multiply(S2, S3); T3 = Add(S1, T2); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day2:277": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = i; S2 = 2. T1 = Subtract(S1, S2); T2 = Cube(T1); T3 = Subtract(T2, S1). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:285": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = i; S2 = 3. T1 = Cube(S1); T2 = Add(S2, S1); T3 = Program [Square \u2192 Conjugate](T2); T4 = Subtract(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day2:291": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = i; S2 = 2; S3 = 3. T1 = Subtract(S1, S3); T2 = Divide(S2, T1); T3 = Add(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:293": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = i; S3 = 1. T1 = Add(S1, S2); T2 = Program [Cube \u2192 Conjugate \u2192 Imaginary](T1); T3 = Add(S3, S2); T4 = Divide(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day2:300": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = i; S3 = 3. T1 = Add(S1, S2); T2 = Inverse(T1); T3 = Divide(T2, S3). Deliver D1 \u2190 T3. Use separate sources as named."], "day2:301": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = i; S2 = 3. T1 = Add(S2, S1); T2 = Program [Square \u2192 Inverse](T1); T3 = Divide(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:309": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 3; S2 = i; S3 = 2. T1 = Square(S3); T2 = Subtract(S2, T1); T3 = Multiply(S1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day2:311": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = i. T1 = Add(S1, S2); T2 = Inverse(S1); T3 = Subtract(S3, T2); T4 = Inverse(T3); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day2:317": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = i; S2 = 2. T1 = Subtract(S1, S2); T2 = Cube(T1); T3 = Subtract(T2, S2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S2."], "day2:320": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Multiply(S1, S2); T2 = Cube(S1); T3 = Add(S2, T2); T4 = Program [Square \u2192 Conjugate](T3); T5 = Multiply(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S2, S1."], "day2:325": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 1; S2 = 3; S3 = i. T1 = Subtract(S1, S2); T2 = Add(S2, S3); T3 = Program [Square \u2192 Conjugate](T2); T4 = Subtract(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day2:329": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = i; S3 = 3. T1 = Add(S1, S2); T2 = Cube(T1); T3 = Program [Cube \u2192 Inverse](S3); T4 = Divide(T2, T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day2:332": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = 1; S4 = i. T1 = Program [Square \u2192 Inverse](S1); T2 = Divide(T1, S2); T3 = Add(S3, S4); T4 = Divide(T2, T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day2:333": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = i; S3 = 2. T1 = Multiply(S1, S2); T2 = Subtract(S2, S3); T3 = Cube(T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day2:341": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = i; S2 = 3; S3 = 2. T1 = Square(S2); T2 = Multiply(S1, T1); T3 = Cube(S3); T4 = Subtract(T2, T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day2:348": ["For a compact construction, try finishing with Program [Cube \u2192 Inverse]. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Add(S1, S2); T2 = Program [Cube \u2192 Inverse](T1). Deliver D1 \u2190 T2. Use separate sources as named."], "day2:351": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = 2; S3 = i. T1 = Subtract(S2, S3); T2 = Divide(S2, T1); T3 = Add(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S2."], "day2:357": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2; S2 = i; S3 = 3. T1 = Add(S1, S2); T2 = Multiply(S3, S2); T3 = Multiply(S1, T2); T4 = Multiply(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1, S2."], "day2:365": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = i; S3 = 2. T1 = Subtract(S1, S2); T2 = Square(S3); T3 = Add(S2, T2); T4 = Program [Square \u2192 Conjugate](T3); T5 = Subtract(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S2."], "day2:373": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 1; S2 = i; S3 = 3. T1 = Add(S1, S2); T2 = Cube(T1); T3 = Subtract(T2, S3). Deliver D1 \u2190 T3. Use separate sources as named."], "day2:375": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = i; S2 = 3. T1 = Subtract(S1, S2); T2 = Program [Cube \u2192 Real part](T1); T3 = Divide(T2, T1). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: T1."], "day2:377": ["For a compact construction, try finishing with Program [Cube \u2192 Cube]. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Add(S1, S2); T2 = Program [Cube \u2192 Cube](T1). Deliver D1 \u2190 T2. Use separate sources as named."], "day2:381": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = 1; S4 = i. T1 = Add(S1, S2); T2 = Add(S3, S4); T3 = Program [Cube \u2192 Inverse](T2); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day2:382": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = i. T1 = Add(S1, S2); T2 = Square(S1); T3 = Add(S3, T2); T4 = Multiply(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day2:383": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 1; S2 = 2; S3 = i. T1 = Add(S2, S3); T2 = Program [Inverse \u2192 Conjugate](T1); T3 = Add(S1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day2:389": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = i; S2 = 2. T1 = Add(S2, S1); T2 = Program [Square \u2192 Conjugate](T1); T3 = Subtract(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:391": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 3; S2 = i; S3 = 2. T1 = Program [Square \u2192 Inverse](S3); T2 = Add(S2, T1); T3 = Program [Inverse \u2192 Conjugate](T2); T4 = Add(S1, T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day2:396": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = i; S3 = 3. T1 = Subtract(S1, S2); T2 = Cube(S3); T3 = Subtract(T2, S2); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day2:400": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = i; S2 = 3. T1 = Square(S2); T2 = Add(S1, T1); T3 = Program [Cube \u2192 Conjugate \u2192 Imaginary](T2); T4 = Divide(T3, S1). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day2:407": ["For a compact construction, try finishing with Cube. Work backward from the target.", "Sources: S1 = i; S2 = 1. T1 = Subtract(S1, S2); T2 = Cube(T1). Deliver D1 \u2190 T2. Use separate sources as named."], "day2:413": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = 3; S3 = i. T1 = Subtract(S3, S2); T2 = Multiply(S2, T1); T3 = Add(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S2."], "day2:420": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 1; S3 = i. T1 = Program [Square \u2192 Inverse](S1); T2 = Add(S2, S3); T3 = Divide(T1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day2:422": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Add(S1, S2); T2 = Program [Square \u2192 Square \u2192 Inverse](S1); T3 = Divide(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:428": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Add(S1, S2); T2 = Inverse(T1); T3 = Divide(T2, S1). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:429": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 3; S2 = i. T1 = Add(S1, S2); T2 = Program [Square \u2192 Conjugate](T1); T3 = Subtract(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:445": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = i; S2 = 3. T1 = Square(S2); T2 = Multiply(S1, T1); T3 = Subtract(T2, S2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S2."], "day2:446": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = i. T1 = Add(S1, S2); T2 = Program [Square \u2192 Inverse](T1); T3 = Divide(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:452": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = i; S2 = 2; S3 = 3. T1 = Divide(S1, S2); T2 = Subtract(S1, S3); T3 = Divide(T1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:453": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = i; S2 = 3. T1 = Subtract(S1, S2); T2 = Multiply(S2, T1); T3 = Add(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1, S2."], "day2:463": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 3; S2 = 2; S3 = i. T1 = Divide(S1, S2); T2 = Subtract(T1, S3); T3 = Divide(S1, T2). Deliver D1 \u2190 T3. Use Splitters to supply each repeated named stream: S1."], "day2:468": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 1; S2 = i; S3 = 3. T1 = Subtract(S1, S2); T2 = Square(S3); T3 = Subtract(T2, S2); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day2:469": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 1; S2 = i; S3 = 2. T1 = Subtract(S1, S2); T2 = Add(S3, S2); T3 = Program [Square \u2192 Square \u2192 Real part \u2192 Inverse](T2); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day2:470": ["For a compact construction, try finishing with Multiply. Work backward from the target.", "Sources: S1 = 3; S2 = i; S3 = 2. T1 = Add(S1, S2); T2 = Cube(S3); T3 = Add(S2, T2); T4 = Multiply(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day2:476": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 2; S2 = i; S3 = 3. T1 = Divide(S1, S2); T2 = Add(S3, S2); T3 = Program [Cube \u2192 Conjugate](T2); T4 = Divide(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S2."], "day2:479": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = i. T1 = Square(S1); T2 = Add(S1, S2); T3 = Inverse(T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day3:54": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = X; S2 = 2. T1 = Program [Square \u2192 Derivative \u2192 Square](S1); T2 = Program [Derivative \u2192 Square \u2192 Derivative \u2192 Derivative](T1); T3 = Subtract(S2, S1); T4 = Program [Square \u2192 Derivative \u2192 Cube \u2192 Derivative](T3); T5 = Add(T2, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day3:61": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = X; S2 = 2. T1 = Program [Square \u2192 Square](S1); T2 = Program [Square \u2192 Cube](S2); T3 = Subtract(T1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day3:110": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = X; S2 = 2. T1 = Program [Cube \u2192 Derivative \u2192 Derivative \u2192 Square](S1); T2 = Cube(S1); T3 = Program [Derivative \u2192 Square \u2192 Derivative \u2192 Derivative](T2); T4 = Compose(T3, S2); T5 = Add(T1, T4). Deliver D1 \u2190 T5. Use Splitters to supply each repeated named stream: S1."], "day3:149": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = X; S2 = 2; S3 = 3. T1 = Program [Square \u2192 Square](S1); T2 = Cube(S3); T3 = Subtract(S2, T2); T4 = Add(T1, T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day3:229": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 1; S2 = X; S3 = 2. T1 = Square(S2); T2 = Subtract(S1, T1); T3 = Square(T2); T4 = Program [Square \u2192 Cube](S3); T5 = Subtract(T3, T4). Deliver D1 \u2190 T5. Use separate sources as named."], "day3:237": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = X; S2 = 2. T1 = Program [Square \u2192 Square](S1); T2 = Square(S2); T3 = Subtract(T1, T2). Deliver D1 \u2190 T3. Use separate sources as named."], "day3:453": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = X; S2 = 3; S3 = i. T1 = Program [Square \u2192 Square](S1); T2 = Add(S2, S3); T3 = Program [Square \u2192 Square \u2192 Modulus](T2); T4 = Subtract(T1, T3). Deliver D1 \u2190 T4. Use separate sources as named."], "day3:461": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = 1; S2 = X; S3 = 2. T1 = Square(S2); T2 = Add(S1, T1); T3 = Square(T2); T4 = Program [Square \u2192 Square](S3); T5 = Subtract(T3, T4). Deliver D1 \u2190 T5. Use separate sources as named."], "day4:33": ["For a compact construction, try finishing with Square. Work backward from the target.", "Sources: S1 = 1; S2 = E11. T1 = Add(S1, S2); T2 = Square(T1). Deliver D1 \u2190 T2. Use separate sources as named."], "day4:55": ["For a compact construction, try finishing with Subtract. Work backward from the target.", "Sources: S1 = E21; S2 = E12. T1 = Subtract(S1, S2). Deliver D1 \u2190 T1. Use separate sources as named."], "day4:124": ["For a compact construction, try finishing with Cube. Work backward from the target.", "Sources: S1 = 1; S2 = E11. T1 = Add(S1, S2); T2 = Cube(T1). Deliver D1 \u2190 T2. Use separate sources as named."], "day4:131": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 1; S2 = E12; S3 = E21. T1 = Add(S1, S2); T2 = Program [Square \u2192 Square](T1); T3 = Subtract(S1, S3); T4 = Divide(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day4:202": ["For a compact construction, try finishing with Square. Work backward from the target.", "Sources: S1 = 2; S2 = E11. T1 = Add(S1, S2); T2 = Square(T1). Deliver D1 \u2190 T2. Use separate sources as named."], "day4:222": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 1; S2 = E12; S3 = E21. T1 = Add(S1, S2); T2 = Program [Square \u2192 Square \u2192 Square](T1); T3 = Subtract(S1, S3); T4 = Divide(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day4:293": ["For a compact construction, try finishing with Add. Work backward from the target.", "Sources: S1 = 2; S2 = E11. T1 = Add(S1, S2). Deliver D1 \u2190 T1. Use separate sources as named."], "day4:313": ["For a compact construction, try finishing with Divide. Work backward from the target.", "Sources: S1 = 1; S2 = E12; S3 = E21. T1 = Add(S1, S2); T2 = Program [Square \u2192 Square \u2192 Cube](T1); T3 = Subtract(S1, S3); T4 = Divide(T2, T3). Deliver D1 \u2190 T4. Use Splitters to supply each repeated named stream: S1."], "day4:358": ["For a compact construction, try finishing with Square. Work backward from the target.", "Sources: S1 = 2; S2 = E12. T1 = Add(S1, S2); T2 = Square(T1). Deliver D1 \u2190 T2. Use separate sources as named."] };

  // src/hints.ts
  function earnings(tree2, stars2, days) {
    const orders = Math.floor(tree2.total / 5), medals2 = Math.floor(stars2 / 10);
    const unlocks = 2 * tree2.open.slice(1).filter(Boolean).length;
    const worlds = 5 * tree2.totals.filter((n4) => n4 === 32).length;
    return {
      start: 5,
      orders,
      medals: medals2,
      days,
      unlocks,
      worlds,
      total: 5 + orders + medals2 + days + unlocks + worlds
    };
  }
  function balance(earned, owned) {
    return earned - Object.values(owned).reduce((a2, b2) => a2 + b2, 0);
  }
  function buy(earned, owned, slot2, tier) {
    const v5 = /^v5-order-(\d+)$/.exec(slot2);
    const currentOrder = v5 && campaign5.has(Number(v5[1])) && campaign5Key(Number(v5[1])) === slot2;
    const f2 = /^v623-order-(\d+)$/.exec(slot2), foundationOrder = f2 && foundationCampaign.has(Number(f2[1])) && foundationKey(Number(f2[1])) === slot2;
    if (!currentOrder && !foundationOrder && !/^(map\d+|contract\d+|rev\d+|growth-phase-\d+|(?:day|daily)\d{4}-\d{2}-\d{2})$/.test(slot2)) return;
    const mask = owned[slot2] ?? 0;
    if (mask & tier || balance(earned, owned) < tier) return;
    return { ...owned, [slot2]: mask | tier };
  }
  function dailyWins(store, prefix2, keys = Object.keys(store)) {
    const wins = /* @__PURE__ */ new Set();
    for (const key2 of keys) {
      if (!key2.startsWith(prefix2)) continue;
      const slot2 = key2.slice(prefix2.length);
      if (!/^(?:day|daily)\d{4}-\d{2}-\d{2}$/.test(slot2)) continue;
      try {
        const s2 = JSON.parse(store.getItem(key2) ?? "null");
        if (s2?.done || s2?.cleared || s2?.best > 0 || s2?.finishedCost > 0) wins.add("day" + slot2.slice(-10));
      } catch {
      }
    }
    return wins;
  }
  var leads = [
    [
      "Follow the route from the two sources. Where does the stream stop?",
      "Keep the inputs and change how they are combined.",
      "The two sources need not produce different values.",
      "Look at the number immediately below the target.",
      "It costs less to build a nearby multiple than to build this prime directly.",
      "Which input must be larger to obtain a negative difference?",
      "Look for a square whose root can be built with a single operation.",
      "Write the target in binary. What happens when you add one?",
      "Several factors occur twice. Could two branches share a single stream?",
      "The square root is a small prime you have built before.",
      "Look for a repeated prime factor.",
      "Subtract a small source value to reveal a power of three.",
      "The target is just short of a square.",
      "The nearest square lies one unit above the target.",
      "Use repeated doubling. A splitter can supply both sides of a multiplier.",
      "Remove a factor of two before tackling the odd part.",
      "All the prime factors are identical.",
      "Shift the interval by one and look for a multiple of twelve.",
      "The binary representation has only two nonzero digits.",
      "Count the factors of two in the product of the first six positive integers.",
      "Adding one leaves a number whose only prime factors are two and three.",
      "Think of three identical factors just before the last subtraction.",
      "Factor out a negative two. A previous order supplies the remaining factor.",
      "Two familiar perfect cubes add up to this number."
    ],
    [
      "Which input of Divide determines the denominator?",
      "Start with the reciprocal of the target.",
      "Can you split this into two fractions with numerator one?",
      "Both the numerator and the denominator are perfect squares.",
      "Look at the prime exponents above and below the fraction bar.",
      "The sign can be built before the ratio.",
      "Separate the whole number from the fractional part.",
      "Look for two consecutive denominators whose product is six.",
      "The reciprocal has a small integer part.",
      "Remove one eighth. What familiar ratio remains?",
      "The last operation can turn a large integer into a tiny fraction.",
      "How far is the target from unity?",
      "Can a power machine simplify both sides of the fraction at once?",
      "Look for equal exponents in the numerator and denominator.",
      "Remove the integer part and invert. Repeat on the new fraction.",
      "The reciprocal is the average of two small unit fractions.",
      "Try forming a fraction by combining the two numerators and the two denominators separately.",
      "Double the numerator and denominator. Which integer lies halfway between them?",
      "Take the cube root before trying to build either large integer.",
      "Repeated powers reveal a base only slightly larger than one.",
      "Invert the fractional part repeatedly. The same small integer keeps appearing.",
      "Factor the denominator into distinct primes and look for unit fractions.",
      "The gap to one is a negative power of two.",
      "Reduce the exponents until a small ratio and its reciprocal become visible."
    ],
    [
      "The real and imaginary parts can come from independent sources.",
      "Reflection across the real axis reverses one sign.",
      "Look for a Gaussian integer whose square has modulus five.",
      "Find a point on the correct diagonal before extracting its angle.",
      "Dividing by a positive length changes scale without changing direction.",
      "A quarter turn exchanges the coordinates and reverses one sign.",
      "Invert the target on paper. Its coordinates simplify.",
      "The real part of a complex cube can be negative even with two positive coordinates.",
      "Factor the squared modulus into two smaller sums of squares.",
      "Start with equal positive coordinates and preserve the angle.",
      "Reflect a familiar direction across the real axis.",
      "Look for a diagonal below the real axis.",
      "The square of a length is the sum of two squares.",
      "Clear the common denominator and examine the length of the resulting vector.",
      "Write thirteen as a sum of two integer squares.",
      "Which angle becomes a half turn after four repetitions?",
      "The imaginary part of a square contains twice the product of its coordinates.",
      "Look for two successive square roots with small integer coordinates.",
      "A quotient of two numbers of the same length has modulus one.",
      "Invert the target and look for a small Gaussian power.",
      "The signs of the coordinates tell you which quadrant to use.",
      "Move the constant after completing the square.",
      "The squared modulus has only one prime factor.",
      "Clear the denominator with a Gaussian square and look for a perfect cube."
    ],
    [
      "The variable itself is available at the source.",
      "Recognize the middle coefficient of a binomial square.",
      "The leading coefficient suggests differentiation.",
      "Remove the common factor first, then factor the quadratic.",
      "An odd polynomial already has a root at zero.",
      "Look for two roots symmetric about zero.",
      "The discriminant vanishes. Which linear factor repeats?",
      "The coefficients form a row of Pascal\u2019s triangle.",
      "All terms are odd powers. Extract their common factor.",
      "Look for a quadratic whose slope matches this expression.",
      "Think of the expression as a quadratic in the square of the variable.",
      "Translate the variable before applying a cubic.",
      "A zero of both a polynomial and its derivative is repeated.",
      "Divide by the leading coefficient. The binomial coefficients suggest a translation.",
      "Substitute a single variable for every occurrence of X\xB2.",
      "Try small nonnegative integers as roots.",
      "Recognize the polynomial in the cosine triple-angle formula.",
      "The roots are the nonreal cube roots of unity.",
      "The odd powers are consistent with differentiating an even polynomial.",
      "A polynomial with rational coefficients must also vanish at the conjugate root.",
      "The values at consecutive integers count pairs.",
      "The missing fourth-degree term can come from cancellation.",
      "Look for the same quadratic transformation at several scales.",
      "Identify the repeated roots of an antiderivative."
    ],
    [
      "Start with the two positions away from the diagonal.",
      "In a triangular matrix the diagonal alone determines the determinant.",
      "Map one basis vector into the kernel and scale its image.",
      "Try projecting onto a coordinate axis along an oblique direction.",
      "Think about two transformations that slide along different axes.",
      "Where does a quarter turn send the two basis vectors?",
      "The diagonal is already correct in the identity.",
      "Each basis vector must be stretched by its own factor.",
      "Look for a permutation matrix with one extra nonzero entry.",
      "One basis vector stays fixed and the other changes sign.",
      "The two horizontal pairs share a coefficient.",
      "Inverting a shear reverses its direction.",
      "Compose two elementary transformations in the order that changes the top left entry.",
      "The output should replace both coordinates by their average.",
      "The image and kernel of a nonzero square-zero matrix coincide.",
      "What planar rotation gives a half turn when applied twice?",
      "The entries are consecutive Fibonacci numbers.",
      "Interpret the entries as dot products of two short vectors.",
      "Calculate the inverse of the target before building any fractions.",
      "Changing the order of two matrix units moves the nonzero diagonal entry.",
      "The two columns lie on the same line. Find a direction vector.",
      "Recognize an orthogonal matrix with determinant one.",
      "Look for a matrix satisfying the cyclotomic polynomial of degree two.",
      "Look for a small matrix whose powers keep the same ratio between the off-diagonal entries."
    ],
    [
      "The difference between consecutive terms is constant.",
      "Each delivery adds the same even quantity to the previous one.",
      "Shift a simpler arithmetic progression by one unit.",
      "Look at the first differences.",
      "Apply the same nonlinear operation to each counting number.",
      "Successive terms have a constant ratio.",
      "Each new term depends on two earlier terms.",
      "The gaps between consecutive squares form an arithmetic progression.",
      "Look at the ratio between each term and its predecessor.",
      "Take cube roots and inspect the resulting progression.",
      "The first differences form a sequence of perfect squares.",
      "Repeated differences eventually produce a constant stream.",
      "The stream has period two and constant magnitude.",
      "The numerator stays fixed while the denominator doubles.",
      "The next increment is the reciprocal of a counting number.",
      "Fit the first four terms to a second-order linear recurrence.",
      "A difference lowers polynomial degree by one.",
      "Each term rotates its predecessor through a quarter turn.",
      "The complex ratio both stretches and rotates.",
      "The increments repeat after four steps.",
      "Each successive row contains binomial coefficients.",
      "Only the highest power is new at every step.",
      "Look for a matrix whose nilpotent part squares to zero.",
      "The entries satisfy the same recurrence along successive diagonals."
    ],
    [
      "Start with the variable itself and look in the Functions section.",
      "Changing the rate can also be done by multiplying two copies of a function.",
      "Growth and decay at opposite rates have constant product.",
      "One factor vanishes at zero and the other is its own derivative.",
      "The two terms resemble the expansion of a product rule.",
      "Which antiderivative of the exponential vanishes at zero?",
      "The second derivative at zero recovers twice the quadratic Taylor coefficient.",
      "Multiplying an eigenfunction by a scalar preserves its differential equation.",
      "The signs of both occurrences of the variable change together.",
      "This function is unchanged by replacing X with \u2212X.",
      "The even part must cancel.",
      "The linear term suggests a derivative of a quadratic times a decay.",
      "The function vanishes at zero. Its derivative has fewer terms.",
      "Both the function and its first derivative vanish at zero.",
      "Differentiation removes the offset and clears the fraction.",
      "The forcing term already solves the homogeneous equation.",
      "The coefficient of the square and the exponential rate are related.",
      "Read the coefficients as a binomial expansion in a new variable.",
      "Each differentiation of a polynomial times an exponential preserves its exponential factor.",
      "Differentiating eliminates the constant and both denominators.",
      "Divide the unknown by the growing exponential before differentiating.",
      "The initial slope selects the even solution.",
      "A repeated characteristic root adds a second independent solution.",
      "Factor the characteristic polynomial, then use the two initial conditions."
    ]
  ];
  var labLeads = [
    "What remains after removing every complete group of ten?",
    "Every pair contributes an even amount.",
    "The leftover items cannot fill a crate.",
    "Discard the rightmost digit before extracting the next one.",
    "The two blue stations already provide all the operands.",
    "Changing the sign of a difference does not change its square.",
    "The result must lie between zero and Y \u2212 1 even when X is negative.",
    "An incomplete final crate still needs its own space.",
    "The low two bits are the last two digits in base two.",
    "Both depots need different information from the same decimal representation.",
    "An hour is a complete group of sixty minutes.",
    "The two results satisfy X = qY + r with 0 \u2264 r < Y.",
    "Euclid\u2019s algorithm preserves the GCD. Once the second value reaches zero, keep the first one unchanged."
  ];
  var labBuilds = [
    "Build 10 as 3 \xD7 3 + 1. Send X to A and 10 to B of Remainder.",
    "Feed X to A of Remainder and a constant 2 to B.",
    "Use Quotient with X on A and a 3 source on B.",
    "Split a stream of 10s. Divide X by 10 with Quotient, then take the remainder of that result modulo 10.",
    "Feed X and Y to different sides of Add. Route its outlet directly to depot 1.",
    "Subtract Y from X. Feed the difference into a Splitter and connect two outputs to Multiply.",
    "Use Remainder with X on A and Y on B. Swap the inputs if the divisor is negative.",
    "Subtract 1 from X. Send the result to A of Quotient and Y to B. Add 1 to the output.",
    "Split X. Send X mod 2 to depot 1 and (X div 2) mod 2 to depot 2. Use Quotient for div.",
    "Split X and a stream of 10s. Send (X div 10) mod 10 to depot 1 and X mod 10 to depot 2.",
    "Build 60 as (3 \xD7 2) \xD7 (3 \xD7 3 + 1). Split both X and 60. Send the quotient to depot 1 and the remainder to depot 2.",
    "Split both streams. Feed X to A and Y to B of both Quotient and Remainder. Route the quotient to depot 1 and the remainder to depot 2.",
    inputOrders[12].hint
  ];
  var exportLeads = [
    "Look for two independent streams built from powers of small primes.",
    "Separate a power of a rational number from a small unit fraction.",
    "Look for a Gaussian integer and a reflected copy that corrects one of its powers.",
    "A translation explains the high-degree coefficients. Correct the linear term last.",
    "Try taking a matrix root before decomposing the result into elementary transformations."
  ];
  var symbols2 = { add: "+", sub: "\u2212", mul: "\xD7", div: "\xF7", comp: "\u2218" };
  var names = {
    sum: "Running sum",
    prod: "Running product",
    rec: "Recurrence",
    mat: "Assemble"
  };
  function construction(recipe) {
    const stack = [];
    for (const token of recipe.split(" ")) {
      const info = catalog[token];
      if (!info && token !== "prod") {
        stack.push(token);
        continue;
      }
      const binary = info?.[2] === 2;
      const args = stack.splice(-1 - Number(binary));
      const symbol = symbols2[token];
      const label2 = names[token] ?? info?.[0];
      stack.push(symbol ? "(" + args.join(" " + symbol + " ") + ")" : label2 + "(" + args.join(", ") + ")");
    }
    const route2 = stack[0];
    return route2.startsWith("(") ? route2.slice(1, -1) : route2;
  }
  var freightLeads = [
    "Each shipment has a unique ID. Two copies of the same ID cannot satisfy two customers.",
    "A press can finish only 30 pieces per window. Compare that capacity with the total demand.",
    "Write out the first six shipment indices. What repeats every two arrivals?",
    "There are only 15 free slots per window after premium cargo. An equal split would waste premium slots.",
    "A fixed split of the reserve will be wrong as soon as the two premium rates swap.",
    "The scarce resource is a free processing slot. Decide who deserves it before starting the work.",
    "The primary customer sets the pace. Its ability to accept the next shipment is a useful signal.",
    "Calculate the freight left after each customer in each regime. The remaining fraction changes.",
    "The press can accept 20 items per window before the upgrade and 30 afterwards. No single fixed ratio fits both.",
    "Look for two free tiles on the same row or column on opposite sides of the protected strip.",
    "Trace one crate from its source. Count transfers along the shortest surface path before considering throughput.",
    "Identify which decisions depend on cargo origin, which depend on capacity and which always use equal shares."
  ];
  function hintsFor(m3) {
    if (m3.logistics?.workshop !== void 0) return [
      ["Look for a common factor of both ordered values.", "Compare the arrival cadence of S1 with one square processor\u2019s maximum throughput.", "Premium freight must never wait behind reserve freight; compare the two arrival schedules."][m3.logistics.workshop],
      m3.hint
    ];
    if (m3.logistics?.revision) return [freightLeads[m3.logistics.index] ?? m3.logistics.brief, m3.hint];
    if (m3.logistics) return [[
      "Original crates must be divided, not copied. Work backward from each customer\u2019s quota.",
      "The preferred cargo must win arbitration when both inputs are ready.",
      "A saturated customer must not stall the remaining freight.",
      "Protected surface tiles cannot carry belts; consider an aligned underground path."
    ][Math.floor(m3.logistics.index / (m3.logistics.revision ? 3 : 8))], m3.hint];
    if (m3.optimizationKey && optimizedHints[m3.optimizationKey]) return optimizedHints[m3.optimizationKey];
    if (m3.cycle && m3.lead && !m3.recipe) return [m3.lead, m3.hint];
    if (m3.lead && m3.recipe) {
      const route2 = m3.otherRecipe ? "Feed two sides of the depot. A = " + construction(m3.recipe) + ". B = " + construction(m3.otherRecipe) + "." : "One construction is " + construction(m3.recipe) + ".";
      return [m3.lead, route2];
    }
    if (m3.task) {
      if (m3.task.lead) return [m3.task.lead, m3.task.hint];
      const j = inputOrders.findIndex((order3) => order3.task === m3.task);
      return [labLeads[j], labBuilds[j]];
    }
    if (m3.name === "Daily challenge") {
      return [
        [
          "Subtract seven and factor the remaining integer.",
          "Before reducing the fraction, look for a numerator just above a square.",
          "Make the real and imaginary parts on separate lines.",
          "Look for two linear factors with positive integer constants.",
          "The determinant is one. Try composing an upper shear with a lower shear."
        ][m3.d],
        m3.hint
      ];
    }
    if (m3.name.startsWith("Export ")) {
      const j = Number(m3.name.slice(7)) - 1;
      const extra = [
        "Add the two powers.",
        "Subtract the power of 2 from the power of 3.",
        "Multiply the powers, then subtract 1.",
        "Multiply the power of 2 by 5 before adding.",
        "Add the powers, then multiply by 5.",
        "Multiply the two powers and 10 together, then add 1."
      ];
      return [
        exportLeads[m3.d],
        m3.hint + (m3.d === 0 ? " " + extra[j] : m3.d === 1 ? " Use the reciprocal of the base denominator." : m3.d === 3 ? " The linear multiplier is " + [5, 8, 7, 11, 10, 13][j] + "." : "")
      ];
    }
    const i2 = baseOrders.indexOf(m3);
    const basic = leads[m3.d][i2 % 32];
    if (i2 === 99)
      return [
        basic,
        "Build U = 2X + 2. Split U and add X to one copy. Multiply the two streams to get U(U + X)."
      ];
    if (i2 === 100) return [basic, "Cube X and subtract a separate X. The roots are \u22121, 0 and 1."];
    if (i2 === 65) return [basic, "Multiply 2 by i, then subtract that result from 3. Put 3 on A."];
    if (!m3.recipe) return [basic, m3.hint];
    const note = m3.recipe.includes("prod") ? " Set Accumulator to Product for running products." : m3.recipe.includes("sum") ? " Use Accumulator in Sum mode." : m3.recipe.includes("rec") ? " Set the recurrence inputs in the order shown." : m3.recipe.includes("comp") ? " Connect the outer function to A of Compose." : "";
    return [basic, "Build from the inside out.\n" + construction(m3.recipe) + note];
  }

  // src/notation.ts
  function entry2([n4, d]) {
    const sign3 = n4 < 0n ? "\u2212" : "";
    const mag = String(n4 < 0n ? -n4 : n4);
    const number = d === 1n ? mag : '<span class="ratio"><span>' + mag + "</span><span>" + d + "</span></span>";
    return '<span class="coefficient">' + sign3 + number + "</span>";
  }
  function arrayFrame(content, label2) {
    const paren = '<svg aria-hidden="true" viewBox="0 0 10 54" preserveAspectRatio="none"><path fill="currentColor" d="M10 0C3 5 0 15 0 27S3 49 10 54V52C5.4 47.6 3.2 39 3.2 27S5.4 6.4 10 2Z"/></svg>';
    return '<span class="math-array"' + (label2 ? ' role="img" aria-label="' + label2 + '"' : "") + ">" + paren + '<span class="array-body">' + content + "</span>" + paren + "</span>";
  }
  function notation(v2, expand4 = false) {
    if (v2.k !== "m" && v2.k !== "row") return str(v2);
    const rows = v2.k === "m" ? 2 : 1;
    const cells = v2.v.map(([n4, d]) => String(n4) + (d === 1n ? "" : "/" + d));
    const description = (rows === 2 ? "Matrix. Row one, " : "Row vector, ") + cells.slice(0, 2).join(", ") + (rows === 2 ? ". Row two, " + cells.slice(2).join(", ") : "");
    const content = arrayFrame(v2.v.map(entry2).join(""), description);
    if (!expand4) return content;
    return '<button class="view-array" data-a="magnify" title="Enlarge" aria-label="Enlarge ' + description + '">' + content + "</button>";
  }
  function plot(f2) {
    if (f2?.k !== "f") return "";
    const points4 = samples(f2, 160);
    const low = Math.min(0, ...points4), high = Math.max(0, ...points4);
    if (!Number.isFinite(high - low) || high === low) return "";
    const y2 = (v2) => 8 + 83 * (high - v2) / (high - low);
    const ticks = [0, 1, 2, 3, 4].map((i2) => '<path d="M' + (54 + 57 * i2) + " 8v83 M54 " + (8 + 20.75 * i2) + 'h228"/>').join("");
    const curve = points4.map((v2, i2) => (54 + i2 * 228 / 160).toFixed(2) + "," + y2(v2).toFixed(2)).join(" ");
    return '<svg class="curve" role="img" aria-label="Function on minus one to one" viewBox="0 0 296 112"><g stroke="#d3ddd7">' + ticks + '</g><path stroke="#76898b" d="M168 8v83M54 ' + y2(0) + 'h228"/><polyline points="' + curve + '" stroke="#108275" stroke-width="2.4" fill="none"/><circle cx="168" cy="' + y2(points4[80]) + '" r="3" fill="#db5c21"/><g fill="#364b4b" text-anchor="end"><text x="49" y="13">' + Number(high.toPrecision(3)) + '</text><text x="49" y="94">' + Number(low.toPrecision(3)) + '</text></g><g text-anchor="middle" fill="#364b4b"><text x="54" y="107">\u22121</text><text x="168" y="107">0</text><text x="282" y="107">1</text></g></svg>';
  }

  // src/spatial.ts
  var SpatialIndex = class {
    constructor(values, size2 = 16) {
      this.size = size2;
      for (const v2 of values) {
        const k = this.key(Math.floor(v2.x / size2), Math.floor(v2.y / size2));
        let b2 = this.buckets.get(k);
        if (!b2) this.buckets.set(k, b2 = []);
        b2.push(v2);
        this.all.push(v2);
      }
    }
    buckets = /* @__PURE__ */ new Map();
    all = [];
    key(x2, y2) {
      return x2 + "," + y2;
    }
    query(x0, x1, y0, y1) {
      const a2 = Math.floor(x0 / this.size), b2 = Math.floor(x1 / this.size), c6 = Math.floor(y0 / this.size), d = Math.floor(y1 / this.size);
      const inside = (v2) => v2.x >= x0 && v2.x <= x1 && v2.y >= y0 && v2.y <= y1;
      if ((b2 - a2 + 1) * (d - c6 + 1) > this.buckets.size * 2) return this.all.filter(inside);
      const out = [];
      for (let x2 = a2; x2 <= b2; x2++) for (let y2 = c6; y2 <= d; y2++) for (const v2 of this.buckets.get(this.key(x2, y2)) ?? []) if (inside(v2)) out.push(v2);
      return out;
    }
  };

  // src/art.ts
  var ink = "#233139";
  var white = "#fffcf0";
  var c5;
  function rect(x2, y2, w2, h2, r3, color, l = 0, stroke2 = ink) {
    c5.beginPath();
    c5.roundRect(x2, y2, w2, h2, r3);
    c5.fillStyle = color;
    c5.fill();
    if (l) {
      c5.lineWidth = l;
      c5.strokeStyle = stroke2;
      c5.stroke();
    }
  }
  function path(p4, color, l = 0) {
    c5.beginPath();
    c5.moveTo(p4[0], p4[1]);
    for (let j = 2; j < p4.length; j += 2) c5.lineTo(p4[j], p4[j + 1]);
    if (l) {
      c5.lineWidth = l;
      c5.strokeStyle = color;
      c5.stroke();
    } else {
      c5.closePath();
      c5.fillStyle = color;
      c5.fill();
    }
  }
  function label(t3, x2, y2, s2, color, w2 = 100, font = "Space") {
    c5.font = "700 " + s2 + "px " + font + ", sans-serif";
    c5.textAlign = "center";
    c5.textBaseline = "middle";
    c5.fillStyle = color;
    c5.fillText(t3, x2, y2, w2);
  }
  function bolt(x2, y2) {
    rect(x2 - 3.1, y2 - 3.1, 6.2, 6.2, 3, "#59666a", 1.3);
    rect(x2 - 1.6, y2 - 2, 3.2, 3, 1.5, "#c6d1c9");
  }
  function stripes(y2, w2) {
    rect(-w2 / 2, y2, w2, 8, 2, ink);
    for (let i2 = -w2 / 2; i2 < w2 / 2 - 9; i2 += 12) path([i2, y2 + 8, i2 + 5, y2, i2 + 11, y2, i2 + 6, y2 + 8], "#ffca47");
  }
  function crate(x2, y2, s2, col) {
    c5.save();
    c5.translate(x2, y2);
    c5.scale(s2, s2);
    path([-18, -10, 0, -20, 18, -10, 18, 10, 0, 20, -18, 10, -18, -10, 0, 0, 18, -10], col, 3.5);
    path([0, 0, 0, 20], col, 3.5);
    path([-9, -15, 9, -5, 9, 2], col, 3.5);
    c5.restore();
  }
  var colors = [
    ["#ff9748", "#ce5d2f", "#ffca73"],
    ["#8dbbf7", "#537eae", "#c6e7ff"],
    ["#b59bf6", "#7661a4", "#dccaff"],
    ["#efa1b4", "#b05978", "#ffcdde"],
    ["#73d3ba", "#358b83", "#b0f3db"],
    ["#92cfef", "#467699", "#cfedff"],
    ["#ffb37a", "#a45636", "#ffebaa"]
  ];
  function block(n4, hot = false, error = false) {
    const { id: id2, dir: dir2 } = n4;
    if (id2 === "cross") {
      c5.save();
      c5.rotate(dir2 * Math.PI / 2);
      for (let i2 = 0; i2 < 2; i2++) {
        rect(-50, -24, 100, 48, 3, ink);
        rect(-50, -20, 100, 40, 2, i2 ? "#387277" : "#45565f");
        for (const sign3 of [-1, 1]) {
          rect(-45, sign3 * 17 - 2, 90, 4, 0, i2 ? "#7ce4d9" : "#ffce77");
          const x2 = sign3 * 35;
          path([x2 - 5, -8, x2 + 3, 0, x2 - 5, 8], white, 4);
        }
        c5.rotate(Math.PI / 2);
      }
      c5.restore();
      return;
    }
    const hub2 = id2 === "hub", src = id2 === "src" || id2 === "feed", logic = ["filter", "sum", "split", ...controlIds].includes(id2);
    const [base2, dark, hi] = hub2 ? ["#ffc63d", "#d28228", "#ffea84"] : id2 === "feed" ? ["#5cc3ff", "#306694", "#bbeaff"] : src ? ["#59c9ad", "#26857c", "#aeefd4"] : id2 === "constant" || id2 === "dual" || id2 === "multiplexer" || id2 === "pipeline" ? ["#bf9ce2", "#72509e", "#f2dcff"] : ["distributor", "priorityMerger", "overflow", "tunnelIn", "tunnelOut"].includes(id2) ? ["#a8b8dc", "#556c9d", "#e3eaff"] : logic ? ["#90acbc", "#607383", "#dce9ea"] : colors[catalog[id2][3]];
    c5.save();
    if (hub2) c5.scale(1.13, 1.13);
    rect(-42, -33, 90, 84, 12, "#23303436");
    rect(-44, -36, 88, 82, 10, "#505d63", 4);
    rect(-43, -40, 86, 79, 9, dark, 3.5);
    rect(-43, -45, 86, 77, 9, base2, 3.5);
    rect(-39, -41, 78, 9, 5, hi);
    rect(-39, -34, 78, 5, 0, base2);
    for (let i2 of [-1, 1]) {
      rect(i2 * 30 - 7, 35, 14, 7, 1, ink);
      bolt(i2 * 35, -36);
      bolt(i2 * 35, 24);
    }
    if (hub2) {
      stripes(-40, 58);
      stripes(20, 58);
      const wide = n4.lane !== void 0 && n4.lane >= 9;
      const width = wide ? 76 : 62;
      rect(-width / 2, -28, width, 45, 6, "#293b43", 3);
      if (n4.lane !== void 0) label("D" + (n4.lane + 1), 0, -5, 34, white, width - 10, "Mono");
      else crate(0, -6, 0.88, "#fff6d5");
    } else {
      rect(-26, -40, 52, 7, 3, dark);
      for (let i2 = -19; i2 <= 19; i2 += 7) rect(i2, -39, 4, 5, 1.5, ink);
      rect(-30, -28, 60, 46, 6, dark, 2.4);
      rect(-29, -30, 58, 45, 6, src ? "#213f41" : white, 3);
      if (src) {
        rect(-25, -26, 50, 5, 2, "#172e34");
        label(
          n4.res?.replace("E11", "E\u2081\u2081").replace("E12", "E\u2081\u2082").replace("E21", "E\u2082\u2081").replace("E22", "E\u2082\u2082") || "2",
          0,
          -5,
          36,
          "#efffec",
          49,
          "Mono"
        );
      } else {
        const t3 = id2 === "sum" && n4.mode ? "\u03A0" : id2 === "compare" ? comparisons[n4.mode ?? 0] : catalog[id2][1];
        if (["split", "merger", "switch", "distributor", "priorityMerger", "overflow"].includes(id2)) {
          c5.save();
          c5.translate(0, -7);
          c5.rotate(dir2 * Math.PI / 2);
          if (id2 === "merger" || id2 === "priorityMerger") c5.rotate(Math.PI);
          path([-16, 0, 16, 0], ink, 4);
          if (id2 !== "switch" && id2 !== "overflow") path([-6, 0, 5, -11, 14, -11], ink, 4);
          path([-6, 0, 5, 11, 14, 11], ink, 4);
          if (id2 === "switch") path([-6, -13, -6, -5], "#208675", 4);
          if (id2 === "distributor") {
            label("1", -8, -10, 12, "#405b9f", 15);
            label("2", -8, 11, 12, "#405b9f", 15);
          }
          if (id2 === "priorityMerger" || id2 === "overflow") path([-10, 0, 13, 0], "#4168a1", 5);
          c5.restore();
        } else if (id2 === "multiplexer") {
          c5.save();
          c5.translate(0, -7);
          c5.rotate(dir2 * Math.PI / 2);
          path([-18, 0, 1, 0, 16, 0], ink, 3);
          path([0, -19, 0, -8, 8, 0], ink, 3);
          path([0, 18, 0, 9], "#72509e", 3);
          label("A", 9, -13, 13, "#72509e", 15);
          label("B", -13, -9, 13, "#72509e", 15);
          label("C", -10, 13, 13, "#72509e", 15);
          c5.restore();
        } else if (id2 === "dual") {
          const marks = dualModes[n4.mode ?? 0]?.marks ?? dualModes[0].marks;
          c5.save();
          c5.translate(0, -7);
          c5.rotate(dir2 * Math.PI / 2);
          path([-17, -7, 4, -7, 15, -7], ink, 3);
          path([4, -7, 4, 13], ink, 3);
          label(marks[0], 14, -16, 16, "#72509e", 19);
          label(marks[1], -7, 12, 16, "#72509e", 19);
          c5.restore();
        } else if (id2 === "pipeline") {
          const mark = pipelineModes[n4.mode ?? 0]?.mark ?? "\xB2";
          rect(-24, -22, 22, 32, 4, "#e4d7f4", 2);
          rect(2, -22, 22, 32, 4, "#e4d7f4", 2);
          label(mark, -13, -6, 19, ink, 20);
          label(mark, 13, -6, 19, ink, 20);
        } else if (id2 === "constant") {
          const mark = constantModes[n4.mode ?? 0]?.mark ?? "+", value = (n4.res ?? constantDefault).replace(/^E([12])([12])$/, (_, a2, b2) => "E" + (a2 === "1" ? "\u2081" : "\u2082") + (b2 === "1" ? "\u2081" : "\u2082"));
          label(n4.flip ? value + mark + "x" : "x" + mark + value, 0, -6, 26, ink, 49, "Mono");
        } else if (["add", "mul", "sub"].includes(id2)) {
          c5.save();
          c5.translate(0, -7);
          if (id2 === "mul") c5.rotate(Math.PI / 4);
          rect(-15, -3.6, 30, 7.2, 2, ink);
          if (id2 !== "sub") rect(-3.6, -15, 7.2, 30, 2, ink);
          c5.restore();
        } else label(t3, 0, -6, t3.length > 1 ? 26 : 34, ink, 49);
      }
      rect(-24, 20, 48, 8, 3, ink);
      for (let j = 0; j < 4; j++)
        rect(-21 + j * 11, 22, 9, 4, 1, error ? "#ff5443" : hot || j < 3 ? "#a1f789" : "#657a74");
    }
    if (!hub2) {
      c5.rotate(dir2 * Math.PI / 2);
      rect(37, -16, 13, 32, 3, "#697980", 2.8);
      path([40, -9, 48, 0, 40, 9], white);
      if (id2 === "switch" || id2 === "overflow" || id2 === "dual") {
        c5.rotate(Math.PI / 2);
        rect(37, -16, 13, 32, 3, "#697980", 2.8);
        path([40, -9, 48, 0, 40, 9], white);
      }
    }
    c5.restore();
  }
  function belt(n4, ports, phase2) {
    const inlet = beltInlet(n4);
    const sides2 = [n4.dir, ...inlet !== void 0 ? [inlet] : ports.length ? ports : [(n4.dir + 2) % 4]];
    c5.save();
    rect(-33, -29, 66, 68, 14, "#27353e33");
    for (const [w2, col] of [
      [66, ink],
      [59, "#a4b0ae"],
      [49, ink],
      [43, "#505b60"]
    ]) {
      rect(-w2 / 2, -w2 / 2, w2, w2, 14, col);
      for (const d of sides2) {
        c5.save();
        c5.rotate(d * Math.PI / 2);
        rect(0, -w2 / 2, 50.4, w2, 0, col);
        c5.restore();
      }
    }
    for (const d of sides2) {
      c5.save();
      c5.rotate(d * Math.PI / 2);
      for (let i2 = 14 + (d === n4.dir ? phase2 : 1 - phase2) * 16; i2 < 51; i2 += 16) {
        rect(i2 - 2, -20, 4, 40, 1, "#344249");
        rect(i2 + 2, -20, 1.5, 40, 1, "#718084");
      }
      for (const s2 of [-1, 1]) {
        rect(24, 27 * s2 - 2.6, 19, 5.2, 1.5, ink);
        rect(25, 27 * s2 - 1.8, 16, 3.6, 1, "#f8bc47");
      }
      c5.restore();
    }
    c5.rotate(n4.dir * Math.PI / 2);
    path([-5, -12, 6, 0, -5, 12], "#2d383d", 9);
    path([-5, -12, 6, 0, -5, 12], inlet === void 0 ? "#c4ceca" : "#79f5d2", 5);
    c5.restore();
  }
  function icon(id2, res2 = "2", dir2 = 0) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 120;
    c5 = canvas.getContext("2d");
    c5.translate(60, 60);
    c5.lineJoin = "round";
    c5.lineCap = "round";
    const n4 = { id: id2, x: 0, y: 0, dir: dir2, res: res2 };
    if (id2 === "belt") belt(n4, [], 0);
    else block(n4);
    return canvas.toDataURL();
  }
  function arrayChip(v2, x2, y2, zoom2) {
    const rows = v2.k === "m" ? 2 : 1;
    const fraction = v2.v.some(([, d]) => d !== 1n);
    const cells = v2.v.map(([n4, d]) => [String(n4).replace("-", "\u2212"), String(d)]);
    const digits2 = Math.max(...cells.flat().map((n4) => n4.length));
    const size2 = Math.min(fraction ? 13 : 19, 34 / digits2);
    const full = size2 * zoom2 >= 8 && size2 >= 10;
    const rowHeight = full ? fraction ? 29 : 21 : 14;
    const column = full ? Math.max(20, Math.ceil(digits2 * size2 * 0.62) + 5) : 14;
    const w2 = 2 * column + 25, h2 = rows * rowHeight + 10;
    c5.save();
    c5.translate(x2, y2 - 4);
    rect(-w2 / 2, -h2 / 2 + 6, w2, h2, 7, "#16222665");
    rect(-w2 / 2, -h2 / 2 + 3, w2, h2, 7, "#77ad9d", 2.4);
    rect(-w2 / 2, -h2 / 2, w2, h2, 7, "#e1fff1", 2.4);
    for (const sign3 of [-1, 1]) {
      c5.beginPath();
      c5.moveTo(sign3 * (column + 2), -h2 / 2 + 5);
      c5.bezierCurveTo(sign3 * (column + 9), -h2 / 4, sign3 * (column + 9), h2 / 4, sign3 * (column + 2), h2 / 2 - 5);
      c5.strokeStyle = "#205950";
      c5.lineWidth = 2.2;
      c5.stroke();
    }
    cells.forEach(([a2, b2], i2) => {
      const px = (i2 % 2 - 0.5) * column, py = (Math.floor(i2 / 2) - (rows - 1) / 2) * rowHeight;
      if (!full) rect(px - 3.8, py - 3.8, 7.6, 7.6, 1.3, ink);
      else if (b2 === "1") label(a2, px, py + 0.5, size2, ink, column - 2, "Mono");
      else {
        const width = Math.max(a2.length, b2.length) * size2 * 0.32 + 1;
        path([px - width, py, px + width, py], ink, 1.3);
        label(a2, px, py - 6.7, size2, ink, column - 2, "Mono");
        label(b2, px, py + 7, size2, ink, column - 2, "Mono");
      }
    });
    c5.restore();
  }
  function chip(v2, x2, y2, zoom2) {
    if (v2.k === "m" || v2.k === "row") return arrayChip(v2, x2, y2, zoom2);
    const t3 = str(v2), w2 = t3.length <= 1 ? 38 : t3.length === 2 ? 47 : 66;
    rect(x2 - w2 / 2, y2 - 14, w2, 36, 7, "#16222680");
    rect(x2 - w2 / 2, y2 - 20, w2, 37, 7, "#c2bb9d", 2.5);
    rect(x2 - w2 / 2, y2 - 22, w2, 34, 6, "#fff7de", 2.5);
    label(
      t3.length > 6 ? { f: "\u0192", m: "M", p: "P", c: "z", n: "Q", row: "Row", angle: "\u03B8", rad: "z", sqrt: "\u221A" }[v2.k] : t3,
      x2,
      y2 - 4,
      t3.length < 4 ? 24 : 19,
      ink,
      w2 - 5,
      "Mono"
    );
  }
  var spatial = /* @__PURE__ */ new WeakMap();
  var motionIndexes = /* @__PURE__ */ new WeakMap();
  var sprites = /* @__PURE__ */ new Map();
  function clearArtCaches() {
    sprites.clear();
  }
  function sprite(key2, draw) {
    let image = sprites.get(key2);
    if (image) {
      sprites.delete(key2);
      sprites.set(key2, image);
    } else {
      image = document.createElement("canvas");
      image.width = image.height = 160;
      const prev = c5;
      c5 = image.getContext("2d");
      try {
        c5.scale(160 / 120, 160 / 120);
        c5.translate(60, 60);
        c5.lineJoin = "round";
        c5.lineCap = "round";
        draw();
      } finally {
        c5 = prev;
      }
      sprites.set(key2, image);
      if (sprites.size > 192) sprites.delete(sprites.keys().next().value);
    }
    c5.drawImage(image, -60, -60, 120, 120);
  }
  function visibleNodes(f2, x0, x1, y0, y1) {
    let index = spatial.get(f2);
    if (!index) {
      index = new SpatialIndex(f2.nodes.values());
      spatial.set(f2, index);
    }
    return index.query(x0, x1, y0, y1);
  }
  function visibleMoves(f2, x0, x1, y0, y1) {
    if (f2.moves.length < 500) return f2.moves.filter((m3) => m3.x >= x0 && m3.x <= x1 && m3.y >= y0 && m3.y <= y1);
    let entry3 = motionIndexes.get(f2);
    if (entry3?.moves !== f2.moves) {
      entry3 = { moves: f2.moves, index: new SpatialIndex(f2.moves) };
      motionIndexes.set(f2, entry3);
    }
    return entry3.index.query(x0, x1, y0, y1);
  }
  function paint(ctx2, W3, H3, cam2, f2, t3, hover2, gap3, showLabels, quality = "auto") {
    c5 = ctx2;
    c5.lineJoin = "round";
    c5.lineCap = "round";
    const { x: cx, y: cy, s: s2 } = cam2;
    c5.fillStyle = "#e7e9e1";
    c5.fillRect(0, 0, W3, H3);
    c5.save();
    c5.translate(cx, cy);
    c5.scale(s2 / 100, s2 / 100);
    const x0 = Math.floor(-cx / s2) - 1, x1 = x0 + Math.ceil(W3 / s2) + 3, y0 = Math.floor(-cy / s2) - 1, y1 = y0 + Math.ceil(H3 / s2) + 3;
    const stride = s2 < 20 ? 5 * Math.ceil(8 / s2) : 1;
    if (stride > 1) {
      c5.beginPath();
      for (let x2 = Math.floor(x0 / stride) * stride; x2 <= x1; x2 += stride) {
        c5.moveTo(x2 * 100 - 50, y0 * 100 - 50);
        c5.lineTo(x2 * 100 - 50, y1 * 100 + 50);
      }
      for (let y2 = Math.floor(y0 / stride) * stride; y2 <= y1; y2 += stride) {
        c5.moveTo(x0 * 100 - 50, y2 * 100 - 50);
        c5.lineTo(x1 * 100 + 50, y2 * 100 - 50);
      }
      c5.strokeStyle = "#cbd0c8";
      c5.lineWidth = 5;
      c5.stroke();
    } else for (let x2 = Math.floor(x0 / stride) * stride; x2 <= x1; x2 += stride)
      for (let y2 = Math.floor(y0 / stride) * stride; y2 <= y1; y2 += stride) {
        const h2 = Math.abs(Math.sin(39 * x2 + 97 * y2) * 75237) % 1, a2 = 100 * x2 - 50, b2 = 100 * y2 - 50;
        if (stride > 1) {
          path([a2, b2 + 100 * stride, a2, b2, a2 + 100 * stride, b2], "#cbd0c8", 5);
          continue;
        }
        if (h2 < 0.24) rect(a2, b2, 100, 100, 0, "#ffffff25");
        else if (h2 > 0.84) rect(a2, b2, 100, 100, 0, "#57665706");
        path([a2, b2 + 100, a2, b2, a2 + 100, b2], "#cbd0c8", 1.2);
        if (s2 > 42) {
          path([a2 - 4, b2, a2 + 4, b2], "#aab5ac", 1.8);
          path([a2, b2 - 4, a2, b2 + 4], "#aab5ac", 1.8);
          if (h2 > 0.925)
            for (let j = 0; j < 3; j++) rect(a2 + 18 + j * 10, b2 + 28 - 6 * (j % 2), 4, 4, 2, "#c1c9be");
        }
      }
    const site = f2.mission.logistics;
    if (site?.bounds) {
      const [a2, b2, d, e] = site.bounds, fill = (x2, y2, w2, h2) => {
        if (w2 > 0 && h2 > 0) c5.fillRect(x2 * 100 - 50, y2 * 100 - 50, w2 * 100, h2 * 100);
      };
      c5.fillStyle = "#74827d44";
      fill(x0, y0, Math.max(0, a2 - x0), y1 - y0 + 1);
      fill(d + 1, y0, Math.max(0, x1 - d), y1 - y0 + 1);
      fill(Math.max(a2, x0), y0, Math.max(0, Math.min(d, x1) - Math.max(a2, x0) + 1), Math.max(0, b2 - y0));
      fill(Math.max(a2, x0), e + 1, Math.max(0, Math.min(d, x1) - Math.max(a2, x0) + 1), Math.max(0, y1 - e));
      c5.strokeStyle = "#6e8580";
      c5.lineWidth = 4;
      c5.strokeRect(a2 * 100 - 50, b2 * 100 - 50, (d - a2 + 1) * 100, (e - b2 + 1) * 100);
      for (const [x2, y2, z5, w2] of site.walls ?? []) {
        c5.fillStyle = "#c2a27d";
        fill(x2, y2, z5 - x2 + 1, w2 - y2 + 1);
        c5.save();
        c5.beginPath();
        c5.rect(x2 * 100 - 50, y2 * 100 - 50, (z5 - x2 + 1) * 100, (w2 - y2 + 1) * 100);
        c5.clip();
        c5.strokeStyle = "#92795e";
        c5.lineWidth = 5;
        for (let k = x2 - w2; k <= z5 - y2 + 1; k++) for (let j = y2; j <= w2; j++) path([(k + j) * 100 - 50, j * 100 - 50, (k + j + 1) * 100 - 50, (j + 1) * 100 - 50], "#92795e", 4);
        c5.restore();
        c5.strokeStyle = "#84684c";
        c5.lineWidth = 4;
        c5.strokeRect(x2 * 100 - 50, y2 * 100 - 50, (z5 - x2 + 1) * 100, (w2 - y2 + 1) * 100);
      }
    }
    for (let x2 of [-7, 6])
      for (let y2 of [-3, 3]) {
        c5.save();
        c5.translate(x2 * 100, y2 * 100);
        for (let j = 0; j < 5; j++)
          path([j * 18, 0, j * 18 + 12, -20, j * 18 + 20, -20, j * 18 + 8, 0], "#c5cabb");
        c5.restore();
      }
    if (!f2.batch)
      for (let x2 of [430, 570])
        for (let y2 of [-70, 70]) {
          const i2 = x2 === 430 ? 1 : -1, j = y2 > 0 ? -1 : 1;
          path([x2 + i2 * 23, y2, x2, y2, x2, y2 + j * 23], "#a5aca1", 5);
        }
    if (gap3) {
      rect(153, -46, 94, 92, 9, "#ffb87966");
      c5.setLineDash([9, 7]);
      rect(153, -46, 94, 92, 9, "transparent", 3.5, "#ee6b26");
      c5.setLineDash([]);
      path([186, 0, 214, 0], "#e9722d", 5);
      path([200, -14, 200, 14], "#e9722d", 5);
    }
    const here = (n4, fn) => {
      c5.save();
      c5.translate(n4.x * 100, n4.y * 100);
      fn();
      c5.restore();
    };
    const nodes = visibleNodes(f2, x0, x1, y0, y1);
    function marker(n4) {
      if (n4.id !== "hub" || n4.lane === void 0) return;
      here(n4, () => {
        c5.scale(100 / s2, 100 / s2);
        const width = n4.lane >= 9 ? 30 : 24;
        rect(-width / 2, -9, width, 18, 4, ink, 2, "#ffc63d");
        label("D" + (n4.lane + 1), 0, 0, 12, white, width - 3, "Mono");
      });
    }
    if (s2 < 14 || quality === "economy" && s2 < 26 || quality === "auto" && s2 < 24 && nodes.length > 600) {
      for (const n4 of nodes) {
        c5.fillStyle = n4.err ? "#be4927" : n4.id === "belt" ? "#798385" : n4.id === "feed" ? "#297eb4" : n4.id === "src" ? "#158068" : n4.id === "hub" ? "#d68215" : "#38414b";
        c5.fillRect(n4.x * 100 - 48, n4.y * 100 - 48, 96, 96);
      }
      const shown = [];
      for (const n4 of nodes.filter((n5) => n5.id === "hub" && n5.lane !== void 0).sort((a2, b2) => a2.lane - b2.lane))
        if (shown.every((other) => Math.abs(other.x - n4.x) * s2 >= 32 || Math.abs(other.y - n4.y) * s2 >= 21)) {
          marker(n4);
          shown.push(n4);
        }
      c5.restore();
      return;
    }
    const raster = s2 <= 100 && quality !== "full";
    const frame = Math.floor(t3 * 6.25 % 1 * 8);
    for (const n4 of nodes) if (n4.id === "belt") here(n4, () => {
      if (raster) sprite("belt/" + n4.dir + "/" + (n4.mode ?? 0) + "/" + n4.inlets.join(",") + "/" + frame, () => belt(n4, n4.inlets, frame / 8));
      else belt(n4, n4.inlets, t3 * 6.25 % 1);
    });
    for (const m3 of visibleMoves(f2, x0 - 1, x1 + 1, y0 - 1, y1 + 1))
      chip(m3.v, (m3.x + dx[m3.d] * t3) * 100, (m3.y + dy[m3.d] * t3) * 100, s2 / 100);
    for (const n4 of nodes) if (n4.id === "belt" && n4.out.size) chip(n4.last, n4.x * 100, n4.y * 100, s2 / 100);
    for (const n4 of nodes)
      if (n4.id !== "belt")
        here(n4, () => {
          const hot = n4.tick !== void 0 && f2.time - n4.tick < 1;
          if (raster) sprite(JSON.stringify([n4.id, n4.dir, n4.res, n4.lane, n4.mode, n4.flip, hot, !!n4.err]), () => block(n4, hot, !!n4.err));
          else block(n4, hot, !!n4.err);
          if (s2 > 35 && showLabels && !f2.at(n4.x, n4.y + 1) && n4.dir !== 1) {
            const name2 = n4.id === "feed" ? "INPUT " + n4.res : catalog[n4.id][0].toUpperCase();
            label(name2, 0, n4.id === "hub" ? 75 : 69, Math.min(21, 1350 / s2), "#52605f", 116, "Mono");
          }
          if (n4.err || hot && n4.id === "hub") {
            rect(21, -63, 36, 36, 18, n4.err ? "#cf4727" : "#177859", 3);
            label(n4.err ? "!" : "\u2713", 39, -43, 26, white);
          }
        });
    if (s2 < 30) for (const n4 of nodes) marker(n4);
    if (s2 >= 46) {
      for (const n4 of nodes)
        if (n4.id !== "cross" && f2.arity(n4) === 2) {
          const ports = n4.inlets;
          if (ports.length !== 2) continue;
          here(
            n4,
            () => ports.forEach((side, i2) => {
              const x2 = dx[side] * 46, y2 = dy[side] * 46;
              rect(x2 - 12, y2 - 12, 24, 24, 6, i2 ? "#6c4a99" : "#175e80", 2, white);
              label(i2 ? "B" : "A", x2, y2 + 1, 19, white, 20, "Mono");
            })
          );
        }
    }
    if (hover2) {
      const n4 = hover2;
      here(n4, () => {
        const del = n4.id === "erase";
        rect(-48, -48, 96, 96, 6, del ? "#f450382a" : "#ffffff42", 3, del ? "#da4531" : "#ed742b");
        if (catalog[n4.id] && !f2.at(n4.x, n4.y)) {
          c5.globalAlpha = 0.6;
          if (n4.id === "belt") belt(n4, [], 0);
          else block(n4);
        }
      });
    }
    c5.restore();
  }

  // src/main.ts
  var $ = (id2) => document.getElementById(id2);
  var world = $("world");
  var ctx = world.getContext("2d");
  var modal = $("modal");
  var paths = {
    trophy: "M8 3h8v7a4 4 0 0 1-8 0zM8 5H4v2a4 4 0 0 0 4 4M16 5h4v2a4 4 0 0 1-4 4M12 14v4M8 21h8M9 18h6v3",
    star: "m12 2 3 6.4 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1z",
    target: "M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 12l8-8M17 4h3v3",
    link: "M10 7l2-2a5 5 0 0 1 7 7l-4 4a5 5 0 0 1-7 0M14 17l-2 2a5 5 0 0 1-7-7l4-4a5 5 0 0 1 7 0",
    campaign: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16",
    down: "M6 9l6 6 6-6",
    install: "M12 3v12M7 10l5 5 5-5M4 15v5h16v-5",
    update: "M20 10a8 8 0 00-14-4L3 9m0-6v6h6M4 14a8 8 0 0014 4l3-3m0 6v-6h-6",
    help: "M22 12a10 10 0 11-20 0 10 10 0 1120 0M9 9a3 3 0 116 0c0 3-3 2-3 5m0 3v.2",
    settings: "M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 11-4 0 2 2 0 114 0M17 17a2 2 0 11-4 0 2 2 0 114 0",
    pause: "M7 5h3v14H7zM14 5h3v14h-3z",
    play: "M6 4l13 8-13 8z",
    flag: "M5 22V4q4-3 8-1t7 0v11q-3 2-7 0t-8 1",
    bulb: "M9 17c0-4-4-4-4-9a7 7 0 0114 0c0 5-4 5-4 9zM10 21h4",
    speed: "M3 18a10 10 0 1118 0H3zM12 14l5-6M13 14a1 1 0 11-2 0 1 1 0 112 0",
    machine: "M3 21V10l7-5v6l7-5v5h1l1-8h2v18zM7 16h1m4 0h1m4 0h1",
    pan: "M8 13V5a1.5 1.5 0 013 0v6-8a1.5 1.5 0 013 0v8-6a1.5 1.5 0 013 0v7-4a1.5 1.5 0 013 0v7q0 7-7 7-4 0-7-5l-3-5q0-3 3-1z",
    more: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 17h7m-3.5-3v7",
    erase: "M3 6h18M9 6V3h6v3m-10 0 2 15h10l2-15M10 10v7m4-7v7",
    rotate: "M4 11a8 8 0 118 9q-5 0-7-4M4 4v7h7",
    duplicate: "M8 8h13v13H8zM15 5V3H3v12h2",
    moveBlock: "M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4",
    undo: "M9 5l-6 6 6 6M3 11h11q7 0 7 8",
    redo: "M15 5l6 6-6 6m6-6H10q-7 0-7 8",
    plus: "M4 12h16M12 4v16",
    minus: "M4 12h16",
    fit: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M9 9h6v6H9z",
    close: "M5 5l14 14m0-14L5 19",
    box: "M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10",
    daily: "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M9 15l2 2 4-4",
    edit: "M3 21l5-1 13-13-4-4L4 16zM14 6l4 4"
  };
  var svg = (id2) => '<svg viewBox="0 0 24 24" fill="' + (["pause", "play"].includes(id2) ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[id2] + '"/></svg>';
  var esc = (s2) => s2.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  var btn = (a2, html, t3 = "", cl = "") => '<button class="' + cl + '" data-a="' + a2 + '" ' + (t3 ? 'title="' + t3 + '" aria-label="' + t3 + '"' : "") + ">" + html + "</button>";
  var ib = (a2, t3) => btn(a2, svg(a2), t3);
  var iconCache = /* @__PURE__ */ new Map();
  var img = (id2, res2 = "2", dir2 = 0) => {
    const key2 = [id2, res2, dir2].join(":");
    if (!iconCache.has(key2)) iconCache.set(key2, icon(id2, res2, dir2));
    return '<img alt="" src="' + iconCache.get(key2) + '">';
  };
  var toastId = 0;
  function toast(s2) {
    $("toast").hidden = false;
    $("toast").textContent = s2;
    clearTimeout(toastId);
    toastId = window.setTimeout(() => $("toast").hidden = true, 2700);
  }
  function show(title2, s2) {
    heldPanKeys.clear();
    cancelCopy();
    cancelRelocation();
    closeInspect();
    $("toast").hidden = true;
    modal.innerHTML = '<div class="sectiontop"><h2>' + esc(title2) + "</h2>" + btn("close", svg("close"), "Close", "close") + "</div>" + s2;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  function hide() {
    modal.close();
  }
  var version = "6.2.6";
  var reviewingGrowth;
  var prefix = "mf:1:";
  var dataStore = new FactoryStorage();
  function read(id2, def) {
    try {
      return repriceWorkshop(JSON.parse(dataStore.getItem(prefix + id2) ?? "null")) ?? def;
    } catch {
      return def;
    }
  }
  function write(id2, v2) {
    dataStore.setMany([[prefix + id2, JSON.stringify(v2)]]);
  }
  function refreshStorageStatus() {
    const warning = $("storeWarning");
    warning.hidden = !(dataStore.error || dataStore.mode === "memory");
    warning.textContent = dataStore.status;
    const label2 = document.getElementById("storageStatus");
    if (label2) label2.textContent = dataStore.status;
  }
  dataStore.onChange = refreshStorageStatus;
  var floor2 = (i2) => i2 === growthId ? growthFloor(mission.growthStage ?? 0) : i2 === -2 && mission.task ? terminals(mission.task) : i2 === -2 && mission.lanes ? revisionFloor(mission) : isV5() ? campaign5Floor(mission) : isRevised() ? revisionFloor(mission) : layout(i2);
  var fresh = (i2) => ({ cells: floor2(i2), count: 0, done: false });
  var isV5 = () => id >= 0 && (campaign5.has(id) && slot === campaign5Key(id) || foundationCampaign.has(id) && slot === foundationKey(id));
  var isRevised = () => isV5() || id >= 0 && revised.has(id) && slot === revisionKey(id);
  var id = 0;
  var mission = levels[0];
  var slot = "";
  var state;
  var sim;
  var tool = "belt";
  var dir = 0;
  var res = "2";
  var speed = 1;
  var lastSpeed = 1;
  var phase = 0;
  var undo = [];
  var redo = [];
  var labels = false;
  var hover;
  var selected;
  var times3 = [];
  var lastOutput = [];
  var custom;
  var customCode = "";
  var cam = { x: 0, y: 0, s: 80 };
  var arrowDirections = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1]
  };
  var heldPanKeys = /* @__PURE__ */ new Set();
  var panKeyStart = 0;
  var mouseFloor;
  var base = 80;
  var mapMode = "auto";
  var mapOverride;
  var graphics = "auto";
  var compactHUD = false;
  var landscapeHUD = true;
  var previousView;
  var shortLandscape = () => innerWidth > innerHeight && innerHeight <= 480;
  var hudCollapsed = () => shortLandscape() ? landscapeHUD : compactHUD;
  var miniProjection;
  var mapLast = 0;
  var viewTimer;
  var screenSize = { width: innerWidth, height: innerHeight };
  var floorCost = 0;
  var machineCount = () => costOf(state.cells);
  var indexKey = profileIndex;
  var profiles = [];
  var profile;
  var home = true;
  var achievementLedger = {};
  var achievementsDirty = false;
  var visibleRecords = [];
  var visibleGrades = [];
  var campaignSynthesis = [];
  var records = [];
  var grades = [];
  var tree = progressOf([]);
  var industrialTimes = [];
  var industrialRejected = [];
  var focusLane = 0;
  var laneCounts = [];
  var badLane = -1;
  var introCells = layout(0);
  introCells.push({ x: 2, y: 0, id: "belt", dir: 0 });
  var intro = new Factory(introCells, levels[0], () => {
  }, 3);
  for (let i2 = 0; i2 < 15; i2++) intro.step();
  function writeIndex() {
    dataStore.setMany([[indexKey, JSON.stringify(profiles)]]);
  }
  function scanProfiles() {
    try {
      const raw2 = dataStore.getItem(indexKey);
      if (raw2) {
        profiles = JSON.parse(raw2);
        let migrated = false;
        for (const p4 of profiles) {
          if (p4.scoreVersion === scoreVersion) continue;
          const { records: scores, grades: grades2 } = campaignScores(dataStore, p4.key);
          regrade(p4, scores, grades2);
          const current = currentScores(dataStore, p4.key);
          p4.completed = current.records.filter((n4) => n4 !== void 0).length;
          p4.stars = current.grades.reduce((a2, b2) => a2 + b2, 0);
          p4.lab64 = true;
          migrated = true;
        }
        if (migrated) writeIndex();
        return;
      }
      const keys = dataStore.keys();
      if (keys.some((k) => k.startsWith("mf:1:"))) {
        const old = read("active", 0), current = old < 0 ? old : Math.floor(old / 5) * 32 + old % 5;
        const has = Array.from({ length: 25 }, (_, i2) => read("map" + i2, void 0));
        const legacy = Math.max(0, Math.floor(current / 32), ...has.map((s2, i2) => s2 ? Math.floor(i2 / 5) : 0));
        profiles = [
          {
            name: "Original factory",
            key: prefix,
            last: Date.now(),
            completed: has.filter((x2) => recordOf(x2) !== void 0).length,
            active: current,
            legacy,
            stars: 0,
            lab64: true
          }
        ];
        const scores = campaignScores(dataStore, prefix);
        regrade(profiles[0], scores.records, scores.grades);
        const visible = currentScores(dataStore, prefix);
        profiles[0].completed = visible.records.filter((n4) => n4 !== void 0).length;
        profiles[0].stars = visible.grades.reduce((a2, b2) => a2 + b2, 0);
        writeIndex();
      }
    } catch {
      toast("Some save data could not be read. Export a backup.");
    }
  }
  var purchases = {};
  var solvedDays = /* @__PURE__ */ new Set();
  var growthCredits = 0;
  var grant = () => {
    const e = earnings(tree, (profile?.starCredits ?? 0) * 10, solvedDays.size);
    return { ...e, growth: growthCredits, total: e.total + growthCredits };
  };
  var credits = () => balance(grant().total, purchases);
  function walletButton(action = "wallet") {
    const n4 = credits();
    return btn(
      action,
      svg("bulb") + "<span>" + n4 + (n4 === 1 ? " hint credit" : " hint credits") + "</span>",
      "",
      "wallet-link"
    );
  }
  function ledger() {
    const g2 = grant(), spent = g2.total - credits();
    const line = (reason, value) => '<div class="row"><span>' + reason + "</span><b>" + value + "</b></div>";
    const milestones = [];
    function milestone(current, step, limit, unit2) {
      const remaining = step - current % step;
      if (current + remaining <= limit)
        milestones.push(remaining + " more " + unit2 + (remaining === 1 ? "" : "s"));
    }
    milestone(tree.total, 5, levels.length, "order");
    const next = (g2.medals + 1) * 10;
    if (next <= 3 * levels.length)
      milestones.push(next - profile.stars + (next - profile.stars === 1 ? " more star" : " more stars"));
    const paid = Math.floor(profile.stars / 10);
    show(
      "Hint credits",
      '<div class="wallet-total">' + svg("bulb") + credits() + ' available</div><div class="ledger">' + line("Starting credits", g2.start) + line("Every 5 orders", g2.orders) + line("Every 10 stars", paid) + (g2.medals > paid ? line("Retained after regrading", g2.medals - paid) : "") + line("Daily wins \xB7 1 each", g2.days) + line("Industrial Frontier \xB7 1 per phase", g2.growth) + line("New worlds \xB7 2 each", g2.unlocks) + line("Complete worlds \xB7 5 each", g2.worlds) + line("Spent on hints", -spent) + "</div>" + (milestones.length ? "<p>Earn a credit for " + milestones.join(" or ") + ".</p>" : "") + '<p>Includes past results in this save. Campaign and Input Lab orders count once. Improving a record adds only the extra stars. Each daily win pays once per date.</p><div class="actions">' + btn("menu", "Factory map", "", "outline") + btn("hint", "Order details", "", "primary") + "</div>"
    );
  }
  function hintBadge() {
    const count = credits();
    return btn(
      "hint",
      svg("bulb") + "<span>" + count + "</span>",
      "Order details and hints \xB7 " + costText(count),
      "hint-badge"
    );
  }
  function updateBadge() {
    const badge = $("order").querySelector(".hint-badge");
    if (badge) badge.outerHTML = hintBadge();
  }
  var tierName = (t3) => t3 === 1 ? "Hint" : "Advanced hint";
  var costText = (n4) => n4 === 1 ? "1 credit" : n4 + " credits";
  var priced = () => id >= 0 || id === -2 || id === growthId;
  var hintKey = () => id === growthId ? "growth-phase-" + (mission.growthStage ?? 0) : slot;
  function option(t3, m3) {
    const owned = (purchases[hintKey()] ?? 0) & t3;
    const title2 = tierName(t3);
    if (owned)
      return '<section class="hint-owned" data-tier="' + t3 + '"><div class="row"><b>' + title2 + "</b><small>Unlocked</small></div><p>" + esc(hintsFor(m3)[t3 - 1]) + "</p></section>";
    const affordable = credits() >= t3;
    return btn(
      "offer" + t3,
      "<span>" + title2 + "<small>" + (t3 === 1 ? "A mathematical lead" : "A construction method") + "</small></span><b>" + costText(t3) + "</b>",
      "",
      "hint-option"
    ).replace("<button", affordable ? "<button" : "<button disabled");
  }
  function thresholds(m3) {
    return "\u2605\u2605\u2605 \u2264 " + m3.par + " \xB7 \u2605\u2605 \u2264 " + twoStar(m3);
  }
  function hintPanel() {
    const current = mission.lanes?.[focusLane] ?? mission;
    const caption = mission.lanes ? "D" + (focusLane + 1) + " \xB7 " + current.name : current.name;
    const objective = current.stream ? streamDetails(current) : '<div class="output">' + goalHTML(current, true) + "</div>" + (current.cycle ? cycleDetails(current) : plot(current.target));
    const target = mission.count ? '<p class="target-line">' + thresholds(mission) + "<br>Machines" + (mission.lanes ? " across all depots" : "") + (state.best !== void 0 ? " \xB7 Best " + state.best : "") + "</p>" : "";
    show(
      caption,
      objective + (mission.logistics ? "<p>" + esc(mission.logistics.brief) + "</p>" + btn("industrialReport", "Contract rules", "", "outline") : "") + target + masteryPanel() + (state.plan ? btn("bestFactory", "Best factory \xB7 " + state.plan.cost, "", "outline") : "") + (mission.task?.brief ? "<p>" + esc(mission.task.brief) + '</p><p class="lab-note">' + esc(mission.task.range) + "</p>" : "") + (mission.task ? btn("batch", mission.task.box ? "Ask the box" : "Batch log", "", "outline") : "") + (mission.lanes ? btn("depots", "All depots", "", "outline") : "") + (priced() ? '<div class="row hint-head"><h3>Hints</h3>' + walletButton() + "</div>" + option(1, mission.logistics ? mission : current) + option(2, mission.logistics ? mission : current) + '<p class="lab-note">' + ([1, 2].some((t3) => !((purchases[hintKey()] ?? 0) & t3) && credits() < t3) ? "Earn more credits to unlock more hints. " : "") + "Choose either hint independently. Purchased hints stay unlocked for this order" + (mission.lanes ? ", including every depot" : "") + ". Your stars are unaffected.</p>" : "<p>" + esc(current.hint) + "</p>") + '<div class="actions">' + btn("help", "How to play", "", "outline") + btn("close", "Back to work", "", "primary") + "</div>"
    );
  }
  function offer(t3) {
    if (!priced()) return;
    if (!buy(grant().total, purchases, hintKey(), t3)) {
      hintPanel();
      toast("Hint unavailable \xB7 no credits spent");
      return;
    }
    show(
      "Unlock this hint?",
      '<div class="tag">' + esc(mission.name) + "</div><h3>" + tierName(t3) + "</h3><p>Spend " + costText(t3) + " to unlock this hint permanently for " + (mission.lanes ? "all depots in this order" : "this order") + ' in this save.</p><div class="wallet-total">' + svg("bulb") + credits() + " \u2192 " + costText(credits() - t3) + '</div><div class="actions">' + btn("hint", "Cancel", "", "outline") + btn("buy" + t3, "Spend " + costText(t3), "", "primary") + "</div>"
    );
  }
  function purchase(t3) {
    if (!priced() || !modal.querySelector('[data-a="buy' + t3 + '"]')) return;
    try {
      const current = JSON.parse(dataStore.getItem(prefix + "hints") ?? "{}");
      const next = buy(grant().total, current, hintKey(), t3);
      if (next) write("hints", next);
      purchases = next ?? current;
    } catch {
      show(
        "Purchase unavailable",
        "<p>Could not save your hint. No credits were spent.</p>" + btn("hint", "Back", "", "outline")
      );
      return;
    }
    updateBadge();
    hintPanel();
    modal.querySelector('[data-tier="' + t3 + '"]')?.scrollIntoView?.({ block: "nearest" });
  }
  function selectProfile(p4) {
    profile = p4;
    prefix = p4.key;
    labels = read("labels", false);
    mapMode = read("minimap", "auto");
    graphics = read("graphics", "auto");
    if (!["auto", "full", "economy"].includes(graphics)) graphics = "auto";
    compactHUD = read("compactHUD", false) === true;
    landscapeHUD = read("landscapeHUD", true) !== false;
    if (!["auto", "always", "off", "hidden"].includes(mapMode)) mapMode = "auto";
    mapOverride = void 0;
    pendingBlueprint = void 0;
    try {
      ({ records, grades } = campaignScores(dataStore, prefix));
    } catch {
      toast("Some save data could not be read. Export a backup.");
      records = levels.map(() => void 0);
      grades = levels.map(() => 0);
    }
    for (let d = 0; d < domains.length - 1; d++)
      if (records.slice(d * 32, d * 32 + 32).filter((n4) => n4 !== void 0).length >= 8 && !p4.guided && d < 5)
        p4.legacy = Math.max(p4.legacy, d + 1);
    p4.guided = true;
    if (!p4.campaignPath) {
      p4.legacy = grandfatherAccess(records, p4.legacy);
      p4.campaignPath = true;
      writeIndex();
    }
    campaignSynthesis = synthesisResults(dataStore, prefix);
    tree = progressOf(records, p4.legacy, campaignSynthesis);
    regrade(p4, records, grades);
    ({ records: visibleRecords, grades: visibleGrades } = currentScores(dataStore, prefix));
    p4.completed = visibleRecords.filter((n4) => n4 !== void 0).length;
    p4.stars = visibleGrades.reduce((a2, b2) => a2 + b2, 0);
    purchases = read("hints", {});
    let refunded = false;
    for (const i2 of foundationCampaign.keys()) {
      const k = orderKey(i2);
      if (purchases[k]) {
        delete purchases[k];
        refunded = true;
      }
    }
    if (refunded) write("hints", purchases);
    const priorAchievements = read("achievements", {});
    const migratedMastery = [];
    achievementLedger = migrateAchievements(dataStore, prefix, dataStore.keys(), priorAchievements, void 0, (key2, s2) => migratedMastery.push([prefix + key2, JSON.stringify(s2)]));
    achievementsDirty = false;
    if (JSON.stringify(priorAchievements) !== JSON.stringify(achievementLedger)) migratedMastery.push([prefix + "achievements", JSON.stringify(achievementLedger)]);
    if (migratedMastery.length) dataStore.setMany(migratedMastery);
    growthCredits = read(growthSlot, void 0)?.growth?.records.length ?? 0;
    try {
      solvedDays = dailyWins(dataStore, prefix, dataStore.keys());
    } catch {
      solvedDays = /* @__PURE__ */ new Set();
    }
  }
  function newKey() {
    return "mf:save:" + Date.now().toString(36) + Math.random().toString(36).slice(2, 9) + ":";
  }
  function newProfile(name2) {
    if (!home) title();
    const key2 = newKey();
    const p4 = { key: key2, name: name2, last: Date.now(), completed: 0, stars: 0, active: 0, legacy: 0, campaign5: true, campaignPath: true };
    profiles.unshift(p4);
    writeIndex();
    selectProfile(p4);
  }
  function title() {
    heldPanKeys.clear();
    mouseFloor = void 0;
    if (!home) save();
    certification = void 0;
    clearFlowOverlay();
    cancelCopy();
    cancelRelocation();
    home = true;
    $("minimap").hidden = true;
    hide();
    closeInspect();
    slot = "";
    hover = void 0;
    phase = 0;
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    document.body.classList.add("home");
    const last2 = [...profiles].sort((a2, b2) => b2.last - a2.last)[0];
    $("landing").innerHTML = '<div class="mast"><div>PRODUCTION SYSTEM &nbsp; / &nbsp; ' + version + '</div><h1>Mathematica <em>Factory</em></h1></div><div class="title-actions">' + (last2 ? btn(
      "resume:" + last2.key,
      "<span>Continue <small>" + esc(last2.name) + " \xB7 " + last2.completed + " / " + totalOrders + "</small></span>",
      "",
      "primary"
    ) : "") + "<div>" + btn("new", "New Game", "", last2 ? "outline" : "primary") + btn("saves", "Load Game", "", "outline") + "</div></div>";
  }
  function saveList() {
    if (!home) save();
    show(
      "Saved games",
      '<p id="storageStatus">' + esc(dataStore.status) + '</p><p class="lab-note" id="storageInfo">' + (dataStore.bytes / 1048576).toFixed(2) + " MB of save data \xB7 stored locally</p><p>Export a backup to move your game to another device or keep an independent copy. Import never overwrites an existing game.</p>" + profiles.slice().sort((a2, b2) => b2.last - a2.last).map((p4) => '<section class="save-entry">' + btn(
        "resume:" + p4.key,
        "<span>" + esc(p4.name) + "<small>" + p4.completed + " / " + totalOrders + " orders \xB7 \u2605 " + p4.stars + " \xB7 " + new Date(p4.last).toLocaleDateString("en-GB") + "</small></span>",
        "",
        "level"
      ) + "<div>" + btn("manage:" + p4.key, "Manage", "", "outline") + "</div></section>").join("") + (!profiles.length ? "<p>No saved games yet.</p>" : "") + '<div class="actions">' + btn("new", "New Game", "", "primary") + btn("importBackup", "Import backup", "", "outline") + (typeof navigator.storage?.persist === "function" ? btn("protectSaves", "Protect local saves", "", "outline") : "") + "</div>"
    );
    void navigator.storage?.persisted?.().then((yes) => {
      const el = document.getElementById("storageInfo");
      if (el && yes) el.textContent += " \xB7 Persistent storage granted";
    }).catch(() => {
    });
  }
  function manageProfile(p4) {
    const entries = dataStore.entries(p4.key);
    const bytes = entries.reduce((n4, [k, v2]) => n4 + new TextEncoder().encode(k + v2).length, 0);
    show(
      p4.name,
      "<p>" + p4.completed + " / " + totalOrders + " orders \xB7 \u2605 " + p4.stars + "<br>" + entries.length + " saved records \xB7 " + (bytes / 1024).toFixed(1) + ' KB</p><div class="actions">' + btn("resume:" + p4.key, "Resume", "", "primary") + btn("rename:" + p4.key, "Rename", "", "outline") + btn("duplicateProfile:" + p4.key, "Duplicate game", "", "outline") + btn("exportProfile:" + p4.key, "Export backup", "", "outline") + btn("delete:" + p4.key, "Delete game", "", "outline") + btn("saves", "Back", "", "outline") + '</div><p class="lab-note">A duplicate is an independent game, including its best factories, stars, daily records and credits.</p>'
    );
  }
  function profileBackup(p4) {
    if (!home && profile === p4) save();
    return makeBackup(p4, dataStore.entries(p4.key).map(([k, v2]) => [k.slice(p4.key.length), v2]));
  }
  function downloadProfile(p4) {
    const backup = profileBackup(p4);
    let file;
    try {
      file = new Blob([serializeBackup(backup)], { type: "application/json" });
    } catch (e) {
      show("Cannot export backup", "<p>" + esc(e.message) + "</p>" + btn("saves", "Saved games", "", "outline"));
      return;
    }
    const a2 = document.createElement("a"), url = URL.createObjectURL(file);
    a2.href = url;
    a2.download = "mathematica-factory-" + p4.name.replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 40) + "-" + todayISO() + ".json";
    document.body.appendChild(a2);
    a2.click();
    a2.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3e4);
    toast("Backup exported");
  }
  var pendingImport;
  async function copyProfile(backup, suffix) {
    if (!home) save();
    const key2 = newKey(), p4 = { ...backup.profile, key: key2, name: backup.profile.name.slice(0, 28 - suffix.length) + suffix, last: Date.now() };
    const entries = backup.entries.map(([k, v2]) => [key2 + k, v2]);
    const data = new Map(backup.entries.map(([k, v2]) => [key2 + k, v2]));
    const { records: scores, grades: grades2 } = campaignScores({ getItem: (k) => data.get(k) ?? null }, key2);
    regrade(p4, scores, grades2);
    const current = currentScores({ getItem: (k) => data.get(k) ?? null }, key2);
    p4.completed = current.records.filter((n4) => n4 !== void 0).length;
    p4.stars = current.grades.reduce((a2, b2) => a2 + b2, 0);
    profiles.unshift(p4);
    entries.push([indexKey, JSON.stringify(profiles)]);
    dataStore.setMany(entries);
    const saved = await dataStore.flush();
    saveList();
    toast(saved ? "New independent game saved" : "Game imported into memory \xB7 Export a backup");
  }
  async function chooseBackup(file) {
    try {
      if (file.size > backupLimit) throw Error("Backup exceeds the 64 MB import limit.");
      pendingImport = parseBackup(await file.text());
      show(
        "Import backup?",
        "<p>" + esc(pendingImport.profile.name) + " \xB7 " + pendingImport.entries.length + ' saved records.</p><p>This creates a separate game and never replaces an existing save.</p><div class="actions">' + btn("saves", "Cancel", "", "outline") + btn("confirmImport", "Import as new game", "", "primary") + "</div>"
      );
    } catch (e) {
      pendingImport = void 0;
      show("Cannot import backup", "<p>" + esc(e.message) + "</p>" + btn("saves", "Back", "", "outline"));
    }
  }
  function nameForm(p4) {
    show(
      p4 ? "Rename game" : "New Game",
      '<label for="profileName">Factory name</label><input id="profileName" maxlength="28" value="' + esc(p4?.name || "Factory " + (profiles.length + 1)) + '"><p>' + (p4 ? "Your orders and records will be kept." : "Your other games will be kept. Complete eight foundations and the first industrial certification in each world to unlock the next one.") + '</p><div class="actions">' + btn("confirmName:" + (p4?.key || ""), p4 ? "Save name" : "Start campaign", "", "primary") + "</div>"
    );
    const field = $("profileName");
    field.focus();
    field.select();
    field.onkeydown = (e) => {
      if (e.key === "Enter") dispatch("confirmName:" + (p4?.key || ""));
    };
  }
  function profileAction(a2) {
    const j = a2.indexOf(":"), action = a2.slice(0, j), key2 = a2.slice(j + 1), p4 = profiles.find((r3) => r3.key === key2);
    if (action === "confirmName") {
      const name2 = $("profileName").value.trim();
      if (!name2) {
        $("profileName").focus();
        return;
      }
      if (p4) {
        p4.name = name2;
        writeIndex();
        title();
        saveList();
      } else {
        newProfile(name2);
        start(0);
      }
    } else if (p4) {
      if (action === "resume") {
        if (!home) title();
        selectProfile(p4);
        let i2 = p4.active;
        if (i2 >= logisticsStart && i2 < logisticsRevisionStart) i2 = logisticsRevisionStart + 3 * Math.floor((i2 - logisticsStart) / 8);
        else if (i2 >= 0 && !visibleOrder(i2)) i2 = labSlotIndex(labIds[0]);
        const date = (p4.dailySlot ?? "daily" + new Date(p4.last).toLocaleDateString("sv-SE")).slice(-10);
        start(available(i2) ? i2 : 0, i2 === -2 ? "daily" + date : void 0);
      }
      if (action === "manage") manageProfile(p4);
      if (action === "exportProfile") downloadProfile(p4);
      if (action === "duplicateProfile") void copyProfile(profileBackup(p4), " (copy)");
      if (action === "rename") nameForm(p4);
      if (action === "delete")
        show(
          "Delete game?",
          "<p>Delete \u201C" + esc(p4.name) + '\u201D and all its saved factories from this browser? This cannot be undone.</p><div class="actions">' + btn("saves", "Cancel", "", "outline") + btn("eraseProfile:" + key2, "Delete game", "", "dark") + "</div>"
        );
      if (action === "eraseProfile" && /^(mf:1:|mf:save:[a-z0-9]+:)$/.test(key2)) {
        if (!home && profile !== p4) save();
        const entries = dataStore.entries(key2).map(([k]) => [k, null]);
        profiles = profiles.filter((r3) => r3 !== p4);
        if (profile === p4) {
          profile = void 0;
          home = true;
        }
        entries.push([indexKey, JSON.stringify(profiles)]);
        dataStore.setMany(entries);
        void dataStore.flush().then((ok) => {
          if (ok) dataStore.removeLegacy(key2);
        });
        title();
        saveList();
      }
    }
  }
  function save(extra = []) {
    if (home || !slot || !profile || !state || gesture?.draft?.size) return;
    state.view = cameraView(cam, innerWidth, innerHeight);
    if (id === growthId && reviewingGrowth === void 0) growthCredits = state.growth?.records.length ?? 0;
    if (state.best !== void 0 && id >= 0) {
      records[id] = records[id] ?? state.best;
      grades[id] = Math.max(grades[id] ?? 0, rating(state.best, mission));
      if (id === synthesisIndex(mission.d) && commissioned(state, mission)) campaignSynthesis[mission.d] = true;
      tree = progressOf(records, profile.legacy, campaignSynthesis);
      profile.legacy = Math.max(profile.legacy, tree.open.lastIndexOf(true));
      if (visibleOrder(id)) {
        visibleRecords[id] = state.best;
        visibleGrades[id] = rating(state.best, mission);
      }
    }
    profile.lab64 = true;
    profile.completed = visibleRecords.filter((n4) => n4 !== void 0).length;
    regrade(profile, records, grades);
    profile.stars = visibleGrades.reduce((a2, b2) => a2 + b2, 0);
    if (id !== -3) {
      profile.active = id;
      profile.activeClassic = false;
      profile.activeEdition = "current";
      profile.campaign5 = true;
    }
    if (id === -2) profile.dailySlot = slot;
    profile.last = Date.now();
    const entries = [[prefix + slot, JSON.stringify(compactSave(state))], [indexKey, JSON.stringify(profiles)]];
    if (achievementsDirty) {
      entries.push([prefix + "achievements", JSON.stringify(achievementLedger)]);
      achievementsDirty = false;
    }
    dataStore.setMany([...entries, ...extra]);
  }
  function deliver(ok, values, lane2) {
    lastOutput = values;
    if (mission.industrial) {
      if (ok) {
        times3.push(sim.time);
        industrialTimes[lane2].push(sim.time);
      } else industrialRejected[lane2]++;
      return;
    }
    if (state.done || certification) {
      if (ok) times3.push(sim.time);
      return;
    }
    if (!ok) {
      if (mission.task || mission.stream || mission.lanes?.[lane2]?.stream) {
        badLane = lane2;
      } else if (mission.count) {
        const before = mission.lanes ? laneCounts[lane2] : state.count;
        if (mission.lanes) {
          laneCounts[lane2] = 0;
          state.count = Math.min(...laneCounts);
        } else state.count = 0;
        if (before) {
          save();
          toast("Rejected shipment \xB7 Streak reset");
        }
      }
      progress();
      return;
    }
    times3.push(sim.time);
    if (sim.batch) state.count = sim.batch.processed;
    else if (mission.lanes) {
      if (laneCounts[lane2] >= mission.count) return;
      laneCounts[lane2]++;
      state.count = Math.min(...laneCounts);
    } else state.count++;
    if (mission.count && state.count >= mission.count) {
      if (mission.task) {
        beginCertification();
      } else finishOrder(false);
    } else if (!mission.lanes && !mission.stream && state.count % 5 === 0) save();
    progress();
  }
  var certification;
  function beginCertification() {
    if (certification || state.done || !sim.batch?.complete || sim.batch.failure) return;
    fastTicks = 0;
    certification = new Certification(state.cells, mission, sim.cadence, id === -2 ? dayOffset(slot.slice(-10)) ^ 1806136157 : randomSeed());
    phase = 0;
    toast("Practice passed \xB7 Validating factory");
  }
  function dispatchProgress() {
    const b2 = sim.batch;
    if (!b2?.task.dispatch || b2.failure || state.done || certification) return;
    if (state.count !== b2.processed) {
      state.count = b2.processed;
      progress();
    }
    if (b2.complete) {
      beginCertification();
      progress();
    }
  }
  function finishOrder(certified, extra = []) {
    const before = grant().total;
    if (id === -2) solvedDays.add("day" + slot.slice(-10));
    state.done = true;
    state.cleared = true;
    state.count = mission.count;
    state.finishedCost = machineCount();
    state.best = Math.min(state.best ?? Infinity, state.finishedCost);
    state.compactBest = Math.min(state.compactBest ?? (savedLayout(state)?.length ?? Infinity), state.cells.length);
    archivePlan(state, certified);
    let earned = 0;
    if (id >= 0 && visibleOrder(id) || id === -2 || id === growthId) {
      const key2 = id === growthId ? frontierKey(mission.growthStage) : slot;
      earned = addAwards(achievementLedger, key2, completedAwards(mission, state, certified, key2, sim.cadence));
      if (earned) achievementsDirty = true;
    }
    save(extra);
    updateBadge();
    progress();
    win(grant().total - before, earned);
  }
  function rebuild() {
    floorIndexCells = void 0;
    floorCost = costOf(state.cells);
    benchmarkRun++;
    latestProduction = void 0;
    latestLoad = void 0;
    reportDataset = "normal";
    clearFlowOverlay();
    certification = void 0;
    fastTicks = 0;
    laneCounts = mission.lanes?.map(() => state.done ? mission.count : 0) ?? [];
    if (!state.done && (mission.task || mission.lanes || mission.stream || state.cells.some((c6) => statefulIds.includes(c6.id)))) state.count = 0;
    badLane = -1;
    industrialTimes = mission.industrial ? mission.industrial.quotas.map(() => []) : [];
    industrialRejected = industrialTimes.map(() => 0);
    sim = new Factory(state.cells, mission, deliver, mission.industrial ? benchmarkCadence : id >= 0 ? tree.cadence : 3, state.seed);
    if (state.done && sim.batch) {
      for (const [j, row] of sim.batch.rows.entries()) {
        row.actual = row.expected.map((v2, lane2) => sim.batch.active(j, lane2) ? batchValue(v2) : "");
        if (sim.batch.task.object) row.received = row.expected.map(asValue);
      }
      sim.batch.restoreComplete();
    }
    phase = 0;
    times3 = [];
    lastOutput = [];
    hover = void 0;
    closeInspect();
    stats();
  }
  function campaignCommissioned(i2) {
    return commissioned(read(activeOrderKey(i2), void 0), activeMission(i2, levels[i2]));
  }
  function lockReason(i2) {
    if (i2 < 0 || !levels[i2] || i2 >= 224) return;
    const d = Math.floor(i2 / 32), j = i2 % 32, m3 = activeMission(i2, levels[i2]);
    if (!tree.open[d]) return worldRequirement(d - 1, tree.foundations[d - 1]);
    if (read(activeOrderKey(i2), null)) return;
    if (m3.foundry) {
      if (tree.foundations[d] < 8) return "Finish orders 1\u20138";
      if (m3.foundry.stage === 0) {
        if (d < 5 && !m3.foundry.pilot && !campaignSynthesis[d]) return "Commission pilot plant 1";
        return;
      }
      if (!campaignCommissioned(i2 - 1)) return "Certify phase " + m3.foundry.stage;
      return;
    }
    return tree.allowed(i2) ? void 0 : j < 8 ? "Complete order " + j : "Finish orders 1\u20138";
  }
  function available(i2) {
    if (i2 >= 0 && !visibleOrder(i2)) return false;
    if (i2 === signalStart) return tree.foundations[5] === 8 || !!read(activeOrderKey(i2), null) || records[i2] !== void 0;
    if (i2 >= workshopStart && i2 < signalStart) return !!read(activeOrderKey(i2), null) || records[i2] !== void 0 || (i2 === workshopStart ? tree.foundations[0] >= 2 : visibleRecords[i2 - 1] !== void 0);
    if (levels[i2]?.logistics) {
      const l = levels[i2].logistics;
      return l.index % groupSize(l) === 0 || records[i2] !== void 0 || records[i2 - 1] !== void 0 || !!read(orderKey(i2), null);
    }
    if (levels[i2]?.industrial) return industrialUnlocked(i2 - industrialStart, tree.foundations, (j) => records[industrialStart + j] !== void 0) || !!read(orderKey(i2), null);
    if (i2 < 0) return true;
    if (!levels[i2]) return false;
    if (i2 < 224) return !lockReason(i2);
    return tree.allowed(i2) || !!read(orderKey(i2), null);
  }
  function start(i2, dailySlot, replaySolved = false, review) {
    if (!available(i2)) return;
    const site = i2 === growthId && review !== void 0 ? growthProgress() : void 0;
    if (review !== void 0 && (!site || !validGrowthStage(review) || review >= site.stage || !site.records[review]?.plan.tiles)) return;
    if (!home) save();
    let inheritedWorkshop;
    if (i2 > workshopStart && levels[i2]?.logistics?.workshop !== void 0 && !read(activeOrderKey(i2), null)) {
      const priorStage = read(activeOrderKey(i2 - 1), void 0);
      const previous = priorStage?.done ? priorStage.cells : savedLayout(priorStage);
      inheritedWorkshop = previous ? extendWorkshop(previous, levels[i2].logistics) : void 0;
      if (!inheritedWorkshop) {
        toast("Free room in the previous workshop before expanding.");
        return;
      }
    }
    reviewingGrowth = i2 === growthId ? review : void 0;
    cancelCopy();
    cancelRelocation();
    heldPanKeys.clear();
    mouseFloor = void 0;
    home = false;
    document.body.classList.remove("home");
    hide();
    id = i2;
    if (i2 >= 0 && i2 < 224) write("lastCampaign", i2);
    if (i2 !== -3 && location.hash.startsWith("#order="))
      history.replaceState(null, "", location.pathname + location.search);
    if (i2 === -3) history.replaceState(null, "", "#order=" + encodeURIComponent(customCode));
    const key2 = dailySlot && savedDate(dailySlot) ? dailySlot : "daily" + todayISO();
    slot = i2 === growthId ? review === void 0 ? growthSlot : reviewSlot(review) : i2 === -2 ? key2 : i2 === -3 ? "build" + customCode : activeOrderKey(i2);
    const prior = read(slot, void 0);
    mission = i2 === growthId ? growthOrders[review ?? (validGrowthStage(prior?.growth?.stage) ? prior.growth.stage : 0)] : i2 >= 0 ? activeMission(i2, levels[i2]) : i2 === -1 ? sandbox : i2 === -2 ? daily(key2.slice(-10)) : custom;
    state = materialize(prior ?? (review !== void 0 ? { cells: unpack2(site.records[review].plan.tiles), count: 0, done: false } : fresh(i2)));
    if (inheritedWorkshop) state.cells = inheritedWorkshop;
    if (mission.logistics && floorProblem(mission.logistics, state.cells)) state.cells = floor2(i2);
    previousView = void 0;
    if (i2 === growthId && review === void 0 && !state.growth) state.growth = { stage: 0, records: [], archives: [] };
    const needsCommission = !!mission.processing && !!state.production && !timingCurrent(state.production, mission);
    if (needsCommission) {
      state.cleared = state.cleared || state.done || state.best !== void 0;
      state.done = false;
      state.count = 0;
      delete state.best;
      delete state.finishedCost;
      delete state.compactBest;
    }
    const needsUpdatedTest = !!mission.industrial && state.done && state.commissionVersion !== commissionVersion;
    if (needsUpdatedTest) {
      state.cleared = true;
      state.done = false;
      state.count = 0;
    }
    if (mission.industrial && state.production?.windows && !needsCommission) state.engineering = archiveEngineering(state.engineering, state.production);
    state.count = Number.isSafeInteger(state.count) && state.count >= 0 ? state.count : 0;
    state.done = !!state.done;
    mapOverride = void 0;
    if (i2 >= 0 || i2 === -2) {
      const best = currentRecordOf(prior, mission);
      if (best === Infinity) state.cleared = true;
      else if (best !== void 0) state.best = best;
    }
    if (i2 === -2 && prior?.done) {
      if (replaySolved) {
        state.done = false;
        state.count = 0;
      }
    }
    if (mission.task) state.seed = i2 === -2 ? dayOffset(key2.slice(-10)) + 1 : state.seed ?? randomSeed();
    focusLane = mission.foundry && !prior && mission.foundry.stage > 0 ? mission.foundry.previous < mission.lanes.length ? mission.foundry.previous : Math.max(0, mission.industrial.quotas.findIndex((q5, j) => q5 > activeMission(i2 - 1, levels[i2 - 1]).industrial.quotas[j])) : isRevised() || i2 === -2 || i2 === 24 || mission.industrial ? 0 : (mission.lanes?.length ?? 1) - 1;
    if (!prior && mission.foundry && mission.foundry.stage > 0) {
      const previous = read(activeOrderKey(i2 - 1), void 0);
      const carried = previous?.production && previous.plan ? savedLayout(previous) : void 0;
      if (carried) {
        const combined = expandCampaignFloor(carried, mission);
        if (combined) state.cells = combined;
      }
    }
    if (!prior && !isRevised() && mission.lanes && !mission.industrial && visibleOrder(i2 - 1) && activeMission(i2 - 1, levels[i2 - 1]).lanes) {
      const prev = read(activeOrderKey(i2 - 1), void 0);
      if (prev?.best !== void 0) {
        state.cells = extendPlant(savedLayout(prev) ?? prev.cells, state.cells) ?? state.cells;
      }
    }
    undo = [];
    redo = [];
    tool = i2 === 0 ? "belt" : "pan";
    dir = 0;
    res = "2";
    $("menu").innerHTML = svg(i2 === growthId ? "machine" : i2 >= 0 ? "campaign" : i2 === -1 ? "box" : i2 === -2 ? "daily" : "edit") + "<span>" + (i2 === growthId ? review !== void 0 ? "Phase review" : "Frontier" : mission.foundry ? "Campaign" : mission.logistics?.workshop !== void 0 ? "Workshop" : mission.logistics ? "Logistics" : mission.industrial ? "Industry" : i2 >= 0 ? "Campaign" : i2 === -1 ? "Sandbox" : i2 === -2 ? "Daily" : "Custom") + "</span>" + svg("down");
    $("menu").title = "Factory map \xB7 Campaign and challenges";
    rebuild();
    order2();
    tools();
    setSpeed(1);
    fit();
    if (mission.lanes && !mission.industrial && i2 !== 24 && i2 !== -2 && !isRevised()) jump(focusLane);
    if (mission.foundry && !prior && mission.foundry.stage > 0) jump(focusLane);
    if (validView(state.view)) Object.assign(cam, cameraFromView(state.view, innerWidth, innerHeight));
    scaleUI();
    if (state.cells.length === 1) toast("Choose Source to start a new line");
    if (i2 === 0 && !state.count) for (let k = 0; k < 12; k++) sim.step();
    save();
    if (needsCommission) toast("Updated industrial demand \xB7 Recommission this factory");
    else if (needsUpdatedTest) toast("Updated test \xB7 Earlier records retained. Recommission this floor.");
    else if (review !== void 0) toast("Independent phase review \xB7 Main factory unchanged");
    if (mission.task?.box && !prior) mysteryPanel();
  }
  function goalHTML(m3, expand4 = false) {
    if (m3.stream?.[0].k === "m")
      return m3.stream.slice(0, 2).map((v2) => notation(v2)).join(" , ") + " \u2026";
    return m3.target ? notation(m3.target, expand4) : esc(m3.goal) + (m3.cycle ? " \xB7 period " + m3.cycle.length : "");
  }
  function order2() {
    const current = mission.lanes?.[focusLane] ?? mission;
    const header = id === -2 ? dayLabel(slot.slice(-10), "short") : id === growthId ? (reviewingGrowth !== void 0 ? "Review " : "Phase ") + (mission.growthStage + 1) + "/" + growthStages.length : mission.foundry ? (mission.foundry.pilot ? "Pilot " : "Foundry ") + (mission.foundry.stage + 1) + "/8" : mission.logistics?.workshop !== void 0 ? "Workshop " + (mission.logistics.workshop + 1) + "/3" : mission.logistics ? "Logistics " + String(mission.logistics.index + 1).padStart(2, "0") : mission.industrial ? "Contract " + String(mission.industrial.index + 1).padStart(2, "0") : mission.task ? labNumber() ? "Lab " + String(labNumber()).padStart(2, "0") : "Lab" : id >= 0 ? "Order " + String(id % 32 + 1).padStart(2, "0") : id === -1 ? "Sandbox" : "Custom";
    $("order").classList.toggle("lab-order", !!mission.task);
    const collapsed = hudCollapsed();
    $("order").classList.toggle("compact-hud", collapsed);
    $("order").innerHTML = '<div class="sectiontop"><div class="tag">' + svg("flag") + "<b>" + header + "</b> \xB7 " + (id === -1 ? "All tools" : id === -2 ? domainLabel(mission) : mission.logistics?.workshop !== void 0 ? "Integers" : mission.logistics ? logisticsFamilies[Math.floor(mission.logistics.index / groupSize(mission.logistics))] : domains[mission.d]) + "</div>" + hintBadge() + '</div><h1><button data-a="toggleHUD" class="order-title" aria-expanded="' + !collapsed + '" title="' + (collapsed ? "Expand order" : "Collapse order") + '"><span>' + esc(mission.name) + "</span><i>" + (collapsed ? "\u25BE" : "\u25B4") + '</i></button></h1><div class="row"><div class="' + (current.target?.k === "m" ? "matrix-target" : "") + '">' + (current.target ? "Deliver " : "") + '<span id="goal">' + (current.stream ? "Next term" : goalHTML(current, true)) + '</span></div><span class="count" id="counter"></span></div>' + (mission.count ? '<div class="track"><i id="bar"></i></div>' : "") + '<div id="extra"></div><div id="done"></div>';
    if (mission.task) return progress();
    if (mission.industrial) {
      $("extra").innerHTML = btn("depots", "D" + (focusLane + 1) + " / " + mission.lanes.length + " \u25BE", "", "outline") + btn("industrialReport", "Commission", "", "primary");
      return progress();
    }
    if (mission.lanes)
      $("extra").innerHTML = btn("depots", "D" + (focusLane + 1) + " of " + mission.lanes.length + " \u25BE", "", "outline") + btn("reuse", "Reuse", "", "outline");
    else if (mission.paired) $("extra").innerHTML = '<small class="lab-note">Feed A and B into the same depot. Inspect it to see the input order.</small>';
    else if (current.stream) $("extra").innerHTML = btn("hint", "View sequence", "", "outline");
    else if (id >= 0 && id % 32 >= 3 && !state.done)
      $("extra").innerHTML = btn("reuse", "Reuse a line", "", "outline");
    if (id === -2) $("extra").innerHTML += dailyButton();
    progress();
  }
  function progress() {
    const current = mission.lanes?.[focusLane] ?? mission;
    const count = laneCounts[focusLane] ?? state.count;
    if (mission.industrial) {
      const quotas = mission.industrial.quotas, counts2 = industrialLiveCounts();
      const ready2 = counts2.filter((n4, i2) => n4 >= quotas[i2]).length;
      $("counter").textContent = quotaRate(counts2[focusLane] ?? 0) + " / " + quotaRate(quotas[focusLane]) + "/min";
      $("bar").style.width = Math.min(...counts2.map((n4, i2) => Math.min(1, n4 / quotas[i2]))) * 100 + "%";
      $("bar").style.background = ready2 === quotas.length ? "" : "#c37a36";
      const html = state.done ? btn("win", id === growthId ? "\u2713 Phase certified \xB7 Review" : mission.foundry ? mission.foundry.pilot ? "\u2713 Pilot certified \xB7 Review" : "\u2713 Foundry certified \xB7 Review" : "\u2713 Contract certified \xB7 Review", "", "dark") : '<small class="industry-status">' + ready2 + " / " + quotas.length + " depots at target \xB7 " + (sim.time < windowTicks ? "Warming up" : mission.logistics ? "Live rates \xB7 commission to check origins" : "Live rate") + "</small>";
      if ($("done").dataset.industry !== html) {
        $("done").dataset.industry = html;
        $("done").innerHTML = html;
      }
      return;
    }
    if (sim.batch) {
      const failure = sim.batch.failure;
      const c6 = certification;
      const testing = c6 && !c6.issue && !state.done;
      const invalid = !!failure || !!c6?.issue;
      const label2 = c6?.issue ? "Validation failed" : testing ? "Validating\u2026" : mission.task?.box ? failure ? "Test failed" : "Ask the box" : failure ? "Error #" + (failure.row + 1) + " \xB7 D" + (failure.lane + 1) : "Batch log";
      const extra = $("extra");
      if (extra.dataset.label !== label2) {
        extra.dataset.label = label2;
        extra.innerHTML = btn("batch", label2, "", invalid ? "wrong" : "outline") + (invalid ? btn("rerun", "Retry", "", "outline") : testing ? "" : id === -2 ? dailyButton() : btn("lab", "Input Lab", "", "outline"));
      }
      const showTest = c6 && !state.done;
      $("counter").textContent = showTest ? c6.processed + " / " + c6.suite.total : state.count + " / " + mission.count;
      $("bar").style.width = (showTest ? 100 * c6.processed / c6.suite.total : 100 * state.count / mission.count) + "%";
      $("bar").style.background = c6?.issue ? "#aa3e2d" : "";
      $("done").innerHTML = state.done ? btn("win", "\u2713 Order complete \xB7 Review", "", "dark") : "";
      return;
    }
    if (current.stream)
      $("goal").innerHTML = count === mission.count ? "Complete" : "#" + (count + 1) + " \xB7 " + notation(current.stream[count], true);
    $("counter").textContent = String(count) + (mission.count ? " / " + mission.count : " sent");
    if ($("bar")) $("bar").style.width = 100 * count / mission.count + "%";
    if (badLane >= 0)
      $("extra").innerHTML = btn("retryStream", "Restart \xB7 line " + (badLane + 1), "", "outline") + (mission.lanes ? btn("depots", "Depots", "", "outline") : "");
    if (state.done && !mission.lanes) $("extra").innerHTML = id === -2 ? dailyButton() : "";
    $("done").innerHTML = state.done ? btn("win", "\u2713 Order complete \xB7 Review", "", "dark") : "";
  }
  var oldStats = "";
  function stats() {
    times3 = times3.filter((t3) => sim.time - t3 < 30);
    const statKey = times3.length + "|" + floorCost + "|" + slot;
    if (statKey === oldStats) return;
    oldStats = statKey;
    $("stats").innerHTML = '<button data-a="production" class="stat-button" aria-label="Factory report" title="Factory report \xB7 accepted shipments per simulated minute"><span id="rate">' + svg("speed") + Math.round(times3.length * 6e4 / (350 * 30)) + '/min</span><span title="Machines including sources, excluding belts, crossings, tunnel endpoints and fixed stations">' + svg("machine") + floorCost + "</span></button>";
  }
  var latestProduction;
  var latestLoad;
  var reportDataset = "normal";
  var benchmarkRun = 0;
  var normalMeasurement = () => latestProduction?.slot === slot ? latestProduction.test : void 0;
  var loadMeasurement = () => latestLoad?.slot === slot ? latestLoad.trial : void 0;
  function reportOptions() {
    return [
      { id: "normal", name: "Normal operation" },
      ...(mission.logistics?.regimes ?? []).map((r3, i2) => ({ id: "regime-" + i2, name: r3.name })),
      ...supportsLoadTrial(mission) ? [{ id: "load", name: "Batch collection" }] : []
    ];
  }
  function reportOption() {
    return reportOptions().find((r3) => r3.id === reportDataset) ?? reportOptions()[0];
  }
  function reportTest() {
    const normal = normalMeasurement();
    return reportDataset === "load" ? loadMeasurement()?.tests[0] : reportDataset.startsWith("regime-") ? normal?.regimeTests[Number(reportDataset.slice(7))] : normal;
  }
  function reportQuotas() {
    const t3 = reportTest();
    if (t3?.mission.industrial) return t3.mission.industrial.quotas;
    const r3 = reportDataset.startsWith("regime-") ? mission.logistics?.regimes?.[Number(reportDataset.slice(7))] : void 0;
    return r3 ? regimeSpec(mission.logistics, r3).customers.map((c6) => c6.quota) : mission.industrial?.quotas ?? [];
  }
  function originShortfalls(t3) {
    return (t3?.mission.logistics?.customers ?? []).map((c6, i2) => Object.entries(c6.minimum ?? {}).reduce((sum2, [o, n4]) => sum2 + Math.max(0, n4 - Math.min(...t3.origins.map((w2) => w2[i2][+o]))), 0));
  }
  function reportDepots(t3 = reportTest()) {
    return rankDepots(reportQuotas(), t3 && !t3.layoutError ? t3.allWindows : void 0, t3?.rejectedByLane, reportDataset === "normal" ? industrialLiveCounts() : void 0, t3?.layoutError ? [] : originShortfalls(t3), reportDataset === "normal" ? industrialRejected : []);
  }
  function datasetSelector() {
    const options = reportOptions();
    return options.length > 1 ? '<div class="report-picker"><label for="reportDataset">Condition</label><select id="reportDataset">' + options.map((r3) => '<option value="' + r3.id + '" ' + (r3.id === reportDataset ? "selected" : "") + ">" + esc(r3.name) + "</option>").join("") + "</select></div>" : "";
  }
  function reportShell(tab, content) {
    const tabs = ["production", "diagnostics", "records"].map((t3) => '<button data-a="report-' + t3 + '" class="report-tab ' + (t3 === tab ? "active" : "") + '" aria-pressed="' + (t3 === tab) + '">' + { production: "Production", diagnostics: "Diagnostics", records: "Records" }[t3] + "</button>").join("");
    show("Factory report", '<nav class="factory-report-tabs" aria-label="Factory report">' + tabs + '</nav><div class="report-body report-' + tab + '">' + content + "</div>");
    const picker = document.getElementById("reportDataset");
    if (picker) picker.onchange = () => {
      if (!reportOptions().some((r3) => r3.id === picker.value)) return;
      reportDataset = picker.value;
      clearFlowOverlay();
      flowLane = reportDepots().find((r3) => r3.priority === 0)?.lane ?? -1;
      if (tab === "diagnostics") flowReport();
      else productionReport();
    };
  }
  function productionReport(test) {
    if (mission.industrial) {
      industrialReport();
      return;
    }
    test ??= normalMeasurement();
    const continuous = supportsBenchmark(mission);
    const rate2 = (c6) => speedRate(c6) + "/min";
    const tiers = ["Unranked", "Bronze", "Silver", "Gold"];
    const goal2 = id === -2 ? Math.min(3, Math.max(1, Math.ceil((mission.difficulty ?? 1) * 3 / 5))) : id >= 0 ? id % 32 >= 29 ? 3 : id % 32 >= 16 ? 2 : 1 : 1;
    const currentRate = Math.round(times3.length * 6e4 / (350 * 30));
    reportShell(
      "production",
      '<div class="metric-cards"><div><small>Live accepted output</small><b>' + currentRate + "/min</b></div><div><small>Machines</small><b>" + machineCount() + "</b></div></div>" + (continuous ? "<h3>Speed &amp; reliability</h3>" + (test ? '<div class="output ' + (test.qualified ? "" : "industry-fail") + '"><b>Latest benchmark \xB7 ' + (test.qualified ? "Passed \xB7 " + tiers[speedTier(test.counts)] : "Not qualified") + "</b><br>Slowest depot \xB7 " + rate2(minCount(test.counts)) + " \xB7 " + test.rejected + " rejected</div>" + (test.counts.length > 1 ? '<div class="report-depots">' + test.counts.map((n4, i2) => '<div class="reading"><span>D' + (i2 + 1) + "</span><b>" + rate2(n4) + "</b>" + btn("diagnoseLane" + i2, "Diagnose", "", "outline") + "</div>").join("") + "</div>" : "") : "<p>No measurement of the current floor. Run a benchmark to measure each line.</p>") + '<div class="actions benchmark-actions">' + btn("benchmark", "Run benchmark", "", "primary") + '</div><p class="lab-note">Speed target \xB7 ' + tiers[goal2] + " \xB7 " + rate2(goal2 * 60) + ' per depot.</p><details class="benchmark-info"><summary>Benchmark rules</summary><p>Each source emits once every three ticks, independent of campaign upgrades. After warm-up, an independent simulation measures 180 ticks. Each depot must deliver a full batch, with zero rejections. Bronze \u2265 ' + rate2(60) + " \xB7 Silver \u2265 " + rate2(120) + " \xB7 Gold \u2265 " + rate2(180) + " per depot.</p></details>" : mission.task ? "<h3>Reliability</h3><p>Input Lab requires independent validation rather than a continuous throughput test." + (state.plan?.certified ? " Your archived factory is certified." : "") + "</p>" : "<p>Continuous speed tests are available for fixed production orders, not finite sequences or free build.</p>")
    );
  }
  function optimizationMarkup() {
    const report = analyzeOptimization(state.cells, mission);
    const locate = (c6) => btn("optAt" + c6.x + "," + c6.y, img(c6.id === "src" ? "src" : c6.id, c6.res ?? "2", c6.dir) + "<span>" + esc(c6.id === "src" ? "Source " + c6.res : catalog[c6.id][0]) + "<small>" + c6.x + ", " + c6.y + "</small></span>", "", "level optimization-tile");
    const disconnected = report.disconnected;
    return '<div class="optimization-counts"><div><b>' + report.sources + "</b><small>Sources</small></div><div><b>" + (report.machines - report.sources - report.logistics) + "</b><small>Processors</small></div><div><b>" + report.logistics + "</b><small>Logistics</small></div><div><b>" + report.belts + "</b><small>Free transport tiles</small></div></div><h3>Disconnected equipment \xB7 " + disconnected.length + "</h3>" + (disconnected.length ? "<p>These machines have no directed connection to any depot. Inspect before removing or reconnecting.</p>" + disconnected.slice(0, 30).map(locate).join("") + (disconnected.length > 30 ? '<p class="lab-note">First 30 machines shown.</p>' : "") : "<p>Every counted machine has a potential path to a depot.</p>") + (report.constant ? "<h3>Repeated constant streams \xB7 " + report.repetitions.length + "</h3>" + (report.repetitions.length ? "<p>These connected processors or sources produce identical static values. Sharing may save machines, but can reduce throughput. A Splitter itself counts as a machine.</p>" + report.repetitions.slice(0, 15).map((g2) => '<details class="optimization-group"><summary>' + esc(str(g2.value)) + " \xB7 " + g2.cells.length + " machines</summary>" + g2.cells.slice(0, 20).map(locate).join("") + (g2.cells.length > 20 ? "<p>First 20 shown.</p>" : "") + "</details>").join("") : "<p>No repeated constant output detected in the acyclic part of the floor.</p>") : '<p class="lab-note">Input Lab and sequences depend on row identity and history. Equal-looking cargo is not treated as interchangeable.</p>');
  }
  function optimizationReport() {
    flowReport();
  }
  function runBenchmark() {
    if (!supportsBenchmark(mission)) return;
    clearFlowOverlay();
    const serial = ++benchmarkRun, test = new ProductionTest(cloneCells(state.cells), mission, true), key2 = slot;
    show(mission.industrial ? "Commissioning factory" : "Benchmark running", "<p>Testing an independent copy. " + (mission.industrial ? "Every depot must meet its required rate throughout " + test.measurementTicks / windowTicks + " consecutive measurement windows." : "Your current floor and score will not change.") + '</p><progress id="benchProgress" max="1" value="0"></progress><p id="benchText" role="status">Warming up\u2026</p><div class="actions">' + btn("production", "Cancel", "", "outline") + "</div>");
    const work = () => {
      if (serial !== benchmarkRun || slot !== key2 || !modal.open || !$("benchProgress")) return;
      const stop = performance.now() + 14;
      do {
        test.step();
      } while (!test.done && performance.now() < stop);
      $("benchProgress").value = test.progress;
      const active = test.currentTest;
      $("benchText").textContent = (test.regimeTests.length ? test.phaseName + " \xB7 " : "") + (active.factory.time <= active.warmup ? "Warming up \xB7 " + active.factory.time + " / " + active.warmup : "Measuring \xB7 " + Math.min(active.measurementTicks, active.factory.time - active.warmup) + " / " + active.measurementTicks);
      if (!test.done) {
        setTimeout(work, 0);
        return;
      }
      latestProduction = { slot: key2, test };
      if (mission.industrial) {
        if (reportDataset === "load") reportDataset = "normal";
        if (!test.operationQualified) reportDataset = "normal";
        else if (!test.qualified) {
          const failure = test.regimeTests.findIndex((r3) => !r3.operationQualified);
          if (failure >= 0) reportDataset = "regime-" + failure;
        }
        flowLane = reportDepots().find((r3) => r3.priority === 0)?.lane ?? -1;
      }
      const record = test.record();
      if (record) {
        const extra = [];
        if (mission.industrial) {
          state.commissionVersion = commissionVersion;
          if (!timingCurrent(state.production, mission)) {
            delete state.plan;
            delete state.best;
            delete state.finishedCost;
            delete state.compactBest;
            state.engineering = void 0;
          }
          state.engineering = archiveEngineering(state.engineering, record);
          if (betterIndustrialRate(record, state.production, mission)) state.production = record;
          if (id === growthId && state.growth) state.growth = recordMilestone(state.growth, record, state.production, state.engineering);
          else if (id === growthId && reviewingGrowth !== void 0) {
            const main = read(growthSlot, void 0);
            if (main?.growth && reviewingGrowth < main.growth.stage) {
              main.growth = reviewMilestone(main.growth, reviewingGrowth, record);
              extra.push([prefix + growthSlot, JSON.stringify(compactSave(main))]);
            }
          }
        } else if (isBetterProduction(record, state.production)) state.production = record;
        state.compactBest = Math.min(state.compactBest ?? (savedLayout(state)?.length ?? Infinity), record.footprint);
        if (mission.industrial) {
          finishOrder(false, extra);
          return;
        }
        save();
      }
      productionReport(test);
    };
    setTimeout(work, 0);
  }
  function setSpeed(n4) {
    speed = n4;
    if (n4) lastSpeed = n4;
    $("speed").innerHTML = btn("pause", svg(n4 ? "pause" : "play"), n4 ? "Pause (Space)" : "Resume (Space)", !n4 ? "active" : "") + [1, 2, 4].map((v2) => btn("speed" + v2, v2 + "\xD7", "", n4 === v2 ? "active" : "")).join("");
  }
  var toolIDs = ["pan", "belt", "src", "add", "mul", "more", "rotate", "erase"];
  var names2 = { pan: "Move", more: "Machines", rotate: "Rotate", erase: "Remove" };
  var name = (t3) => names2[t3] || catalog[t3][0];
  function tools() {
    $("tools").innerHTML = toolIDs.map((v2, i2) => {
      const t3 = v2 === "more" && !toolIDs.includes(tool) ? tool : v2;
      return ([1, 6].includes(i2) ? '<div class="sep"></div>' : "") + btn(
        v2,
        '<span class="key">' + ["V", "B", "S", "A", "M", "E", "R", "X"][i2] + "</span>" + (catalog[t3] ? img(t3, res, t3 === tool ? dir : 0) : svg(t3)) + "<span>" + name(t3) + "</span>",
        v2 === "more" ? "Machine library" : name(t3),
        tool === t3 ? "selected" : ""
      );
    }).join("");
    $("edits").innerHTML = ib("undo", "Undo (Ctrl+Z)") + ib("redo", "Redo (Ctrl+Shift+Z)") + btn("duplicate", svg("duplicate"), "Copy block (C)", copyMode && !movingBlock ? "dark" : "") + btn("moveBlock", svg("moveBlock"), "Move block (T)", copyMode && movingBlock ? "dark" : "");
    $("edits").children[0].disabled = !undo.length;
    $("edits").children[1].disabled = !redo.length;
    world.style.cursor = relocating || tool !== "pan" ? "crosshair" : "grab";
  }
  function choose(t3) {
    const cursor = !copyMode && !relocating && !gesture ? hover : void 0;
    cancelCopy();
    cancelRelocation();
    hide();
    closeInspect();
    tool = t3;
    hover = cursor ? { ...cursor, id: tool, dir, res } : void 0;
    tools();
    if (t3 === "pan") toast("Drag to move \xB7 Tap a machine to inspect");
    else if (t3 === "belt") toast("Drag to lay belts \xB7 Tap Rotate to turn");
    else if (t3 === "cross")
      toast(
        "Crossing \xB7 " + ["right + down", "down + left", "left + up", "up + right"][dir] + " \xB7 Rotate to turn"
      );
    else if (t3 === "erase") toast("Tap or drag across machines to remove them");
    else toast(name(t3) + " \xB7 Output " + ["right", "down", "left", "up"][dir]);
  }
  var goldMark = '<i class="gold-star" title="Golden star \xB7 Beat the three-star reference" aria-label="Golden star">\u2605</i>';
  function medals(n4, best, par = 0) {
    return n4 ? "\u2605".repeat(n4) + "\u2606".repeat(3 - n4) + (goldenStar(best, par) ? goldMark : "") : "";
  }
  function stars(i2) {
    return medals(visibleGrades[i2] ?? 0, visibleRecords[i2], activeMission(i2, levels[i2]).par);
  }
  function win(reward = 0, earned = 0) {
    if (id === growthId) {
      growthWin(reward, earned);
      return;
    }
    const total = state.finishedCost ?? state.best, d = mission.d;
    const next = id === -2 ? false : mission.logistics ? mission.logistics.index % groupSize(mission.logistics) < groupSize(mission.logistics) - 1 && available(id + 1) : mission.industrial && !mission.foundry ? false : mission.task ? labNumber() > 0 && labNumber() < labIds.length : id >= 0 && id % 32 !== 31 && available(id + 1);
    const campaign = id >= 0 && id < 224;
    const foundationsDone = campaign && id % 32 === 7 && tree.foundations[d] === 8;
    const firstSite = campaign && id === synthesisIndex(d);
    const unlock = campaign && d < domains.length - 1 && tree.open[d + 1] && (firstSite || foundationsDone && campaignSynthesis[d]);
    const mainNext = foundationsDone && !campaignSynthesis[d] ? "load" + synthesisIndex(d) : firstSite && unlock ? "branch" + (d + 1) : null;
    const mainNextLabel = foundationsDone && !campaignSynthesis[d] ? d < 5 ? "Commission pilot" : "Commission foundry" : firstSite && unlock ? "Continue to " + domains[d + 1] : null;
    show(
      mission.foundry ? mission.foundry.pilot ? "Pilot phase certified" : "Foundry certified" : mission.industrial ? "Contract certified" : "Order complete",
      '<div class="tag">' + svg("flag") + esc(mission.name) + "</div>" + (id >= 0 || id === -2 ? '<div class="medals">' + (id === -2 ? dayStars(recordOf(state), mission.par) : medals(rating(recordOf(state), mission), recordOf(state), mission.par)) + "</div>" : "") + (reward ? '<div class="hint-earned">' + svg("bulb") + "+" + reward + " hint credit" + (reward === 1 ? "" : "s") + " \xB7 " + credits() + " available</div>" : "") + newAchievementPanel(earned) + (mission.industrial ? "<p>All " + mission.lanes.length + " depots met their quotas in all " + (latestProduction?.slot === slot ? latestProduction.test.allWindows.length : testedWindows(state.production ?? {}).length || 3) + " consecutive windows. Zero rejected shipments. " : "<p>" + mission.count + (mission.task ? " rows" : mission.lanes ? " per depot" : mission.paired ? " pairs" : mission.stream ? " terms" : " items") + (mission.task?.dispatch ? " processed. " + (mission.task.outputs.length === 1 && sim.batch ? sim.batch.shipments + " solutions delivered. " : "") + (certification?.complete ? "Independent validation passed. " : "") : mission.task && certification?.complete ? " delivered. Independent validation passed. " : " delivered. ")) + (goldenStar(recordOf(state), mission.par) ? "Golden star earned \xB7 Better than the reference. " : "") + (total === void 0 ? "Replay to set a machine record." : total <= mission.par ? "Efficiency target reached." : state.best !== void 0 && state.best <= mission.par ? "Your three-star record stands." : "Use fewer machines to improve your score.") + '</p><div class="output">Machines ' + (total ?? "\u2014") + (state.best !== void 0 ? " \xB7 Best " + state.best : "") + "<br>" + thresholds(mission) + "</div>" + masteryPanel() + (id === -2 ? "<p>" + dayLabel(slot.slice(-10)) + " \xB7 " + domainLabel(mission) + "</p>" : mission.foundry ? "<p>" + esc(domains[d]) + " \xB7 " + (mission.foundry.pilot ? "Pilot " : "Foundry ") + (mission.foundry.stage + 1) + " / 8 certified.</p>" : mission.logistics?.workshop !== void 0 ? "<p>Tooling workshop \xB7 " + completedWorkshop() + " / 3 phases certified.</p>" : mission.logistics ? "<p>Logistics Lab \xB7 " + completedLogistics() + " / " + logisticsRevisionOrders.length + " certified.</p>" : mission.industrial ? "<p>Industrial Contracts \xB7 " + completedIndustrial() + " / " + (industrialOrders.length + 1) + " certified.</p>" : mission.task ? "<p>Input Lab \xB7 " + completedLab() + " / " + labIds.length + " complete.</p>" : id >= 0 ? "<p>" + domains[d] + " \xB7 " + visibleRecords.slice(d * 32, d * 32 + 32).filter((n4) => n4 !== void 0).length + " / 32 complete. " + (!tree.open[d + 1] && d < domains.length - 1 ? (tree.foundations[d] < 8 ? 8 - tree.foundations[d] + " foundations, then the first industrial contract" : "Commission " + (d < 5 ? "pilot plant 1" : "foundry 1")) + " to unlock " + domains[d + 1] + "." : "") + "</p>" : "") + (id >= 0 && !mission.industrial && [8, 24].includes(tree.total) ? "<p>Source upgrade active from your next line. One item every " + tree.cadence + " tick(s).</p>" : "") + (id >= 0 && !mission.task && !mission.industrial && [4, 8, 16, 24, 32].includes(engineeringWins()) ? "<p>Engineering milestone \xB7 " + ({ 4: "Comparator and Merger", 8: "Selector and Switch", 16: "Buffer, Delay and Counter", 24: "16-slot Buffer", 32: "32-slot Buffer" }[engineeringWins()] ?? "") + "</p>" : "") + '<div class="actions">' + btn("scores", "Technology \xB7 " + researchPoints() + " RP", "", "outline") + btn("production", "Factory report", "", "outline") + "</div>" + (id === 1 && available(workshopStart) && !completedWorkshop() ? '<div class="actions">' + btn("workshopMenu", "Open tooling workshop", "", "primary") + "</div>" : "") + (state.plan ? '<div class="actions">' + btn("bestFactory", "Best factory \xB7 " + state.plan.cost + " machines", "", "outline") + "</div>" : "") + '<div class="actions order-actions">' + btn("close", "Keep building", "", "outline") + btn("optimize", "Optimize", "", "outline") + (firstSite && d < 5 && campaignSynthesis[d] ? btn("load" + largeFoundryIndex(d), "Open large foundry", "", "outline") : "") + (firstSite && mainNext && next ? btn("foundryExpand", "Expand this site", "", "outline") : "") + (foundationsDone ? btn("branch" + d + "-1", "More mathematical orders", "", "outline") : "") + (unlock && !mainNext ? btn("branch" + (d + 1), domains[d + 1], "", "dark") : "") + btn(
        mainNext ?? (id === -2 ? "calendar" : mission.foundry ? next ? mission.foundry.stage < 7 ? "foundryExpand" : "branch" + d : "branch" + d : mission.logistics?.workshop !== void 0 ? next ? "workshopExpand" : "workshopMenu" : mission.logistics ? next ? "next" : "logistics" : mission.industrial ? "industry" : next ? "next" : mission.task ? "lab" : "menu"),
        mainNextLabel ?? (id === -2 ? "Calendar" : mission.foundry ? next ? mission.foundry.stage < 7 ? "Accept next phase" : "World map" : "World map" : mission.logistics?.workshop !== void 0 ? next ? "Expand workshop" : "Workshop roadmap" : mission.logistics ? next ? "Next contract" : "Logistics Lab" : mission.industrial ? "Contracts" : next ? "Next order" : mission.task ? "Input Lab" : "Factory map"),
        "",
        "primary"
      ) + "</div>"
    );
  }
  var randomSeed = () => Math.floor(Math.random() * 4294967296);
  var labIndex = labSlotIndex;
  function currentLab() {
    return mission.task && id >= 0 ? labSlotNumber(id) : 0;
  }
  function labNumber() {
    return labIds.indexOf(currentLab()) + 1;
  }
  function completedLab() {
    return labIds.filter((i2) => visibleRecords[labIndex(i2)] !== void 0).length;
  }
  var completedIndustrial = () => visibleRecords.slice(industrialStart, industrialEnd).filter((n4) => n4 !== void 0).length + Number(visibleRecords[signalStart] !== void 0);
  var completedLogistics = () => visibleRecords.slice(logisticsRevisionStart, logisticsRevisionStart + logisticsRevisionOrders.length).filter((n4) => n4 !== void 0).length;
  var completedClassicLogistics = () => records.slice(logisticsStart, logisticsRevisionStart).filter((n4) => n4 !== void 0).length;
  var completedAllLogistics = () => records.slice(logisticsRevisionStart, logisticsRevisionStart + logisticsRevisionOrders.length).filter((n4) => n4 !== void 0).length + completedClassicLogistics();
  var completedWorkshop = () => visibleRecords.slice(workshopStart, workshopStart + workshopOrders.length).filter((n4) => n4 !== void 0).length;
  var totalOrders = baseOrders.length + labIds.length + industrialOrders.length + logisticsRevisionOrders.length + workshopOrders.length + 1;
  function workshopLink() {
    return btn("workshopMenu", svg("machine") + "<span>Tooling workshop<small>" + (available(workshopStart) ? "Three evolving contracts" : "Complete integer orders 1\u20132") + "</small></span><em>" + completedWorkshop() + " / 3</em>", "", "calendar-link");
  }
  function workshopMenu() {
    show("Tooling workshop", '<div class="row">' + btn("branch0", "Integers", "", "outline") + "<b>" + completedWorkshop() + " / 3 certified</b></div><p>Build one factory, then keep it working as contracts expand. Earlier phases remain available as independent checkpoints. Free logistics equipment is provided; mathematical research remains optional.</p>" + workshopOrders.map((m3, j) => {
      const index = workshopStart + j, open = available(index);
      return btn("load" + index, "<b>" + String(j + 1).padStart(2, "0") + "</b><span>" + esc(m3.name) + "<small>" + esc(open ? m3.logistics.brief : j ? "Certify the preceding phase" : "Complete integer orders 1\u20132") + "</small></span><em>" + (open ? stars(index) : "Locked") + "</em>", "", "level " + (id === index ? "chosen" : "")).replace("<button", open ? "<button" : "<button disabled");
    }).join(""));
  }
  function workshopExpansion() {
    if (mission.logistics?.workshop === void 0 || !state.done || !available(id + 1) || mission.logistics.workshop >= 2) return;
    const m3 = levels[id + 1], s2 = m3.logistics;
    show("Expand tooling workshop", "<h3>" + esc(m3.name) + "</h3><p>" + esc(s2.brief) + '</p><p>Your equipment and existing terminal positions carry forward. The earlier factory remains saved as a separate checkpoint.</p><div class="actions">' + btn("win", "Not yet", "", "outline") + btn("load" + (id + 1), read(activeOrderKey(id + 1), null) ? "Resume next phase" : "Accept contracts", "", "primary") + "</div>");
  }
  var logisticsTab = 0;
  function logisticsMenu(tab) {
    const n4 = 3, orders = logisticsRevisionOrders, start2 = logisticsRevisionStart;
    logisticsTab = tab ?? (mission.logistics && mission.logistics.workshop === void 0 ? Math.floor(mission.logistics.index / n4) : 0);
    const items = orders.slice(logisticsTab * n4, logisticsTab * n4 + n4);
    show("Logistics Lab", '<div class="row">' + btn("menu", "Factory map", "", "outline") + "<b>" + completedLogistics() + " / " + orders.length + '</b></div><p>One introductory order per technology, then machining capacity, routing by shipment position, shared reserves, changing demand and delivery deadlines. All researched equipment is provided.</p><div class="lab-groups">' + logisticsFamilies.map((f2, i2) => btn("logisticsTab" + i2, f2 + "<small>" + visibleRecords.slice(start2 + i2 * n4, start2 + i2 * n4 + n4).filter((n5) => n5 !== void 0).length + " / " + n4 + "</small>", "", "outline " + (i2 === logisticsTab ? "chosen" : ""))).join("") + "</div>" + items.map((m3, j) => {
      const index = start2 + logisticsTab * n4 + j, open = available(index);
      return btn("load" + index, "<b>" + String(index - start2 + 1).padStart(2, "0") + "</b><span>" + esc(m3.name) + "<small>" + esc(m3.logistics.brief) + " \xB7 \u2605\u2605\u2605 \u2264 " + m3.par + "</small></span><em>" + (open ? stars(index) : "Locked") + "</em>", "", "level " + (id === index ? "chosen" : "")).replace("<button", open ? "<button" : "<button disabled");
    }).join(""));
  }
  function labLink() {
    return btn(
      "lab",
      "<b>XY</b><span>Input Lab<small>Integers \xB7 Objects \xB7 Routing & congruences</small></span><em>" + completedLab() + " / " + labIds.length + "</em>",
      "",
      "lab-link " + (mission.task && id >= 0 ? "chosen" : "")
    );
  }
  var labTab = 0;
  function labMenu(tab) {
    const active = sections.findIndex((s2) => s2.ids.includes(currentLab()));
    labTab = Math.min(sections.length - 1, Math.max(0, tab ?? (mission.task && id >= 0 ? Math.max(0, active) : labTab)));
    const routingGroup = labTab >= routingSection && labTab < sections.length, objectGroup = labTab >= integerSectionCount && labTab < routingSection;
    const part = sections[labTab];
    const won = (ids) => ids.filter((slot2) => visibleRecords[labIndex(slot2)] !== void 0).length;
    show(
      "Input Lab",
      '<div class="row">' + btn("menu", "Factory map", "", "outline") + "<b>" + completedLab() + " / " + labIds.length + '</b></div><div class="lab-groups">' + btn("labTab0", "Integer Lab<small>" + won(labIds.slice(0, 64)) + " / 64</small>", "", "outline " + (!objectGroup && !routingGroup ? "chosen" : "")) + btn("labTab" + integerSectionCount, "Object Lab<small>" + won(labIds.slice(64, 96)) + " / 32</small>", "", "outline " + (objectGroup ? "chosen" : "")) + btn("labTab" + routingSection, "Routing Lab<small>" + won(sections.slice(routingSection).flatMap((s2) => s2.ids)) + " / " + sections.slice(routingSection).reduce((n4, s2) => n4 + s2.ids.length, 0) + "</small>", "", "outline " + (routingGroup ? "chosen" : "")) + '</div><div class="lab-tabs">' + sections.map((s2, i2) => ({ s: s2, i: i2 })).filter(({ i: i2 }) => routingGroup ? i2 >= routingSection : objectGroup ? i2 >= integerSectionCount && i2 < routingSection : i2 < integerSectionCount).map(({ s: s2, i: i2 }) => btn("labTab" + i2, s2.name + "<small>" + won(s2.ids) + " / " + s2.ids.length + "</small>", "", "outline " + (labTab === i2 ? "chosen" : ""))).join("") + '</div><p class="lab-intro">' + part.intro + "</p>" + part.ids.map((slot2) => {
        const index = labIndex(slot2), m3 = levels[index], n4 = labIds.indexOf(slot2) + 1;
        return btn("load" + index, "<b>" + (n4 ? String(n4).padStart(2, "0") : "A" + slot2) + "</b><span>" + esc(m3.name) + "<small>" + esc(m3.goal) + ' \xB7 <span class="par-tag">\u2605\u2605\u2605 \u2264 ' + m3.par + "</span></small></span><em>" + stars(index) + "</em>", "", "level " + (id === index ? "chosen" : ""));
      }).join("")
    );
    if (tab === void 0) modal.querySelector(".level.chosen")?.scrollIntoView?.({ block: "nearest" });
  }
  function validationPanel() {
    const c6 = certification, task3 = mission.task;
    if (!task3) return "";
    if (state.done) return state.plan?.certified ? '<p class="lab-note">\u2713 Independent validation passed. ' + (task3.history ? "Finite independent histories; not an exhaustive proof of all histories." : task3.pair && !task3.domain && !task3.euclid ? "Boundary and sampled inputs; not an exhaustive proof of all pairs." : "Full input domain tested in the prescribed batches.") + "</p>" : '<p class="lab-note">Historical result saved. Optimize and replay for certification.</p>';
    if (c6?.issue) {
      const e = c6.issue;
      return '<div class="error output"><b>Independent validation failed</b><br>Test ' + e.test + " \xB7 row " + e.row + " \xB7 D" + e.lane + "<br>" + esc(e.reason) + "<br>Input: " + esc(e.objects?.join(" \xB7 ") ?? e.input.join(", ")) + (e.actual !== void 0 ? " \xB7 Got: " + esc(e.actual) : "") + (task3.box ? "" : " \xB7 Need: " + esc(String(e.expected))) + (e.prefix ? "<br>History: " + esc(e.prefix.map((r3) => r3.join(",")).join(" / ")) : "") + "</div><p>Edit the factory or retry. This attempt earns no new stars.</p>";
    }
    if (c6) return '<div class="output">Validating \xB7 ' + c6.processed + " / " + c6.suite.total + "<br>" + esc(c6.suite.description) + "</div><p>Close this panel to continue testing.</p>" + (task3.box ? "" : btn("runBatch", "Continue validation", "", "primary"));
    return '<p class="lab-note">Complete this practice batch to start independent validation. ' + (task3.history ? "Several fresh histories, including repeats and extremes, must pass." : task3.domain || task3.euclid || !task3.pair ? "Every value in the supported finite input domain must pass." : "320 additional boundary and sampled input pairs must pass.") + " Stars are awarded only after validation.</p>";
  }
  function mysteryPanel() {
    const t3 = mission.task, b2 = sim.batch;
    if (!t3.box) return;
    const probes = state.probes ?? [], left = PROBES - probes.length;
    const reading = (values) => '<div class="sample"><span>' + values.join(t3.history ? "  " : ", ") + "</span><i>\u2192</i><b>" + query(t3, values).join("  ") + "</b></div>";
    const error = b2.failure;
    const result = error ? '<p class="error output">Test ' + (error.row + 1) + " \xB7 " + esc(error.reason) + " Input " + b2.rows[error.row].input.join(", ") + " gave " + esc(error.actual ?? b2.rows[error.row].actual[error.lane]) + ".</p>" : "";
    const field = (k) => "<label>" + k + '<input autocomplete="off" inputmode="numeric" id="probe' + k + '" maxlength="5" placeholder="?"></label>';
    show(
      mission.name,
      '<div class="oracle"><div class="row"><strong>' + (t3.history ? "Sequence" : t3.pair ? "X, Y" : "X") + " \u2192 Output</strong><small>" + esc(t3.range) + '</small></div><div class="samples ' + (t3.history ? "series" : "") + '">' + t3.box.map(reading).join("") + '</div></div><div class="row probe-head"><b>Ask the box</b><span>' + left + " / 5 left</span></div>" + (left ? '<form id="probeForm">' + (t3.history ? '<label>Sequence<input id="probeX" type="text" autocomplete="off" placeholder="4 7 2 8" maxlength="35"></label>' : field("X") + (t3.pair ? field("Y") : "")) + '<button type="submit" class="primary">Probe</button></form>' : "") + '<div class="probe-message" role="status" id="probeMessage">' + (left ? t3.history ? "Enter 1\u20136 digits separated by spaces. Each probe starts fresh." : "Five free probes per box. Your tests stay in this save." : "All probes used. Your notes stay available.") + "</div>" + (probes.length ? '<div class="notes">' + probes.slice().reverse().map(reading).join("") + "</div>" : "") + '<p class="lab-intro">' + esc(t3.brief) + "</p>" + result + validationPanel() + '<div class="actions">' + btn("hint", "Hints", "", "outline") + (state.done ? btn("win", "Review", "", "dark") : btn("runBatch", error || certification?.issue ? "Retry test" : certification ? "Continue validation" : "Test factory", "", "dark")) + btn("close", "Build", "", "primary") + "</div>"
    );
    const form = document.getElementById("probeForm");
    if (form)
      form.onsubmit = (e) => {
        e.preventDefault();
        const raw2 = (k) => $("probe" + k).value.trim();
        const xs = t3.history ? raw2("X").split(/[\s,]+/) : t3.pair ? [raw2("X"), raw2("Y")] : [raw2("X")];
        const values = xs.map((v2) => /^\d+$/.test(v2) ? Number(v2) : NaN);
        const problem = probeError(t3, probes, values);
        if (problem) {
          $("probeMessage").textContent = problem;
          $("probeMessage").classList.add("error");
          return;
        }
        state.probes = [...probes, values];
        save();
        mysteryPanel();
        modal.querySelector(".notes .sample")?.scrollIntoView?.({ block: "nearest" });
      };
  }
  var fastTicks = 0;
  function objectBatchPanel() {
    const b2 = sim.batch, task3 = b2.task, spec2 = task3.object, fail2 = b2.failure;
    const value = (v2) => notation(v2, true);
    const outputs = b2.rows.map((r3, j) => {
      const incoming = r3.objects.map((v2, i2) => '<div class="object-cell"><small>' + "XY"[i2] + " input</small><span>" + value(v2) + "</span></div>").join("");
      const outgoing = r3.expected.map((v2, i2) => {
        const got = r3.received?.[i2], accepted = r3.actual[i2] !== void 0 && !(fail2?.row === j && fail2.lane === i2);
        return '<div class="object-depot"><small>D' + (i2 + 1) + " \xB7 " + esc(task3.outputs[i2]) + '</small><div class="object-cell"><small>Need</small><span>' + value(asValue(v2)) + '</span></div><div class="object-cell ' + (accepted ? "valid" : got ? "error" : "") + '"><small>Got</small><span>' + (got ? value(got) : "\u2014") + (accepted ? " \u2713" : "") + "</span></div></div>";
      }).join("");
      return '<div class="object-row"><div class="row"><b>Row ' + (j + 1) + "</b>" + (fail2?.row === j ? '<span class="error">Rejected</span>' : r3.actual.filter((v2) => v2 !== void 0).length === task3.outputs.length ? '<span class="valid">\u2713 Delivered</span>' : "") + '</div><div class="object-inputs">' + incoming + '</div><div class="object-outputs">' + outgoing + "</div></div>";
    }).join("");
    show(mission.name, '<div class="tag">' + domains[spec2.d] + " \xB7 " + b2.rows.length + " rows</div><p>" + esc(task3.brief) + '</p><p class="lab-note">' + esc(task3.range) + "</p>" + (fail2 ? '<div class="error output">Row ' + (fail2.row + 1) + " \xB7 D" + (fail2.lane + 1) + " \xB7 " + esc(fail2.reason) + "<br>Need: " + esc(batchValue(b2.rows[fail2.row].expected[fail2.lane])) + "</div>" : "") + validationPanel() + (!fail2 && !b2.complete ? btn("runBatch", "Fast-forward batch", "", "dark fast-forward") : "") + btn("hint", "\u2605\u2605\u2605 \u2264 " + mission.par + " \xB7 Hints " + svg("bulb") + credits(), "", "batch-hints") + '<div class="actions">' + btn("rerun", "Retry", "", "outline") + btn("reroll", "New batch", "", "outline") + btn("close", "Back to work", "", "primary") + '</div><details class="object-domain"><summary>Input banks \xB7 ' + task3.domain.length + ' admissible cases</summary><p class="lab-note">The domain is finite. Paired orders may restrict allowed combinations as described above.</p>' + spec2.banks.map((bank, i2) => "<h4>" + "XY"[i2] + " \xB7 " + bank.length + ' values</h4><div class="object-bank">' + bank.map((v2) => "<span>" + value(v2) + "</span>").join("") + "</div>").join("") + '</details><div class="object-log">' + outputs + "</div>");
  }
  function showBatch() {
    const b2 = sim.batch;
    if (!b2) return;
    if (b2.task.object) return objectBatchPanel();
    if (b2.task.box) return mysteryPanel();
    const task3 = b2.task, fail2 = b2.failure, pair2 = task3.pair;
    const inputs = pair2 ? "X and Y" : "X";
    const explain = fail2 ? '<div class="error output">Row ' + (fail2.row + 1) + " \xB7 D" + (fail2.lane + 1) + " \xB7 " + fail2.reason + " Expected " + esc(fail2.reason.startsWith("Extra shipment") || !b2.active(fail2.row, fail2.lane) ? "no shipment" : batchValue(b2.rows[fail2.row].expected[fail2.lane])) + ", got " + esc(fail2.actual ?? b2.rows[fail2.row].actual[fail2.lane] ?? "\u2014") + ".</div>" : "";
    show(
      mission.name,
      '<div class="tag">' + (id === -2 ? "Daily" : task3.fixed ? "Fixed" : "Random") + " batch \xB7 " + b2.rows.length + " rows</div>" + (task3.dispatch && task3.outputs.length === 1 ? '<p class="lab-note"><b>Solutions \xB7 ' + b2.shipments + " / " + b2.rows.filter((_, i2) => b2.active(i2, 0)).length + "</b></p>" : "") + (task3.brief ? "<p>" + esc(task3.brief) + '</p><p class="lab-note">' + esc(task3.range) + "</p>" : "<p>Connect " + inputs + " on the left. " + task3.outputs.map((name2, i2) => "D" + (i2 + 1) + " needs " + name2.toLowerCase() + ".").join(" ") + (task3.euclid ? " Inputs satisfy 1 \u2264 Y \u2264 X \u2264 12." : "") + "</p>") + (task3.dispatch ? '<p class="lab-note">' + (task3.outputs.length === 1 ? "Only matching inputs may reach D1. A dash means discard this input. Preserve the order of the solutions." : "Each row must reach exactly one depot. A dash means no shipment is due. Keep every item, including nonmatching inputs, and preserve order within each destination.") + "</p>" : "") + (task3.routing ? '<p class="lab-note">A dash means no shipment is due at this depot for that input position. Deliveries are validated by both value and original input positions. Each completed block counts ' + task3.routing.period + " input rows.</p>" : "") + explain + validationPanel() + (!fail2 && !b2.complete ? btn("runBatch", "Fast-forward batch", "", "dark fast-forward") : "") + btn("hint", "\u2605\u2605\u2605 \u2264 " + mission.par + " \xB7 Hints " + svg("bulb") + credits(), "", "batch-hints") + '<table class="batch"><thead><tr><th>#</th><th>X</th>' + (pair2 ? "<th>Y</th>" : "") + task3.outputs.map((_, i2) => '<th colspan="2">D' + (i2 + 1) + "</th>").join("") + '</tr><tr><td colspan="' + (pair2 ? 3 : 2) + '"></td>' + task3.outputs.map(() => "<th>Need</th><th>Got</th>").join("") + "</tr></thead><tbody>" + b2.rows.map(
        (r3, j) => "<tr><td>" + (j + 1) + "</td>" + r3.input.map((x2) => '<td class="inlet">' + x2 + "</td>").join("") + r3.expected.map(
          (v2, i2) => !b2.active(j, i2) ? '<td colspan="2" class="routing-inactive">\u2014</td>' : "<td>" + esc(batchValue(v2)) + '</td><td class="' + (r3.actual[i2] === void 0 ? "empty" : fail2?.row === j && fail2.lane === i2 ? "error" : "valid") + '">' + esc(r3.actual[i2] ?? "\xB7") + "</td>"
        ).join("") + "</tr>"
      ).join("") + '</tbody></table><div class="actions">' + btn("rerun", "Retry", "", "outline") + (task3.fixed || id === -2 ? "" : btn("reroll", "New batch", "", "outline")) + btn("close", "Back to work", "", "primary") + '</div><p class="lab-note">Retry keeps the practice numbers. Validation uses independent test inputs. Required stations, crossings, tunnel endpoints and belts are free. Your best score is saved.</p>'
    );
  }
  var dayLabel = (date, style = "long") => new Date(date).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    month: style === "month" ? "long" : "short",
    day: style === "month" ? void 0 : "numeric",
    year: style === "short" ? void 0 : "numeric"
  });
  var domainLabel = (m3) => m3.task ? "Input Lab" : domains[m3.d];
  var dailyButton = () => btn(
    "calendar",
    svg("daily") + ("Size " + mission.difficulty + "/5"),
    "Daily calendar and size",
    "outline"
  );
  function dayStars(best, par) {
    const n4 = grade(best, par);
    return medals(n4, best, par);
  }
  function savedDate(key2) {
    const date = key2.slice(-10);
    return validDate(date) && date >= firstDay && date <= todayISO() && key2 === "daily" + date;
  }
  var pickedDay = "";
  var highlight = -1;
  var calendarDomains = [...domains, "Input Lab"];
  var dayDomain = (iso) => position(iso).domain;
  var currentDaySolved = (iso) => recordOf(slot === "daily" + iso && !home ? state : read("daily" + iso, void 0)) !== void 0;
  var currentDailyWins = () => [...solvedDays].filter((k) => currentDaySolved(k.slice(-10))).length;
  function highlightDays() {
    const select = $("highlightDomain");
    select.value = String(highlight);
    for (const button of modal.querySelectorAll(".date-grid button[data-a]")) {
      const date = button.dataset.a.slice(7);
      button.classList.toggle("match", highlight >= 0 && dayDomain(date) === highlight);
    }
  }
  function calendar(date = id === -2 ? slot.slice(-10) : todayISO()) {
    const today = todayISO();
    if (!validDate(date) || date > today) date = today;
    if (date < firstDay) date = firstDay;
    const month = date.slice(0, 7), { start: start2, days } = monthGrid(date);
    const prev = shiftMonth(date, -1), next = shiftMonth(date, 1);
    pickedDay = date;
    const key2 = "daily" + date, m3 = daily(date);
    const saved = key2 === slot ? state : read(key2, void 0);
    const best = recordOf(saved);
    const solved = best !== void 0;
    const count = Array.from(solvedDays).filter((key3) => key3.slice(-10, -3) === month && currentDaySolved(key3.slice(-10))).length;
    const nav = (action, text, title2, enabled) => enabled ? btn(action, text, title2, "outline") : '<button class="outline" disabled>' + text + "</button>";
    let grid3 = '<div class="date-grid">' + ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((w2) => "<small>" + w2 + "</small>").join("") + "<i></i>".repeat(start2);
    for (let day = 1; day <= days; day++) {
      const iso = month + "-" + String(day).padStart(2, "0");
      if (iso > today) {
        grid3 += "<button disabled>" + day + "</button>";
        continue;
      }
      const done = currentDaySolved(iso);
      const started = !done && read("daily" + iso, null);
      const status = done ? "Solved" : started ? "Started" : "Unplayed";
      grid3 += btn(
        "pickDay" + iso,
        String(day) + (done ? "<i>\u2713</i>" : started ? "<i>\u2022</i>" : ""),
        dayLabel(iso) + " \xB7 " + calendarDomains[dayDomain(iso)] + " \xB7 " + status,
        [
          done ? "solved" : started ? "started" : "",
          iso === today ? "today" : "",
          iso === date ? "picked" : ""
        ].join(" ")
      );
    }
    grid3 += "</div>";
    const preview = '<section class="date-card"><div class="row"><small>' + dayLabel(date) + " \xB7 " + domainLabel(m3) + "</small><b>" + ("Size " + m3.difficulty + "/5") + "</b></div><h3>" + esc(m3.name) + '</h3><div class="date-goal">' + (m3.lanes ? m3.lanes.map((l, i2) => '<div class="daily-shipment"><b>D' + (i2 + 1) + " \xB7 " + esc(l.name) + "</b><small>" + goalHTML(l) + "</small></div>").join("") : goalHTML(m3)) + '</div><div class="date-record"><span>' + thresholds(m3) + "</span><b>" + (best !== void 0 ? dayStars(best, m3.par) + (Number.isFinite(best) ? " Best " + best : " Solved") : saved ? "Started" : "") + '</b></div><div class="date-actions">' + btn(
      "playDate",
      solved ? "Replay" : saved ? "Resume" : date === today ? "Play today" : "Play challenge",
      "",
      "primary"
    ) + "</div></section>";
    show(
      "Daily calendar",
      '<div class="calendar-body"><div class="calendar-month"><div class="date-nav">' + nav("prevMonth", "\u2039", "Previous month", prev >= firstDay) + "<b>" + dayLabel(date, "month") + "</b>" + nav("nextMonth", "\u203A", "Next month", next <= today) + btn("today", "Today", "", "dark") + "</div>" + grid3 + '<div class="date-key"><b>\u2713 ' + count + ' solved</b><span>\u2022 Started</span><select id="highlightDomain" aria-label="Highlight dates by domain"><option value="-1">All domains</option>' + calendarDomains.map((d, i2) => '<option value="' + i2 + '">' + d + "</option>").join("") + "</select></div></div><div>" + preview + '<p class="date-note">One hint credit per date. Replays keep your layout and best score.</p></div></div>'
    );
    const selector = $("highlightDomain");
    selector.onchange = () => {
      highlight = Number(selector.value);
      highlightDays();
    };
    highlightDays();
    const selected2 = modal.querySelector(".picked");
    selected2?.setAttribute("aria-pressed", "true");
    modal.querySelector(".today")?.setAttribute("aria-current", "date");
  }
  function navigateDaily(action) {
    if (action === "calendar") {
      highlight = -1;
      calendar();
      return true;
    }
    if (action === "today") {
      highlight = -1;
      calendar(todayISO());
      return true;
    }
    if (action === "prevMonth" || action === "nextMonth") {
      const dest = shiftMonth(pickedDay, action === "prevMonth" ? -1 : 1);
      if (dest >= firstDay && dest <= todayISO()) {
        const n4 = Math.min(monthGrid(dest).days, Number(pickedDay.slice(-2)));
        calendar(dest.slice(0, 8) + String(n4).padStart(2, "0"));
      }
      return true;
    }
    if (action.startsWith("pickDay")) {
      const date = action.slice(7);
      if (validDate(date) && date >= firstDay && date <= todayISO()) calendar(date);
      return true;
    }
    if (action === "playDate") {
      const key2 = "daily" + pickedDay;
      if (savedDate(key2)) start(-2, key2, true);
      return true;
    }
    return false;
  }
  function industrialLiveCounts() {
    const start2 = sim.time - windowTicks;
    for (const row of industrialTimes) while (row.length && row[0] <= start2) row.shift();
    return industrialTimes.map((row) => row.length);
  }
  function growthProgress() {
    return id === growthId && !home && state.growth ? state.growth : read(growthSlot, void 0)?.growth ?? { stage: 0, records: [], archives: [] };
  }
  var growthStars = (g2) => g2.records.reduce((n4, r3, i2) => n4 + (timingCurrent(r3, growthOrders[i2]) ? rating(r3.plan.cost, growthOrders[i2]) : 1), 0);
  function growthMenu() {
    const g2 = growthProgress(), current = id === growthId && !home && reviewingGrowth === void 0;
    show(
      "Industrial Frontier",
      '<div class="row"><b>' + g2.records.length + " / " + growthStages.length + " phases certified</b>" + btn("menu", "Factory map", "", "outline") + "</div><p>One persistent site, twenty customers at its peak. New contracts and higher quotas unlock only after commissioning.</p>" + (reviewingGrowth !== void 0 && !home ? '<div class="output">Reviewing phase ' + (reviewingGrowth + 1) + " \xB7 Main factory is still at phase " + (g2.stage + 1) + ".</div>" : "") + '<div class="actions">' + btn(current ? "close" : "load" + growthId, current ? "Return to factory" : g2.records.length || read(growthSlot, null) ? "Continue factory" : "Start factory", "", "primary") + (current && state.done && g2.stage + 1 < growthStages.length ? btn("growthExpand", "Expand factory", "", "primary") : "") + '</div><div class="metric-cards"><div><small>Active contracts</small><b>' + growthOrders[g2.stage].lanes.length + "</b></div><div><small>Frontier stars</small><b>" + growthStars(g2) + " / " + growthStages.length * 3 + "</b></div></div>" + growthStages.map((s2, i2) => {
        const record = g2.records[i2], active = i2 === g2.stage, done = !!record, arch = g2.archives[i2], current2 = timingCurrent(record, growthOrders[i2]);
        const badges = arch ? Object.values(distinctions(arch.engineering, arch.production, growthOrders[i2])).filter(Boolean).length : 0;
        return '<section class="growth-phase ' + (active ? "active" : "") + '"><div class="row"><span class="growth-phase-number">' + String(i2 + 1).padStart(2, "0") + "</span><b>" + esc(s2.name) + '</b><span class="growth-phase-state ' + (done ? "good" : "") + '">' + (done ? current2 ? record.commissionVersion === commissionVersion ? "Certified" : "Prior test" : "Previous rules" : active ? "Active" : "Locked") + "</span></div><small>" + esc(domains[s2.domain]) + " \xB7 " + growthOrders[i2].lanes.length + " depots" + (s2.raised.length ? " \xB7 Higher rates" : "") + "</small>" + (active ? "<p>" + esc(s2.brief) + "</p>" : "") + (record ? '<div class="row"><span class="growth-stars">' + medals(current2 ? rating(record.plan.cost, growthOrders[i2]) : 1, current2 ? record.plan.cost : void 0, growthOrders[i2].par) + '</span><span class="growth-record">' + record.plan.cost + " machines \xB7 " + badges + "/3 badges</span>" + btn("growthCheckpoint" + i2, "Checkpoint", "", "outline") + (i2 < g2.stage ? btn("growthReview" + i2, reviewingGrowth === i2 ? "Current review" : read(reviewSlot(i2), null) ? "Resume review" : "Review phase", "", "outline") : "") + "</div>" : "") + "</section>";
      }).join("")
    );
  }
  function growthWin(reward = 0, earned = 0) {
    if (reviewingGrowth !== void 0) {
      const g3 = growthProgress(), i2 = reviewingGrowth, rec3 = g3.records[i2];
      show("Phase review certified", '<div class="tag">' + svg("flag") + esc(mission.name) + '</div><div class="medals">' + medals(rating(rec3?.plan.cost, mission), rec3?.plan.cost, mission.par) + "</div>" + newAchievementPanel(earned) + "<p>Phase " + (i2 + 1) + ' records updated. Your main factory and later contracts are unchanged.</p><div class="output">Best ' + rec3.plan.cost + " machines \xB7 " + growthStars(g3) + ' Frontier stars</div><div class="actions">' + btn("load" + growthId, "Return to main factory", "", "primary") + btn("close", "Keep optimizing", "", "outline") + btn("growthMenu", "Roadmap", "", "outline") + "</div>");
      return;
    }
    const g2 = state.growth, stage = g2.stage, rec2 = g2.records[stage], last2 = stage === growthStages.length - 1, grade2 = rating(rec2?.plan.cost, mission);
    show(
      last2 ? "Frontier complete" : "Phase certified",
      '<div class="tag">' + svg("flag") + esc(mission.name) + '</div><div class="medals">' + medals(grade2, rec2?.plan.cost, mission.par) + "</div>" + (reward ? '<div class="hint-earned">' + svg("bulb") + "+" + reward + " hint credit" + (reward === 1 ? "" : "s") + " \xB7 " + credits() + " available</div>" : "") + newAchievementPanel(earned) + "<p>All " + mission.lanes.length + ' depots passed commissioning. Zero rejections.</p><div class="output">Best ' + (rec2?.plan.cost ?? machineCount()) + " machines \xB7 " + thresholds(mission) + "</div><p>" + g2.records.length + " / " + growthStages.length + " phases certified \xB7 " + growthStars(g2) + " Frontier stars</p>" + (last2 ? "<p>All twenty customers are under contract. Keep optimizing your metropolis.</p>" : "<p>Next: two new customers" + (growthStages[stage + 1].raised.length ? " and higher quotas" : "") + ". Your factory stays in place.</p>") + '<div class="actions">' + btn(last2 ? "close" : "growthExpand", last2 ? "Keep building" : "Expand factory", "", "primary") + '</div><div class="actions order-actions">' + (!last2 ? btn("close", "Keep building", "", "outline") : "") + btn("growthMenu", "Roadmap", "", "outline") + '</div><div class="actions">' + btn("scores", "Technology \xB7 " + researchPoints() + " RP", "", "outline") + btn("production", "Factory report", "", "outline") + "</div>"
    );
  }
  function growthExpansion() {
    if (id !== growthId || !state.growth) return;
    const g2 = state.growth, next = g2.stage + 1;
    if (next >= growthStages.length) {
      growthWin();
      return;
    }
    if (!state.done || !g2.records[g2.stage]) {
      show("Commission this phase first", '<p>Expansion requires a currently certified factory. Retest the working layout or restore its verified checkpoint before expanding.</p><div class="actions">' + btn("industrialReport", "Production lines", "", "primary") + (g2.records[g2.stage] ? btn("growthCheckpoint" + g2.stage, "Checkpoint", "", "outline") : "") + "</div>");
      return;
    }
    const m3 = growthOrders[next], previous = mission.industrial.quotas, quota = m3.industrial.quotas, raised = previous.map((n4, i2) => n4 < quota[i2] ? i2 : -1).filter((i2) => i2 >= 0);
    show("Accept new contracts", '<div class="tag">Phase ' + (next + 1) + " \xB7 " + esc(m3.name) + "</div>" + (m3.d > mission.d ? '<div class="output">New tools unlocked \xB7 ' + esc(domains[m3.d]) + "</div>" : "") + "<h3>New customers</h3>" + m3.lanes.slice(-2).map((l, j) => '<div class="growth-contract"><div class="row"><b>D' + (previous.length + j + 1) + " \xB7 " + esc(l.name) + "</b><span>" + quotaRate(quota[previous.length + j]) + '/min</span></div><div class="output">' + goalHTML(l, true) + "</div></div>").join("") + (raised.length ? "<h3>Increased quotas</h3>" + raised.map((i2) => '<div class="reading"><span>D' + (i2 + 1) + "</span><b>" + quotaRate(previous[i2]) + " \u2192 " + quotaRate(quota[i2]) + "/min</b></div>").join("") : "") + '<p>All existing equipment and depot positions stay. Undo history restarts at expansion; checkpoints remain accessible.</p><div class="actions">' + btn("win", "Not yet", "", "outline") + btn("growthExpandYes", "Accept contracts", "", "primary") + "</div>");
  }
  function advanceGrowth() {
    if (id !== growthId || !state.growth || !state.done) return;
    const g2 = state.growth, next = g2.stage + 1;
    if (next >= growthStages.length || !g2.records[g2.stage]) return;
    const cells = growSite(state.cells, next);
    if (!cells) {
      show("No room for new depots", "<p>Free at least two occupied tiles before commissioning and expanding again. Your factory has not changed.</p>" + btn("close", "Back to floor", "", "primary"));
      return;
    }
    mission = growthOrders[next];
    state = { cells, count: 0, done: false, growth: { stage: next, records: [...g2.records], archives: [...g2.archives] } };
    undo = [];
    redo = [];
    mapOverride = void 0;
    cancelCopy();
    cancelRelocation();
    closeInspect();
    hide();
    tool = "pan";
    dir = 0;
    res = "2";
    rebuild();
    focusLane = mission.lanes.length - 2;
    order2();
    tools();
    fit();
    save();
    jump(focusLane);
    save();
    toast("Two new contracts \xB7 Existing factory retained");
  }
  function growthCheckpoint(i2) {
    const g2 = growthProgress(), record = g2.records[i2], arch = g2.archives[i2];
    if (!record) return;
    const awards = arch ? distinctions(arch.engineering, arch.production, growthOrders[i2]) : void 0;
    const restore = (kind, label2) => id === growthId && reviewingGrowth === void 0 ? btn("growthRestore" + i2 + "-" + kind, label2, "", "outline") : "";
    show(
      "Phase " + (i2 + 1) + " checkpoint",
      "<h3>" + esc(growthStages[i2].name) + '</h3><div class="metric-cards"><div><small>Machines</small><b>' + record.plan.cost + "</b></div><div><small>Occupied tiles</small><b>" + record.footprint + "</b></div></div><p>" + (timingCurrent(record, growthOrders[i2]) ? record.commissionVersion === commissionVersion ? "Verified layout from this phase." : "Checkpoint from the previous commissioning test." : "Saved checkpoint under previous industrial rules. Recommission with the current quotas.") + " All " + growthOrders[i2].lanes.length + " then-active depots passed commissioning.</p>" + (id === growthId && reviewingGrowth === void 0 ? "<p>Restore this factory as a construction base for the current phase. Any later mandatory depots will be added to the archived floor; newer production equipment will be replaced. Progress and records stay intact. Undo restores the current floor.</p>" : "") + (i2 < g2.stage ? "<p>Review this phase independently with its original depots and current rules. Changes and newly certified records never replace the main factory.</p>" : "") + '<div class="actions">' + btn("growthMenu", "Roadmap", "", "outline") + (i2 < g2.stage ? btn("growthReview" + i2, "Review phase", "", "primary") : "") + restore("best", "Restore best machines") + "</div>" + (arch ? '<h3>Independent engineering records</h3><div class="growth-archive"><div class="reading"><span>Compact ' + (awards?.compact ? "\u2713" : "") + "</span><b>" + arch.engineering.compact?.footprint + " tiles</b></div>" + restore("compact", "Restore compact") + '</div><div class="growth-archive"><div class="reading"><span>Supply efficiency ' + (awards?.supply ? "\u2713" : "") + "</span><b>" + (arch.engineering.supply ? sourceCount(arch.engineering.supply) : "\u2014") + " sources</b></div>" + restore("supply", "Restore supply") + '</div><div class="growth-archive"><div class="reading"><span>Reserve capacity ' + (awards?.reserve ? "\u2713" : "") + "</span><b>" + Math.round(reserveScore(arch.production, growthOrders[i2]) * 100) + "%</b></div>" + restore("rate", "Restore best benchmark") + "</div>" : "")
    );
  }
  function handleGrowth(a2) {
    if (a2 === "growthMenu") {
      growthMenu();
      return true;
    }
    const review = /^growthReview(\d+)$/.exec(a2);
    if (review) {
      const i3 = Number(review[1]);
      if (!home && reviewingGrowth === i3) {
        hide();
        return true;
      }
      start(growthId, void 0, false, i3);
      return true;
    }
    if (a2 === "growthExpand") {
      growthExpansion();
      return true;
    }
    if (a2 === "growthExpandYes") {
      advanceGrowth();
      return true;
    }
    const match = /^growth(Checkpoint|Restore)(\d+)(?:-(best|compact|supply|rate))?$/.exec(a2);
    if (!match) return false;
    const i2 = Number(match[2]);
    if (!validGrowthStage(i2)) return true;
    if (match[1] === "Checkpoint") {
      growthCheckpoint(i2);
      return true;
    }
    if (id !== growthId || !state.growth) return true;
    const arch = state.growth.archives[i2], kind = match[3];
    const r3 = kind === "rate" ? arch?.production : kind === "compact" ? arch?.engineering.compact : kind === "supply" ? arch?.engineering.supply : state.growth.records[i2];
    if (!r3?.plan.tiles) return true;
    const cells = growSite(unpack2(r3.plan.tiles), state.growth.stage);
    if (!cells) {
      toast("Checkpoint does not fit the active contracts");
      return true;
    }
    const before = snapshot();
    state.cells = cells;
    hide();
    updateMap(before);
    fit();
    save();
    toast("Checkpoint restored \xB7 Current phase retained");
    return true;
  }
  function industrialLink(d) {
    const all = d === void 0, indices = all ? industrialOrders.map((_, i2) => i2) : [d * 2, d * 2 + 1], complete = indices.filter((i2) => visibleRecords[industrialStart + i2] !== void 0).length + (all ? Number(visibleRecords[signalStart] !== void 0) : 0);
    return btn("industry", svg("machine") + "<span>Industrial Contracts<small>" + (all ? "Multi-depot throughput & megafactories" : "Continuous production projects") + "</small></span><em>" + complete + " / " + (indices.length + (all ? 1 : 0)) + "</em>", "", "calendar-link industry-link");
  }
  function industrialMenu() {
    show(
      "Industrial Contracts",
      '<div class="row">' + btn("menu", "Factory map", "", "outline") + "<b>" + completedIndustrial() + " / " + (industrialOrders.length + 1) + "</b></div><p>Build large factories that supply every customer at the same time. Each depot has its own minimum production rate. Commissioning verifies three consecutive windows (twelve for circuits with feedback or memory) without a single rejected shipment. Fewer machines earn more stars; belts, crossings and tunnels remain free.</p>" + industrialOrders.map((m3, i2) => {
        const p4 = industrialProjects[i2], open = available(industrialStart + i2);
        const quota = m3.industrial.quotas;
        const prior = read(orderKey(industrialStart + i2), void 0);
        const earned = prior ? Object.values(distinctions(prior.engineering, prior.production, m3)).filter(Boolean).length : 0;
        const req = p4.stage === 2 ? "Certify the first contract in each of the five domains" : p4.stage === 0 ? "Complete 8 " + domains[p4.d] + " foundations" : "Certify " + industrialProjects[i2 - 1].name;
        return (p4.stage !== 1 ? "<h3>" + (p4.stage === 2 ? "Interdisciplinary" : domains[p4.d]) + "</h3>" : "") + btn("load" + (industrialStart + i2), "<b>" + String(i2 + 1).padStart(2, "0") + "</b><span>" + esc(m3.name) + "<small>" + (open ? quota.length + " depots \xB7 " + quotaRate(Math.min(...quota)) + "\u2013" + quotaRate(Math.max(...quota)) + "/min \xB7 \u2605\u2605\u2605 \u2264 " + m3.par + (earned ? " \xB7 " + earned + "/3 badges" : "") : esc(req)) + "</small></span><em>" + (open ? stars(industrialStart + i2) : "Locked") + "</em>", "", "level " + (id === industrialStart + i2 ? "chosen" : "")).replace("<button", open ? "<button" : "<button disabled");
      }).join("") + "<h3>Ordered production</h3>" + btn("load" + signalStart, "<b>12</b><span>" + esc(signalExchange.name) + "<small>" + (available(signalStart) ? "6 depots \xB7 ordered 2:1 export \xB7 \u2605\u2605\u2605 \u2264 " + signalExchange.par : "Complete 8 Sequences foundations") + "</small></span><em>" + (available(signalStart) ? stars(signalStart) : "Locked") + "</em>", "", "level " + (id === signalStart ? "chosen" : "")).replace("<button", available(signalStart) ? "<button" : "<button disabled")
    );
  }
  function loadTrialRecord() {
    return loadTrialView(state.loadTrial, mission);
  }
  function hasLoadReport() {
    return supportsLoadTrial(mission) || !!loadTrialRecord();
  }
  function collectionRules() {
    const quota = mission.industrial.quotas, scenarios = loadScenarios(mission);
    const ranges = (pattern) => {
      const runs = [];
      let start2 = -1;
      for (let i2 = 0; i2 <= pattern.length; i2++) {
        if (pattern[i2] === "1" && start2 < 0) start2 = i2;
        else if (pattern[i2] !== "1" && start2 >= 0) {
          runs.push(start2 + 1 + "\u2013" + i2);
          start2 = -1;
        }
      }
      return runs.join(", ");
    };
    return '<details class="benchmark-info"><summary>Batch collection schedule \xB7 ticks 1\u201360</summary><p>Customers collect in batches; closed depots accept nothing. The unchanged floor must pass 12 consecutive windows. This trial is optional and does not affect the stars or standard commissioning.</p>' + scenarios.map((m3) => m3.depotService.map((p4, i2) => '<div class="reading"><span>D' + (i2 + 1) + " \xB7 " + quota[i2] + " required</span><b>" + ranges(p4) + "</b></div>").join("")).join("") + "<p>The schedule repeats every 60 ticks. The displayed intervals are inclusive.</p></details>";
  }
  function loadTrialReport() {
    if (supportsLoadTrial(mission)) {
      if (reportDataset !== "load") clearFlowOverlay();
      reportDataset = "load";
      industrialReport();
    } else recordsReport();
  }
  function runLoadTrial() {
    if (!supportsLoadTrial(mission)) return;
    clearFlowOverlay();
    reportDataset = "load";
    const serial = ++benchmarkRun, key2 = slot, trial = new LoadTrial(state.cells, mission, true);
    show("Load trial running", '<p>Testing an independent copy of the factory. The working layout and its commissioning records will not change.</p><progress id="loadProgress" max="1" value="0"></progress><p id="loadText" role="status">Warming up\u2026</p><div class="actions">' + btn("loadTrial", "Cancel", "", "outline") + "</div>");
    const work = () => {
      if (serial !== benchmarkRun || slot !== key2 || !modal.open || !$("loadProgress")) return;
      const stop = performance.now() + 14;
      do {
        trial.step();
      } while (!trial.done && performance.now() < stop);
      $("loadProgress").value = trial.progress;
      const t3 = trial.active;
      $("loadText").textContent = loadTrialNames[trial.phase] + " \xB7 " + (t3.factory.time <= t3.warmup ? "Warming up \xB7 " + t3.factory.time + " / " + t3.warmup : "Measuring \xB7 " + Math.min(t3.measurementTicks, t3.factory.time - t3.warmup) + " / " + t3.measurementTicks);
      if (!trial.done) {
        setTimeout(work, 0);
        return;
      }
      const r3 = trial.record();
      if (r3 && betterLoadTrial(r3, loadTrialRecord())) {
        state.loadTrial = r3;
        save();
      }
      latestLoad = { slot: key2, trial };
      flowLane = reportDepots().find((r4) => r4.priority === 0)?.lane ?? -1;
      loadTrialReport();
    };
    setTimeout(work, 0);
  }
  function handleLoadTrial(a2) {
    if (a2 === "loadTrial") {
      benchmarkRun++;
      loadTrialReport();
      return true;
    }
    if (a2 === "loadTrialRun") {
      runLoadTrial();
      return true;
    }
    if (a2.startsWith("loadAt")) {
      const [x2, y2] = a2.slice(6).split(",").map(Number), c6 = find({ x: x2, y: y2 });
      if (!c6) return true;
      hide();
      closeInspect();
      cam.s = Math.min(75, Math.max(45, innerWidth / 10));
      const top = $("order").getBoundingClientRect().bottom + 10, bottom = $("zoom").getBoundingClientRect().top - 10;
      cam.x = innerWidth * 0.58 - x2 * cam.s;
      cam.y = (bottom > top ? (top + bottom) / 2 : innerHeight * 0.53) - y2 * cam.s;
      inspect(c6);
      scaleUI();
      return true;
    }
    if (a2 === "restoreLoadAsk" && loadTrialRecord()) {
      show("Restore load-tested factory?", '<p>Replace the working floor with the archived load-tested layout. Undo restores the previous floor. Stars and other records are retained.</p><div class="actions">' + btn("report-records", "Cancel", "", "outline") + btn("restoreLoad", "Restore", "", "primary") + "</div>");
      return true;
    }
    if (a2 === "restoreLoad" && loadTrialRecord()?.plan.tiles) {
      const before = snapshot();
      state.cells = unpack2(loadTrialRecord().plan.tiles);
      hide();
      updateMap(before);
      fit();
      toast("Load-tested factory restored");
      return true;
    }
    return false;
  }
  function engineeringMarkup() {
    if (!mission.industrial || mission.logistics) return "";
    const goals = engineeringGoals(mission), current = timingCurrent(state.production, mission), record = current ? state.production : void 0, archive = current ? state.engineering : void 0;
    const awards = distinctions(archive, record, mission);
    const c6 = archive?.compact ?? record, s2 = archive?.supply ?? record;
    const card = (title2, value, target, earned, restore, description) => '<section class="engineering-card"><div class="row"><b>' + title2 + '</b><span class="engineering-medal ' + (earned ? "earned" : "") + '">' + (earned ? "\u2713 Earned" : "Not earned") + "</span></div><strong>" + value + "</strong><small>" + target + "</small><p>" + description + "</p>" + (restore ? btn(restore, "Restore this factory", "", "outline") : "") + "</section>";
    return "<h3>Engineering distinctions \xB7 " + Object.values(awards).filter(Boolean).length + " / 3</h3><p>Optional achievements, independent of the three stars. Every record must pass commissioning. Different layouts may earn different distinctions.</p>" + card("Compact", c6 ? c6.footprint + " tiles" : "\u2014", "Target \u2264 " + (goals?.compact ?? "\u2014") + " occupied tiles", awards.compact, c6 ? "restoreEngineeringCompact" : "", "Reduce the footprint, including belts, crossings and depots.") + card("Supply efficiency", s2 ? sourceCount(s2) + " sources" : "\u2014", "Target \u2264 " + (goals?.sources ?? "\u2014") + " raw sources", awards.supply, s2 ? "restoreEngineeringSupply" : "", "Share intermediate streams instead of duplicating raw supply.") + card("Reserve capacity", record ? Math.round(100 * reserveScore(record, mission)) + "% of reserve" : "\u2014", mission.foundry?.pilot && mission.foundry.previous === mission.lanes?.length ? "Target \xB7 additional output at rebalanced depots" : id === growthId || mission.foundry ? "Target \xB7 additional output at selected depots" : "Target \xB7 additional output at every eligible depot", awards.reserve, record ? "restoreProductionAsk" : "", mission.foundry?.pilot && mission.foundry.previous === mission.lanes?.length ? "The rebalanced depots must reach their reserve quotas while all other customers retain their quotas." : id === growthId || mission.foundry ? "Selected depots must reach their reserve quotas; all other customers must still meet their current quotas in every window." : "Every depot must achieve its increased quota in all three windows. Maximum-rate depots stay at " + quotaRate(quotaCeiling(mission)) + "/min.") + '<details class="benchmark-info"><summary>Reserve quotas by depot</summary>' + reserveQuotas(mission).map((n4, i2) => '<div class="reading"><span>D' + (i2 + 1) + "</span><b>" + quotaRate(mission.industrial.quotas[i2]) + " \u2192 " + quotaRate(n4) + "/min</b></div>").join("") + "</details>";
  }
  function recordsReport() {
    const target = mission.count ? mission.par : void 0, best = state.best;
    const gap3 = target === void 0 ? "" : best === void 0 ? "No verified machine record yet." : best < target ? "Personal record beats the reference by " + (target - best) + " machines." : best === target ? "Personal record matches the reference." : "Personal record: " + (best - target) + " above the three-star target.";
    const record = mission.industrial ? timingCurrent(state.production, mission) ? state.production : void 0 : state.production?.cadence === benchmarkCadence ? state.production : void 0;
    const archived = state.production && !record;
    const oldProtocol = !!(mission.industrial && record && record.commissionVersion !== commissionVersion);
    const compact2 = state.compactBest ?? savedLayout(state)?.length;
    const load = hasLoadReport() ? loadTrialRecord() : void 0;
    const benchmark = record ? '<section class="engineering-card"><b>' + (mission.industrial ? "Best commissioned throughput" : "Best benchmark \xB7 " + ["Unranked", "Bronze", "Silver", "Gold"][speedTier(record.counts)]) + "</b><strong>" + speedRate(minCount(record.counts)) + "/min</strong><small>Slowest depot \xB7 " + record.plan.cost + " machines \xB7 " + record.footprint + " tiles</small>" + (record.windows ? '<details class="benchmark-info"><summary>Archived validated windows</summary><p>' + testedWindows(record).length + " windows. Continued operation is not established by this archived record.</p>" + record.counts.map((n4, i2) => '<div class="reading"><span>D' + (i2 + 1) + "</span><b>" + Math.min(...testedWindows(record).map((w2) => w2[i2])) + " / " + mission.industrial.quotas[i2] + "</b></div>").join("") + (record.freightRegimes ?? []).map((r3) => "<h3>" + esc(r3.name) + "</h3>" + r3.windows[0].map((_, i2) => '<div class="reading"><span>D' + (i2 + 1) + "</span><b>" + Math.min(...r3.windows.map((w2) => w2[i2])) + " / window</b></div>").join("")).join("") + "</details>" : "") + btn("restoreProductionAsk", "Restore this factory", "", "outline") + "</section>" : "";
    reportShell("records", '<div class="metric-cards optimization-metrics"><div><small>Current</small><b>' + machineCount() + "</b></div><div><small>Best result</small><b>" + (best ?? "\u2014") + "</b></div><div><small>3-star reference</small><b>" + (target ?? "\u2014") + "</b></div></div>" + (target === void 0 ? "" : "<p>" + esc(gap3) + '</p><p class="lab-note">The reference is verified, not a proven minimum. A cheaper floor still has to pass the order.</p>') + '<div class="actions">' + (state.plan ? btn("bestFactory", "Restore best factory", "", "outline") : "") + (mission.count && state.done ? btn("opt", "Retry for a better record", "", "outline") : "") + "</div>" + (benchmark || archived ? "<h3>Archived throughput</h3>" + benchmark + (oldProtocol ? '<p class="lab-note">Archived under the previous commissioning protocol. Re-test to verify the current floor.</p>' : "") + (archived ? '<p class="lab-note">Previous benchmark retained. Its conditions differ from the current test.</p>' + btn("restoreProductionAsk", "Restore previous benchmark", "", "outline") : "") : "") + (!mission.industrial && mission.count ? '<h3>Compactness</h3><div class="output">Best verified footprint \xB7 ' + (compact2 ?? "\u2014") + " tiles<br>Compact target \xB7 \u2264 " + compactTarget(mission, state.cells.filter(isFixed).length) + " tiles" + (compact2 !== void 0 && compact2 <= compactTarget(mission, state.cells.filter(isFixed).length) ? " \xB7 \u2713 Earned" : "") + "</div>" : "") + engineeringMarkup() + (load ? '<section class="engineering-card"><b>\u2713 Batch collection passed</b><strong>' + load.plan.cost + " machines</strong><small>" + load.plan.tiles.length + ' tiles \xB7 archived layout</small><details class="benchmark-info"><summary>Archived lowest output per window</summary>' + load.windows.map((w2) => mission.industrial.quotas.map((q5, i2) => '<div class="reading"><span>D' + (i2 + 1) + "</span><b>" + Math.min(...w2.map((row) => row[i2])) + " / " + q5 + "</b></div>").join("")).join("") + "</details>" + btn("restoreLoadAsk", "Restore load-tested factory", "", "outline") + "</section>" : "") + (supportsLoadTrial(mission) && !load ? "<h3>Batch collection</h3><p>No qualified load trial yet.</p>" + btn("loadTrial", "View load test", "", "outline") : "") + (mission.foundry && mission.foundry.stage > 0 && read(activeOrderKey(id - 1), void 0)?.plan ? btn("foundryRestore", "Previous checkpoint", "", "outline") : ""));
  }
  function engineeringPanel() {
    recordsReport();
  }
  function handleEngineering(a2) {
    if (a2 === "engineering") {
      engineeringPanel();
      return true;
    }
    const match = /^(restoreEngineering|confirmEngineering)(Compact|Supply)$/.exec(a2);
    if (!match) return false;
    if (!mission.industrial) return true;
    const record = state.engineering?.[match[2] === "Compact" ? "compact" : "supply"] ?? state.production;
    if (!record?.plan.tiles) return true;
    if (match[1] === "restoreEngineering") {
      show("Restore archived factory?", "<p>Restore the independently commissioned " + match[2].toLowerCase() + ' record. The current floor is replaced; Undo restores it. All stars and engineering records stay intact.</p><div class="actions">' + btn("engineering", "Cancel", "", "outline") + btn("confirmEngineering" + match[2], "Restore", "", "primary") + "</div>");
    } else {
      const before = snapshot();
      state.cells = unpack2(record.plan.tiles);
      hide();
      updateMap(before);
      fit();
      toast("Archived factory restored");
    }
    return true;
  }
  var flowPage = 0;
  var flowRawOpen = false;
  var flowHighlights = [];
  var flowMode = false;
  var flowLane = -1;
  var flowFilter = "issues";
  var flowLabels = { fault: "Error", missing: "Missing input", blocked: "Back-pressure", idle: "No output", running: "Transferring" };
  var flowColors = { fault: "#b52a25", missing: "#6e459d", blocked: "#e48828", idle: "#53697b", running: "#23866c" };
  function clearFlowOverlay() {
    flowMode = false;
    flowLane = -1;
    flowPage = 0;
    flowRawOpen = false;
    flowHighlights = [];
    $("flowHint").hidden = true;
  }
  function flowData() {
    return reportTest()?.diagnostics;
  }
  function flowReport() {
    const t3 = reportTest(), d = flowData();
    if (!mission.lanes) flowLane = -1;
    else if (flowLane >= mission.lanes.length) flowLane = -1;
    const selectedLane = mission.lanes ? flowLane : 0, scope2 = flowLane >= 0 && d ? d.scope(flowLane) : void 0;
    const rows = mission.industrial ? reportDepots(t3) : [];
    const row = rows.find((r3) => r3.lane === selectedLane);
    const deficient = row ? row.priority === 0 : !!t3 && (selectedLane < 0 ? !t3.operationQualified : t3.counts[selectedLane] < mission.count || !!t3.rejectedByLane[selectedLane]);
    const status = (m3) => d.status(m3, flowLane);
    const all = d && d.ticks ? [...d.metrics.values()].filter((m3) => !scope2 || scope2.has(key(m3.x, m3.y))) : [];
    const candidates = all.filter((m3) => flowFilter === "all" || (flowFilter === "conveyors" ? ["belt", "cross", "tunnelIn", "tunnelOut"].includes(m3.id) : !["belt", "cross"].includes(m3.id) && status(m3) !== "running")).sort((a2, b2) => flowRank[status(a2)] - flowRank[status(b2)] || b2.faults - a2.faults || b2.blocked - a2.blocked || a2.sent - b2.sent);
    const pageSize = 14, pages = Math.max(1, Math.ceil(candidates.length / pageSize));
    flowPage = Math.max(0, Math.min(pages - 1, flowPage));
    const locate = (x2, y2, id2) => img(id2, id2 === "src" ? sim.at(x2, y2)?.res ?? "2" : "2", sim.at(x2, y2)?.dir ?? 0);
    const metricRow = (m3) => {
      const flag2 = status(m3), { sent, blocked } = d.scopedCounts(m3, flowLane), out = Math.round(sent * 6e4 / (350 * d.ticks)), held = Math.round(100 * blocked / d.ticks);
      return btn("flowAt" + m3.x + "," + m3.y, locate(m3.x, m3.y, m3.id) + "<span>" + esc(catalog[m3.id][0]) + " \xB7 " + m3.x + ", " + m3.y + "<small>" + esc(m3.error ?? (m3.missing ? m3.missing + " input(s) missing" : out + "/min out \xB7 " + held + "% held" + (m3.busy ? " \xB7 " + Math.round(100 * m3.busy / d.ticks) + "% processing" : ""))) + '</small></span><em style="color:' + flowColors[flag2] + '">' + flowLabels[flag2] + "</em>", "", "level flow-row");
    };
    const causes = deficient && d?.ticks && (!mission.lanes || flowLane >= 0) ? d.causes(selectedLane) : [];
    const uniqueCauses = causes.filter((c6, i2) => i2 === 0 || !(c6.kind === "supply" && causes.slice(0, i2).filter((v2) => v2.kind === "supply").length >= 3)).slice(0, 8);
    flowHighlights = uniqueCauses;
    const causeRow = (c6) => btn("flowAt" + c6.x + "," + c6.y, locate(c6.x, c6.y, c6.id) + "<span><b>" + esc(c6.title) + "</b><small>" + esc(catalog[c6.id][0]) + " \xB7 " + c6.x + ", " + c6.y + "</small><small>" + esc(c6.detail) + '</small></span><em class="' + (c6.observed ? "cause-observed" : "cause-possible") + '">' + (c6.observed ? "Observed" : "Possible") + "</em>", "", "level flow-row cause-row");
    const rejection = t3 && selectedLane >= 0 ? t3.rejectedByLane[selectedLane] ?? 0 : 0;
    const rejected = rejection ? '<div class="output industry-fail"><b>D' + (selectedLane + 1) + " \xB7 " + rejection + " rejected shipments</b><br>" + esc(t3.rejectionReason[selectedLane]) + " (includes warm-up).</div>" : "";
    const summary = row ? '<div class="diagnostic-focus ' + (row.priority === 0 ? "industry-fail" : "") + '"><b>D' + (row.lane + 1) + " \xB7 " + esc(mission.lanes[row.lane].name) + "</b>" + (row.worst !== void 0 ? "<small>Worst window " + (row.worstWindow + 1) + " \xB7 " + row.worst + " / " + row.quota + " required" + (row.deficit ? " \xB7 deficit " + row.deficit : "") + "</small>" : "<small>No measured window for this condition.</small>") + btn("jump" + row.lane, "Locate depot", "", "outline") + "</div>" : "";
    const testAction = reportDataset === "load" ? "loadTrialRun" : "benchmark";
    const measured = !!d?.ticks;
    reportShell("diagnostics", datasetSelector() + (mission.lanes ? '<div class="report-picker"><label for="flowScope">Trace to depot</label><select id="flowScope"><option value="-1">Entire factory</option>' + mission.lanes.map((m3, i2) => '<option value="' + i2 + '" ' + (flowLane === i2 ? "selected" : "") + ">D" + (i2 + 1) + " \xB7 " + esc(m3.name) + "</option>").join("") + "</select></div>" : "") + summary + rejected + (t3?.layoutError ? '<div class="output industry-fail">' + esc(t3.layoutError) + "</div>" : "") + (row?.origin ? '<div class="output industry-fail">Origin-specific quota failed for this depot. Check its incoming freight streams and required origin mix.</div>' : "") + (measured ? "<h3>" + (deficient ? "Likely causes" : "Flow observations") + "</h3>" + (mission.lanes && flowLane < 0 ? "<p>Choose an affected depot to trace the exact incoming line and any blocked shared branch.</p>" : !deficient ? "<p>No measured quota failure for this depot. Held output or idle equipment may be intentional.</p>" : uniqueCauses.length ? '<p class="lab-note">Observed evidence does not establish a unique cause. Possible findings need investigation.</p>' + uniqueCauses.map(causeRow).join("") : "<p>No single equipment fault was established. Check the delivered values, required origins, schedules and the measured flow below.</p>") + '<div class="actions">' + btn("flowOverlay", flowMode ? "Hide overlay" : "Show on floor", "", "primary") + '</div><details class="benchmark-info report-raw" id="rawFlow" ' + (flowPage > 0 || flowFilter !== "issues" ? "open" : "") + "><summary>Detailed tile measurements \xB7 " + all.length + ' tiles</summary><p class="lab-note">' + d.ticks + ' measured ticks. Crossing channels are scoped independently. Held cargo is an observation, not necessarily a fault.</p><div class="actions flow-tabs">' + ["issues", "conveyors", "all"].map((f2) => btn("flowFilter-" + f2, { issues: "Machine issues", conveyors: "Belts", all: "All tiles" }[f2], "", "outline " + (flowFilter === f2 ? "chosen" : ""))).join("") + '</div><div class="flow-summary">' + ["fault", "missing", "blocked", "idle", "running"].map((flag2) => '<span style="color:' + flowColors[flag2] + '">' + flowLabels[flag2] + " " + all.filter((m3) => status(m3) === flag2).length + "</span>").join("") + "</div>" + (candidates.length ? candidates.slice(flowPage * pageSize, (flowPage + 1) * pageSize).map(metricRow).join("") : "<p>No matching tiles.</p>") + (pages > 1 ? '<div class="actions">' + (flowPage > 0 ? btn("flowPrev", "Previous", "", "outline") : "") + "<span>Page " + (flowPage + 1) + " / " + pages + "</span>" + (flowPage + 1 < pages ? btn("flowNext", "Next", "", "outline") : "") + "</div>" : "") + "</details>" : (supportsBenchmark(mission) ? "<p>No flow measurements for this unchanged floor and operating condition. Run " + (reportDataset === "load" ? "the load trial" : mission.industrial ? "commissioning" : "a benchmark") + " to trace actual delivery deficits.</p>" : "<p>This order has no continuous production benchmark. Inspect the layout below" + (mission.task ? " or open the batch log" : "") + ".</p>") + (supportsBenchmark(mission) ? btn(testAction, reportDataset === "load" ? "Run load trial" : mission.industrial ? "Commission factory" : "Run benchmark", "", "primary") : "")) + '<details class="benchmark-info report-raw" ' + (!measured ? "open" : "") + "><summary>Layout optimization</summary>" + optimizationMarkup() + "</details>");
    const raw2 = document.getElementById("rawFlow");
    if (raw2 && flowRawOpen) raw2.open = true;
    const picker = document.getElementById("flowScope");
    if (picker) picker.onchange = () => {
      flowLane = Number(picker.value);
      flowPage = 0;
      if (flowMode) $("flowHint").textContent = (flowLane >= 0 ? "D" + (flowLane + 1) + " \xB7 " : "") + "Flow overlay \xB7 Hide";
      flowReport();
    };
  }
  function handleFlow(a2) {
    if (a2.startsWith("report-condition-")) {
      const next = a2.slice(17);
      if (reportOptions().some((r3) => r3.id === next)) {
        reportDataset = next;
        clearFlowOverlay();
        flowLane = reportDepots().find((r3) => r3.priority === 0)?.lane ?? -1;
        productionReport();
      }
      return true;
    }
    if (a2 === "report-production") {
      benchmarkRun++;
      productionReport();
      return true;
    }
    if (a2 === "report-records") {
      benchmarkRun++;
      recordsReport();
      return true;
    }
    if (a2 === "report-diagnostics" || a2 === "flowReport") {
      benchmarkRun++;
      if (flowLane < 0 && mission.industrial) flowLane = reportDepots().find((r3) => r3.priority === 0)?.lane ?? -1;
      flowReport();
      return true;
    }
    const laneAction = /^diagnoseLane(\d+)$/.exec(a2);
    if (laneAction) {
      flowLane = Number(laneAction[1]);
      flowPage = 0;
      flowRawOpen = false;
      flowReport();
      return true;
    }
    if (a2 === "flowPrev" || a2 === "flowNext") {
      flowPage += a2 === "flowNext" ? 1 : -1;
      flowRawOpen = true;
      flowReport();
      return true;
    }
    if (a2.startsWith("flowFilter-")) {
      const f2 = a2.slice(11);
      if (f2 === "issues" || f2 === "all" || f2 === "conveyors") flowFilter = f2;
      flowPage = 0;
      flowRawOpen = true;
      flowReport();
      return true;
    }
    if (a2 === "flowOff") {
      flowMode = false;
      $("flowHint").hidden = true;
      return true;
    }
    if (a2 === "flowOverlay") {
      if (!flowData()) return true;
      if (flowMode) {
        flowMode = false;
        $("flowHint").hidden = true;
        flowReport();
      } else {
        flowMode = true;
        hide();
        $("flowHint").hidden = false;
        $("flowHint").textContent = (flowLane >= 0 ? "D" + (flowLane + 1) + " \xB7 " : "") + "Flow overlay \xB7 Hide";
      }
      return true;
    }
    if (a2.startsWith("flowAt")) {
      const [x2, y2] = a2.slice(6).split(",").map(Number), metric = flowData()?.metrics.get(key(x2, y2)), c6 = find({ x: x2, y: y2 });
      if (!metric || !c6) return true;
      flowMode = true;
      $("flowHint").hidden = false;
      $("flowHint").textContent = (flowLane >= 0 ? "D" + (flowLane + 1) + " \xB7 " : "") + "Flow overlay \xB7 Hide";
      hide();
      closeInspect();
      cam.s = Math.min(75, Math.max(45, innerWidth / 10));
      const top = $("order").getBoundingClientRect().bottom + 10, bottom = $("zoom").getBoundingClientRect().top - 10;
      cam.x = innerWidth * 0.58 - x2 * cam.s;
      cam.y = (bottom > top ? (top + bottom) / 2 : innerHeight * 0.53) - y2 * cam.s;
      inspect(c6);
      scaleUI();
      return true;
    }
    return false;
  }
  function flowOverlay() {
    if (!flowMode) return;
    const d = flowData();
    if (!d) return;
    const scope2 = flowLane >= 0 ? d.scope(flowLane) : void 0;
    for (const [k, m3] of d.metrics) {
      if (scope2 && !scope2.has(k)) continue;
      const flag2 = d.status(m3, flowLane);
      if (flag2 === "running") continue;
      const x2 = cam.x + m3.x * cam.s, y2 = cam.y + m3.y * cam.s;
      if (x2 < -cam.s || y2 < -cam.s || x2 > innerWidth + cam.s || y2 > innerHeight + cam.s) continue;
      const s2 = cam.s;
      ctx.fillStyle = flowColors[flag2] + "55";
      ctx.strokeStyle = flowColors[flag2];
      ctx.lineWidth = Math.min(3, Math.max(1, s2 * 0.065));
      ctx.fillRect(x2 - s2 * 0.49, y2 - s2 * 0.49, s2 * 0.98, s2 * 0.98);
      ctx.strokeRect(x2 - s2 * 0.47, y2 - s2 * 0.47, s2 * 0.94, s2 * 0.94);
    }
    ctx.save();
    for (const c6 of flowHighlights) {
      const x2 = cam.x + c6.x * cam.s, y2 = cam.y + c6.y * cam.s, s2 = cam.s;
      if (x2 < -s2 || y2 < -s2 || x2 > innerWidth + s2 || y2 > innerHeight + s2) continue;
      ctx.strokeStyle = c6.observed ? "#a73524" : "#a3752a";
      ctx.lineWidth = Math.max(2, Math.min(4, s2 * 0.08));
      ctx.setLineDash(c6.observed ? [] : [Math.max(3, s2 * 0.12), Math.max(2, s2 * 0.06)]);
      ctx.strokeRect(x2 - s2 * 0.52, y2 - s2 * 0.52, s2 * 1.04, s2 * 1.04);
    }
    ctx.restore();
  }
  function expandCampaignFloor(previous, m3) {
    const old = previous.filter((c6) => c6.id === "hub").sort((a2, b2) => (a2.lane ?? 0) - (b2.lane ?? 0)), floor3 = revisionFloor(m3);
    if (m3.foundry?.pilot && old.length === floor3.length && old.every((h2, i2) => (h2.lane ?? 0) === i2)) return cloneCells(previous);
    return extendPlant(previous, floor3, false);
  }
  function foundryExpansion() {
    if (!mission.foundry || !state.done || !state.production || mission.foundry.stage >= 7) return;
    const m3 = activeMission(id + 1, levels[id + 1]), previous = mission.industrial.quotas, quota = m3.industrial.quotas;
    const raised = previous.map((n4, i2) => n4 < quota[i2] ? i2 : -1).filter((i2) => i2 >= 0);
    const existing = read(activeOrderKey(id + 1), void 0);
    if (!existing && !expandCampaignFloor(savedLayout(state) ?? state.cells, m3)) {
      show("No room for new depots", "<p>Free enough space to add " + (quota.length - previous.length) + " depots, commission again and then expand. This factory has not changed.</p>" + btn("close", "Back to floor", "", "primary"));
      return;
    }
    show(m3.foundry.pilot ? "Expand pilot plant" : "Expand foundry", '<div class="tag">' + (m3.foundry.pilot ? "Pilot " : "Foundry ") + (m3.foundry.stage + 1) + " / 8 \xB7 " + esc(m3.name) + "</div><p>" + esc(m3.foundry.brief) + "</p>" + (quota.length > previous.length ? "<h3>New products</h3>" : "<p>No additional depots. Increase capacity on the existing floor.</p>") + m3.lanes.slice(previous.length).map((l, j) => '<div class="growth-contract"><div class="row"><b>D' + (previous.length + j + 1) + " \xB7 " + esc(l.name) + "</b><span>" + quotaRate(quota[previous.length + j]) + '/min</span></div><div class="output">' + goalHTML(l, true) + "</div></div>").join("") + (raised.length ? "<h3>Increased quotas</h3>" + raised.map((i2) => '<div class="reading"><span>D' + (i2 + 1) + " \xB7 " + esc(m3.lanes[i2].name) + "</span><b>" + quotaRate(previous[i2]) + " \u2192 " + quotaRate(quota[i2]) + "/min</b></div>").join("") : "") + "<p>" + (existing ? "This stage already has a saved factory. Resume it without replacing your work." : "Your certified equipment and depot positions carry forward. The earlier factory remains saved as a separate checkpoint.") + '</p><div class="actions">' + btn("win", "Not yet", "", "outline") + btn("foundryExpandYes", existing ? "Resume foundry" : "Accept contracts", "", "primary") + "</div>");
  }
  function foundryCheckpoint() {
    if (!mission.foundry || !mission.foundry.stage) return;
    const previous = read(activeOrderKey(id - 1), void 0);
    if (!previous?.production || !previous.plan) return;
    show("Restore earlier factory", '<p>Use the best certified factory from the previous foundry as a construction base. New depots are kept as mandatory customers, but current production machinery will be replaced. Your score and archives are retained. The change can be undone.</p><div class="actions">' + btn("industrialReport", "Cancel", "", "outline") + btn("foundryRestoreYes", "Restore checkpoint", "", "primary") + "</div>");
  }
  function restoreFoundryCheckpoint() {
    if (!mission.foundry || !mission.foundry.stage) return;
    const previous = read(activeOrderKey(id - 1), void 0);
    const base2 = previous?.production ? savedLayout(previous) : void 0;
    const combined = base2 ? expandCampaignFloor(base2, mission) : void 0;
    if (!combined) {
      toast("Cannot fit the previous factory");
      return;
    }
    const before = snapshot();
    state.cells = combined;
    updateMap(before);
    hide();
    fit();
    scaleUI();
    save();
  }
  function handleFoundry(a2) {
    if (a2 === "foundryExpand") {
      foundryExpansion();
      return true;
    }
    if (a2 === "foundryExpandYes") {
      if (mission.foundry && state.done && mission.foundry.stage < 7) start(id + 1);
      return true;
    }
    if (a2 === "foundryRestore") {
      foundryCheckpoint();
      return true;
    }
    if (a2 === "foundryRestoreYes") {
      restoreFoundryCheckpoint();
      return true;
    }
    return false;
  }
  function freightRegimeRules() {
    const s2 = mission.logistics;
    if (!s2?.revision) return "";
    const variants = [{ name: "Normal operation", spec: s2 }, ...(s2.regimes ?? []).map((r3) => ({ name: r3.name, spec: regimeSpec(s2, r3) }))];
    return "<h3>Operating conditions</h3>" + variants.map(({ name: name2, spec: spec2 }) => '<details class="benchmark-info" ' + (variants.length === 1 ? "open" : "") + "><summary>" + esc(name2) + "</summary>" + (spec2.cycle ? "<p>Every arithmetic processor can process one item per " + spec2.cycle + " ticks.</p>" : "") + spec2.sources.map((v2, i2) => '<div class="reading"><span>S' + (i2 + 1) + " \xB7 " + v2.pattern + "</span><b>" + rate60(v2.pattern) + "/60 ticks</b></div>" + (v2.values ? "<p>Repeating values: " + esc(v2.values.join(", ")) + "</p>" : "")).join("") + spec2.customers.map((v2, i2) => "<p>D" + (i2 + 1) + " \xB7 " + esc(customerText(v2)) + "</p>").join("") + "</details>").join("") + (variants.length > 1 ? "<p>All regimes are tested independently using the same unchanged factory.</p>" : "");
  }
  function industrialReport() {
    const option2 = reportOption();
    reportDataset = option2.id;
    const t3 = reportTest(), normal = normalMeasurement(), quota = reportQuotas(), live2 = reportDataset === "normal" ? industrialLiveCounts() : void 0;
    const rows = reportDepots(t3), critical = rows.filter((r3) => r3.priority < 2), rest = rows.filter((r3) => r3.priority === 2);
    const ready2 = live2 ? live2.filter((n4, i2) => n4 >= quota[i2]).length : rows.filter((r3) => r3.worst !== void 0 && r3.priority === 2).length;
    const totalRate = t3?.mission.logistics?.minTotal ?? (reportDataset.startsWith("regime-") ? regimeSpec(mission.logistics, mission.logistics.regimes[Number(reportDataset.slice(7))]).minTotal : mission.logistics?.minTotal) ?? quota.reduce((a2, b2) => a2 + b2, 0);
    const tested = !!t3 && !t3.layoutError;
    const overall = normal ? '<div class="report-overall ' + (normal.qualified ? "pass" : "fail") + '"><b>' + (normal.qualified ? "\u2713 Commissioning passed" : "Commissioning failed") + "</b><small>" + normal.allWindows.length + " normal windows" + (normal.regimeTests.length ? " \xB7 " + normal.regimeTests.length + " additional regimes" : "") + " \xB7 " + (normal.rejected + normal.regimeTests.reduce((n4, r3) => n4 + r3.rejected, 0)) + " rejected</small>" + (normal.logisticsIssue ? "<small>" + esc(normal.logisticsIssue) + "</small>" : "") + "</div>" : "";
    const measured = t3 ? '<div class="report-measured ' + (t3.operationQualified ? "pass" : "fail") + '"><b>' + esc(option2.name) + " \xB7 " + (t3.operationQualified ? "Passed" : "Failed") + "</b><small>" + (t3.layoutError ? esc(t3.layoutError) : t3.allWindows.length + " measured windows \xB7 " + t3.rejected + " rejected") + "</small>" + (!t3.layoutError ? "<small>" + esc(t3.periodicWindows ? "Exact repetition \xB7 " + t3.periodicWindows * windowTicks + " ticks \xB7 continuous operation proven." : "Finite observation \xB7 no continuity proof.") + "</small>" : "") + (t3.operationIssue && !t3.layoutError ? "<small>" + esc(t3.operationIssue) + "</small>" : "") + "</div>" : '<p class="lab-note">No independent measurement of the current floor for this condition. ' + (live2 ? "Live rates are indicative only." : "Select the corresponding test to measure it.") + "</p>";
    const regimeSummary = normal?.regimeTests.length ? '<div class="condition-results">' + [{ name: "Normal operation", test: normal, id: "normal" }, ...normal.regimeTests.map((test, i2) => ({ name: mission.logistics.regimes[i2].name, test, id: "regime-" + i2 }))].map((r3) => btn("report-condition-" + r3.id, "<span>" + esc(r3.name) + '</span><b class="' + (r3.test.operationQualified ? "good" : "bad") + '">' + (r3.test.operationQualified ? "Passed" : "Failed") + "</b>", "", "outline " + (reportDataset === r3.id ? "chosen" : ""))).join("") + "</div>" : "";
    const depotRow = (r3) => {
      const i2 = r3.lane, m3 = mission.lanes[i2], good = r3.live !== void 0 && r3.live >= r3.quota;
      const change = mission.foundry && mission.foundry.stage > 0 ? i2 >= mission.foundry.previous ? " \xB7 New" : mission.industrial.quotas[i2] > activeMission(id - 1, levels[id - 1]).industrial.quotas[i2] ? " \xB7 Higher quota" : "" : "";
      const limits = t3?.mission.logistics?.customers[i2]?.minimum;
      const originResults = limits && tested ? Object.entries(limits).map(([k, n4]) => {
        const worst = Math.min(...t3.origins.map((w2) => w2[i2][+k]));
        return '<small class="industry-window ' + (worst >= n4 ? "good" : "bad") + '">S' + (+k + 1) + ": lowest " + worst + " / " + n4 + "</small>";
      }).join("") : "";
      const result = r3.worst !== void 0 ? '<small class="industry-window ' + (r3.deficit || r3.rejection || r3.origin ? "bad" : "good") + '">Lowest: ' + r3.worst + " / " + r3.quota + " \xB7 window " + (r3.worstWindow + 1) + (r3.deficit ? " \xB7 deficit " + r3.deficit : "") + (r3.rejection ? " \xB7 " + r3.rejection + " rejected" : "") + "</small>" : "";
      const liveMetric = r3.worst !== void 0 ? quotaRate(r3.worst) + " / " + quotaRate(r3.quota) : r3.live !== void 0 ? quotaRate(r3.live) + " / " + quotaRate(r3.quota) : "\u2014 / " + quotaRate(r3.quota);
      return '<section class="report-depot ' + (r3.priority === 0 ? "deficit" : r3.priority === 1 ? "live-deficit" : "") + '" data-lane="' + i2 + '" data-priority="' + r3.priority + '">' + btn("jump" + i2, "<b>D" + (i2 + 1) + "</b><span>" + esc(m3.name) + esc(change) + "<small>" + goalHTML(m3) + "</small>" + (r3.live !== void 0 ? '<span class="industry-rate-track"><i style="width:' + Math.min(100, 100 * r3.live / Math.max(1, r3.quota)) + '%"></i></span><small class="industry-window ' + (good ? "good" : "bad") + '">Live: ' + quotaRate(r3.live) + "/min" + (r3.liveRejection ? " \xB7 " + r3.liveRejection + " rejected" : "") + "</small>" : "") + result + originResults + '</span><em class="' + (r3.worst !== void 0 ? r3.priority === 0 ? "bad" : "good" : r3.live !== void 0 ? good ? "good" : "bad" : "") + '">' + liveMetric + "<small>/min \xB7 " + (r3.worst !== void 0 ? "worst" : r3.live !== void 0 ? "live" : "target") + "</small></em>", "", "level industry-lane " + (focusLane === i2 ? "chosen" : "")) + (r3.priority < 2 || t3 ? '<div class="depot-actions">' + (r3.priority === 0 ? '<span class="bad">Measured issue</span>' : r3.priority === 1 ? '<span class="bad">' + (r3.liveRejection ? "Live rejections" : "Live below quota") + "</span>" : '<span class="good">At target</span>') + btn("diagnoseLane" + i2, "Diagnose D" + (i2 + 1), "", "outline") + "</div>" : "") + (r3.worst !== void 0 ? '<details class="depot-windows"><summary>All measured windows</summary><div>' + t3.allWindows.map((w2, j) => '<span class="' + (w2[i2] < r3.quota ? "bad" : "good") + '">' + (j + 1) + ": " + w2[i2] + "</span>").join("") + "</div></details>" : "") + "</section>";
    };
    const brief = (mission.logistics ? "<p>" + esc(mission.logistics.brief) + '</p><div class="output">Total target: ' + totalRate + " / 60 ticks. " + (mission.logistics.bounds ? "Protected areas and site borders are fixed." : "") + "</div>" + (mission.logistics.sources.length ? '<details class="benchmark-info"><summary>Supply schedules</summary>' + mission.logistics.sources.map((s2, i2) => '<div class="reading"><span>S' + (i2 + 1) + " \xB7 " + s2.pattern + "</span><b>" + rate60(s2.pattern) + "/60 ticks</b></div>").join("") + "<p>1 = active, 0 = paused. Each shipment may be delivered only once. Unchanged or correctly processed cargo must retain its origin.</p></details>" : "") + freightRegimeRules() : mission.foundry ? "<p>" + esc(mission.foundry.brief) + "</p>" : "") + (mission.signalExchange ? "<p>Two independent phase clocks supply their own telemetry contracts. Export two consecutive A terms, then one B term, without resetting either cursor. The checksum follows the assembled export.</p>" : "") + (mission.lanes?.some((l) => l.cycle) ? "<p>Every depot starts at term n = 1 after a reset. Deliver the exact next term and repeat indefinitely. A skipped, duplicated or incorrect term fails commissioning, even during warm-up. 12 consecutive windows are tested.</p>" : "") + "<p>" + (mission.logistics ? "Supply and service follow the displayed schedules. Origin, processing, deadline and quota rules must be satisfied in every window and regime. " : "Standard source speed: 1 item / 3 ticks. ") + (mission.processing ? processingName(mission) + " \xB7 Machine cycles depend on the operation. See the machine library and inspector. " : "") + "Live rates reflect the last 60 ticks. Commissioning checks 3 consecutive 60-tick windows. Ordered periodic streams and non-freight circuits with feedback or memory are checked for 12 windows. Zero rejections are allowed, even during warm-up. A pass establishes performance over the measured windows; continuous operation is proven only when the exact deterministic state repeats with all quotas met. Changes require a new test.</p>";
    reportShell(
      "production",
      '<div class="report-contract"><b>' + esc(mission.name) + "</b>" + (id === growthId ? "<small>" + (reviewingGrowth !== void 0 ? "Review " : "Phase ") + (mission.growthStage + 1) + " / " + growthStages.length + "</small>" + btn("growthMenu", "Roadmap", "", "outline") : "") + "</div>" + datasetSelector() + '<div class="metric-cards report-rate-cards"><div><small>' + (live2 ? "Live at quota" : "Measured at quota") + "</small><b>" + (live2 || tested ? ready2 + " / " + quota.length : "\u2014 / " + quota.length) + "</b></div><div><small>Required output</small><b>" + quotaRate(totalRate) + '/min</b></div></div><div class="actions benchmark-actions">' + btn(reportDataset === "load" ? "loadTrialRun" : "benchmark", reportDataset === "load" ? "Run load trial" : "Commission factory", "", "primary") + btn("seeAll", "Show all depots", "", "outline") + "</div>" + (reportDataset === "normal" && normal?.regimeTests.length ? overall : "") + measured + regimeSummary + (reportDataset === "load" ? '<p class="lab-note">Optional batch collection. No effect on standard certification, stars or unlocks.</p>' : "") + (critical.length ? "<h3>Needs attention \xB7 " + critical.length + '</h3><div class="industry-lanes">' + critical.map(depotRow).join("") + "</div>" : "") + (rest.length ? '<details class="benchmark-info healthy-depots" ' + (!critical.length ? "open" : "") + "><summary>" + (t3 ? "Other depots" : "Other live depots") + " \xB7 " + rest.length + '</summary><div class="industry-lanes">' + rest.map(depotRow).join("") + "</div></details>" : "") + (id === growthId && reviewingGrowth === void 0 && state.done && mission.growthStage + 1 < growthStages.length ? '<div class="actions">' + btn("growthExpand", "Expand factory", "", "primary") + "</div>" : "") + (mission.logistics?.workshop !== void 0 && state.done && mission.logistics.workshop < 2 ? '<div class="actions">' + btn("workshopExpand", "Expand workshop", "", "primary") + "</div>" : "") + (mission.foundry?.pilot && state.done && campaignSynthesis[mission.d] ? '<div class="actions">' + btn("load" + largeFoundryIndex(mission.d), "Open large foundry", "", "outline") + "</div>" : "") + (mission.foundry && state.done && mission.foundry.stage < 7 ? '<div class="actions">' + btn("foundryExpand", mission.foundry?.pilot ? "Expand pilot" : "Expand foundry", "", "primary") + "</div>" : "") + (reviewingGrowth !== void 0 ? '<div class="actions">' + btn("load" + growthId, "Return to main factory", "", "outline") + "</div>" : "") + (reportDataset === "load" ? collectionRules() : "") + '<details class="benchmark-info"><summary>Contract &amp; commissioning rules</summary>' + brief + '</details><div class="actions">' + (!mission.logistics ? btn("reuse", "Reuse a line", "", "outline") : "") + btn("scores", "Technology", "", "outline") + btn("hint", "Current hint", "", "outline") + "</div>"
    );
  }
  function masteryPanel() {
    if (id < 0 || recordOf(state) === void 0) return "";
    const c6 = masteryChallenge(slot, mission.name);
    if (!c6) return "";
    const achieved = !!((achievementLedger[slot] ?? 0) & 64);
    return '<section class="mastery-challenge ' + (achieved ? "earned" : "") + '"><div class="mastery-title">' + svg("trophy") + "<b>Mastery challenge" + (achieved ? " \xB7 \u2713 Earned" : "") + "</b></div><h3>" + esc(c6.title) + "</h3><p>" + esc(c6.description) + (c6.budget !== void 0 ? " Maximum " + c6.budget + " machines." : "") + "</p>" + (!achieved ? "<small>Optional \xB7 Complete the same order again under these rules.</small>" : "") + "</section>";
  }
  function newAchievementPanel(mask) {
    if (!mask) return "";
    return '<section class="achievement-earned"><div class="row"><b>' + svg("trophy") + " " + (awardCount(mask) === 1 ? "Achievement unlocked" : "Achievements unlocked") + "</b>" + btn("achievements", "View all", "", "outline") + '</div><div class="achievement-names">' + achievements.filter((a2) => !!(mask & a2.bit)).map((a2) => esc(a2.title)).join(" \xB7 ") + "</div></section>";
  }
  function achievementMenu() {
    const stats2 = achievementTotals(achievementLedger);
    show("Achievements", '<div class="metric-cards achievement-metrics"><div><small>Distinctions earned</small><b>' + stats2.total + "</b></div><div><small>Distinct contracts</small><b>" + stats2.contracts + '</b></div></div><p>Earn each distinction once per contract, daily date or Frontier phase. Different successful layouts can unlock different distinctions.</p><div class="achievement-list">' + achievements.map((a2, i2) => '<section class="achievement-card ' + (stats2.counts[i2] ? "earned" : "") + '"><div class="achievement-card-top"><div class="achievement-icon">' + svg(a2.icon) + "</div><div><h3>" + esc(a2.title) + "</h3><span>" + esc(a2.description) + "</span></div><strong>\xD7" + stats2.counts[i2] + "</strong></div>" + (stats2.counts[i2] ? btn("achievementDetail" + i2 + "-0", "Earned contracts", "", "outline") : "") + "</section>").join("") + '</div><p class="lab-note">Achievements do not change stars, research points or hint credits. Sandbox and custom orders are excluded.</p><div class="actions">' + btn("menu", "Factory map", "", "outline") + btn("close", "Back to floor", "", "dark") + "</div>");
  }
  function achievementDetail(i2, page = 0) {
    const a2 = achievements[i2];
    if (!a2) return;
    const entries = Object.entries(achievementLedger).filter(([, mask]) => mask & a2.bit).flatMap(([key2]) => {
      const label2 = achievementLabel(key2);
      return label2 ? [{ ...label2, kind: a2.id === "mastery" ? masteryChallenge(key2, label2.title)?.title ?? label2.kind : label2.kind }] : [];
    });
    const size2 = 40, pages = Math.max(1, Math.ceil(entries.length / size2));
    page = Math.max(0, Math.min(pages - 1, page));
    show(a2.title, "<p>" + esc(a2.description) + '</p><div class="row"><b>' + entries.length + " distinct contract" + (entries.length === 1 ? "" : "s") + "</b>" + btn("achievements", "All achievements", "", "outline") + "</div>" + entries.slice(page * size2, (page + 1) * size2).map((e) => '<div class="achievement-record"><span>' + esc(e.title) + "<small>" + esc(e.kind) + "</small></span><b>\u2713</b></div>").join("") + (pages > 1 ? '<div class="actions">' + (page ? btn("achievementDetail" + i2 + "-" + (page - 1), "Previous", "", "outline") : "") + "<span>Page " + (page + 1) + " / " + pages + "</span>" + (page + 1 < pages ? btn("achievementDetail" + i2 + "-" + (page + 1), "Next", "", "outline") : "") + "</div>" : ""));
  }
  function campaignResume() {
    const saved = id >= 0 && id < 224 ? id : read("lastCampaign", -1);
    if (Number.isInteger(saved) && saved >= 0 && saved < 224 && available(saved)) return saved;
    for (let d = domains.length - 1; d >= 0; d--) if (tree.open[d]) {
      for (let i2 = d * 32; i2 < (d + 1) * 32; i2++) if (available(i2) && visibleRecords[i2] === void 0) return i2;
    }
    return 0;
  }
  function campaignPhase(d) {
    if (id >= d * 32 && id < (d + 1) * 32) return Math.floor(id % 32 / 8);
    const recent = read("lastCampaign", -1);
    if (recent >= d * 32 && recent < (d + 1) * 32) return Math.floor(recent % 32 / 8);
    for (let n4 = 0; n4 < 32; n4++) if (available(d * 32 + n4) && visibleRecords[d * 32 + n4] === void 0) return Math.floor(n4 / 8);
    return 0;
  }
  function menu() {
    const resume = campaignResume(), current = resume === id, orderName = activeMission(resume, levels[resume]).name;
    const d = Math.floor(resume / 32);
    const jumpToSite = resume % 32 === 7 && !campaignSynthesis[d] && tree.foundations[d] === 8;
    const nextWorld = resume === synthesisIndex(d) && campaignSynthesis[d] && d < 6 && tree.open[d + 1];
    const next = jumpToSite && available(synthesisIndex(d)) ? synthesisIndex(d) : nextWorld ? (d + 1) * 32 : resume % 32 !== 31 && available(resume + 1) && visibleRecords[resume] !== void 0 ? resume + 1 : void 0;
    const worlds = domains.map((name2, d2) => {
      const open = tree.open[d2], n4 = visibleRecords.slice(d2 * 32, d2 * 32 + 32).filter((v2) => v2 !== void 0).length;
      return btn(
        "branch" + d2,
        '<b class="world-symbol">' + symbols[d2] + "</b><span><strong>" + name2 + "</strong><small>" + (open ? n4 + " / 32 complete" : worldRequirement(d2 - 1, tree.foundations[d2 - 1])) + "</small></span><em>" + (open ? "\u2605 " + visibleGrades.slice(d2 * 32, d2 * 32 + 32).reduce((a2, b2) => a2 + b2, 0) : "Locked") + "</em>",
        "",
        "campaign-world " + (Math.floor(resume / 32) === d2 ? "chosen" : "")
      ).replace("<button", "<button " + (!open ? "disabled" : ""));
    });
    const challenge = (action, icon2, label2, sub3) => btn(action, svg(icon2) + "<span>" + label2 + "<small>" + sub3 + "</small></span>", "", "map-secondary");
    show(
      "Factory map",
      '<div class="map-campaign"><div class="map-section-heading"><h3>Campaign</h3><span>' + visibleRecords.slice(0, 224).filter((v2) => v2 !== void 0).length + " / 224 \xB7 \u2605 " + visibleGrades.slice(0, 224).reduce((a2, b2) => a2 + b2, 0) + '</span></div><div class="map-resume">' + btn(current ? "close" : "load" + resume, "<span><small>" + (current ? "Current contract" : "Resume campaign") + " \xB7 " + domains[Math.floor(resume / 32)] + " " + (resume % 32 + 1) + "</small><strong>" + esc(orderName) + '</strong></span><span class="resume-arrow">\u2192</span>', "", "primary") + (next !== void 0 ? btn("load" + next, nextWorld ? "Next world \u2192" : jumpToSite ? "Industrial checkpoint \u2192" : "Next order \u2192", "", "outline") : "") + '</div><div class="campaign-worlds">' + worlds.slice(0, 5).join("") + '</div><div class="map-section-heading optional-heading"><h3>Advanced mathematics</h3><span>Optional</span></div><div class="campaign-worlds">' + worlds.slice(5).join("") + '</div></div><div class="map-section-heading"><h3>Challenges</h3></div><div class="map-challenges">' + challenge("calendar", "daily", "Daily calendar", currentDailyWins() + " complete") + challenge("lab", "campaign", "Input Lab", completedLab() + " / " + labIds.length) + challenge("growthMenu", "machine", "Industrial Frontier", growthProgress().records.length + " / " + growthStages.length) + challenge("industry", "machine", "Industrial Contracts", completedIndustrial() + " / " + (industrialOrders.length + 1)) + challenge("workshopMenu", "machine", "Tooling workshop", completedWorkshop() + " / 3") + challenge("logistics", "machine", "Logistics Lab", completedLogistics() + " / " + logisticsRevisionOrders.length) + '</div><div class="map-section-heading"><h3>Workshop &amp; progress</h3></div><div class="map-challenges">' + challenge("scores", "speed", "Technology", researchPoints() + " RP available") + challenge("blueprints", "duplicate", "Blueprints", "Saved modules") + challenge("achievements", "trophy", "Achievements", achievementTotals(achievementLedger).total + " earned") + challenge("wallet", "bulb", "Hint credits", credits() + " available") + challenge("load-1", "box", "Sandbox", "All tools") + challenge("editor", "edit", "Order editor", "Custom contracts") + challenge("reuse", "duplicate", "Reuse a line", "Copy a verified layout") + challenge("load-2", "daily", "Today\u2019s challenge", "Play today") + '</div><div class="map-section-heading"><h3>Saved game</h3><span>' + esc(profile.name) + '</span></div><div class="map-challenges">' + btn("saves", "Saved games", "", "outline") + btn("settings", "Settings", "", "outline") + btn("title", "Save & quit", "", "outline") + '</div><p class="map-footer">' + profile.completed + " / " + totalOrders + " orders \xB7 \u2605 " + profile.stars + " \xB7 Puzzle sources every " + tree.cadence + " tick(s)</p>"
    );
  }
  function branch(d, phase2 = campaignPhase(d)) {
    if (!tree.open[d]) return;
    phase2 = Math.max(0, Math.min(3, phase2));
    const names3 = d < 5 ? ["Foundations", "Mastery", "Pilot plant", "Large foundry"] : ["Foundations", "Techniques", "Mastery", "Foundry"];
    const ranges = d < 5 ? ["1\u20138", "9\u201316", "17\u201324", "25\u201332"] : ["1\u20138", "9\u201316", "17\u201324", "25\u201332"];
    const count = visibleRecords.slice(d * 32, d * 32 + 32).filter((n4) => n4 !== void 0).length;
    show(
      domains[d],
      '<div class="branch-toolbar">' + btn("menu", "\u2190 Campaign", "", "outline") + "<b>" + count + ' / 32 complete</b></div><div class="branch-tabs">' + names3.map((label2, j) => btn(
        "branch" + d + "-" + j,
        "<span>" + label2 + "</span><small>" + ranges[j] + " \xB7 " + visibleRecords.slice(d * 32 + j * 8, d * 32 + j * 8 + 8).filter((n4) => n4 !== void 0).length + "/8</small>",
        "",
        "outline " + (j === phase2 ? "chosen" : "")
      )).join("") + "</div>" + (tree.foundations[d] === 8 && !campaignSynthesis[d] && phase2 !== Math.floor(synthesisIndex(d) % 32 / 8) ? '<div class="map-resume">' + btn("load" + synthesisIndex(d), "<span><small>Industrial checkpoint</small><strong>Commission " + (d < 5 ? "pilot plant 1" : "foundry 1") + "</strong></span> \u2192", "", "primary") + "</div>" : "") + '<div class="map-section-heading"><h3>' + names3[phase2] + "</h3><span>Orders " + ranges[phase2] + "</span></div>" + levels.slice(d * 32 + phase2 * 8, d * 32 + phase2 * 8 + 8).map((old, k) => {
        const j = phase2 * 8 + k, i2 = d * 32 + j, m3 = activeMission(i2, old), locked = !available(i2);
        return btn("load" + i2, "<b>" + String(j + 1).padStart(2, "0") + "</b><span>" + esc(m3.name) + "<small>" + (locked ? esc(lockReason(i2) ?? "Earlier orders required") : (m3.foundry ? m3.lanes.length + " depots \xB7 " + quotaRate(m3.industrial.quotas.reduce((a2, b2) => a2 + b2, 0)) + "/min" : goalHTML(m3)) + " \xB7 \u2605\u2605\u2605 \u2264 " + m3.par) + "</small></span><em>" + (locked ? "Locked" : stars(i2)) + "</em>", "", "level branch-order " + (i2 === id ? "chosen" : "")).replace("<button", locked ? "<button disabled" : "<button");
      }).join("") + '<details class="map-details"><summary>World progression</summary><p>' + (tree.foundations[d] < 8 ? "Finish the first eight orders in sequence, then commission the industrial checkpoint." : d < 5 ? "The first certified pilot unlocks the next world and the large foundry. Mastery orders and the remaining pilot phases are optional. Both industrial sites expand independently; save and reuse blueprint modules between them." : "Commission foundry 1 to complete the industrial checkpoint. Techniques and mastery orders are optional; later foundry phases preserve and expand the same site.") + "</p></details>" + (d < 5 ? '<details class="map-details"><summary>Related challenges</summary>' + (d === 0 ? workshopLink() + labLink() : btn("labTab" + (integerSectionCount + d - 1), "<b>XY</b><span>" + domains[d] + " Lab<small>Eight variable-input challenges</small></span><em>" + sections[integerSectionCount + d - 1].ids.filter((s2) => visibleRecords[labIndex(s2)] !== void 0).length + " / 8</em>", "", "lab-link")) + industrialLink(d) + "</details>" : "")
    );
  }
  function upgrades() {
    const research = currentResearch(), p4 = researchProgress(), earned = researchEarned(p4), spent = researchSpent(research), balance2 = researchBalance(p4, research);
    const licence = (title2, description, unlocked) => '<div class="tech-licence"><span><b>' + title2 + "</b><small>" + description + '</small></span><strong class="' + (unlocked ? "tech-good" : "tech-muted") + '">' + (unlocked ? "Unlocked" : "Locked") + "</strong></div>";
    show(
      "Technology tree",
      '<div class="tech-wallet"><div><small>Research points</small><b>' + balance2 + " RP</b></div><div><small>Research completed</small><b>" + technologies.filter((t3) => research.includes(t3.id)).length + " / " + technologies.length + '</b></div></div><details class="benchmark-info"><summary>How to earn research points</summary><p>Earn 1 RP per 4 distinct campaign wins, 8 Input Lab or Logistics Lab wins, industrial contract certified, Frontier phase certified or 5 distinct daily wins. Previous achievements count automatically. Replays do not earn another point. Research is permanent in this saved game.</p><div class="tech-account">Earned ' + earned + " \xB7 Spent " + spent + " \xB7 Available " + balance2 + "</div></details>" + (researchRefund(research) ? '<p class="lab-note">' + researchRefund(research) + " RP returned from former logistics research. Your previous licences remain available.</p>" : "") + '<h3>Engineering research</h3><p class="lab-note">Research mathematical machines permanently. Logistics unlocks automatically. Sandbox, Logistics Lab and custom orders grant all technologies. Daily keeps its fixed roster.</p>' + ["Mathematics"].map((branch2) => '<div class="tech-branch"><h3>' + branch2 + "</h3>" + technologies.filter((t3) => t3.branch === branch2).map((t3) => {
        const owned = research.includes(t3.id), problem = researchProblem(t3.id, p4, research);
        const parents = t3.requires.map((r3) => technologies.find((x2) => x2.id === r3).title);
        return '<article class="tech-node ' + (owned ? "researched" : problem ? "locked" : "ready") + '"><div class="tech-node-top"><div class="tech-machine-icons">' + (t3.machines.length ? t3.machines.map((k) => img(k)).join("") : svg("duplicate")) + "</div><div><b>" + t3.title + "</b><small>" + t3.wins + " campaign wins" + (parents.length ? " \xB7 " + esc(parents.join(", ")) : "") + "</small></div></div><p>" + t3.description + "</p>" + (owned ? '<div class="tech-status tech-good">\u2713 Researched</div>' : problem ? '<div class="tech-status tech-muted">' + esc(problem) + " \xB7 " + t3.cost + " RP</div>" : btn("research-" + t3.id, "Research \xB7 " + t3.cost + " RP", "", "primary")) + "</article>";
      }).join("") + "</div>").join("") + '<h3>Automatic licences</h3><p class="lab-note">' + p4.campaign + " campaign wins \xB7 Logistics licences do not spend RP. Source speed upgrades do not affect industrial sites: their standard cadence is fixed at three ticks.</p>" + logisticsLicences.map((t3) => licence(t3.title, t3.wins + " campaign wins \xB7 " + t3.description, licenceAllowed(t3.id, research, "research", p4.campaign))).join("") + licence("Source speed II", "8 completed orders \xB7 Puzzle sources every two ticks", tree.cadence <= 2) + licence("Source speed III", "24 completed orders \xB7 Puzzle sources every tick", tree.cadence === 1) + controlGroups.map((g2) => licence(g2.title, g2.wins + " campaign wins \xB7 " + g2.ids.map((k) => catalog[k][0]).join(", "), p4.campaign >= g2.wins)).join("") + licence("Buffer expansion II", "24 campaign wins \xB7 16 slots", p4.campaign >= 24) + licence("Buffer expansion III", "32 campaign wins \xB7 32 slots", p4.campaign >= 32) + '<details class="benchmark-info"><summary>Stars and mastery</summary><p>\u2605 Complete the order. \u2605\u2605 Meet the two-star machine limit. \u2605\u2605\u2605 Match or beat the tested machine target. A separate golden star appears when your best validated factory uses strictly fewer machines than the three-star reference. It does not count towards progression or rewards. Belts, crossings, tunnel endpoints, fixed inputs and depots are free. Your best score survives a reset. Finishing a world earns five hint credits.</p></details><div class="actions">' + btn("menu", "Factory map", "", "outline") + btn("backLibrary", "Machine library", "", "outline") + btn("close", "Back to floor", "", "dark") + "</div>"
    );
  }
  function handleResearch(a2) {
    const match = /^research(-yes)?-([a-zA-Z]+)$/.exec(a2);
    if (!match) return false;
    const t3 = technologies.find((t4) => t4.id === match[2]);
    if (!t3) return true;
    const p4 = researchProgress(), research = currentResearch(), problem = researchProblem(t3.id, p4, research);
    if (problem) {
      toast(problem);
      upgrades();
      return true;
    }
    if (!match[1]) {
      show("Research " + t3.title + "?", "<p>" + t3.description + '</p><div class="output">Research points \xB7 ' + researchBalance(p4, research) + " \u2192 " + (researchBalance(p4, research) - t3.cost) + '</div><p>Research is permanent and applies to this saved game.</p><div class="actions">' + btn("scores", "Cancel", "", "outline") + btn("research-yes-" + t3.id, "Unlock \xB7 " + t3.cost + " RP", "", "primary") + "</div>");
    } else {
      const next = unlockResearch(t3.id, p4, research);
      if (next) {
        write("research", next);
        toast(t3.title + " researched");
      }
      upgrades();
    }
    return true;
  }
  function currentDepot(lane2 = focusLane) {
    return depotAt(state.cells, lane2) ?? depotAt(state.cells) ?? { x: 5, y: 0 };
  }
  function jump(lane2) {
    rememberView();
    focusLane = lane2;
    hide();
    closeInspect();
    cancelRelocation();
    const hub2 = currentDepot(lane2);
    cam.s = Math.min(88, Math.max(40, innerWidth / 14));
    cam.x = innerWidth * 0.77 - hub2.x * cam.s;
    cam.y = innerHeight * 0.56 - hub2.y * cam.s;
    order2();
    scaleUI();
  }
  function carry() {
    if (isRevised() || !mission.lanes || mission.industrial || !visibleOrder(id - 1) || !activeMission(id - 1, levels[id - 1]).lanes) return;
    const prev = read(activeOrderKey(id - 1), void 0);
    if (prev?.best === void 0) return;
    const combined = extendPlant(savedLayout(prev) ?? prev.cells, state.cells, false);
    if (!combined) {
      show(
        "No free space",
        "<p>Some tiles overlap, or the combined plant exceeds the construction limit. Clear the destination first or import individual lines.</p>" + btn("depots", "Back to depots", "", "outline")
      );
      return;
    }
    const before = snapshot();
    state.cells = combined;
    updateMap(before);
    jump(focusLane);
  }
  function depots() {
    if (mission.industrial) {
      industrialReport();
      return;
    }
    show(
      "Production lines",
      "<p>Each depot needs " + mission.count + " deliveries on this same floor. Select a depot to locate it. Tap its machine, then Move, to relocate it. Editing restarts every counter.</p>" + mission.lanes.map(
        (m3, i2) => btn(
          "jump" + i2,
          "<b>D" + (i2 + 1) + "</b><span>" + m3.name + "<small>" + goalHTML(m3) + "</small></span><em>" + laneCounts[i2] + "/" + mission.count + "</em>",
          "",
          "level " + (focusLane === i2 ? "chosen" : "")
        )
      ).join("") + '<div class="actions">' + btn("seeAll", "Show all depots", "", "dark") + btn("reuse", "Reuse a line", "", "outline") + btn("hint", "Current hint", "", "outline") + (!isRevised() && visibleOrder(id - 1) && activeMission(id - 1, levels[id - 1]).lanes && visibleRecords[id - 1] !== void 0 ? btn("importPrevious", "Copy previous plant", "", "outline") : "") + "</div>"
    );
  }
  function reuse() {
    if (mission.logistics) {
      industrialReport();
      return;
    }
    const options = levels.map((m3, i2) => ({ m: activeMission(i2, m3), i: i2 })).filter(({ i: i2 }) => visibleOrder(i2));
    const choices = options.map(({ m: m3, i: i2 }) => {
      const prior = read(activeOrderKey(i2), void 0);
      if (m3.task || m3.lanes || m3.paired || m3.d > mission.d || recordOf(prior) === void 0 || i2 === id) return "";
      return btn("import" + i2, "<span>" + m3.name + "<small>" + goalHTML(m3) + " \xB7 " + (prior?.plan ? "Best factory \xB7 " + prior.plan.cost : "Legacy layout \xB7 unverified") + "</small></span>", "", "level");
    }).join("");
    show(
      "Reuse a line",
      "<p>Copy the archived best successful layout to " + (mission.lanes ? "D" + (focusLane + 1) : "this floor") + ". Existing machines stay in place. Legacy saves without an archived plan use their last layout. You can undo the copy.</p>" + (choices || "<p>Complete a compatible single-depot order first.</p>")
    );
  }
  function importLine(i2) {
    if (!visibleOrder(i2)) return;
    const m3 = activeMission(i2, levels[i2]), source2 = read(activeOrderKey(i2), void 0);
    if (!source2 || !m3 || m3.task || m3.d > mission.d || m3.lanes || m3.paired) return;
    const add3 = alignLine(savedLayout(source2) ?? source2.cells, currentDepot());
    const locked = add3.find((c6) => machineTechnology(c6.id) && !canBuildControl(c6.id) || processorProblem(c6, mission.d));
    if (locked) {
      toast(catalog[locked.id][0] + " is unavailable in this order");
      return;
    }
    if (!add3.length || add3.some((c6) => find(c6)) || state.cells.length + add3.length > constructionLimit) {
      show(
        "Cannot copy line",
        "<p>Choose a nonempty layout that fits. Clear the destination area or choose another depot.</p>" + btn("reuse", "Other lines", "", "outline")
      );
      return;
    }
    const before = snapshot();
    state.cells.push(...add3);
    updateMap(before);
    hide();
    if (mission.lanes) jump(focusLane);
    else fit();
  }
  function cycleDetails(m3) {
    const cycle = m3.cycle, n4 = Math.min(cycle.length, 12);
    return '<p class="lab-note">Starts at n = 1 \xB7 repeats every ' + cycle.length + ' terms. Deliver each term in order, continuously.</p><details class="benchmark-info"><summary>' + (n4 === cycle.length ? "One complete cycle" : "First " + n4 + " terms") + '</summary><div class="terms">' + cycle.slice(0, n4).map((v2, i2) => "<div><small>" + (i2 + 1) + "</small>" + notation(v2, true) + "</div>").join("") + "</div></details>";
  }
  function streamDetails(m3) {
    return '<div class="terms">' + m3.stream.map((v2, i2) => "<div><small>" + (i2 + 1) + "</small>" + notation(v2) + "</div>").join("") + "</div>";
  }
  var engineeringWins = () => tree.total - tree.extra;
  var researchProgress = () => ({ campaign: engineeringWins(), lab: labIds.filter((i2) => records[labIndex(i2)] !== void 0).length + completedAllLogistics(), industrial: records.slice(industrialStart, industrialEnd).filter((n4) => n4 !== void 0).length + records.slice(workshopStart).filter((n4) => n4 !== void 0).length, frontier: growthCredits, daily: solvedDays.size });
  function currentResearch() {
    const saved = read("research", []);
    return validResearch(saved) ? saved : [];
  }
  var technologyMode = () => mission.logistics?.workshop !== void 0 ? "lab" : id === -1 || id === -3 || mission.logistics ? "open" : id === -2 ? mission.task?.routing ? "daily-routing" : "standard" : mission.task ? "lab" : "research";
  var researchPoints = () => researchBalance(researchProgress(), currentResearch());
  var canArray = () => arrayAllowed(currentResearch(), technologyMode(), engineeringWins());
  var allControl = () => id < 0 || !!mission.task || !!mission.industrial;
  var canBuildControl = (k) => machineTechnology(k) ? technologyAllowed(k, currentResearch(), technologyMode(), engineeringWins()) : controlUnlocked(k, engineeringWins(), allControl());
  var cycleText = (id2) => !mission.processing ? "" : ["constant", "dual", "pipeline", "program"].includes(id2) ? "Cycle depends on configuration \xB7 " : id2 === "inv" && mission.processing === 2 ? "3 ticks (matrix: 4) \xB7 " : processingTicks({ id: id2 }, mission) + " tick" + (processingTicks({ id: id2 }, mission) === 1 ? "" : "s") + " \xB7 ";
  var advancedCards = (availableOnly, logistics = false) => (logistics ? logisticsLicences : technologies).flatMap((t3) => t3.machines.map((k) => {
    const available2 = canBuildControl(k) && catalog[k][3] <= mission.d;
    if (availableOnly && !available2) return "";
    const reason = available2 ? "" : technologyMode() === "standard" || technologyMode() === "daily-routing" ? "Unavailable in daily challenges \xB7 " : !canBuildControl(k) ? (logistics ? "Automatic licence: " : "Requires research: ") + t3.title + " \xB7 " : "Locked in this domain \xB7 ";
    return btn("pick-" + k, img(k) + "<span>" + esc(catalog[k][0]) + "<small>" + esc(reason + cycleText(k) + catalog[k][4]) + "</small></span>").replace("<button", "<button " + (!available2 ? "disabled" : ""));
  })).join("");
  var libraryCore = ["add", "sub", "mul", "div", "quo", "mod", "sq", "inv", "cube", "split", "cross"];
  var shortFormula = { add: "A + B", sub: "A \u2212 B", mul: "A \xD7 B", div: "A \xF7 B", quo: "A div B", mod: "A mod B", sq: "a\xB2", inv: "1/a", cube: "a\xB3", split: "Copy", cross: "Cross" };
  var ordinaryMachine = (k) => !["feed", "src", "hub", "belt", ...controlIds].includes(k) && (k !== "lag" || mission.task?.history || id === -1);
  var libraryCard = (k, compact2 = false) => {
    const v2 = catalog[k], available2 = v2[3] <= mission.d && canBuildControl(k);
    return btn(
      "pick-" + k,
      img(k) + "<span>" + esc(v2[0]) + "<small>" + esc(compact2 ? shortFormula[k] ?? v2[1] : v2[2] + " in \xB7 " + cycleText(k) + v2[4]) + "</small></span>",
      esc(v2[0] + " \xB7 " + cycleText(k) + v2[4]),
      compact2 ? "common-machine" : ""
    ).replace("<button", "<button " + (!available2 ? "disabled" : ""));
  };
  var librarySectionTitle = (label2) => '<div class="map-section-heading"><h3>' + label2 + "</h3></div>";
  var librarySections = /* @__PURE__ */ new Set();
  function library(replace, tab = "math") {
    const core = libraryCore.filter((k) => catalog[k][3] <= mission.d);
    const effectiveTab = tab;
    const tabs = '<div class="library-tabs">' + [["math", "Mathematics"], ["research", "Research"], ["logistics", "Logistics & control"]].map(([v2, label2]) => btn("library-" + v2, label2, "", "outline " + (v2 === effectiveTab ? "chosen" : ""))).join("") + "</div>";
    const entries = (i2) => Object.entries(catalog).filter(([k, v2]) => v2[3] === i2 && ordinaryMachine(k) && !libraryCore.includes(k)).map(([k]) => k);
    const math = tabs + librarySectionTitle("Common machines") + '<div class="common-machines">' + core.map((k) => libraryCard(k, true)).join("") + "</div>" + (mission.processing ? '<p class="library-context">' + processingName(mission) + " \xB7 Machine cycle times apply</p>" : "") + (entries(mission.d).length ? librarySectionTitle(domains[mission.d]) + '<div class="grid library-grid">' + entries(mission.d).map((k) => libraryCard(k)).join("") + "</div>" : "") + domains.map((d, i2) => ({ d, i: i2, keys: entries(i2) })).filter(({ i: i2, keys }) => i2 !== mission.d && keys.length > 0).sort((a2, b2) => Number(a2.i > mission.d) - Number(b2.i > mission.d) || (a2.i > mission.d ? a2.i - b2.i : b2.i - a2.i)).map(({ d, i: i2, keys }) => '<details class="map-details library-domain" data-domain="' + i2 + '" ' + (librarySections.has(i2) && i2 <= mission.d ? "open" : "") + "><summary>" + d + "<small>" + (i2 > mission.d ? "Locked" : keys.length + " machines") + '</small></summary><div class="grid library-grid">' + keys.map((k) => libraryCard(k)).join("") + "</div></details>").join("");
    const research = tabs + librarySectionTitle("Mathematical research") + (technologyMode() === "standard" || technologyMode() === "daily-routing" ? '<p class="lab-note">Daily challenges use a fixed machine roster.</p>' : "") + '<div class="grid library-grid">' + advancedCards(false) + "</div>" + btn("scores", "Technology tree \xB7 " + researchPoints() + " RP", "", "outline");
    const logistic = tabs + librarySectionTitle("Routing & licences") + '<div class="grid library-grid">' + ["cross", "split"].map((k) => libraryCard(k)).join("") + advancedCards(false, true) + "</div>" + controlGroups.map((g2) => librarySectionTitle(g2.title + (allControl() || engineeringWins() >= g2.wins ? "" : " \xB7 " + g2.wins + " wins")) + '<div class="grid library-grid">' + g2.ids.map((k) => libraryCard(k)).join("") + "</div>").join("");
    show(replace ? "Replace machine" : "Machine library", '<div class="machine-library">' + (effectiveTab === "math" ? math : effectiveTab === "research" ? research : logistic) + (!replace ? '<div class="library-footer">' + btn("blueprints", "Blueprints", "", "outline") + btn("close", "Back to floor", "", "outline") + "</div>" : "") + "</div>");
    replacing = replace;
    modal.querySelectorAll(".library-domain").forEach((el) => el.addEventListener("toggle", () => {
      const i2 = Number(el.dataset.domain);
      if (el.open && i2 <= mission.d) librarySections.add(i2);
      else librarySections.delete(i2);
    }));
  }
  var replacing;
  function sources(c6) {
    show(
      c6?.id === "register" ? "Choose a seed" : "Choose a source",
      "<p>" + (c6?.id === "register" ? "The seed is sent once each time the line starts." : "Place a source, then drag a belt from its outlet. Tap a placed source to change its value.") + '</p><div class="grid sources">' + resources(mission.d).map(
        (r3) => btn(
          "raw-" + r3,
          img("src", r3) + (r3.startsWith("E") || r3 === "I" ? notation(source(r3)) : "<span>" + r3 + "</span>"),
          r3 === "I" || r3.startsWith("E") ? r3 : "",
          (r3.startsWith("E") || r3 === "I" ? "basis " : "") + (r3 === (c6?.res ?? res) ? "chosen" : "")
        )
      ).join("") + "</div>"
    );
    replacing = c6;
  }
  function closeInspect() {
    selected = void 0;
    $("inspect").hidden = true;
  }
  function live() {
    if (!selected) return;
    const n4 = sim.at(selected.x, selected.y);
    if (!n4) return;
    const a2 = sim.ports(n4), l = sim.arity(n4);
    const current = $("current");
    if (n4.id === "cross") {
      const sides3 = ["right", "bottom", "left", "top"];
      current.innerHTML = sim.outputs(n4).map((d) => {
        const back = (d + 2) % 4;
        const item = n4.out.get(d) ?? n4.input.get(back) ?? n4.receivedPorts?.get(back);
        return '<div class="reading"><span>' + sides3[back] + " \u2192 " + sides3[d] + "</span><b>" + (item ? notation(item, true) : "\u2026") + "</b></div>";
      }).join("");
      return;
    }
    const sides2 = ["right", "bottom", "left", "top"];
    const onSwitch = n4.id === "switch", onSelector = n4.id === "selector" || n4.id === "multiplexer", mux = n4.id === "multiplexer";
    const dual = n4.id === "dual";
    const dualPorts = dualArity(n4) === 1 ? [(n4.dir + 2) % 4] : [(n4.dir + 3) % 4, (n4.dir + 2) % 4];
    if (n4.flip) dualPorts.reverse();
    const displayPorts = dual ? dualPorts : onSwitch ? [(n4.dir + 2) % 4, (n4.dir + 3) % 4] : onSelector ? [(n4.dir + 3) % 4, (n4.dir + 2) % 4, (n4.dir + 1) % 4] : a2;
    const inputs = displayPorts.map((d) => n4.input.get(d) ?? n4.receivedPorts?.get(d));
    const arrayMode = [...inputs, n4.last, ...n4.received ?? [], ...n4.lastOutputs?.values() ?? []].some((v2) => v2?.k === "m" || v2?.k === "row");
    const line = (caption, value, result = false) => '<div class="reading' + (result ? " result" : "") + '"><span>' + caption + '</span><span class="reading-value">' + value + "</span></div>";
    const ports = inputs.map(
      (v2, i2) => line(
        (onSwitch ? i2 === 0 ? "Data" : "C" : String.fromCharCode(65 + i2)) + " \xB7 " + sides2[displayPorts[i2]],
        v2 ? notation(v2, true) : "\u2026"
      )
    ).join("");
    const summary = mux && !a2.includes((n4.dir + 1) % 4) ? "Connect condition C" : mux && !a2.some((d) => d === (n4.dir + 3) % 4 || d === (n4.dir + 2) % 4) ? "Connect input A or B" : !mux && l > a2.length ? "Connect " + (l - a2.length) + " more input(s)" : n4.id === "hub" ? n4.received?.map(
      (v2, i2) => line("Received" + (l > 1 ? " " + String.fromCharCode(65 + i2) : ""), notation(v2, true), true)
    ).join("") || "Waiting for delivery" : dual ? dualModes[n4.mode ?? 0].marks.map((mark, i2) => {
      const d = (n4.dir + i2) % 4, v2 = n4.lastOutputs?.get(d);
      return line(mark + " \u2192 " + sides2[d], v2 ? notation(v2, true) : "\u2014", true);
    }).join("") : line("Output", n4.last ? notation(n4.last, true) : "\u2014", true);
    const extra = mux ? line("Selection", "C=1 \u2192 A \xB7 C=0 \u2192 B") : n4.id === "constant" ? line("Formula", esc(constantFormula(n4))) : onSwitch ? line("C=1 \u2192 " + sides2[n4.dir] + " \xB7 C=0 \u2192 " + sides2[(n4.dir + 1) % 4], "") : n4.id === "pipeline" ? line("Machining slots", (n4.queue?.length ?? 0) + n4.out.size + " / 2") + line("Operation", pipelineModes[n4.mode ?? 0].name) + (n4.queue?.length ? line("Next result", Math.max(0, n4.queue[0].ready - sim.time) + " tick(s)") : "") : n4.id === "buffer" || n4.id === "delay" ? line("Queued", String(n4.queue?.length ?? 0)) : n4.id === "counter" ? line("Items counted", String(n4.sent ?? 0)) : ["tunnelIn", "tunnelOut"].includes(n4.id) ? line("Partner", sim.tunnelPartner(n4) ? "(" + sim.tunnelPartner(n4).x + ", " + sim.tunnelPartner(n4).y + ")" : "Not connected") : n4.id === "distributor" ? line("Routing", "Strict round-robin") : n4.id === "overflow" ? line("Routing", "Forward first") : n4.id === "priorityMerger" ? line("Routing", "Rear input first") : "";
    const ordered2 = n4.id === "hub" ? mission.lanes?.[n4.lane ?? 0]?.cycle : void 0;
    const next = ordered2 ? line("Next term \xB7 n = " + ((n4.sent ?? 0) + 1), notation(ordered2[(n4.sent ?? 0) % ordered2.length], true)) : "";
    const busy = n4.readyAt !== void 0 && sim.time < n4.readyAt;
    const cycle = processingTicks(n4, mission, inputs.filter((v2) => !!v2));
    const status = n4.err || (busy ? "Processing \xB7 " + (n4.readyAt - sim.time) + " tick(s) remaining" : n4.out.size ? "Output blocked" : "");
    const html = (n4.id === "hub" && arrayMode && n4.received && l === a2.length ? "" : ports) + summary + extra + next + (mission.processing && !["src", "hub", "feed", "belt", "cross", "tunnelIn", "tunnelOut"].includes(n4.id) ? line("Cycle", cycle + " tick" + (cycle === 1 ? "" : "s")) : "") + (n4.id === "hub" && mission.lanes?.[n4.lane ?? 0] && !mission.task ? line("D" + ((n4.lane ?? 0) + 1) + " needs", goalHTML(mission.lanes[n4.lane ?? 0], true)) : "") + plot(n4.last) + (status ? '<div class="reading-status' + (n4.err ? " error" : "") + '">' + esc(status) + "</div>" : "");
    if (current.dataset.last !== html) {
      current.innerHTML = html;
      current.dataset.last = html;
    }
    current.classList.toggle("arrays", arrayMode);
  }
  function beltControls(c6) {
    const sides2 = ["right", "bottom", "left", "top"];
    const options = ["Auto", "Straight", "From " + sides2[(c6.dir + 3) % 4], "From " + sides2[(c6.dir + 1) % 4]];
    return '<div class="belt-shape" role="group" aria-label="Belt input">' + options.map((label2, i2) => '<button class="outline" data-a="beltInput' + i2 + '" aria-pressed="' + ((c6.mode ?? 0) === i2) + '">' + label2 + "</button>").join("") + "</div>";
  }
  function inspect(c6) {
    selected = c6;
    const n4 = sim.at(c6.x, c6.y), k = c6.id;
    const act = (a2, t3) => btn(a2, t3, "", "outline");
    $("inspect").innerHTML = '<div class="sectiontop"><h2>' + (k === "hub" && c6.lane !== void 0 ? "Depot D" + (c6.lane + 1) : k === "feed" ? "Input " + c6.res : name(k)) + "</h2>" + btn("dismiss", svg("close"), "Close") + "</div><p>" + (k === "belt" ? "Auto connects nearby outputs. Straight accepts only from behind. A turn accepts only from the chosen side." : k === "split" ? "Feed from the " + ["left", "top", "right", "bottom"][c6.dir] + ". Each connected output receives a copy." : k === "feed" && mission.logistics ? (mission.logistics.workshop !== void 0 ? "Freight station \xB7 " : "Fixed freight station \xB7 ") + rate60(mission.logistics.sources[c6.lane].pattern) + " crates / 60 ticks \xB7 availability " + mission.logistics.sources[c6.lane].pattern + " (1 = active)." : k === "hub" && mission.industrial ? "Meet this depot\u2019s continuous rate quota, then commission the whole factory." : k === "switch" ? "Route Data to the front outlet when C=1, or its clockwise side when C=0. The selected exit must be connected." : k === "selector" ? "Select A if C=1, B if C=0. Each operation consumes A, B and C." : catalog[k][4]) + '</p><div class="output" id="current"></div>' + (k === "belt" ? beltControls(c6) : "") + (k === "buffer" && !allControl() && engineeringWins() < 32 ? '<p class="lab-note">Capacity upgrades: 16 slots at 24 campaign wins; 32 at 32.</p>' : "") + '<div class="row">' + (k === "src" ? act("change", "Change value") : k === "register" ? act("change", "Seed \xB7 " + (c6.res || "1")) : isProcessor(k) ? act("configureProcessor", k === "constant" ? esc(constantFormula(c6)) : k === "pipeline" ? pipelineModes[c6.mode ?? 0].name : dualModes[c6.mode ?? 0].name) + act("replace", "Replace") : k === "program" ? act("program", "Edit \xB7 " + (c6.program || ["sq"]).map((t3) => catalog[t3][1]).join(" \u203A ")) : k !== "belt" && modeCount(k) ? act("mode", controlSetting(k, c6.mode ?? 0)) + act("replace", "Replace") : k === "filter" ? act("mode", filters[c6.mode || 0]) : k === "sum" ? act("mode", c6.mode ? "Product" : "Sum") + act("resetAcc", mission.count ? "Restart batch" : "Reset") : k === "hub" ? act(mission.industrial ? "industrialReport" : mission.task ? "batch" : "editor", mission.industrial ? "Production lines" : mission.task ? "Batch log" : "Create order") : k === "feed" ? act(mission.logistics ? "industrialReport" : "batch", mission.logistics ? "Contract rules" : "Batch log") : act("replace", "Replace")) + (["tunnelIn", "tunnelOut"].includes(k) && sim.tunnelPartner(c6) ? act("tunnelPartner", "Go to partner") : "") + (!mission.logistics || mission.logistics.workshop !== void 0 || !isFixed(c6) ? act("relocate", "Move") : "") + (k !== "hub" && (!mission.logistics || mission.logistics.workshop !== void 0 || !isFixed(c6)) ? act("turn", "Rotate") : "") + (!isFixed(c6) ? act("remove", "Remove") : "") + (!["cross", "switch"].includes(k) && sim.arity(n4) === 2 ? act("swap", "Swap A / B") : "") + "</div>";
    $("inspect").hidden = false;
    live();
  }
  function configureProcessor(c6) {
    const dual = c6.id === "dual", pipeline = c6.id === "pipeline", modes = processorModes(c6.id);
    const sides2 = ["right", "bottom", "left", "top"], a2 = sides2[(c6.dir + (c6.flip ? 2 : 3)) % 4], b2 = sides2[(c6.dir + (c6.flip ? 3 : 2)) % 4];
    show(
      dual ? "Dual Processor" : pipeline ? "Pipeline Processor" : "Constant Processor",
      (dual ? "<p>Unary modes receive one object from " + sides2[(c6.dir + 2) % 4] + ". Binary modes: A \xB7 " + a2 + " \xB7 B \xB7 " + b2 + ". Connect both outlets. First result \u2192 " + sides2[c6.dir] + "; second \u2192 " + sides2[(c6.dir + 1) % 4] + ".</p>" : pipeline ? "<p>Two internal slots overlap machining. Unary input from " + sides2[(c6.dir + 2) % 4] + ". Binary inputs: A \xB7 " + a2 + " \xB7 B \xB7 " + b2 + ". FIFO output toward " + sides2[c6.dir] + ". Processing time per item is unchanged; with steady input, ideal capacity is up to two items per cycle (at most one per tick).</p>" : "<p>Choose an unlocked raw resource. The variable input is x; the built-in constant is c. No separate source is needed.</p>") + '<label for="processorMode">Operation</label><select id="processorMode">' + modes.map((m3, i2) => '<option value="' + i2 + '" ' + (m3.domain > mission.d ? "disabled " : "") + ((c6.mode ?? 0) === i2 ? "selected" : "") + ">" + m3.name + (dual ? " \xB7 " + ("arity" in m3 ? m3.arity : 2) + " in" : pipeline ? " \xB7 " + ("arity" in m3 ? m3.arity : 1) + " in" + (mission.processing ? " \xB7 " + (m3.name === "Inverse" && mission.processing === 2 ? "3 ticks (matrix 4)" : processingTicks({ id: "pipeline", mode: i2, program: void 0 }, mission) + " ticks") : "") : "") + "</option>").join("") + "</select>" + (!dual && !pipeline ? '<label for="processorConstant">Raw constant</label><select id="processorConstant">' + processorConstants(mission.d).map((r3) => '<option value="' + r3 + '" ' + ((c6.res ?? constantDefault) === r3 ? "selected" : "") + ">" + r3 + "</option>").join("") + '</select><label for="processorOrder">Operand order</label><select id="processorOrder"><option value="0" ' + (!c6.flip ? "selected" : "") + '>x then c</option><option value="1" ' + (c6.flip ? "selected" : "") + ">c then x</option></select>" : "") + '<div class="actions">' + btn("close", "Cancel", "", "outline") + btn("applyProcessor", "Apply", "", "primary") + "</div>"
    );
    replacing = c6;
  }
  function program(c6) {
    const options = Object.keys(catalog).filter(
      (k) => catalog[k][2] === 1 && catalog[k][3] <= mission.d && !["program", "belt", "split", "lag", "sum", "filter", "register", "delta", "hub", ...controlIds].includes(k)
    );
    const steps = c6.program || ["sq"];
    show(
      "Program machine",
      "<p>Operations run from top to bottom. Empty stages pass the item through.</p>" + [0, 1, 2, 3].map(
        (i2) => '<label for="stage' + i2 + '">Stage ' + (i2 + 1) + '</label><select id="stage' + i2 + '"><option value="">Pass through</option>' + options.map(
          (k) => '<option value="' + k + '" ' + (steps[i2] === k ? "selected" : "") + ">" + catalog[k][0] + "</option>"
        ).join("") + "</select>"
      ).join("") + '<div class="actions">' + btn("close", "Cancel", "", "outline") + btn("applyProgram", "Apply program", "", "primary") + "</div>"
    );
    replacing = c6;
  }
  function snapshot() {
    return cloneCells(state.cells);
  }
  function updateMap(before) {
    if (mission.logistics) {
      const issue = floorProblem(mission.logistics, state.cells);
      if (issue) {
        state.cells = before;
        sim.cells = before;
        floorIndexCells = void 0;
        toast(issue);
        return;
      }
    }
    if (JSON.stringify(before) === JSON.stringify(state.cells)) return;
    undo.push(before);
    if (undo.length > 60) undo.shift();
    redo = [];
    changed();
  }
  function changed() {
    if (state.done) state.cleared = true;
    state.done = false;
    if (mission.count && state.count) {
      state.count = 0;
      progress();
      toast("Line changed \xB7 New batch started");
    }
    rebuild();
    order2();
    save();
    tools();
  }
  function replay(from, to) {
    cancelRelocation();
    cancelCopy();
    if (!from.length) return;
    state.done = false;
    state.count = 0;
    to.push(snapshot());
    state.cells = from.pop();
    changed();
  }
  function edit(c6, props, again = false) {
    if (mission.logistics && mission.logistics.workshop === void 0 && isFixed(c6)) {
      toast("Fixed freight terminal");
      return;
    }
    if (isFixed(c6) && (!props || Object.keys(props).some((k) => k !== "dir" && k !== "flip"))) return;
    const before = snapshot();
    if (props) Object.assign(c6, props);
    else state.cells.splice(state.cells.indexOf(c6), 1);
    updateMap(before);
    hide();
    if (again) inspect(c6);
  }
  function resize() {
    const view = !home ? cameraView(cam, screenSize.width, screenSize.height) : void 0;
    const r3 = Math.min(devicePixelRatio, 2.25);
    world.width = Math.round(innerWidth * r3);
    world.height = Math.round(innerHeight * r3);
    ctx.setTransform(r3, 0, 0, r3, 0, 0);
    screenSize = { width: innerWidth, height: innerHeight };
    if (!home && $("order").classList.contains("compact-hud") !== hudCollapsed()) order2();
    if (view && validView(view)) {
      Object.assign(cam, cameraFromView(view, innerWidth, innerHeight));
      scaleUI();
    } else fit();
  }
  function mapExpanded() {
    if (mapMode === "hidden") return false;
    if (mapOverride !== void 0) return mapOverride;
    if (mapMode === "always") return true;
    if (mapMode === "off") return false;
    return innerHeight >= 490 && (innerWidth >= 900 || !!mission.lanes || state.cells.length >= 65);
  }
  var miniCache;
  function refreshMinimap() {
    const panel = $("minimap"), canvas = $("miniCanvas");
    panel.hidden = home || mapMode === "hidden";
    if (panel.hidden) {
      miniProjection = void 0;
      return;
    }
    const top = $("zoom").getBoundingClientRect().top;
    panel.style.bottom = Math.max(8, innerHeight - top + 7) + "px";
    const open = mapExpanded(), toggle = $("toggleMinimap");
    if (toggle.getAttribute("aria-expanded") !== String(open) || !toggle.innerHTML) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.innerHTML = svg("campaign") + "<span>Minimap</span>" + svg("down");
    }
    canvas.hidden = !open;
    $("miniLegend").hidden = !open;
    panel.classList.toggle("expanded", open);
    if (!open) return;
    const rect2 = canvas.getBoundingClientRect(), width = Math.round(rect2.width), height = Math.round(rect2.height);
    if (width < 1 || height < 1) return;
    const r3 = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(width * r3) || canvas.height !== Math.round(height * r3)) {
      canvas.width = Math.round(width * r3);
      canvas.height = Math.round(height * r3);
    }
    const con = canvas.getContext("2d");
    if (!con) return;
    con.setTransform(r3, 0, 0, r3, 0, 0);
    if (!miniCache || miniCache.factory !== sim || miniCache.w !== width || miniCache.h !== height || miniCache.r !== r3) {
      const base2 = document.createElement("canvas");
      base2.width = canvas.width;
      base2.height = canvas.height;
      const background = base2.getContext("2d");
      background.setTransform(r3, 0, 0, r3, 0, 0);
      const cells = [...sim.nodes.values()], b2 = mission.logistics?.bounds, projection2 = mapProjection(b2 ? [...cells, { id: "belt", dir: 0, x: b2[0], y: b2[1] }, { id: "belt", dir: 0, x: b2[2], y: b2[3] }] : cells, width, height);
      drawMinimapBase(background, projection2, cells, mission.logistics);
      miniCache = { factory: sim, w: width, h: height, r: r3, base: base2, projection: projection2, terminals: cells.filter((c6) => c6.id === "hub" || c6.id === "feed"), errors: [], time: -1 };
    }
    miniProjection = miniCache.projection;
    if (miniCache.time !== sim.time) {
      miniCache.time = sim.time;
      miniCache.errors = [...sim.nodes.values()].filter((n4) => !!n4.err);
    }
    con.drawImage(miniCache.base, 0, 0, width, height);
    drawMinimapOverlay(con, miniProjection, miniCache.terminals, cam, innerWidth, innerHeight, focusLane, miniCache.errors);
  }
  function mapNavigate(e, selectDepot = false) {
    if (home || mapMode === "hidden" || !miniProjection) return;
    const rect2 = $("miniCanvas").getBoundingClientRect(), p4 = mapPoint(miniProjection, e.clientX - rect2.left, e.clientY - rect2.top);
    if (selectDepot && mission.lanes) {
      const hub2 = state.cells.filter((c6) => c6.id === "hub").sort((a2, b2) => Math.hypot(a2.x - p4.x, a2.y - p4.y) - Math.hypot(b2.x - p4.x, b2.y - p4.y))[0];
      if (hub2 && Math.hypot(hub2.x - p4.x, hub2.y - p4.y) * miniProjection.scale <= 7) {
        focusLane = hub2.lane ?? 0;
        order2();
      }
    }
    const orderRect = $("order").getBoundingClientRect(), zoomTop = $("zoom").getBoundingClientRect().top;
    const wide = innerWidth > innerHeight && orderRect.right < innerWidth * 0.65;
    const x2 = wide ? (orderRect.right + innerWidth) / 2 : innerWidth * 0.5;
    const top = wide ? $("menu").getBoundingClientRect().bottom + 12 : orderRect.bottom + 10;
    const y2 = zoomTop > top ? (zoomTop + top) / 2 : innerHeight * 0.54;
    cam.x = x2 - p4.x * cam.s;
    cam.y = y2 - p4.y * cam.s;
    scaleUI();
  }
  var miniCanvas = $("miniCanvas");
  miniCanvas.onpointerdown = (e) => {
    e.preventDefault();
    miniCanvas.setPointerCapture(e.pointerId);
    mapNavigate(e, true);
  };
  miniCanvas.onpointermove = (e) => {
    if (miniCanvas.hasPointerCapture(e.pointerId)) mapNavigate(e);
  };
  miniCanvas.oncontextmenu = (e) => e.preventDefault();
  function scheduleView() {
    if (home || !slot) return;
    if (viewTimer !== void 0) clearTimeout(viewTimer);
    const key2 = prefix + slot;
    viewTimer = window.setTimeout(() => {
      viewTimer = void 0;
      if (!home && prefix + slot === key2 && !gesture?.drag && !relocating) save();
    }, 450);
  }
  function scaleUI() {
    if (home) return;
    $("percent").textContent = Math.round(cam.s / base * 100) + "%";
    scheduleView();
    const guide = $("guide");
    const x2 = cam.x + 2 * cam.s, y2 = cam.y - 0.74 * cam.s;
    guide.hidden = !(gap2() && x2 > 70 && x2 < innerWidth - 70 && y2 > 110 && y2 < innerHeight - 60 && !selected && !relocating);
    guide.style.left = x2 + "px";
    guide.style.top = y2 + "px";
    guide.textContent = "Place a belt here";
  }
  function gap2() {
    return id === 0 && !state.count && !sim.at(2, 0) && !!sim.at(1, 0) && !!sim.at(3, 0);
  }
  function zoom(f2, x2 = innerWidth / 2, y2 = innerHeight / 2) {
    const s2 = Math.max(Math.min(cam.s, 8), Math.min(220, cam.s * f2));
    cam.x = x2 + (cam.x - x2) * s2 / cam.s;
    cam.y = y2 + (cam.y - y2) * s2 / cam.s;
    cam.s = s2;
    scaleUI();
  }
  function fit() {
    if (home) return;
    const anchor = state.cells[0] ?? { x: 0, y: 0 };
    let x1 = anchor.x, x2 = anchor.x, y1 = anchor.y, y2 = anchor.y;
    for (const c6 of state.cells) {
      x1 = Math.min(x1, c6.x);
      x2 = Math.max(x2, c6.x);
      y1 = Math.min(y1, c6.y);
      y2 = Math.max(y2, c6.y);
    }
    if (mission.logistics?.bounds) {
      const b2 = mission.logistics.bounds;
      x1 = Math.min(x1, b2[0]);
      y1 = Math.min(y1, b2[1]);
      x2 = Math.max(x2, b2[2]);
      y2 = Math.max(y2, b2[3]);
    }
    const padX = Math.max(0, (10 - (x2 - x1)) / 2), padY = Math.max(0, (4 - (y2 - y1)) / 2);
    x1 -= padX;
    x2 += padX;
    y1 -= padY;
    y2 += padY;
    const card = $("order").getBoundingClientRect();
    const top = card.bottom + 10;
    const toolbar = $("tools").getBoundingClientRect().top;
    const bottom = (mission.lanes ? Math.min(toolbar, $("zoom").getBoundingClientRect().top) : toolbar) - 12;
    const mid = (top + bottom) / 2;
    cam.s = Math.max(0.1, Math.min(98, innerWidth / (x2 - x1 + 2.9), (bottom - top) / (y2 - y1 + 1.65)));
    cam.x = innerWidth / 2 - (x2 + x1) / 2 * cam.s;
    cam.y = mid - (y1 + y2) / 2 * cam.s - 0.09 * cam.s;
    if (innerHeight < 480 && (mission.task || mission.lanes)) {
      const lower = $("zoom").getBoundingClientRect().top - (mission.lanes ? 12 : 4);
      const upper = mission.lanes ? card.top + 10 : $("stats").getBoundingClientRect().bottom + 4;
      const width = (mission.lanes ? $("stats").getBoundingClientRect().left - 10 : innerWidth) - card.right;
      const scale2 = Math.min(98, width / (x2 - x1 + 1.6), (lower - upper) / (y2 - y1 + 1.4));
      if (scale2 > cam.s) {
        cam.s = scale2;
        cam.x = card.right + width / 2 - (x1 + x2) * scale2 / 2;
        cam.y = (upper + lower) / 2 - (y1 + y2) * scale2 / 2;
      }
    }
    scaleUI();
  }
  var grid2 = ({ x: x2, y: y2 }) => ({
    x: Math.round((x2 - cam.x) / cam.s),
    y: Math.round((y2 - cam.y) / cam.s)
  });
  var points3 = /* @__PURE__ */ new Map();
  var gesture;
  var pinching = false;
  var holdTimer;
  function cancelHold() {
    if (holdTimer !== void 0) window.clearTimeout(holdTimer);
    holdTimer = void 0;
  }
  var floorIndexCells;
  var floorIndex = /* @__PURE__ */ new Map();
  var find = (p4) => {
    if (floorIndexCells !== state.cells) {
      floorIndexCells = state.cells;
      floorIndex = new Map(state.cells.map((c6) => [key(c6.x, c6.y), c6]));
    }
    return floorIndex.get(key(p4.x, p4.y));
  };
  function draftTile(p4) {
    gesture?.draft?.set(key(p4.x, p4.y), p4);
  }
  function drawDraft() {
    if (!gesture?.draft?.size) return;
    ctx.save();
    for (const p4 of gesture.draft.values()) {
      const x2 = cam.x + p4.x * cam.s, y2 = cam.y + p4.y * cam.s, r3 = cam.s * 0.46;
      if (x2 + r3 < 0 || x2 - r3 > innerWidth || y2 + r3 < 0 || y2 - r3 > innerHeight) continue;
      const c6 = find(p4);
      ctx.fillStyle = c6 ? "#b8e3d6e8" : "#e7e9e1eb";
      ctx.strokeStyle = c6 ? "#16836c" : "#bd4837";
      ctx.lineWidth = Math.max(1, cam.s * 0.035);
      ctx.fillRect(x2 - r3, y2 - r3, 2 * r3, 2 * r3);
      ctx.strokeRect(x2 - r3, y2 - r3, 2 * r3, 2 * r3);
      ctx.beginPath();
      if (c6) {
        const d = c6.dir, ax = dx[d] * r3 * 0.55, ay = dy[d] * r3 * 0.55;
        ctx.moveTo(x2 - ax, y2 - ay);
        ctx.lineTo(x2 + ax, y2 + ay);
        ctx.lineTo(x2 + ax - ax * 0.65 - ay * 0.6, y2 + ay - ay * 0.65 + ax * 0.6);
        ctx.moveTo(x2 + ax, y2 + ay);
        ctx.lineTo(x2 + ax - ax * 0.65 + ay * 0.6, y2 + ay - ay * 0.65 - ax * 0.6);
      } else {
        ctx.moveTo(x2 - r3 * 0.5, y2 - r3 * 0.5);
        ctx.lineTo(x2 + r3 * 0.5, y2 + r3 * 0.5);
        ctx.moveTo(x2 + r3 * 0.5, y2 - r3 * 0.5);
        ctx.lineTo(x2 - r3 * 0.5, y2 + r3 * 0.5);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function place(p4, t3, d = dir) {
    if (mission.logistics && t3 !== "erase" && !buildable(mission.logistics, p4.x, p4.y)) return;
    const old = find(p4);
    if (t3 === "erase") {
      if (old && !isFixed(old)) {
        state.cells.splice(state.cells.indexOf(old), 1);
        floorIndex.delete(key(p4.x, p4.y));
        draftTile(p4);
      }
      return;
    }
    if (old) {
      if (old.id === "belt" && t3 === "belt" && old.dir !== d) {
        old.dir = d;
        draftTile(p4);
      }
      return;
    }
    if (state.cells.length >= constructionLimit) {
      toast("Construction limit reached");
      return;
    }
    const newCell = { ...p4, id: t3, dir: d, res: t3 === "src" ? res : t3 === "constant" ? constantDefault : void 0 };
    state.cells.push(newCell);
    floorIndex.set(key(p4.x, p4.y), newCell);
    draftTile(p4);
  }
  var relocating;
  var previousTool;
  function cancelRelocation() {
    if (!relocating) return;
    relocating = void 0;
    $("moveHint").hidden = true;
    tool = previousTool ?? "pan";
    previousTool = void 0;
    tools();
  }
  function beginRelocation(c6, held = false) {
    if (mission.logistics && mission.logistics.workshop === void 0 && isFixed(c6)) {
      toast("Fixed freight terminal");
      return;
    }
    if (!c6 || relocating) return;
    cancelCopy();
    closeInspect();
    previousTool = tool;
    tool = "pan";
    relocating = { x: c6.x, y: c6.y };
    hover = void 0;
    const title2 = c6.id === "hub" && c6.lane !== void 0 ? "D" + (c6.lane + 1) : c6.id === "feed" ? "Input " + c6.res : name(c6.id);
    $("moveHint").textContent = "Move " + title2 + (held ? " \xB7 Drag and release" : " \xB7 Tap a free tile") + " \xB7 Cancel";
    $("moveHint").hidden = false;
    tools();
    scaleUI();
  }
  function finishRelocation(p4) {
    if (!relocating) return;
    if (sameTile(relocating, p4)) {
      cancelRelocation();
      scaleUI();
      return;
    }
    const next = relocateCell(state.cells, relocating, p4);
    if (!next) {
      toast("Choose an empty tile");
      return;
    }
    if (mission.logistics && floorProblem(mission.logistics, next)) {
      toast(floorProblem(mission.logistics, next));
      return;
    }
    const before = snapshot();
    state.cells = next;
    state.done = false;
    state.count = 0;
    cancelRelocation();
    updateMap(before);
    toast("Moved \xB7 Batch restarted");
    scaleUI();
  }
  function relocationOverlay() {
    if (!relocating) return;
    const draw = (p4, bad = false) => {
      ctx.fillStyle = bad ? "#d64c4144" : "#13896545";
      ctx.strokeStyle = bad ? "#b3322b" : "#087b60";
      ctx.lineWidth = 2;
      ctx.fillRect(cam.x + (p4.x - 0.5) * cam.s, cam.y + (p4.y - 0.5) * cam.s, cam.s, cam.s);
      ctx.strokeRect(cam.x + (p4.x - 0.5) * cam.s, cam.y + (p4.y - 0.5) * cam.s, cam.s, cam.s);
    };
    draw(relocating);
    if (hover && !sameTile(relocating, hover)) draw(hover, !!find(hover));
  }
  var copyMode = false;
  var movingBlock = false;
  var corner;
  var blockOrigin;
  var blockSelection = [];
  var clipboard = [];
  function cancelCopy() {
    copyMode = false;
    movingBlock = false;
    corner = void 0;
    blockOrigin = void 0;
    blockSelection = [];
    clipboard = [];
    $("copyHint").hidden = true;
    for (const a2 of ["duplicate", "moveBlock"]) $("edits").querySelector("[data-a=" + a2 + "]")?.classList.remove("dark");
  }
  var pendingBlueprint;
  function blueprints() {
    const saved = read("blueprints", []);
    return validBlueprints(saved) ? saved : [];
  }
  function buildPermissions() {
    return { domain: mission.d, wins: engineeringWins(), allControl: allControl(), history: !!mission.task?.history || id === -1, research: currentResearch(), technologyMode: technologyMode() };
  }
  function blueprintMenu() {
    const list = blueprints();
    show("Blueprint library", '<div class="row"><b>' + list.length + " / " + blueprintLimit + "</b>" + btn("captureBlueprint", "Capture block", "", "primary") + "</div><p>Select machinery and belts to save a reusable module. Depots and input stations are excluded; their connections must be rebuilt. Plans belong to this saved game.</p>" + (list.length ? list.map((b2) => {
      const cells = blueprintCells(b2), d = dimensions(cells), restriction = blueprintRestriction(cells, buildPermissions());
      return btn("bpView-" + b2.id, svg("duplicate") + "<span>" + esc(b2.name) + "<small>" + costOf(cells) + " machines \xB7 " + d.width + " \xD7 " + d.height + " \xB7 " + cells.length + " tiles" + (restriction ? " \xB7 Locked here" : "") + "</small></span>", "", "level blueprint-row");
    }).join("") : '<p class="lab-note">No blueprints yet. Capture your first block or use Copy block and Save blueprint.</p>') + '<div class="actions">' + btn("menu", "Factory map", "", "outline") + btn("close", "Back to floor", "", "outline") + "</div>");
  }
  function blueprintDetail(b2) {
    const cells = blueprintCells(b2), d = dimensions(cells), restriction = blueprintRestriction(cells, buildPermissions());
    show(b2.name, '<canvas id="blueprintPreview" width="480" height="230" aria-label="Blueprint layout preview"></canvas><div class="metric-cards"><div><small>Machines</small><b>' + costOf(cells) + "</b></div><div><small>Footprint</small><b>" + d.width + " \xD7 " + d.height + "</b></div></div><p>" + cells.length + " occupied tiles \xB7 " + cells.filter((c7) => c7.id === "src").length + " sources</p>" + (restriction ? '<p class="output industry-fail">' + esc(restriction) + "</p>" : '<p class="lab-note">Place any number of copies. Existing machines are never overwritten.</p>') + '<div class="actions">' + btn("bpPlace-" + b2.id, "Place blueprint", "", "primary").replace("<button", restriction ? "<button disabled" : "<button") + (canArray() ? btn("bpArray-" + b2.id, "Place array", "", "outline").replace("<button", restriction ? "<button disabled" : "<button") : "") + btn("bpRename-" + b2.id, "Rename", "", "outline") + btn("bpRemove-" + b2.id, "Delete", "", "outline") + btn("blueprints", "Library", "", "outline") + "</div>");
    const canvas = $("blueprintPreview"), c6 = canvas.getContext("2d"), scale2 = Math.min(34, 448 / d.width, 202 / d.height), left = (canvas.width - d.width * scale2) / 2, top = (canvas.height - d.height * scale2) / 2;
    c6.fillStyle = "#e2e8de";
    c6.fillRect(0, 0, canvas.width, canvas.height);
    for (const cell of cells) {
      const x2 = left + cell.x * scale2, y2 = top + cell.y * scale2;
      c6.fillStyle = cell.id === "belt" || cell.id === "cross" ? "#84929a" : cell.id === "src" ? "#16836f" : controlIds.includes(cell.id) ? "#637dab" : "#ee8548";
      c6.fillRect(x2 + 0.4, y2 + 0.4, Math.max(0.5, scale2 - 0.8), Math.max(0.5, scale2 - 0.8));
      if (scale2 >= 8) {
        c6.strokeStyle = "#21313a";
        c6.lineWidth = Math.max(0.7, scale2 * 0.065);
        c6.beginPath();
        c6.moveTo(x2 + scale2 * 0.5, y2 + scale2 * 0.5);
        c6.lineTo(x2 + scale2 * (0.5 + 0.35 * dx[cell.dir]), y2 + scale2 * (0.5 + 0.35 * dy[cell.dir]));
        c6.stroke();
      }
    }
  }
  function blueprintArrayForm(b2) {
    if (!canArray()) return;
    const cells = blueprintCells(b2), d = dimensions(cells), restriction = blueprintRestriction(cells, buildPermissions());
    if (restriction) {
      toast(restriction);
      return;
    }
    show("Module array \xB7 " + b2.name, '<p>Stamp multiple identical, independently configurable modules. Choose a free top-left tile; the entire array is placed or nothing is changed.</p><div class="tech-array-fields"><label>Columns<input id="arrayCols" type="number" min="1" max="8" value="2"></label><label>Rows<input id="arrayRows" type="number" min="1" max="8" value="2"></label><label>Gap (tiles)<input id="arrayGap" type="number" min="0" max="12" value="1"></label></div><div id="arrayReadout" class="output"></div><div class="actions">' + btn("bpView-" + b2.id, "Cancel", "", "outline") + btn("bpStamp-" + b2.id, "Choose position", "", "primary") + "</div>");
    const update = () => {
      const array = readArray(cells);
      const button = modal.querySelector('[data-a="bpStamp-' + b2.id + '"]');
      button.disabled = !array || state.cells.length + (array?.length ?? 0) > constructionLimit;
      $("arrayReadout").textContent = array ? dimensions(array).width + " \xD7 " + dimensions(array).height + " \xB7 " + costOf(array) + " machines \xB7 " + array.length + " tiles" + (button.disabled ? " \xB7 Floor limit exceeded" : "") : "Enter 1\u20138 rows and columns, and a 0\u201312 tile gap (within the construction limit).";
    };
    for (const name2 of ["arrayCols", "arrayRows", "arrayGap"]) $(name2).addEventListener("input", update);
    update();
  }
  function readArray(cells) {
    const values = ["arrayCols", "arrayRows", "arrayGap"].map((id2) => document.getElementById(id2));
    if (values.some((v2) => !v2 || !v2.value.trim())) return;
    return blueprintArray(cells, ...values.map((v2) => Number(v2.value)));
  }
  function blueprintNameForm(name2, cells, id2) {
    pendingBlueprint = { cells: cells ? cloneCells(cells) : void 0, id: id2, name: name2 };
    show(
      id2 ? "Rename blueprint" : "Save blueprint",
      '<label for="blueprintName">Blueprint name</label><input id="blueprintName" maxlength="60" value="' + esc(name2) + '">' + (cells ? "<p>" + costOf(cells) + " machines \xB7 " + cells.length + " tiles. This saves the selected configuration, not its temporary cargo.</p>" : "") + '<div class="actions">' + btn("blueprints", "Cancel", "", "outline") + btn("confirmBlueprint", "Save", "", "primary") + "</div>"
    );
    const input = $("blueprintName");
    input.focus();
    input.select();
    input.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleBlueprint("confirmBlueprint");
      }
    };
  }
  function rotateClipboard() {
    if (!copyMode || movingBlock || !clipboard.length) return;
    clipboard = rotateBlock(normalizeBlock(clipboard));
    copyPrompt("Tap to paste \xB7 " + clipboard.length + " tiles", true);
    tools();
  }
  function handleBlueprint(a2) {
    if (a2 === "blueprints") {
      pendingBlueprint = void 0;
      blueprintMenu();
      return true;
    }
    if (a2 === "captureBlueprint") {
      hide();
      cancelCopy();
      dispatch("duplicate");
      return true;
    }
    if (a2 === "rotateBlock") {
      rotateClipboard();
      return true;
    }
    if (a2 === "saveBlueprint") {
      if (!clipboard.length || movingBlock) return true;
      if (blueprints().length >= blueprintLimit) {
        toast("Blueprint library is full");
        return true;
      }
      const captured = normalizeBlock(clipboard);
      blueprintNameForm("Module " + (blueprints().length + 1), captured);
      return true;
    }
    if (a2 === "confirmBlueprint") {
      const pending = pendingBlueprint, input = $("blueprintName");
      if (!pending || !input) return true;
      const name2 = input.value.trim();
      if (!name2) {
        input.focus();
        return true;
      }
      const list2 = blueprints();
      try {
        if (pending.id) {
          const b3 = list2.find((b4) => b4.id === pending.id);
          if (!b3) throw Error("Blueprint no longer exists");
          b3.name = name2;
        } else if (pending.cells && list2.length < blueprintLimit) list2.push(createBlueprint(Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10), name2, pending.cells));
        else throw Error("Blueprint library is full");
        if (!validBlueprints(list2)) throw Error("Blueprint could not be saved");
        write("blueprints", list2);
        pendingBlueprint = void 0;
        blueprintMenu();
      } catch (e) {
        toast(e.message);
      }
      return true;
    }
    const action = /^bp(View|Place|Array|Stamp|Rename|Remove|Delete)-([a-z0-9-]+)$/.exec(a2);
    if (!action) return false;
    const list = blueprints(), b2 = list.find((b3) => b3.id === action[2]);
    if (!b2) {
      blueprintMenu();
      return true;
    }
    switch (action[1]) {
      case "View":
        blueprintDetail(b2);
        break;
      case "Array":
        blueprintArrayForm(b2);
        break;
      case "Stamp": {
        if (!canArray()) break;
        const cells = readArray(blueprintCells(b2)), restriction = cells && blueprintRestriction(cells, buildPermissions());
        if (!cells || restriction || state.cells.length + cells.length > constructionLimit) {
          toast(restriction || "Array exceeds the construction limit");
          break;
        }
        hide();
        cancelCopy();
        cancelRelocation();
        clearFlowOverlay();
        closeInspect();
        tool = "pan";
        copyMode = true;
        clipboard = cells;
        copyPrompt("Tap to stamp array \xB7 " + cells.length + " tiles", true);
        tools();
        break;
      }
      case "Rename":
        blueprintNameForm(b2.name, void 0, b2.id);
        break;
      case "Remove":
        show("Delete blueprint?", "<p>Delete \u201C" + esc(b2.name) + '\u201D from this library? Already placed copies stay on their floors.</p><div class="actions">' + btn("bpView-" + b2.id, "Cancel", "", "outline") + btn("bpDelete-" + b2.id, "Delete", "", "dark") + "</div>");
        break;
      case "Delete":
        write("blueprints", list.filter((x2) => x2.id !== b2.id));
        blueprintMenu();
        break;
      case "Place": {
        const cells = blueprintCells(b2), restriction = blueprintRestriction(cells, buildPermissions());
        if (restriction) {
          toast(restriction);
          break;
        }
        hide();
        cancelCopy();
        cancelRelocation();
        clearFlowOverlay();
        closeInspect();
        tool = "pan";
        copyMode = true;
        clipboard = cells;
        copyPrompt("Tap to paste \xB7 " + cells.length + " tiles", true);
        tools();
        break;
      }
    }
    return true;
  }
  function copyPrompt(message, ready2 = false) {
    $("copyHint").innerHTML = "<span>" + esc(message) + '</span><div class="block-prompt-buttons">' + (ready2 && !movingBlock ? btn("rotateBlock", "Rotate", "", "outline") + btn("saveBlueprint", "Save blueprint", "", "outline") : "") + (!ready2 && !movingBlock ? btn("blueprints", "Blueprints", "", "outline") : "") + btn("cancelBlock", "Cancel", "", "outline") + "</div>";
    $("copyHint").hidden = false;
  }
  function copyAction(p4) {
    if (clipboard.length) {
      const before = snapshot();
      if (movingBlock) {
        const offset = { x: p4.x - blockOrigin.x, y: p4.y - blockOrigin.y };
        const next2 = translateBlock(state.cells, blockSelection, offset);
        if (!next2) {
          hover = { ...p4, id: "pan", dir: 0 };
          toast("Block collides with another tile");
          return;
        }
        if (mission.logistics && floorProblem(mission.logistics, next2)) {
          toast(floorProblem(mission.logistics, next2));
          return;
        }
        state.cells = next2;
        cancelCopy();
        updateMap(before);
        tools();
        toast("Block moved \xB7 Batch restarted");
        scaleUI();
        return;
      }
      const restriction = blueprintRestriction(clipboard, buildPermissions());
      if (restriction) {
        toast(restriction);
        return;
      }
      const next = pasteBlock(state.cells, clipboard, p4);
      if (!next) {
        toast("Block does not fit. Choose a free area.");
        return;
      }
      if (mission.logistics && floorProblem(mission.logistics, next)) {
        toast(floorProblem(mission.logistics, next));
        return;
      }
      state.cells = next;
      updateMap(before);
      return;
    }
    if (!corner) {
      corner = p4;
      copyPrompt("Tap the opposite corner");
      return;
    }
    const x2 = Math.min(p4.x, corner.x), y2 = Math.min(p4.y, corner.y);
    blockOrigin = { x: x2, y: y2 };
    blockSelection = blockCells(state.cells, corner, p4, movingBlock && (!mission.logistics || mission.logistics.workshop !== void 0));
    clipboard = cloneCells(blockSelection).map((c6) => ({ ...c6, x: c6.x - x2, y: c6.y - y2 }));
    corner = void 0;
    copyPrompt(clipboard.length ? (movingBlock ? "Tap new top-left \xB7 " : "Tap to paste \xB7 ") + clipboard.length + " tiles" : "Empty area \xB7 Choose a new corner", !!clipboard.length);
  }
  function copyOverlay() {
    if (!copyMode) return;
    const p4 = hover ?? corner;
    const s2 = cam.s;
    const draw = (x2, y2, w2, h2, bad = false) => {
      const left = cam.x + (x2 - 0.5) * s2, top = cam.y + (y2 - 0.5) * s2;
      ctx.fillStyle = bad ? "#d64c4144" : "#13896545";
      ctx.strokeStyle = bad ? "#b3322b" : "#087b60";
      ctx.lineWidth = 2;
      ctx.fillRect(left, top, w2 * s2, h2 * s2);
      ctx.strokeRect(left, top, w2 * s2, h2 * s2);
    };
    if (movingBlock && blockSelection.length)
      for (const c6 of blockSelection) draw(c6.x, c6.y, 1, 1);
    if (!p4) return;
    if (corner) draw(Math.min(p4.x, corner.x), Math.min(p4.y, corner.y), 1 + Math.abs(p4.x - corner.x), 1 + Math.abs(p4.y - corner.y));
    else if (clipboard.length) {
      const allowed = movingBlock ? new Set(blockSelection.map((c6) => key(c6.x, c6.y))) : /* @__PURE__ */ new Set();
      for (const c6 of clipboard) {
        const x2 = c6.x + p4.x, y2 = c6.y + p4.y;
        draw(x2, y2, 1, 1, !!sim.at(x2, y2) && !allowed.has(key(x2, y2)));
      }
    } else draw(p4.x, p4.y, 1, 1);
  }
  function tap(p4) {
    if (relocating) {
      finishRelocation(p4);
      return;
    }
    if (copyMode) {
      copyAction(p4);
      return;
    }
    const c6 = find(p4);
    if (c6?.id === "hub" && mission.lanes) {
      focusLane = c6.lane ?? 0;
      order2();
    }
    if (c6 && tool !== "erase") {
      inspect(c6);
      scaleUI();
      return;
    }
    closeInspect();
    if (tool === "pan") return;
    const before = snapshot();
    place(p4, tool);
    updateMap(before);
    scaleUI();
  }
  function stroke(from, to, del, start2) {
    let { x: x2, y: y2 } = from;
    while (x2 !== to.x || y2 !== to.y) {
      const d = Math.abs(to.x - x2) >= Math.abs(to.y - y2) ? to.x > x2 ? 0 : 2 : to.y > y2 ? 1 : 3;
      const p4 = { x: x2, y: y2 }, old = find(p4);
      if (old && !["feed", "hub", "belt", "split", "distributor", "cross", "switch", "overflow", "dual"].includes(old.id) && !del && p4.x === start2.x && p4.y === start2.y) {
        old.dir = d;
        draftTile(p4);
      }
      place(p4, del ? "erase" : "belt", d);
      x2 += dx[d];
      y2 += dy[d];
      place({ x: x2, y: y2 }, del ? "erase" : "belt", d);
    }
  }
  world.oncontextmenu = (e) => e.preventDefault();
  world.onpointerdown = (e) => {
    heldPanKeys.clear();
    fastTicks = 0;
    e.preventDefault();
    world.setPointerCapture(e.pointerId);
    const p4 = { x: e.clientX, y: e.clientY };
    points3.set(e.pointerId, p4);
    hover = void 0;
    if (points3.size > 1) {
      cancelHold();
      if (gesture?.draft && gesture.before && gesture.draft.size) {
        state.cells = gesture.before;
        sim.cells = state.cells;
        floorIndexCells = void 0;
      }
      gesture = void 0;
      pinching = true;
      return;
    }
    const del = !relocating && (e.button === 2 || tool === "erase");
    gesture = {
      start: p4,
      prev: p4,
      last: grid2(p4),
      pan: !del && (tool === "pan" || e.button === 1 || e.shiftKey),
      del,
      drag: false
    };
    if (!del && !relocating && !copyMode && e.button === 0 && !e.shiftKey) {
      const chosen = find(gesture.last), g2 = gesture;
      if (chosen)
        holdTimer = window.setTimeout(() => {
          holdTimer = void 0;
          if (gesture !== g2 || g2.drag || points3.size !== 1 || modal.open) return;
          g2.holding = true;
          beginRelocation(chosen, true);
          hover = { ...chosen };
        }, 450);
    }
  };
  world.onpointermove = (e) => {
    if (e.pointerType === "mouse") mouseFloor = { x: e.clientX, y: e.clientY };
    const p4 = { x: e.clientX, y: e.clientY }, g2 = gesture, cell = grid2(p4);
    if (!points3.has(e.pointerId)) {
      if (e.pointerType === "mouse") hover = { ...cell, id: tool, dir, res };
      return;
    }
    const old = [...points3.values()];
    points3.set(e.pointerId, p4);
    if (pinching) {
      if (points3.size === 2) {
        const [a2, b2] = old, [l, r3] = [...points3.values()], dist = (u2, v2) => Math.hypot(u2.x - v2.x, u2.y - v2.y);
        const x2 = (a2.x + b2.x) / 2, y2 = (a2.y + b2.y) / 2;
        zoom(dist(l, r3) / Math.max(1, dist(a2, b2)), x2, y2);
        cam.x += (l.x + r3.x) / 2 - x2;
        cam.y += (l.y + r3.y) / 2 - y2;
        scaleUI();
      }
      return;
    }
    if (!g2) return;
    if (g2.holding && relocating) {
      hover = { ...cell, id: "pan", dir: 0 };
      g2.prev = p4;
      return;
    }
    if (Math.hypot(p4.x - g2.start.x, p4.y - g2.start.y) > 6) {
      g2.drag = true;
      cancelHold();
    }
    if (g2.drag) {
      closeInspect();
      if (copyMode && !clipboard.length && !e.shiftKey) {
        if (!corner) corner = grid2(g2.start);
        hover = { ...cell, id: "pan", dir: 0 };
      } else if (copyMode || g2.pan || !g2.del && tool !== "belt") {
        cam.x += p4.x - g2.prev.x;
        cam.y += p4.y - g2.prev.y;
        scaleUI();
      } else if (g2.last.x !== cell.x || g2.last.y !== cell.y) {
        g2.before ??= snapshot();
        g2.draft ??= /* @__PURE__ */ new Map();
        stroke(g2.last, cell, g2.del, grid2(g2.start));
        g2.last = cell;
      }
    }
    g2.prev = p4;
  };
  world.onpointerleave = () => {
    hover = void 0;
    mouseFloor = void 0;
  };
  world.onpointerup = (e) => {
    cancelHold();
    const g2 = gesture;
    points3.delete(e.pointerId);
    if (!points3.size) pinching = false;
    gesture = void 0;
    if (!g2) return;
    if (g2.holding && relocating) {
      const p4 = grid2({ x: e.clientX, y: e.clientY });
      if (!sameTile(relocating, p4)) finishRelocation(p4);
      if (relocating) $("moveHint").textContent = "Tap a free tile \xB7 Cancel";
      return;
    }
    if (copyMode) {
      if (e.button === 2) {
        dispatch("cancelBlock");
        return;
      }
      if (!g2.drag || !clipboard.length && !e.shiftKey) copyAction(grid2({ x: e.clientX, y: e.clientY }));
      return;
    }
    if (g2.drag) {
      if (g2.before && g2.draft?.size) updateMap(g2.before);
      else scheduleView();
      return;
    }
    if (e.button === 2 && relocating) {
      cancelRelocation();
      scaleUI();
      return;
    }
    if (e.button === 2) {
      const before = snapshot();
      place(g2.last, "erase");
      updateMap(before);
    } else tap(g2.last);
  };
  world.onpointercancel = (e) => {
    cancelHold();
    if (gesture?.holding) cancelRelocation();
    points3.delete(e.pointerId);
    if (!points3.size) pinching = false;
    const g2 = gesture;
    gesture = void 0;
    if (g2?.before && g2.draft?.size) updateMap(g2.before);
    else scheduleView();
  };
  world.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 9e-3 : e.deltaMode ? 0.08 : 15e-4)), e.clientX, e.clientY);
    },
    { passive: false }
  );
  var preventNativeZoom = (e) => {
    if (e.cancelable) e.preventDefault();
  };
  for (const type of ["gesturestart", "gesturechange", "gestureend"])
    document.addEventListener(type, preventNativeZoom, { passive: false });
  var preventUIPinch = (e) => {
    if (e.touches.length > 1 && (home || Array.from(e.touches).some((t3) => t3.target !== world)))
      preventNativeZoom(e);
  };
  document.addEventListener("touchstart", preventUIPinch, { passive: false });
  document.addEventListener("touchmove", preventUIPinch, { passive: false });
  document.addEventListener("wheel", (e) => {
    if (e.ctrlKey) preventNativeZoom(e);
  }, { passive: false });
  var macScale = 1;
  for (const type of ["gesturestart", "gesturechange", "gestureend"])
    world.addEventListener(
      type,
      (e) => {
        e.preventDefault();
        const ev2 = e;
        if (type === "gesturestart") macScale = 1;
        if (type === "gesturechange" && !pinching && ev2.scale > 0) {
          zoom(ev2.scale / macScale, ev2.clientX || innerWidth / 2, ev2.clientY || innerHeight / 2);
          macScale = ev2.scale;
        }
      },
      { passive: false }
    );
  function editor() {
    const v2 = lastOutput[0];
    show(
      "Order editor",
      '<p>Capture a depot delivery as an exact target or enter coefficients below. Share the resulting link with another builder.</p><label for="type">Target type</label><select id="type">' + [
        "Integer",
        "Rational",
        "Complex \xB7 real, imaginary",
        "Polynomial \xB7 constant first",
        "Matrix \xB7 row by row"
      ].map((s2, i2) => '<option value="' + i2 + '">' + s2 + "</option>").join("") + (v2 && v2.k !== "row" && v2.k !== "f" ? '<option selected value="5">Capture \xB7 ' + (v2.k === "m" ? "Delivered matrix" : esc(str(v2))) + "</option>" : "") + '</select><div id="plain-values"><label for="values">Values separated by commas \xB7 fractions allowed</label><input id="values" value="11" maxlength="160"></div><div id="matrix-fields" hidden></div><div id="matrix-preview" hidden></div><label for="copies">Batch size \xB7 1 to 99</label><input id="copies" type="number" min="1" max="99" value="8"><label for="par">Machine target \xB7 1 to 99</label><input id="par" type="number" value="5" min="1" max="99"><p id="validation" class="error"></p><div class="actions">' + btn("share", "Create link", "", "outline") + btn("build", "Play order", "", "primary") + '</div><div id="link"></div>'
    );
    const select = $("type"), box2 = $("values");
    const fields = $("matrix-fields"), preview = $("matrix-preview");
    fields.innerHTML = "<label>Matrix entries \xB7 fractions allowed</label>" + arrayFrame(
      ["1", "2", "0", "1"].map(
        (value, i2) => '<input aria-label="Row ' + (1 + (i2 >> 1)) + ", column " + (1 + i2 % 2) + '" maxlength="98" value="' + value + '" autocomplete="off" spellcheck="false">'
      ).join("")
    );
    const updateEntries = () => {
      const raw2 = Array.from(fields.querySelectorAll("input"), (el) => el.value.trim().replaceAll("\u2212", "-"));
      box2.value = raw2.join(",");
      $("link").innerHTML = "";
      try {
        const coeffs = raw2.map((text) => {
          if (!/^[-+]?\d{1,48}(\/\d{1,48})?$/.test(text)) throw Error();
          const [n4, d = "1"] = text.split("/");
          return q(BigInt(n4), BigInt(d));
        });
        preview.innerHTML = notation(make("m", ...coeffs));
      } catch {
        preview.textContent = "Enter four integers or fractions with nonzero denominators.";
      }
    };
    fields.oninput = updateEntries;
    const refresh = () => {
      const manual = select.value === "4", captured = select.value === "5" && v2?.k === "m";
      $("plain-values").hidden = manual || captured;
      fields.hidden = !manual;
      preview.hidden = !manual && !captured;
      $("link").innerHTML = "";
      $("validation").textContent = "";
      box2.disabled = select.value === "5";
      box2.value = ["11", "7/5", "3, -2", "4, 10, 6", "1, 2, 0, 1", v2 ? str(v2) : ""][+select.value];
      if (manual) updateEntries();
      if (captured) preview.innerHTML = notation(v2);
    };
    select.onchange = refresh;
    refresh();
  }
  function parseCode(data) {
    if (data.length > 1800) throw Error();
    const [d, k, raw2, count, par] = JSON.parse(data);
    if (!Number.isInteger(d) || d < 0 || d > 4 || !Array.isArray(raw2) || !["n", "c", "p", "m", "sqrt", "rad", "angle"].includes(k) || ![count, par].every((x2) => Number.isInteger(x2) && x2 >= 1 && x2 <= 99))
      throw Error();
    if (k === "p" ? raw2.length < 2 || raw2.length > 17 : raw2.length !== { n: 1, c: 2, m: 4, sqrt: 1, rad: 3, angle: 2 }[k])
      throw Error();
    const v2 = make(
      k,
      ...raw2.map((x2) => {
        if (typeof x2 !== "string" || !/^[-+]?\d{1,48}(\/\d{1,48})?$/.test(x2.trim())) throw Error();
        const [a2, b2 = "1"] = x2.trim().split("/");
        return q(BigInt(a2), BigInt(b2));
      })
    );
    if (!d && v2.v[0][1] !== 1n) throw Error();
    if (d < { n: 0, c: 2, p: 3, m: 4, sqrt: 2, rad: 2, angle: 2 }[k]) throw Error();
    custom = exact(
      "Custom order",
      d,
      v2,
      "Combine raw sources to match the exact target. The machine target is optional.",
      par,
      count
    );
    customCode = data;
  }
  function createShare(play) {
    try {
      const val2 = (id2) => $(id2).value;
      let d = +val2("type"), k = ["n", "n", "c", "p", "m"][d], raw2 = val2("values").split(",");
      if (d === 5) {
        const v2 = lastOutput[0];
        k = v2.k;
        d = Math.min(4, mission.d);
        raw2 = v2.v.map(([x2, y2]) => x2 + "/" + y2);
      }
      parseCode(JSON.stringify([d, k, raw2, +val2("copies"), +val2("par")]));
      if (play) {
        start(-3);
        return;
      }
      $("validation").textContent = "";
      $("link").innerHTML = '<label for="url">Share this order</label><input readonly id="url"><div class="actions">' + btn("copy", "Copy link", "", "dark") + "</div>";
      $("url").value = location.href.split("#")[0] + "#order=" + encodeURIComponent(customCode);
    } catch {
      $("validation").textContent = "Check the number of coefficients, denominators, batch size and target.";
    }
  }
  function help() {
    show(
      "How to play",
      "<p>Build a line that repeatedly delivers the target to the yellow depot. Wrong shipments reset the delivery streak. A change to the layout or a manual machine reset restarts the batch.</p><h3>1 \xB7 Supply</h3><p>Choose Source, select a raw item and tap a free tile. The small triangle marks the outlet. Tap any machine to inspect it, rotate it or change its settings.</p><h3>2 \xB7 Connect</h3><p>Select Belt. Drag from a source to a machine, then from the machine to the depot. Belts turn as you drag. Leave at least one tile for each machine. Tap a belt to select Straight or a single side input, or to replace it with a processor. Mint arrows mark fixed inputs. Choose Auto to reconnect nearby outputs.</p><h3>3 \xB7 Process</h3><p>Feed different sides for A and B. Facing right, the input order is top, left, bottom. Inspect to swap. Each belt accepts one stream. Place a Crossing where two straight belts meet. Rotate it to align the arrows. Crossings are free. Splitters copy the rear input to connected outputs.</p><h3>4 \xB7 Optimize</h3><p>Puzzle sources start at one item per three ticks. Eight completed orders increase their speed, and 24 unlock full speed. Industrial sites use fixed rates for comparable commissioning. An idle line may be waiting for input or backed up. Inspect a red warning to find the cause. The rate measures accepted deliveries over 30 ticks.</p><h3>Control & logistics</h3><p>Merger combines independent streams fairly. Comparator sends 0 or 1. Selector consumes A, B and condition C, returning A if C=1 and B if C=0. Multiplexer selects the next item from A or B and consumes only that item and C; an empty inactive input does not block it. Switch routes data to its front outlet for 1, or its clockwise side for 0. Buffer queues items in order; Delay adds ticks; Counter numbers incoming items. Tap the production statistics to benchmark a fixed order independently of its machine-count stars. The Factory report combines Production, Diagnostics and Records. Production prioritizes failing depots and separates measured conditions from live rates. Diagnostics traces actual measured faults and held branches to likely causes; Layout optimization locates disconnected equipment and repeated constant streams. Records preserves verified layouts, machine-count scores and independent engineering distinctions. No report changes your construction or solves the order. Speed is measured on the slowest depot, with separate reliability and compactness distinctions. Choose Diagnose beside a depot after a test to trace missing connections, errors, held outlets and potential capacity limits. Findings that are not established by measurement are explicitly marked Possible. Industrial Contracts also award separate Compact, Supply efficiency and Reserve capacity distinctions.</p><h3>Technology</h3><p>Open the Technology tree from the Factory map. Earn research points by completing distinct campaign, Lab, daily and industrial contracts and Frontier phases. Research mathematical processors permanently in each saved game. Logistics licences unlock automatically without research points. A Constant Processor combines its variable input with one selected raw resource, not an arbitrary number; switch operand order for noncommutative operations. A Dual Processor calculates two results from one object or a pair of objects in one tile, releasing them forward and clockwise. Unary configurations include powers, complex components, matrix transforms and calculus. Pipelined machining unlocks a Pipeline Processor with two internal slots for costly mathematical operations. The two jobs overlap but retain their original machining time and output order; keep the input supplied for a throughput gain. Connect both outlets; a blocked branch eventually stalls the pair. Distributor divides a stream equally, Priority merger favors its rear input, Overflow valve supplies the front first and diverts to its clockwise outlet. Pair a free aligned Tunnel entrance and exit within 12 tiles; inspect either endpoint to see and jump to its partner. Modular construction stamps rectangular arrays of blueprints. Researched machines are in the Research tab of the Machine library. Common mathematical machines appear first; Logistics &amp; control has a separate tab. Daily uses a fixed roster independent of research, including Distributor for serial-routing challenges; Input Lab grants free logistics and all researched equipment. Sandbox grants all technologies.</p><h3>Logistics Lab</h3><p>Open Factory map \u2192 Logistics Lab. Fixed supply stations emit real freight on availability schedules. Customers have rate, origin, processing, service and sometimes deadline limits. Processed cargo must retain its identity; duplicate copies and manufactured substitutes do not count. Certain contracts commission the same factory under multiple regimes. Commission all customers in three consecutive windows; the four groups unlock in sequence within each group. All advanced logistics machines are available in these trials. Protected sites forbid surface equipment on shaded land and beyond the site boundary. Tunnel endpoints are free in the machine score, but count as occupied tiles.</p><h3>Functions</h3><p>Use X and Exponential to generate exp(kX) for integer rates from \u221232 to 32. Add or multiply by polynomials. Derivative and Integral act on the whole expression. Integral starts at zero. Compose accepts kX as the inner function of an exponential sum. Differential orders check the identity everywhere and all initial conditions.</p><h3>Achievements</h3><p>Open Achievements from the Factory map. Each distinction can be earned once per current order, daily date or Frontier phase. Complete verified layouts to earn them; achievements do not spend or grant stars, research points or hint credits. Mastery restrictions apply to every configured operation inside advanced processors and Programs. A separate mastered layout is kept even if you later set a cheaper unrestricted record.</p><h3>Hint credits</h3><p>Open the light bulb to check the goal, machine target or balance for free. A hint costs one credit and an advanced hint costs two. Pick either one. Confirm a purchase to keep it permanently in this save. You can still earn all three stars.</p><h3>Daily calendar</h3><p>Open Factory map \u2192 Daily calendar to choose a date. Size runs from 1 to 5, based on the verified machine target. Play or replay any available day. Each date earns one hint credit on its first win. Only the current challenge for each date is playable.</p><h3>Input Lab</h3><p>Blue stations send one value per row. Object Lab stations send exact rational, complex, polynomial or matrix objects; use Batch log to inspect the full values. In Mystery Lab, open Ask the box for five free probes. A probe in Mystery Streams accepts a whole sequence. Lag supplies the previous value, starting at zero. Process each row in order and deliver its result to the required depots. Routing Lab groups consecutive items or sends alternate positions to distinct depots; a dash in the batch log means no shipment is due. Tap a station and choose Batch log. Editing restarts the same batch. A new batch keeps your machines and best score. In Streams, each result uses the current and previous rows. Passing the visible batch begins independent certification with exhaustive finite domains or sampled histories and large paired domains. Stars require certification. The light bulb shows the full rules for free.</p><h3>Feedback loops</h3><p>Connect a Register to Add and feed 1 into its other side. Send the sum to a Splitter. Loop one output back to the Register and send the other to the depot. The register supplies the starting value. Any layout change restarts the simulation.</p><h3>Controls</h3><p>Pinch or scroll to zoom the floor. Drag with the hand tool, Shift-drag, or use the arrow keys to pan. Hold an arrow key for continuous movement; combine two directions to move diagonally. Tap or drag on the Minimap (N) to navigate without changing zoom. Its green rectangle shows the current camera view. In Settings \u2192 Minimap, select Off to hide the map and its button entirely. Hold a machine, belt, depot or input for half a second, then drag it to an empty tile. You can also tap it and choose Move (G). You can pan or zoom while choosing the destination, and Undo restores the original position. Copy block (C) and Move block (T) let you drag a rectangle or tap two corners. Tap the new top-left tile to place it. Moves can overlap the original area, include depots and inputs, and can be undone. Copies exclude depots and inputs. Save blueprint names a copied module for reuse across orders. Open Blueprints (P) in the Factory map or the machine library; rotate the selected module with R before pasting. Right-click removes a machine. R turns the build direction without hiding the placement preview; V selects the hand tool, B selects Belt and Space pauses. The order card automatically starts compact in phone landscape; tap the title to expand it. Undo with Ctrl or \u2318 + Z.</p><p>Each game saves its working layouts, camera view and best successful factory in the local database. Use Saved games to rename, duplicate, export or import a game. Restore a verified plan from Settings or the order details. Only current orders appear in progression. Previously earned research and hint credits are retained. Sequence orders, industrial batches and unfinished factories using stateful machines restart on load. Use Factory map to switch games. In foundries, certify all continuous customer quotas, then accept the next contracts to carry your certified floor into the next stage. Earlier depots remain active and selected quotas increase. Sequence clockworks require indefinitely repeated indexed streams, starting at n = 1 independently at each depot. Inspect a depot to see its next required term; a wrong term fails commissioning. Foundries use standard source speed, regardless of campaign upgrades. Industrial machining assigns one or two ticks per mathematical operation; precision machining introduces three-tick division and composition and four-tick matrix inversion. Machine cycles are shown in the library and inspector. Programs add operation times; Dual processors use the slower operation. Ordinary puzzles and Input Lab do not use industrial machining delays. Pilot plants have no machining delays but use the fixed industrial source cadence. Earlier industrial layouts are retained but must be recommissioned for current optimization records. In Industrial Frontier, expand one persistent site through ten phases. Each phase keeps every existing depot, adds two new customers and may increase older quotas. Commission all active contracts before expanding. New mathematical tool families unlock with phases. The roadmap preserves checkpoints. Review earlier phases on independent floors, then return to the main factory. In Sandbox all tools are available. The editor can capture an item from the depot.</p>"
    );
  }
  function rememberView() {
    previousView = cameraView(cam, innerWidth, innerHeight);
  }
  function navigateView(view) {
    rememberView();
    hide();
    closeInspect();
    Object.assign(cam, cameraFromView(view, innerWidth, innerHeight));
    scaleUI();
  }
  function navigateTile(x2, y2) {
    rememberView();
    hide();
    closeInspect();
    const orderRect = $("order").getBoundingClientRect(), bottom = $("zoom").getBoundingClientRect().top - 10;
    const wide = innerWidth > innerHeight && orderRect.right < innerWidth * 0.7;
    const top = wide ? $("menu").getBoundingClientRect().bottom + 10 : orderRect.bottom + 10;
    cam.s = Math.max(36, Math.min(76, innerWidth / 8));
    cam.x = (wide ? (orderRect.right + innerWidth) / 2 : innerWidth / 2) - x2 * cam.s;
    cam.y = (bottom > top ? (top + bottom) / 2 : innerHeight * 0.54) - y2 * cam.s;
    scaleUI();
  }
  function factoryNavigator() {
    const view = cameraView(cam, innerWidth, innerHeight), marks = state.viewpoints ?? [];
    const terminals2 = state.cells.filter((c6) => c6.id === "hub" || c6.id === "feed").sort((a2, b2) => a2.id.localeCompare(b2.id) || (a2.lane ?? 0) - (b2.lane ?? 0));
    show("Factory navigator", '<div class="actions">' + btn("navOverview", "Overview", "", "outline") + btn("navBuild", "Build view", "", "outline") + (previousView ? btn("navBack", "Previous view", "", "outline") : "") + '</div><h3>Saved views</h3><div class="nav-input"><input id="viewName" maxlength="24" placeholder="View name" aria-label="View name" value="View ' + (marks.length + 1) + '">' + btn("navSave", "Save view", "", "primary") + "</div>" + (marks.length ? marks.map((m3, i2) => '<div class="nav-entry">' + btn("navView" + i2, "<span>" + esc(m3.name) + "</span><small>" + Math.round(m3.view.x) + ", " + Math.round(m3.view.y) + " \xB7 " + Math.round(m3.view.s / base * 100) + "%</small>", "", "outline") + btn("navDelete" + i2, svg("erase"), "Remove saved view", "outline") + "</div>").join("") : "<p>No saved views yet.</p>") + '<h3>Depots &amp; inputs</h3><div class="nav-terminals">' + terminals2.map((c6) => btn("navAt" + c6.x + "," + c6.y, "<span>" + (c6.id === "hub" ? "D" + ((c6.lane ?? 0) + 1) : "Input " + esc(c6.res ?? "X")) + "</span><small>" + c6.x + ", " + c6.y + "</small>", "", "outline")).join("") + '</div><h3>Go to coordinates</h3><div class="nav-input"><input id="navX" type="number" step="1" value="' + Math.round(view.x) + '" aria-label="X coordinate"><input id="navY" type="number" step="1" value="' + Math.round(view.y) + '" aria-label="Y coordinate">' + btn("navGo", "Go", "", "primary") + "</div>");
  }
  function handleNavigator(a2) {
    if (a2 === "navigator") {
      factoryNavigator();
      return true;
    }
    if (a2 === "navOverview") {
      rememberView();
      hide();
      fit();
      return true;
    }
    if (a2 === "navBuild") {
      const view = cameraView(cam, innerWidth, innerHeight);
      navigateTile(Math.round(view.x), Math.round(view.y));
      return true;
    }
    if (a2 === "navBack") {
      if (previousView) navigateView(previousView);
      return true;
    }
    if (a2 === "navSave") {
      const marks = state.viewpoints ??= [], name2 = $("viewName").value.trim();
      if (!name2 || marks.length >= 12) {
        toast(!name2 ? "Enter a view name" : "Maximum 12 saved views");
        return true;
      }
      state.viewpoints = [...marks, { name: name2, view: cameraView(cam, innerWidth, innerHeight) }];
      save();
      factoryNavigator();
      return true;
    }
    if (a2 === "navGo" || /^navAt-?\d+,-?\d+$/.test(a2)) {
      const [x2, y2] = a2 === "navGo" ? ["navX", "navY"].map((id2) => Number($(id2).value)) : a2.slice(5).split(",").map(Number);
      if ([x2, y2].every((n4) => Number.isSafeInteger(n4) && Math.abs(n4) <= 1e9)) {
        const term = find({ x: x2, y: y2 });
        if (term?.id === "hub") {
          focusLane = term.lane ?? 0;
          order2();
        }
        navigateTile(x2, y2);
      } else toast("Enter valid coordinates");
      return true;
    }
    const m3 = /^nav(View|Delete)(\d+)$/.exec(a2);
    if (m3) {
      const i2 = +m3[2], marks = state.viewpoints ?? [];
      if (marks[i2]) {
        if (m3[1] === "View") navigateView(marks[i2].view);
        else {
          state.viewpoints = marks.filter((_, j) => i2 !== j);
          save();
          factoryNavigator();
        }
      }
      return true;
    }
    return false;
  }
  function settings() {
    show(
      "Workshop settings",
      "<p>Version " + version + ' \xB7 <span id="storageStatus">' + esc(dataStore.status) + '</span></p><div class="actions">' + btn("labels", "Labels \xB7 " + (labels ? "On" : "Off"), "", "outline") + btn("graphicsSettings", "Graphics \xB7 " + { auto: "Auto", full: "Full", economy: "Economy" }[graphics], "", "outline") + btn("navigator", "Factory navigator", "", "outline") + btn("minimapSettings", "Minimap \xB7 " + ({ auto: "Auto", always: "Expanded", off: "Collapsed", hidden: "Off" }[mapMode] ?? "Auto"), "", "outline") + btn("manual", "Save now", "", "outline") + btn("saves", "Saved games", "", "outline") + btn("exportCurrent", "Export backup", "", "outline") + "</div><h3>Best factory</h3>" + (state.plan ? "<p>Saved successful layout \xB7 " + state.plan.cost + " machines" + (state.plan.certified ? " \xB7 Lab certified" : "") + ".</p>" + btn("bestFactory", "Restore best factory", "", "outline") : "<p>" + (state.best !== void 0 ? "Your historical score is preserved. Complete the order again to archive a verified factory." : "Complete this order to save its best factory automatically.") + "</p>") + "<h3>Production</h3>" + btn("production", "Factory report", "", "outline") + btn("scores", "Technology tree", "", "outline") + btn("blueprints", "Blueprints", "", "outline") + (id === growthId ? btn("growthMenu", "Frontier roadmap", "", "outline") : "") + '<h3>Current floor</h3><p>Reset restores the original layout and terminal positions. Clear removes production equipment and keeps inputs and depots where you placed them. Both keep your best score.</p><div class="actions">' + btn("reset", "Reset layout", "", "outline") + btn("clear", "Clear floor", "", "outline") + '</div><div class="actions">' + btn("menu", "Game modes", "", "dark") + btn("help", "How to play", "", "outline") + "</div>"
    );
  }
  function dispatch(a2) {
    if (a2 === "achievements") {
      achievementMenu();
      return;
    }
    const awardPage = /^achievementDetail(\d+)-(\d+)$/.exec(a2);
    if (awardPage) {
      achievementDetail(Number(awardPage[1]), Number(awardPage[2]));
      return;
    }
    if (handleNavigator(a2)) return;
    if (a2 === "toggleHUD") {
      if (shortLandscape()) {
        landscapeHUD = !landscapeHUD;
        write("landscapeHUD", landscapeHUD);
      } else {
        compactHUD = !compactHUD;
        write("compactHUD", compactHUD);
      }
      order2();
      scaleUI();
      return;
    }
    if (/^graphics-(auto|full|economy)$/.test(a2)) {
      graphics = a2.slice(9);
      write("graphics", graphics);
      settings();
      return;
    }
    if (a2 === "graphicsSettings") {
      show("Graphics", '<p>Rendering options only. Production speed and exact mathematics are unchanged.</p><div class="minimap-options">' + [["auto", "Auto", "Cached machine art and adaptive detail on broad views"], ["full", "Full", "Original vector rendering at all normal zoom levels"], ["economy", "Economy", "30 fps and simpler distant views"]].map(([m3, title2, desc]) => btn("graphics-" + m3, "<span><b>" + title2 + "</b><small>" + desc + "</small></span><em>" + (graphics === m3 ? "\u2713" : "") + "</em>", "", "level " + (graphics === m3 ? "chosen" : ""))).join("") + "</div>" + btn("settings", "Back to settings", "", "outline"));
      return;
    }
    fastTicks = 0;
    const c6 = selected;
    if (a2.startsWith("optAt")) {
      const [x2, y2] = a2.slice(5).split(",").map(Number), cell = find({ x: x2, y: y2 });
      if (!cell) return;
      hide();
      closeInspect();
      cam.s = Math.min(75, Math.max(45, innerWidth / 10));
      const top = $("order").getBoundingClientRect().bottom + 10, bottom = $("zoom").getBoundingClientRect().top - 10;
      cam.x = innerWidth * 0.58 - x2 * cam.s;
      cam.y = (bottom > top ? (top + bottom) / 2 : innerHeight * 0.53) - y2 * cam.s;
      inspect(cell);
      scaleUI();
      return;
    }
    if (a2 === "guide" && copyMode) {
      cancelCopy();
      tools();
    }
    if (a2 === "importPrevious") {
      carry();
      return;
    }
    if (navigateDaily(a2)) return;
    if (/^minimap-(auto|always|off|hidden)$/.test(a2)) {
      mapMode = a2.slice(8);
      mapOverride = void 0;
      write("minimap", mapMode);
      refreshMinimap();
      settings();
      return;
    }
    if (handleResearch(a2) || handleFoundry(a2) || handleGrowth(a2) || handleBlueprint(a2) || handleEngineering(a2) || handleLoadTrial(a2) || handleFlow(a2)) return;
    if (a2.includes(":")) {
      profileAction(a2);
      return;
    }
    if (/^labTab\d+$/.test(a2)) {
      labMenu(Number(a2.slice(6)));
      return;
    }
    const branchAction = /^branch(\d+)(?:-([0-3]))?$/.exec(a2);
    if (branchAction) {
      branch(Number(branchAction[1]), branchAction[2] === void 0 ? void 0 : Number(branchAction[2]));
      return;
    }
    if (a2.startsWith("jump")) {
      jump(+a2.slice(4));
      return;
    }
    if (a2.startsWith("import")) {
      importLine(+a2.slice(6));
      return;
    }
    if (/^logisticsTab[0-3]$/.test(a2)) {
      logisticsMenu(Number(a2.slice(-1)));
      return;
    }
    if (a2.startsWith("load")) {
      start(+a2.slice(4));
      return;
    }
    if (a2.startsWith("speed")) {
      setSpeed(+a2.slice(5));
      return;
    }
    if (a2.startsWith("pick-") || a2.startsWith("raw-")) {
      const raw2 = a2.startsWith("raw-"), v2 = a2.split("-")[1];
      if (!raw2 && (!Object.hasOwn(catalog, v2) || catalog[v2][3] > mission.d || !canBuildControl(v2))) return;
      if (raw2 && !resources(mission.d).includes(v2)) return;
      if (replacing)
        edit(replacing, raw2 ? { res: v2 } : { id: v2, mode: 0, flip: false, program: void 0, res: v2 === "constant" ? constantDefault : void 0 });
      else {
        if (raw2) res = v2;
        choose(raw2 ? "src" : v2);
      }
      replacing = void 0;
      return;
    }
    switch (a2) {
      case "title":
        title();
        return;
      case "new":
        nameForm();
        return;
      case "saves":
        saveList();
        return;
      case "reuse":
        reuse();
        return;
      case "seeAll":
        hide();
        fit();
        return;
      case "depots":
        depots();
        return;
      case "logistics":
        logisticsMenu();
        return;
      case "industry":
        industrialMenu();
        return;
      case "industrialReport":
        industrialReport();
        return;
      case "lab":
        labMenu();
        return;
      case "runBatch":
        if (certification?.issue || sim.batch?.failure && mission.task?.box) rebuild();
        if (certification && !certification.issue && !state.done) {
          hide();
          if (!speed) setSpeed(lastSpeed);
          return;
        }
        if (!sim.batch || sim.batch.complete || sim.batch.failure) return;
        hide();
        fastTicks = state.cells.length * 2 + Math.max(120, mission.count * 6);
        toast("Fast-forward \xB7 Tap pause to stop");
        if (!speed) setSpeed(lastSpeed);
        return;
      case "batch":
        showBatch();
        return;
      case "reroll":
      case "rerun":
        if (!mission.task) return;
        if (a2 === "reroll" && id !== -2) state.seed = randomSeed();
        dispatch("opt");
        return;
      case "retryStream":
        rebuild();
        order2();
        return;
      case "relocate":
        beginRelocation(c6);
        break;
      case "cancelRelocation":
        cancelRelocation();
        break;
      case "cancelBlock":
        cancelCopy();
        tools();
        break;
      case "moveBlock":
      case "duplicate": {
        cancelRelocation();
        const move = a2 === "moveBlock", active = copyMode && movingBlock === move;
        cancelCopy();
        if (!active) {
          closeInspect();
          tool = "pan";
          copyMode = true;
          movingBlock = move;
          clearFlowOverlay();
          copyPrompt((move ? "Move block" : "Copy block") + " \xB7 Drag or tap corners");
        }
        tools();
        break;
      }
      case "menu":
        menu();
        break;
      case "help":
        help();
        break;
      case "settings":
        settings();
        break;
      case "labels":
        labels = !labels;
        write("labels", labels);
        settings();
        break;
      case "toggleMinimap":
        if (mapMode === "hidden") {
          toast("Minimap is off \xB7 Enable it in Settings");
          return;
        }
        mapOverride = !mapExpanded();
        refreshMinimap();
        return;
      case "minimapSettings":
        show("Minimap", '<p>Choose how the overview appears on the factory floor. This preference is saved with your game.</p><div class="minimap-options">' + [["auto", "Auto", "Expand automatically when useful"], ["always", "Expanded", "Always show the map"], ["off", "Collapsed", "Only show the minimap button"], ["hidden", "Off", "Hide both the map and its button"]].map(([m3, title2, desc]) => btn("minimap-" + m3, "<span><b>" + title2 + "</b><small>" + desc + "</small></span><em>" + (mapMode === m3 ? "\u2713" : "") + "</em>", "", "level " + (mapMode === m3 ? "chosen" : ""))).join("") + "</div>" + btn("settings", "Back to settings", "", "outline"));
        return;
      case "mapMode":
        mapMode = mapMode === "auto" ? "always" : mapMode === "always" ? "off" : mapMode === "off" ? "hidden" : "auto";
        mapOverride = void 0;
        write("minimap", mapMode);
        refreshMinimap();
        settings();
        return;
      case "manual":
        save();
        void dataStore.flush().then((ok) => toast(ok ? "Workshop saved" : "Not saved \xB7 Export a backup"));
        break;
      case "exportCurrent":
        if (profile) downloadProfile(profile);
        break;
      case "importBackup":
        $("backupInput").click();
        break;
      case "confirmImport": {
        const backup = pendingImport;
        pendingImport = void 0;
        if (backup) void copyProfile(backup, " (imported)");
        break;
      }
      case "protectSaves":
        void navigator.storage?.persist?.().then((ok) => toast(ok ? "Persistent storage granted" : "Browser did not grant protection \xB7 Keep backups")).catch(() => toast("Storage protection unavailable"));
        return;
      case "retryStorage":
        location.reload();
        break;
      case "storeWarning":
        if (dataStore.mode === "blocked") location.reload();
        else saveList();
        break;
      case "bestFactory":
        if (!state.plan) return;
        show(
          "Restore best factory?",
          "<p>Load the saved successful layout of " + state.plan.cost + ' machines, including its depot and input positions. The current floor will be replaced; Undo can restore it. A new batch starts.</p><div class="actions">' + btn("report-records", "Cancel", "", "outline") + btn("restoreBest", "Restore", "", "primary") + "</div>"
        );
        return;
      case "restoreBest": {
        const cells = savedLayout(state);
        if (!cells) return;
        const before = snapshot();
        state.cells = cells;
        cancelCopy();
        cancelRelocation();
        hide();
        if (JSON.stringify(before) !== JSON.stringify(cells)) updateMap(before);
        else {
          state.done = false;
          state.count = 0;
          rebuild();
          order2();
          save();
        }
        fit();
        toast("Best factory restored \xB7 Batch restarted");
        break;
      }
      case "reset":
      case "clear":
        show(
          a2 === "clear" ? "Clear this floor?" : "Reset this floor?",
          "<p>This starts a new batch. Your best score will be kept." + (id === growthId ? " Your current phase and all certified checkpoints will remain unlocked." : "") + '</p><div class="actions">' + btn("close", "Cancel", "", "outline") + btn(a2 === "clear" ? "clearYes" : "resetYes", "Confirm", "", "primary") + "</div>"
        );
        break;
      case "resetYes":
      case "clearYes": {
        const before = snapshot();
        cancelCopy();
        cancelRelocation();
        state.cells = a2 === "clearYes" ? state.cells.filter(isFixed) : floor2(id);
        state.done = false;
        state.count = 0;
        updateMap(before);
        hide();
        rebuild();
        order2();
        tools();
        fit();
        save();
        break;
      }
      case "win":
        win();
        break;
      case "optimize":
        optimizationReport();
        return;
      case "opt":
        state.done = false;
        state.count = 0;
        hide();
        rebuild();
        order2();
        save();
        break;
      case "workshopMenu":
        workshopMenu();
        return;
      case "workshopExpand":
        workshopExpansion();
        return;
      case "next":
        start(mission.task ? labIndex(labIds[labNumber()]) : id + 1);
        break;
      case "production":
        benchmarkRun++;
        productionReport(latestProduction?.slot === slot ? latestProduction.test : void 0);
        return;
      case "benchmark":
        runBenchmark();
        return;
      case "restoreProductionAsk":
        if (state.production) show("Restore fastest factory", '<p>Restore the archived benchmark layout. Undo restores the previous floor. Your machine-count record and stars stay unchanged.</p><div class="actions">' + btn("report-records", "Cancel", "", "outline") + btn("restoreProduction", "Restore", "", "primary") + "</div>");
        return;
      case "restoreProduction":
        if (state.production?.plan.tiles) {
          const prior = snapshot();
          state.cells = unpack2(state.production.plan.tiles);
          hide();
          updateMap(prior);
          fit();
        }
        return;
      case "scores":
        upgrades();
        break;
      case "editor":
        editor();
        break;
      case "share":
      case "build":
        createShare(a2 === "build");
        break;
      case "copy": {
        const input = $("url");
        input.select();
        navigator.clipboard?.writeText(input.value).then(() => {
          $("link").querySelector("button").textContent = "Copied";
        }).catch(() => input.select());
        break;
      }
      case "pause":
        setSpeed(speed ? 0 : lastSpeed);
        break;
      case "plus":
        zoom(1.2);
        break;
      case "minus":
        zoom(1 / 1.2);
        break;
      case "fit":
        rememberView();
        fit();
        break;
      case "undo":
        replay(undo, redo);
        break;
      case "redo":
        replay(redo, undo);
        break;
      case "close":
        hide();
        break;
      case "dismiss":
        closeInspect();
        break;
      case "hint":
        hintPanel();
        break;
      case "wallet":
        ledger();
        break;
      case "offer1":
      case "offer2":
        offer(a2 === "offer1" ? 1 : 2);
        break;
      case "buy1":
      case "buy2":
        purchase(a2 === "buy1" ? 1 : 2);
        break;
      case "guide":
        tool = "belt";
        dir = 0;
        tap({ x: 2, y: 0 });
        break;
      case "more":
        library(void 0, mission.logistics && mission.logistics.workshop === void 0 ? "logistics" : "math");
        break;
      case "controlLibrary":
      case "library-logistics":
        library(replacing, "logistics");
        return;
      case "library-research":
        library(replacing, "research");
        return;
      case "library-math":
      case "backLibrary":
        library(replacing, "math");
        return;
      case "configureProcessor":
        if (c6 && isProcessor(c6.id)) configureProcessor(c6);
        return;
      case "applyProcessor": {
        const item = replacing;
        if (!item || !isProcessor(item.id)) return;
        const mode = Number($("processorMode").value);
        const props = item.id === "constant" ? { mode, res: $("processorConstant").value, flip: $("processorOrder").value === "1" } : { mode };
        const issue = processorProblem({ ...item, ...props }, mission.d);
        if (issue) {
          toast(issue);
          return;
        }
        replacing = void 0;
        edit(item, props, true);
        return;
      }
      case "program":
        program(c6);
        break;
      case "applyProgram":
        if (replacing)
          edit(
            replacing,
            { program: [0, 1, 2, 3].map((i2) => $("stage" + i2).value).filter(Boolean) },
            true
          );
        replacing = void 0;
        break;
      case "replace":
        library(c6);
        break;
      case "src":
        sources();
        break;
      case "change":
        sources(c6);
        break;
      case "remove":
        edit(c6);
        break;
      case "swap":
        edit(c6, { flip: !c6.flip }, true);
        break;
      case "beltInput0":
      case "beltInput1":
      case "beltInput2":
      case "beltInput3": {
        const mode = Number(a2.slice(-1));
        if (c6?.id === "belt" && (c6.mode ?? 0) !== mode) edit(c6, { mode }, true);
        break;
      }
      case "mode":
        {
          const modes = c6.id === "buffer" && !allControl() ? engineeringWins() >= 32 ? 4 : engineeringWins() >= 24 ? 3 : 2 : modeCount(c6.id) ?? (c6.id === "sum" ? 2 : filters.length);
          edit(c6, { mode: ((c6.mode || 0) + 1) % modes }, true);
        }
        break;
      case "resetAcc": {
        if (!mission.count) {
          const n4 = sim.at(c6.x, c6.y);
          if (n4) n4.acc = void 0;
          toast("Accumulator reset");
          break;
        }
        dispatch("opt");
        toast("Batch restarted \xB7 All machines reset");
        break;
      }
      case "tunnelPartner": {
        const partner = c6 && sim.tunnelPartner(c6);
        if (!partner) return;
        const match = find(partner);
        if (!match) return;
        cam.x = innerWidth * 0.45 - match.x * cam.s;
        cam.y = innerHeight * 0.47 - match.y * cam.s;
        inspect(match);
        scaleUI();
        return;
      }
      case "turn":
        edit(c6, { dir: (c6.dir + 1) % 4 }, true);
        break;
      case "rotate":
        if (copyMode && clipboard.length && !movingBlock) {
          rotateClipboard();
          return;
        }
        if (c6 && c6.id !== "hub" && (!mission.logistics || mission.logistics.workshop !== void 0 || !isFixed(c6))) dispatch("turn");
        else {
          dir = (dir + 1) % 4;
          if (!catalog[tool]) tool = "belt";
          if (copyMode || relocating || selected) {
            choose(tool);
            break;
          }
          if (hover && !copyMode && !relocating) hover = { ...hover, id: tool, dir, res };
          tools();
          if (tool === "cross") toast("Crossing \xB7 " + ["right + down", "down + left", "left + up", "up + right"][dir]);
          else toast(name(tool) + " \xB7 Output " + ["right", "down", "left", "up"][dir]);
        }
        break;
      case "install":
        installApp();
        break;
      case "update":
        updateApp();
        break;
      default:
        if (toolIDs.includes(a2)) choose(a2);
    }
    scaleUI();
  }
  var clickFromFloor = false;
  document.addEventListener("pointerdown", (e) => {
    clickFromFloor = e.target === world;
  }, true);
  document.addEventListener("click", (e) => {
    if (clickFromFloor && (e.detail !== 0 || e.pointerType)) return;
    const b2 = e.target.closest("button");
    if (b2?.dataset.a === "magnify") {
      const value = b2.querySelector(".math-array");
      const title2 = value.querySelector(".array-body").childElementCount === 4 ? "Matrix" : "Row vector";
      $("toast").hidden = true;
      modal.innerHTML = '<div class="sectiontop"><h2>' + title2 + "</h2>" + btn("close", svg("close"), "Close", "close") + '</div><div class="magnified">' + value.outerHTML + "</div>";
      modal.showModal();
      return;
    }
    if (b2) dispatch(b2.dataset.a || b2.id);
    if (e.target === modal) {
      const r3 = modal.getBoundingClientRect();
      if (e.clientX < r3.left || e.clientX > r3.right || e.clientY < r3.top || e.clientY > r3.bottom) hide();
    }
  });
  function keyboardPanBy(distance) {
    let x2 = 0, y2 = 0;
    for (const k of heldPanKeys) {
      const [dx2, dy2] = arrowDirections[k];
      x2 += dx2;
      y2 += dy2;
    }
    const length = Math.hypot(x2, y2);
    if (!length) return;
    cam.x -= distance * x2 / length;
    cam.y -= distance * y2 / length;
    if (hover && mouseFloor) hover = { ...hover, ...grid2(mouseFloor) };
    scaleUI();
  }
  function updateKeyboardPan(now, elapsed) {
    if (!heldPanKeys.size) return;
    if (home || modal.open || document.hidden || gesture || points3.size) {
      heldPanKeys.clear();
      return;
    }
    if (now - panKeyStart >= 135)
      keyboardPanBy(Math.min(50, elapsed) * 0.65);
  }
  window.addEventListener("keyup", (e) => heldPanKeys.delete(e.key));
  window.addEventListener("blur", () => heldPanKeys.clear());
  window.addEventListener("keydown", (e) => {
    if (modal.open || home) return;
    if (e.key in arrowDirections && !e.altKey && !e.metaKey && !e.ctrlKey) {
      if (e.target instanceof HTMLElement && (e.target.isContentEditable || e.target.closest("input, textarea, select"))) return;
      e.preventDefault();
      if (gesture || points3.size || e.repeat || heldPanKeys.has(e.key)) return;
      const first2 = !heldPanKeys.size;
      heldPanKeys.add(e.key);
      if (first2) {
        panKeyStart = performance.now();
        keyboardPanBy(Math.max(32, Math.min(64, cam.s)));
      }
      return;
    }
    const k = e.key.toLowerCase();
    if (e.metaKey || e.ctrlKey) {
      if (k === "z") {
        e.preventDefault();
        dispatch(e.shiftKey ? "redo" : "undo");
      }
      return;
    }
    const a2 = {
      c: "duplicate",
      p: "blueprints",
      t: "moveBlock",
      n: "toggleMinimap",
      g: "relocate",
      v: "pan",
      s: "src",
      b: "belt",
      m: "mul",
      a: "add",
      e: "more",
      r: "rotate",
      x: "erase",
      " ": "pause",
      "+": "plus",
      "=": "plus",
      "-": "minus",
      "0": "fit",
      escape: "pan",
      "?": "help"
    }[k];
    if (a2) {
      e.preventDefault();
      dispatch(a2);
    }
  });
  var installPrompt;
  var reg;
  var reloading = false;
  var installed = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installPrompt = e;
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    $("install").hidden = true;
    toast("Installed");
  });
  async function installApp() {
    if (installPrompt) {
      await installPrompt.prompt();
      installPrompt = null;
    } else
      show(
        "Install Mathematica Factory",
        "<h3>iPhone & iPad</h3><p>Open in Safari, tap Share, then Add to Home Screen. Enable Open as Web App if offered.</p><h3>Mac</h3><p>In Safari choose File, then Add to Dock. Chrome users can choose Install from the address bar or browser menu.</p><h3>Android & desktop</h3><p>Open the browser menu and choose Install app or Add to Home screen. If unavailable, open this page in Chrome or Edge.</p>"
      );
  }
  function ready() {
    $("update").classList.add("new");
    $("update").title = "Update available";
  }
  function watch() {
    const worker = reg?.installing;
    if (reg?.waiting && navigator.serviceWorker.controller) ready();
    worker?.addEventListener("statechange", () => {
      if (worker.state === "installed" && navigator.serviceWorker.controller) ready();
    });
  }
  async function updateApp() {
    save();
    if (!await dataStore.flush() && dataStore.dirty) {
      toast("Export a backup before updating");
      return;
    }
    try {
      if (!reg) throw Error();
      if (!reg.waiting) await reg.update();
      const w2 = reg.installing;
      if (w2)
        await new Promise(
          (ok, err) => w2.addEventListener("statechange", () => {
            if (w2.state === "installed" || w2.state === "activated") ok();
            if (w2.state === "redundant") err();
          })
        );
      if (reg.waiting) {
        save();
        if (!await dataStore.flush() && dataStore.dirty) {
          toast("Export a backup before updating");
          return;
        }
        reloading = true;
        reg.waiting.postMessage("activate");
        toast("Applying update\u2026");
      } else toast("Up to date \xB7 v" + version);
    } catch {
      toast("Could not check for updates. Check your connection.");
    }
  }
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then((r3) => {
      reg = r3;
      watch();
      reg.addEventListener("updatefound", watch);
    }).catch(() => toast("Offline mode unavailable"));
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (reloading) location.reload();
      else if (reg?.active && $("update").classList.contains("new")) {
        save();
        void dataStore.flush().then((ok) => {
          if (ok || !dataStore.dirty) location.reload();
          else toast("Export a backup before updating");
        });
      }
    });
  }
  for (const a2 of ["install", "update", "settings", "help"])
    $(a2).innerHTML = svg(a2) + (["install", "update"].includes(a2) ? "<span>" + (a2 === "install" ? "Install" : "Update") + "</span>" : "");
  $("install").hidden = !!installed();
  $("zoom").innerHTML = ib("minus", "Zoom out") + '<button id="percent" data-a="navigator" title="Factory navigator \xB7 Saved views and depots" aria-label="Factory navigator"></button>' + ib("plus", "Zoom in") + ib("fit", "Fit factory (0)");
  var init = () => {
    if (location.hash.startsWith("#order=")) {
      try {
        parseCode(decodeURIComponent(location.hash.slice(7)));
        if (!profile) {
          if (profiles.length) selectProfile(profiles[0]);
          else newProfile("Factory 1");
        }
        start(-3);
        return;
      } catch {
        toast("Invalid order link");
      }
    }
    title();
  };
  var storageReady = false;
  var startStorage = async () => {
    $("landing").innerHTML = '<div class="title-actions"><p class="loading-saves">Opening save database\u2026</p></div>';
    let ls, idb;
    try {
      ls = window.localStorage;
    } catch {
    }
    try {
      idb = window.indexedDB;
    } catch {
    }
    await dataStore.open(idb, ls);
    if (dataStore.mode === "blocked") {
      $("landing").innerHTML = '<div class="title-actions"><p class="loading-saves">Your save database could not be opened. Existing saves have not been overwritten.</p>' + btn("retryStorage", "Retry", "", "primary") + "</div>";
      return;
    }
    storageReady = true;
    scanProfiles();
    init();
    resize();
  };
  void startStorage();
  resize();
  document.fonts.ready.then(() => {
    iconCache.clear();
    tools();
    if (!home && !validView(state.view)) fit();
  });
  window.onresize = resize;
  var checkViewport = () => {
    if (screenSize.width !== innerWidth || screenSize.height !== innerHeight) resize();
  };
  window.visualViewport?.addEventListener("resize", checkViewport);
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(checkViewport).observe(document.documentElement);
  window.onhashchange = () => {
    if (storageReady) init();
  };
  $("backupInput").onchange = (e) => {
    const el = e.currentTarget, file = el.files?.[0];
    el.value = "";
    if (file) void chooseBackup(file);
  };
  window.onpagehide = () => save();
  document.onvisibilitychange = () => {
    if (document.hidden) {
      heldPanKeys.clear();
      save();
    } else reg?.update().catch(() => {
    });
  };
  var then = performance.now();
  var lastGap = false;
  var lastPaint = 0;
  void document.fonts.ready.then(clearArtCaches);
  function render(now) {
    if (screenSize.width !== innerWidth || screenSize.height !== innerHeight) resize();
    const elapsed = Math.min(250, now - then);
    then = now;
    updateKeyboardPan(now, elapsed);
    if (home) {
      if (!modal.open) {
        phase += elapsed / 425;
        while (phase >= 1) {
          phase--;
          intro.step();
        }
        const s2 = Math.max(15, Math.min(83, innerWidth / 13, innerHeight * 0.057));
        paint(
          ctx,
          innerWidth,
          innerHeight,
          { x: innerWidth / 2, y: innerHeight * 0.521, s: s2 },
          intro,
          phase,
          void 0,
          false,
          false
        );
      }
      requestAnimationFrame(render);
      return;
    }
    if (speed && !sim.batch?.failure && !sim.batch?.complete && !modal.open && !gesture?.drag && !pinching && !relocating && !document.hidden) {
      if (fastTicks) {
        const stop = performance.now() + 9;
        let budget = 80;
        do {
          sim.step();
          dispatchProgress();
          fastTicks--;
          if (sim.batch?.failure || sim.batch?.complete) {
            fastTicks = 0;
            break;
          }
          if (!fastTicks) toast("Batch still incomplete \xB7 Check the belts and inputs");
        } while (--budget && fastTicks && performance.now() < stop);
        phase = 0;
        stats();
        live();
      } else phase += speed * elapsed / 350;
      while (phase >= 1 && !modal.open) {
        phase--;
        sim.step();
        dispatchProgress();
        if (mission.industrial) progress();
        stats();
        live();
      }
    }
    if (certification && !certification.complete && !certification.issue && speed && !modal.open && !gesture && !pinching && !relocating && !copyMode && !document.hidden) {
      const test = certification, stop = performance.now() + 8;
      let budget = 120;
      do {
        test.step();
      } while (--budget && !test.complete && !test.issue && performance.now() < stop);
      progress();
      if (test.complete) finishOrder(true);
      else if (test.issue) {
        toast("Independent validation failed");
        showBatch();
      }
    }
    if (gap2() !== lastGap) {
      scaleUI();
      lastGap = gap2();
    }
    if (document.hidden || modal.open) {
      requestAnimationFrame(render);
      return;
    }
    const lowFPS = graphics === "economy" || graphics === "auto" && sim.nodes.size > 2e3 && cam.s < 24;
    if (lowFPS && now - lastPaint < 29) {
      requestAnimationFrame(render);
      return;
    }
    lastPaint = now;
    const ghost = relocating && hover ? find(relocating) : void 0;
    const preview = ghost && hover ? { ...ghost, x: hover.x, y: hover.y } : copyMode || relocating ? void 0 : hover;
    paint(ctx, innerWidth, innerHeight, cam, sim, phase, preview, gap2(), labels, graphics);
    drawDraft();
    if (selected && ["tunnelIn", "tunnelOut"].includes(selected.id)) {
      const partner = sim.tunnelPartner(selected);
      if (partner) {
        ctx.save();
        ctx.strokeStyle = "#496aa9";
        ctx.lineWidth = Math.max(2, cam.s * 0.045);
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(cam.x + selected.x * cam.s, cam.y + selected.y * cam.s);
        ctx.lineTo(cam.x + partner.x * cam.s, cam.y + partner.y * cam.s);
        ctx.stroke();
        ctx.setLineDash([]);
        for (const point of [selected, partner]) ctx.strokeRect(cam.x + (point.x - 0.46) * cam.s, cam.y + (point.y - 0.46) * cam.s, cam.s * 0.92, cam.s * 0.92);
        ctx.restore();
      }
    }
    flowOverlay();
    copyOverlay();
    relocationOverlay();
    if (now - mapLast >= 100) {
      mapLast = now;
      refreshMinimap();
    }
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
})();
