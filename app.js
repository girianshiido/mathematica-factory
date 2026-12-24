"use strict";
(() => {
  // src/math.ts
  function fail(s) {
    throw new Error(s);
  }
  function gcd(a, b) {
    while (b) [a, b] = [b, a % b];
    return a < 0n ? -a : a;
  }
  function q(a, b = 1) {
    let x = BigInt(a), y = BigInt(b);
    if (!y) fail("Undefined division by zero");
    let d = gcd(x, y) * (y < 0n ? -1n : 1n);
    x /= d;
    y /= d;
    if (x.toString().length > 48 || y.toString().length > 48) fail("Number exceeds the 48-digit limit");
    return [x, y];
  }
  var Z = q(0);
  var U = q(1);
  var plus = ([a, b], [c2, d]) => q(a * d + c2 * b, b * d);
  var times = ([a, b], [c2, d]) => q(a * c2, b * d);
  var opp = ([a, b]) => q(-a, b);
  var inv = ([a, b]) => q(b, a);
  var minus = (a, b) => plus(a, opp(b));
  var fmt = ([a, b]) => String(a) + (b == 1n ? "" : "/" + b);
  function make(k, ...v) {
    if (k === "rad") return normalized(make("c", v[0], v[1]), v[2]);
    if (k === "sqrt") return exactLength(v[0]);
    if (k === "p") {
      while (v.length > 1 && !v.at(-1)[0]) v.pop();
      if (v.length > 17) fail("Polynomial degree exceeds 16");
      if (v.length === 1) k = "n";
    }
    if (k === "c" && !v[1][0]) return make("n", v[0]);
    return { k, v };
  }
  var num = (a, b = 1) => make("n", q(a, b));
  var vec = (k, ...v) => make(k, ...v.map((x) => q(x)));
  var I = vec("m", 1, 0, 0, 1);
  function source(t) {
    return {
      i: vec("c", 0, 1),
      X: vec("p", 0, 1),
      I,
      E11: vec("m", 1, 0, 0, 0),
      E12: vec("m", 0, 1, 0, 0),
      E21: vec("m", 0, 0, 1, 0),
      E22: vec("m", 0, 0, 0, 1)
    }[t] ?? num(Number(t));
  }
  var supers = (n) => String(n).split("").map((a) => "\u2070\xB9\xB2\xB3\u2074\u2075\u2076\u2077\u2078\u2079"[+a]).join("");
  function str({ k, v }) {
    const [a, b, c2, d] = v.map(fmt);
    if (k === "n") return a;
    if (k === "m") return "[" + a + "  " + b + " ; " + c2 + "  " + d + "]";
    if (k === "row") return "(" + a + ", " + b + ")";
    if (k === "sqrt") return "\u221A(" + a + ")";
    if (k === "rad") {
      const numerator = str(make("c", v[0], v[1]));
      return (v[0][0] && v[1][0] ? "(" + numerator + ")" : numerator) + "/\u221A(" + c2 + ")";
    }
    if (k === "angle") {
      if (!v[0][0]) return v[1][0] > 0n ? "\u03C0/2" : "\u2212\u03C0/2";
      if (!v[1][0]) return "\u03C0";
      if (a === b || a === fmt(opp(v[1]))) return (v[1][0] < 0n ? "\u2212" : "") + (v[0][0] < 0n ? "3" : "") + "\u03C0/4";
      return "atan2(" + b + ", " + a + ")";
    }
    let out = "";
    for (let i = 0; i < v.length; i++) {
      const j = k === "p" ? v.length - 1 - i : i, [x, y] = v[j];
      if (!x) continue;
      out += x < 0n ? out ? " \u2212 " : "\u2212" : out ? " + " : "";
      if (!j || x !== y && x !== -y) out += fmt([x < 0n ? -x : x, y]);
      if (j) out += k === "c" ? "i" : "X" + (j > 1 ? supers(j) : "");
    }
    return out || "0";
  }
  var eq = (a, b) => a.k === b.k && a.v.length === b.v.length && a.v.every(([x, y], i) => x === b.v[i][0] && y === b.v[i][1]);
  var zero = (a) => a.v.every((x) => !x[0]);
  var scalar = (a) => a.k === "n" ? a.v[0] : fail("Needs a rational scalar");
  function scale(a, f) {
    return make(a.k, ...a.v.map((x) => times(x, f)));
  }
  function rationalRoot(f) {
    if (f[0] < 0n) fail("Expected a nonnegative radicand");
    const r = root(f[0]), s = root(f[1]);
    return r * r === f[0] && s * s === f[1] ? q(r, s) : void 0;
  }
  function exactLength(f) {
    const r = rationalRoot(f);
    return r ? make("n", r) : { k: "sqrt", v: [f] };
  }
  var radical = (a) => a.k === "sqrt" || a.k === "rad";
  function unpack(a) {
    if (a.k === "sqrt") return [num(1), inv(a.v[0])];
    if (a.k === "rad") return [make("c", a.v[0], a.v[1]), a.v[2]];
    if (a.k === "n" || a.k === "c") return [a, U];
    fail("Root arithmetic requires real or complex inputs");
  }
  function normalized(a, d) {
    if (d[0] <= 0n) fail("A radical denominator must be positive");
    if (zero(a)) return num(0);
    const r = rationalRoot(d);
    if (r) return scale(a, inv(r));
    const [x, y = Z] = a.v;
    if (!y[0] && x[0] > 0n) return exactLength(times(times(x, x), inv(d)));
    const u = x[0] * y[1], v = y[0] * x[1], g = gcd(u, v);
    const factor = q(x[1] * y[1], g);
    return { k: "rad", v: [q(u / g), q(v / g), times(d, times(factor, factor))] };
  }
  function check(a) {
    if (["angle", "sqrt", "row"].includes(a.k)) fail("Route this result to a depot or compatible assembler");
  }
  function add(a, b) {
    if (radical(a) || radical(b)) {
      const [u, d] = unpack(a), [v, e] = unpack(b);
      if (zero(u)) return b;
      if (zero(v)) return a;
      const ratio = rationalRoot(times(d, inv(e)));
      if (!ratio) fail("Addition needs a shared square-root factor");
      return normalized(add(u, scale(v, ratio)), d);
    }
    check(a);
    check(b);
    if (a.k === "n" && b.k !== "n") return add(b, a);
    if (b.k === "n" && a.k === "m") b = scale(I, b.v[0]);
    if (a.k !== b.k && b.k !== "n") fail("Incompatible inputs");
    if (a.v.length < b.v.length) return add(b, a);
    return make(a.k, ...a.v.map((x, i) => plus(x, b.v[i] ?? Z)));
  }
  var dot = (a, b, c2, d) => plus(times(a, b), times(c2, d));
  function mul(a, b) {
    if (radical(a) || radical(b)) {
      const [u2, d] = unpack(a), [v2, e] = unpack(b);
      return normalized(mul(u2, v2), times(d, e));
    }
    check(a);
    check(b);
    if (a.k === "n") return scale(b, a.v[0]);
    if (b.k === "n") return scale(a, b.v[0]);
    if (a.k !== b.k) fail("Incompatible inputs");
    const [x, y, z2, w] = a.v, [r, s, t, u] = b.v;
    if (a.k === "m") return make("m", dot(x, r, y, t), dot(x, s, y, u), dot(z2, r, w, t), dot(z2, s, w, u));
    if (a.k === "c") return make("c", dot(x, r, opp(y), s), dot(x, s, y, r));
    const v = Array(a.v.length + b.v.length - 1).fill(Z);
    a.v.forEach((f, i) => b.v.forEach((g, j) => v[i + j] = plus(v[i + j], times(f, g))));
    return make("p", ...v);
  }
  function root(x) {
    if (x < 2n) return x;
    let a = x, b = (x + 1n) / 2n;
    while (b < a) {
      a = b;
      b = (a + x / a) / 2n;
    }
    return a;
  }
  function op(id2, a, b = num(0)) {
    const [x, y = Z, z2, w] = a.v, rat = (f) => make("n", f);
    const matrix = () => {
      if (a.k !== "m") fail("Needs a 2 \xD7 2 matrix");
    };
    const complex = () => {
      if (a.k !== "c" && a.k !== "n") fail("Needs a complex number");
    };
    if (radical(a)) {
      const [u, d] = unpack(a);
      switch (id2) {
        case "inv":
          return normalized(op("inv", u), inv(d));
        case "conj":
        case "re":
        case "im":
          return normalized(op(id2, u), d);
        case "arg":
          return op("arg", u);
        case "abs": {
          const [r, s = Z] = u.v;
          return exactLength(times(dot(r, r, s, s), inv(d)));
        }
      }
    }
    switch (id2) {
      case "add":
        return add(a, b);
      case "sub":
        return add(a, mul(b, num(-1)));
      case "mul":
        return mul(a, b);
      case "sq":
        return mul(a, a);
      case "cube":
        return mul(mul(a, a), a);
      case "mod":
      case "quo": {
        const [m2, n] = scalar(a), [r, s] = scalar(b);
        if (n !== 1n || s !== 1n || !r) fail("Needs integers and a nonzero divisor");
        const d = r < 0n ? -r : r, h = (m2 % d + d) % d;
        return rat(q(id2 === "mod" ? h : (m2 - h) / r));
      }
      case "inv":
        if (a.k === "m") return scale(make("m", w, opp(y), opp(z2), x), inv(op("det", a).v[0]));
        complex();
        return scale(op("conj", a), inv(dot(x, x, y, y)));
      case "div":
        return mul(a, op("inv", b));
      case "conj":
        complex();
        return make("c", x, opp(y));
      case "re":
      case "im":
        complex();
        return rat(id2 === "re" ? x : y);
      case "abs": {
        complex();
        return exactLength(dot(x, x, y, y));
      }
      case "arg": {
        complex();
        if (zero(a)) fail("Zero has no argument");
        if (!y[0] && x[0] > 0n) return num(0);
        const d = inv(x[0] ? x : y), pos = d[0] < 0n ? opp(d) : d;
        return make("angle", times(x, pos), times(y, pos));
      }
      case "diff":
        if (a.k === "n") return num(0);
        if (a.k !== "p") fail("Needs a polynomial");
        return make("p", ...a.v.slice(1).map((f, i) => times(f, q(i + 1))));
      case "comp":
        if (a.k !== "p" && a.k !== "n") fail("Input A must be a polynomial");
        return a.v.reduceRight((s, f) => add(mul(s, b), rat(f)), num(0));
      case "row":
        return make("row", scalar(a), scalar(b));
      case "mat":
        if (a.k !== "row" || b.k !== "row") fail("Connect two Row machines");
        return make("m", ...a.v, ...b.v);
      case "det":
        matrix();
        return rat(minus(times(x, w), times(y, z2)));
      case "tr":
        matrix();
        return rat(plus(x, w));
      case "trans":
        matrix();
        return make("m", x, z2, y, w);
      default:
        fail("Unknown operation");
    }
  }
  function cubic(a) {
    if (a.k !== "p" || a.v.length !== 4) return false;
    const [d, c2, b, f] = a.v.map(([x, y]) => x * a.v.reduce((s, t) => s * t[1], 1n) / y);
    return b * b * c2 * c2 - 4n * f * c2 ** 3n - 4n * b ** 3n * d - 27n * f * f * d * d + 18n * f * b * c2 * d > 0n;
  }

  // src/notation.ts
  function entry([n, d]) {
    const sign = n < 0n ? "\u2212" : "";
    const mag = String(n < 0n ? -n : n);
    const number = d === 1n ? mag : '<span class="ratio"><span>' + mag + "</span><span>" + d + "</span></span>";
    return '<span class="coefficient">' + sign + number + "</span>";
  }
  function arrayFrame(content, label2) {
    const paren = '<svg aria-hidden="true" viewBox="0 0 10 54" preserveAspectRatio="none"><path fill="currentColor" d="M10 0C3 5 0 15 0 27S3 49 10 54V52C5.4 47.6 3.2 39 3.2 27S5.4 6.4 10 2Z"/></svg>';
    return '<span class="math-array"' + (label2 ? ' role="img" aria-label="' + label2 + '"' : "") + ">" + paren + '<span class="array-body">' + content + "</span>" + paren + "</span>";
  }
  function notation(v, expand = false) {
    if (v.k !== "m" && v.k !== "row") return str(v);
    const rows = v.k === "m" ? 2 : 1;
    const cells = v.v.map(([n, d]) => String(n) + (d === 1n ? "" : "/" + d));
    const description = (rows === 2 ? "Matrix. Row one, " : "Row vector, ") + cells.slice(0, 2).join(", ") + (rows === 2 ? ". Row two, " + cells.slice(2).join(", ") : "");
    const content = arrayFrame(v.v.map(entry).join(""), description);
    if (!expand) return content;
    return '<button class="view-array" data-a="magnify" title="Enlarge" aria-label="Enlarge ' + description + '">' + content + "</button>";
  }

  // src/game.ts
  var domains = ["Integers", "Rationals", "Complex numbers", "Polynomials", "Matrices"];
  var symbols = ["\u2124", "\u211A", "\u2102", "X", "M\u2082"];
  var resources = (d) => [
    "1",
    "2",
    "3",
    ...d >= 2 ? ["i"] : [],
    ...d >= 3 ? ["X"] : [],
    ...d >= 4 ? ["I", "E11", "E12", "E21", "E22"] : []
  ];
  var catalog = {
    belt: ["Belt", "\xBB", 1, 0, "Drag a path. Corners follow your finger."],
    src: ["Source", "2", 0, 0, "Produces one raw item every three ticks."],
    add: ["Add", "+", 2, 0, "A + B. Scalars added to matrices multiply I."],
    mul: ["Multiply", "\xD7", 2, 0, "A \xD7 B, in that order."],
    sub: ["Subtract", "\u2212", 2, 0, "A \u2212 B. Swap inputs in the inspector."],
    quo: ["Quotient", "q", 2, 0, "Euclidean quotient of A by B."],
    mod: ["Remainder", "%", 2, 0, "Nonnegative remainder of A modulo B."],
    split: ["Splitter", "\u2442", 1, 0, "Copies to connected outputs in front and on both sides. Feed from behind."],
    sum: ["Accumulator", "\u03A3", 1, 0, "Running sum. Tap to switch to product or reset."],
    register: [
      "Register",
      "R",
      1,
      0,
      "Emits a seed once, then forwards input. Loop back through a splitter to generate a recurrence."
    ],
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
    diff: ["Derivative", "D", 1, 3, "Formal polynomial derivative."],
    comp: ["Compose", "\u2218", 2, 3, "Evaluate A at B, including matrix substitution."],
    row: ["Row", "a b", 2, 4, "Pack two rational entries into a row."],
    mat: ["Assemble", "M", 2, 4, "Stack row A over row B."],
    trans: ["Transpose", "A\u1D40", 1, 4, "Exchange rows and columns."],
    det: ["Determinant", "det", 1, 4, "Compute ad \u2212 bc."],
    tr: ["Trace", "tr", 1, 4, "Add the two diagonal entries."],
    hub: ["Depot", "", 1, 0, "Each correct shipment counts toward the order."]
  };
  var filters = [
    "Nonzero",
    "Positive scalar",
    "Even integer",
    "Integer",
    "Invertible matrix",
    "Idempotent"
  ];
  function accept(v, f) {
    const [x, y] = v.v[0];
    switch (f) {
      case 1:
        return v.k === "sqrt" || v.k === "n" && x > 0n;
      case 2:
        return v.k === "n" && y === 1n && x % 2n === 0n;
      case 3:
        return v.k === "n" && y === 1n;
      case 4:
        return v.k === "m" && !zero(op("det", v));
      case 5:
        return eq(mul(v, v), v);
      default:
        return !zero(v);
    }
  }
  var exact = (name2, d, target, hint, par, count = 8) => ({
    name: name2,
    d,
    target,
    goal: str(target),
    test: (a) => eq(a, target),
    hint,
    par,
    count
  });
  var z = (...v) => vec("c", ...v);
  var p = (...v) => vec("p", ...v);
  var m = (...v) => vec("m", ...v);
  var levels = [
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
    exact("Imaginary cargo", 2, z(2, 1), "Set one source to i and add 2.", 3),
    exact("Mirror line", 2, z(3, -2), "Build 3 + 2i and pass it through Conjugate. Subtraction also works.", 5),
    exact("Quarter turn", 2, z(-3, 4), "Square a complex number with real part 1 and imaginary part 2.", 6),
    exact("True heading", 2, op("arg", z(-1, 1)), "Feed i \u2212 1 to Argument. It lies in quadrant II.", 4),
    {
      name: "On the circle",
      d: 2,
      goal: "|z| = 1, Re(z) \xB7 Im(z) \u2260 0",
      hint: "Split 1 + i into two streams. Divide the original by its modulus, or divide 2 + i by its conjugate.",
      par: 6,
      count: 6,
      test: (a) => (a.k === "c" || a.k === "rad") && !!a.v[0][0] && !!a.v[1][0] && eq(op("abs", a), num(1))
    },
    exact("Variable supply", 3, p(1, 1), "X is a raw resource. Add the constant 1.", 3),
    exact("Perfect square", 3, p(1, 2, 1), "Route X + 1 through Square.", 4),
    exact("Chain rule", 3, p(3, 6, 3), "Differentiate the cube of X + 1.", 5),
    exact(
      "Factor floor",
      3,
      p(4, 10, 6),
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
      test: (a) => a.k === "m" && !eq(a, I) && !eq(a, m(-1, 0, 0, -1)) && eq(op("det", a), num(1))
    },
    {
      name: "Vanishing act",
      d: 4,
      goal: "A\xB2 = 0, A \u2260 0, tr(A\u1D40A) > 1",
      hint: "Double an off-diagonal matrix unit. The trace condition rules out a single unit.",
      par: 3,
      count: 6,
      test: (a) => a.k === "m" && !zero(a) && zero(mul(a, a)) && accept(op("sub", op("tr", mul(op("trans", a), a)), num(1)), 1)
    },
    {
      name: "Projection",
      d: 4,
      goal: "A\xB2 = A, rank A = 1, A \u2260 A\u1D40",
      hint: "Make a projection with first row (1, 1) and second row zero.",
      par: 3,
      count: 6,
      test: (a) => a.k === "m" && eq(mul(a, a), a) && eq(op("tr", a), num(1)) && !eq(a, op("trans", a))
    },
    {
      name: "Order matters",
      d: 4,
      goal: "AB \u2260 BA, det A = det B = 1",
      hint: "Build two shear matrices by adding E12 and E21 separately to I. Feed two sides of the same depot.",
      par: 6,
      count: 6,
      paired: true,
      test: (a, b) => a.k === "m" && b.k === "m" && [a, b].every((v) => eq(op("det", v), num(1))) && !eq(mul(a, b), mul(b, a))
    }
  ];
  var sandbox = {
    name: "Open workshop",
    d: 4,
    goal: "Any output",
    hint: "All machines are available. Tap the depot to inspect the last delivery or turn it into a challenge.",
    par: 0,
    count: 0,
    test: () => true
  };
  function daily(date) {
    let s = Number(date.replaceAll("-", "")), d = s % 5, a = 2 + s % 7, b = 1 + s * 13 % 5;
    return exact(
      "Daily challenge",
      d,
      [num(a * b + 7), num(a * a + 1, b + 3), z(a, -b), p(a * b, a + b, 1), m(1 + a * b, a, b, 1)][d],
      "Build the small constants first. In the matrix challenge, try multiplying two shears.",
      [7, 9, 7, 9, 11][d],
      10
    );
  }
  var dx = [1, 0, -1, 0];
  var dy = [0, 1, 0, -1];
  var key = (x, y) => x + "," + y;
  function layout(i) {
    const cells = [];
    const put = (x, y, id2 = "belt", dir2 = 0, res2) => cells.push({ x, y, id: id2, dir: dir2, res: res2 });
    put(5, 0, "hub");
    if (i >= 0 && i < 6 || i === 10 || i === 15 || i === 20) {
      for (const s of [-1, 1]) {
        const r = i === 10 ? ["2", "i"] : i === 15 ? ["X", "1"] : i === 20 ? ["E12", "E21"] : ["2", "3"];
        put(-5, s * 2, "src", 0, r[s === -1 ? 0 : 1]);
        for (let x = -4; x < -1; x++) put(x, s * 2);
        for (let j = 2; j > 0; j--) put(-1, j * s, "belt", s === 1 ? 3 : 1);
      }
      if (i < 3) put(-1, 0, i === 2 ? "mul" : "add");
      for (let x = 0; x < 5; x++) if (!(i === 0 && x === 2)) put(x, 0);
    }
    return cells;
  }
  var Factory = class {
    constructor(cells, mission2, deliver2) {
      this.cells = cells;
      this.mission = mission2;
      this.deliver = deliver2;
      for (const c2 of cells) this.nodes.set(key(c2.x, c2.y), { ...c2, input: /* @__PURE__ */ new Map(), out: /* @__PURE__ */ new Map() });
    }
    nodes = /* @__PURE__ */ new Map();
    moves = [];
    time = 0;
    at(x, y) {
      return this.nodes.get(key(x, y));
    }
    near(n, d) {
      return this.at(n.x + dx[d], n.y + dy[d]);
    }
    outputs(n) {
      return n.id === "hub" ? [] : n.id === "split" ? [n.dir, (n.dir + 1) % 4, (n.dir + 3) % 4] : [n.dir];
    }
    ports(n) {
      const ds = [3, 2, 1, 0].map((t) => (t + n.dir) % 4).filter((d) => {
        const other = this.near(n, d);
        return other && !this.outputs(n).includes(d) && this.outputs(other).includes((d + 2) % 4);
      });
      return n.flip ? ds.reverse() : ds;
    }
    arity(n) {
      return n.id === "hub" && this.mission.paired ? 2 : catalog[n.id][2];
    }
    step() {
      this.time++;
      this.moves = [];
      for (const n of this.nodes.values()) {
        if (n.out.size) continue;
        if (n.id === "register" && !n.last) {
          n.last = source(n.res || "1");
          n.out.set(n.dir, n.last);
          n.tick = this.time;
          continue;
        }
        const ports = this.ports(n), l = this.arity(n);
        if (l && ports.length > l) {
          n.err = "Too many inputs";
          continue;
        }
        if (l && (ports.length < l || ports.some((d) => !n.input.has(d)))) continue;
        if (!l && this.time % 3 !== 1) continue;
        const args = ports.map((d) => n.input.get(d));
        n.input.clear();
        n.err = void 0;
        n.tick = this.time;
        const [a, b] = args;
        try {
          if (n.id === "hub") {
            n.last = a;
            n.received = args;
            const ok = this.mission.test(a, b);
            if (!ok) n.err = "Rejected";
            this.deliver(ok, args);
            continue;
          }
          let v = a;
          if (n.id === "src") v = source(n.res);
          else if (n.id === "test") v = num(eq(a, b) ? 1 : 0);
          else if (n.id === "program") {
            for (const k of n.program || ["sq"]) v = op(k, v);
          } else if (n.id === "filter") {
            if (!accept(a, n.mode || 0)) continue;
          } else if (n.id === "sum") v = n.acc = n.acc ? (n.mode ? mul : add)(n.acc, a) : a;
          else if (!["belt", "split", "register"].includes(n.id)) v = op(n.id, a, b);
          n.last = v;
          for (const d of this.outputs(n))
            if (n.id !== "split" || this.near(n, d) && !this.outputs(this.near(n, d)).includes((d + 2) % 4))
              n.out.set(d, v);
        } catch (e) {
          n.err = e.message;
        }
      }
      for (const n of this.nodes.values())
        for (const [d, v] of n.out) {
          const t = this.near(n, d), back = (d + 2) % 4;
          if (!t || t.id === "src" || t.input.has(back) || this.outputs(t).includes(back)) continue;
          t.input.set(back, v);
          n.out.delete(d);
          this.moves.push({ x: n.x, y: n.y, d, v });
        }
    }
  };

  // src/art.ts
  var ink = "#233139";
  var white = "#fffcf0";
  var c;
  function rect(x, y, w, h, r, color, l = 0, stroke2 = ink) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = color;
    c.fill();
    if (l) {
      c.lineWidth = l;
      c.strokeStyle = stroke2;
      c.stroke();
    }
  }
  function path(p2, color, l = 0) {
    c.beginPath();
    c.moveTo(p2[0], p2[1]);
    for (let j = 2; j < p2.length; j += 2) c.lineTo(p2[j], p2[j + 1]);
    if (l) {
      c.lineWidth = l;
      c.strokeStyle = color;
      c.stroke();
    } else {
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
  }
  function label(t, x, y, s, color, w = 100, font = "Space") {
    c.font = "700 " + s + "px " + font + ", sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = color;
    c.fillText(t, x, y, w);
  }
  function bolt(x, y) {
    rect(x - 3.1, y - 3.1, 6.2, 6.2, 3, "#59666a", 1.3);
    rect(x - 1.6, y - 2, 3.2, 3, 1.5, "#c6d1c9");
  }
  function stripes(y, w) {
    rect(-w / 2, y, w, 8, 2, ink);
    for (let i = -w / 2; i < w / 2 - 9; i += 12) path([i, y + 8, i + 5, y, i + 11, y, i + 6, y + 8], "#ffca47");
  }
  function crate(x, y, s, col) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    path([-18, -10, 0, -20, 18, -10, 18, 10, 0, 20, -18, 10, -18, -10, 0, 0, 18, -10], col, 3.5);
    path([0, 0, 0, 20], col, 3.5);
    path([-9, -15, 9, -5, 9, 2], col, 3.5);
    c.restore();
  }
  var colors = [
    ["#ff9748", "#ce5d2f", "#ffca73"],
    ["#8dbbf7", "#537eae", "#c6e7ff"],
    ["#b59bf6", "#7661a4", "#dccaff"],
    ["#efa1b4", "#b05978", "#ffcdde"],
    ["#73d3ba", "#358b83", "#b0f3db"]
  ];
  function block(n, hot = false, error = false) {
    const { id: id2, dir: dir2 } = n;
    const hub = id2 === "hub", src = id2 === "src", logic = ["filter", "sum", "split"].includes(id2);
    const [base2, dark, hi] = hub ? ["#ffc63d", "#d28228", "#ffea84"] : src ? ["#59c9ad", "#26857c", "#aeefd4"] : logic ? ["#90acbc", "#607383", "#dce9ea"] : colors[catalog[id2][3]];
    c.save();
    if (hub) c.scale(1.13, 1.13);
    rect(-42, -33, 90, 84, 12, "#23303436");
    rect(-44, -36, 88, 82, 10, "#505d63", 4);
    rect(-43, -40, 86, 79, 9, dark, 3.5);
    rect(-43, -45, 86, 77, 9, base2, 3.5);
    rect(-39, -41, 78, 9, 5, hi);
    rect(-39, -34, 78, 5, 0, base2);
    for (let i of [-1, 1]) {
      rect(i * 30 - 7, 35, 14, 7, 1, ink);
      bolt(i * 35, -36);
      bolt(i * 35, 24);
    }
    if (hub) {
      stripes(-40, 58);
      stripes(20, 58);
      rect(-31, -28, 62, 45, 6, "#465055", 3);
      crate(0, -6, 0.88, "#fff6d5");
    } else {
      rect(-26, -40, 52, 7, 3, dark);
      for (let i = -19; i <= 19; i += 7) rect(i, -39, 4, 5, 1.5, ink);
      rect(-30, -28, 60, 46, 6, dark, 2.4);
      rect(-29, -30, 58, 45, 6, src ? "#213f41" : white, 3);
      if (src) {
        rect(-25, -26, 50, 5, 2, "#172e34");
        label(
          n.res?.replace("E11", "E\u2081\u2081").replace("E12", "E\u2081\u2082").replace("E21", "E\u2082\u2081").replace("E22", "E\u2082\u2082") || "2",
          0,
          -5,
          36,
          "#efffec",
          49,
          "Mono"
        );
      } else {
        const t = id2 === "sum" && n.mode ? "\u03A0" : catalog[id2][1];
        if (id2 === "split") {
          path([-16, -6, 16, -6], ink, 5);
          path([-6, -6, 5, -17, 14, -17], ink, 5);
          path([-6, -6, 5, 5, 14, 5], ink, 5);
        } else if (["add", "mul", "sub"].includes(id2)) {
          c.save();
          c.translate(0, -7);
          if (id2 === "mul") c.rotate(Math.PI / 4);
          rect(-15, -3.6, 30, 7.2, 2, ink);
          if (id2 !== "sub") rect(-3.6, -15, 7.2, 30, 2, ink);
          c.restore();
        } else label(t, 0, -6, t.length > 1 ? 26 : 34, ink, 49);
      }
      rect(-24, 20, 48, 8, 3, ink);
      for (let j = 0; j < 4; j++)
        rect(-21 + j * 11, 22, 9, 4, 1, error ? "#ff5443" : hot || j < 3 ? "#a1f789" : "#657a74");
    }
    if (!hub) {
      c.rotate(dir2 * Math.PI / 2);
      rect(37, -16, 13, 32, 3, "#697980", 2.8);
      path([40, -9, 48, 0, 40, 9], white);
    }
    c.restore();
  }
  function belt(n, ports, phase2) {
    const sides = [n.dir, ...ports.length ? ports : [(n.dir + 2) % 4]];
    c.save();
    rect(-33, -29, 66, 68, 14, "#27353e33");
    for (const [w, col] of [
      [66, ink],
      [59, "#a4b0ae"],
      [49, ink],
      [43, "#505b60"]
    ]) {
      rect(-w / 2, -w / 2, w, w, 14, col);
      for (const d of sides) {
        c.save();
        c.rotate(d * Math.PI / 2);
        rect(0, -w / 2, 50.4, w, 0, col);
        c.restore();
      }
    }
    for (const d of sides) {
      c.save();
      c.rotate(d * Math.PI / 2);
      for (let i = 14 + (d === n.dir ? phase2 : 1 - phase2) * 16; i < 51; i += 16) {
        rect(i - 2, -20, 4, 40, 1, "#344249");
        rect(i + 2, -20, 1.5, 40, 1, "#718084");
      }
      for (const s of [-1, 1]) {
        rect(24, 27 * s - 2.6, 19, 5.2, 1.5, ink);
        rect(25, 27 * s - 1.8, 16, 3.6, 1, "#f8bc47");
      }
      c.restore();
    }
    c.rotate(n.dir * Math.PI / 2);
    path([-5, -12, 6, 0, -5, 12], "#2d383d", 9);
    path([-5, -12, 6, 0, -5, 12], "#c4ceca", 5);
    c.restore();
  }
  function icon(id2, res2 = "2", dir2 = 0) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 120;
    c = canvas.getContext("2d");
    c.translate(60, 60);
    c.lineJoin = "round";
    c.lineCap = "round";
    const n = { id: id2, x: 0, y: 0, dir: dir2, res: res2 };
    if (id2 === "belt") belt(n, [], 0);
    else block(n);
    return canvas.toDataURL();
  }
  function arrayChip(v, x, y, zoom2) {
    const rows = v.k === "m" ? 2 : 1;
    const fraction = v.v.some(([, d]) => d !== 1n);
    const cells = v.v.map(([n, d]) => [String(n).replace("-", "\u2212"), String(d)]);
    const digits = Math.max(...cells.flat().map((n) => n.length));
    const size = Math.min(fraction ? 13 : 19, 34 / digits);
    const full = size * zoom2 >= 8 && size >= 10;
    const rowHeight = full ? fraction ? 29 : 21 : 14;
    const column = full ? Math.max(20, Math.ceil(digits * size * 0.62) + 5) : 14;
    const w = 2 * column + 25, h = rows * rowHeight + 10;
    c.save();
    c.translate(x, y - 4);
    rect(-w / 2, -h / 2 + 6, w, h, 7, "#16222665");
    rect(-w / 2, -h / 2 + 3, w, h, 7, "#77ad9d", 2.4);
    rect(-w / 2, -h / 2, w, h, 7, "#e1fff1", 2.4);
    for (const sign of [-1, 1]) {
      c.beginPath();
      c.moveTo(sign * (column + 2), -h / 2 + 5);
      c.bezierCurveTo(sign * (column + 9), -h / 4, sign * (column + 9), h / 4, sign * (column + 2), h / 2 - 5);
      c.strokeStyle = "#205950";
      c.lineWidth = 2.2;
      c.stroke();
    }
    cells.forEach(([a, b], i) => {
      const px = (i % 2 - 0.5) * column, py = (Math.floor(i / 2) - (rows - 1) / 2) * rowHeight;
      if (!full) rect(px - 3.8, py - 3.8, 7.6, 7.6, 1.3, ink);
      else if (b === "1") label(a, px, py + 0.5, size, ink, column - 2, "Mono");
      else {
        const width = Math.max(a.length, b.length) * size * 0.32 + 1;
        path([px - width, py, px + width, py], ink, 1.3);
        label(a, px, py - 6.7, size, ink, column - 2, "Mono");
        label(b, px, py + 7, size, ink, column - 2, "Mono");
      }
    });
    c.restore();
  }
  function chip(v, x, y, zoom2) {
    if (v.k === "m" || v.k === "row") return arrayChip(v, x, y, zoom2);
    const t = str(v), w = t.length <= 1 ? 38 : t.length === 2 ? 47 : 66;
    rect(x - w / 2, y - 14, w, 36, 7, "#16222680");
    rect(x - w / 2, y - 20, w, 37, 7, "#c2bb9d", 2.5);
    rect(x - w / 2, y - 22, w, 34, 6, "#fff7de", 2.5);
    label(
      t.length > 6 ? { m: "M", p: "P", c: "z", n: "Q", row: "Row", angle: "\u03B8", rad: "z", sqrt: "\u221A" }[v.k] : t,
      x,
      y - 4,
      t.length < 4 ? 24 : 19,
      ink,
      w - 5,
      "Mono"
    );
  }
  function paint(ctx2, W, H, cam2, f, t, hover2, gap2, showLabels) {
    c = ctx2;
    c.lineJoin = "round";
    c.lineCap = "round";
    const { x: cx, y: cy, s } = cam2;
    c.fillStyle = "#e7e9e1";
    c.fillRect(0, 0, W, H);
    c.save();
    c.translate(cx, cy);
    c.scale(s / 100, s / 100);
    const x0 = Math.floor(-cx / s) - 1, x1 = x0 + Math.ceil(W / s) + 3, y0 = Math.floor(-cy / s) - 1, y1 = y0 + Math.ceil(H / s) + 3;
    const stride = s < 20 ? 5 * Math.ceil(8 / s) : 1;
    for (let x = Math.floor(x0 / stride) * stride; x <= x1; x += stride)
      for (let y = Math.floor(y0 / stride) * stride; y <= y1; y += stride) {
        const h = Math.abs(Math.sin(39 * x + 97 * y) * 75237) % 1, a = 100 * x - 50, b = 100 * y - 50;
        if (stride > 1) {
          path([a, b + 100 * stride, a, b, a + 100 * stride, b], "#cbd0c8", 5);
          continue;
        }
        if (h < 0.24) rect(a, b, 100, 100, 0, "#ffffff25");
        else if (h > 0.84) rect(a, b, 100, 100, 0, "#57665706");
        path([a, b + 100, a, b, a + 100, b], "#cbd0c8", 1.2);
        if (s > 42) {
          path([a - 4, b, a + 4, b], "#aab5ac", 1.8);
          path([a, b - 4, a, b + 4], "#aab5ac", 1.8);
          if (h > 0.925)
            for (let j = 0; j < 3; j++) rect(a + 18 + j * 10, b + 28 - 6 * (j % 2), 4, 4, 2, "#c1c9be");
        }
      }
    for (let x of [-7, 6])
      for (let y of [-3, 3]) {
        c.save();
        c.translate(x * 100, y * 100);
        for (let j = 0; j < 5; j++)
          path([j * 18, 0, j * 18 + 12, -20, j * 18 + 20, -20, j * 18 + 8, 0], "#c5cabb");
        c.restore();
      }
    for (let x of [430, 570])
      for (let y of [-70, 70]) {
        const i = x === 430 ? 1 : -1, j = y > 0 ? -1 : 1;
        path([x + i * 23, y, x, y, x, y + j * 23], "#a5aca1", 5);
      }
    if (gap2) {
      rect(153, -46, 94, 92, 9, "#ffb87966");
      c.setLineDash([9, 7]);
      rect(153, -46, 94, 92, 9, "transparent", 3.5, "#ee6b26");
      c.setLineDash([]);
      path([186, 0, 214, 0], "#e9722d", 5);
      path([200, -14, 200, 14], "#e9722d", 5);
    }
    const here = (n, fn) => {
      c.save();
      c.translate(n.x * 100, n.y * 100);
      fn();
      c.restore();
    };
    const nodes = [...f.nodes.values()].filter((n) => n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1);
    for (const n of nodes) if (n.id === "belt") here(n, () => belt(n, f.ports(n), t * 6.25 % 1));
    for (const m2 of f.moves) chip(m2.v, (m2.x + dx[m2.d] * t) * 100, (m2.y + dy[m2.d] * t) * 100, s / 100);
    for (const n of nodes) if (n.id === "belt" && n.out.size) chip(n.last, n.x * 100, n.y * 100, s / 100);
    for (const n of nodes)
      if (n.id !== "belt")
        here(n, () => {
          const hot = n.tick !== void 0 && f.time - n.tick < 1;
          block(n, hot, !!n.err);
          if (s > 35 && showLabels && !f.at(n.x, n.y + 1) && n.dir !== 1) {
            const name2 = catalog[n.id][0].toUpperCase();
            label(name2, 0, n.id === "hub" ? 75 : 69, Math.min(21, 1350 / s), "#52605f", 116, "Mono");
          }
          if (n.err || hot && n.id === "hub") {
            rect(21, -63, 36, 36, 18, n.err ? "#cf4727" : "#177859", 3);
            label(n.err ? "!" : "\u2713", 39, -43, 26, white);
          }
        });
    if (hover2) {
      const n = hover2;
      here(n, () => {
        const del = n.id === "erase";
        rect(-48, -48, 96, 96, 6, del ? "#f450382a" : "#ffffff42", 3, del ? "#da4531" : "#ed742b");
        if (catalog[n.id] && !f.at(n.x, n.y)) {
          c.globalAlpha = 0.6;
          if (n.id === "belt") belt(n, [], 0);
          else block(n);
        }
      });
    }
    c.restore();
  }

  // src/main.ts
  var $ = (id2) => document.getElementById(id2);
  var world = $("world");
  var ctx = world.getContext("2d");
  var modal = $("modal");
  var paths = {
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
  var esc = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  var btn = (a, html, t = "", cl = "") => '<button class="' + cl + '" data-a="' + a + '" ' + (t ? 'title="' + t + '" aria-label="' + t + '"' : "") + ">" + html + "</button>";
  var ib = (a, t) => btn(a, svg(a), t);
  var iconCache = /* @__PURE__ */ new Map();
  var img = (id2, res2 = "2", dir2 = 0) => {
    const key3 = [id2, res2, dir2].join(":");
    if (!iconCache.has(key3)) iconCache.set(key3, icon(id2, res2, dir2));
    return '<img alt="" src="' + iconCache.get(key3) + '">';
  };
  var toastId = 0;
  function toast(s) {
    $("toast").hidden = false;
    $("toast").textContent = s;
    clearTimeout(toastId);
    toastId = window.setTimeout(() => $("toast").hidden = true, 2700);
  }
  function show(title, s) {
    closeInspect();
    $("toast").hidden = true;
    modal.innerHTML = '<div class="sectiontop"><h2>' + esc(title) + "</h2>" + btn("close", svg("close"), "Close", "close") + "</div>" + s;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  function hide() {
    modal.close();
  }
  var version = "1.0.3";
  var prefix = "mf:1:";
  var storageOK = true;
  function read(id2, def) {
    try {
      return JSON.parse(localStorage.getItem(prefix + id2) || "null") ?? def;
    } catch {
      return def;
    }
  }
  function write(id2, v) {
    try {
      localStorage.setItem(prefix + id2, JSON.stringify(v));
    } catch {
      if (storageOK) toast("Storage unavailable. Progress is temporary.");
      storageOK = false;
    }
  }
  var fresh = (i) => ({ cells: layout(i), count: 0, done: false });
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
  var labels = read("labels", true);
  var hover;
  var selected;
  var times2 = [];
  var lastOutput = [];
  var custom;
  var customCode = "";
  var cam = { x: 0, y: 0, s: 80 };
  var base = 80;
  var machineCount = () => state.cells.filter((c2) => c2.id !== "belt" && c2.id !== "hub").length;
  function save() {
    write(slot, state);
  }
  function deliver(ok, values) {
    lastOutput = values;
    if (!ok) return;
    times2.push(sim.time);
    if (state.done) return;
    if (!state.done || !mission.count) state.count++;
    if (mission.count && state.count >= mission.count && !state.done) {
      state.done = true;
      state.finishedCost = machineCount();
      state.best = Math.min(state.best ?? Infinity, machineCount());
      save();
      win();
    }
    if (!state.done && (mission.count || state.count % 10 === 0)) save();
    progress();
  }
  function rebuild() {
    sim = new Factory(state.cells, mission, deliver);
    phase = 0;
    times2 = [];
    lastOutput = [];
    hover = void 0;
    closeInspect();
    stats();
  }
  function start(i) {
    hide();
    id = i;
    if (i !== -3 && location.hash.startsWith("#order="))
      history.replaceState(null, "", location.pathname + location.search);
    if (i === -3) history.replaceState(null, "", "#order=" + encodeURIComponent(customCode));
    const today = (/* @__PURE__ */ new Date()).toLocaleDateString("sv-SE");
    mission = i >= 0 ? levels[i] : i === -1 ? sandbox : i === -2 ? daily(today) : custom;
    slot = i === -2 ? "day" + today : i === -3 ? "build" + customCode : "map" + i;
    state = read(slot, fresh(i));
    undo = [];
    redo = [];
    if (i !== -3) write("active", i);
    if (i >= 0) write("level", i);
    tool = i === 0 ? "belt" : "pan";
    dir = 0;
    res = "2";
    $("menu").innerHTML = svg(i >= 0 ? "campaign" : i === -1 ? "box" : i === -2 ? "daily" : "edit") + "<span>" + (i >= 0 ? "Campaign" : i === -1 ? "Sandbox" : i === -2 ? "Daily" : "Custom") + "</span>" + svg("down");
    $("menu").title = "Game modes and missions";
    rebuild();
    order();
    tools();
    setSpeed(1);
    fit();
    if (state.cells.length === 1) toast("Choose Source to start a new line");
    if (i === 0 && !state.count) for (let k = 0; k < 12; k++) sim.step();
  }
  function goalHTML(m2, expand = false) {
    return m2.target ? notation(m2.target, expand) : esc(m2.goal);
  }
  function order() {
    const header = id >= 0 ? "Order " + String(id + 1).padStart(2, "0") : id === -1 ? "Sandbox" : id === -2 ? "Daily" : "Custom";
    $("order").innerHTML = '<div class="sectiontop"><div class="tag">' + svg("flag") + "<b>" + header + "</b> \xB7 " + (id === -1 ? "All tools" : domains[mission.d]) + "</div>" + btn("hint", svg("bulb"), "Show hint") + "</div><h1>" + esc(mission.name) + '</h1><div class="row"><div class="' + (mission.target?.k === "m" ? "matrix-target" : "") + '">' + (mission.target ? "Deliver " : "") + '<span id="goal">' + goalHTML(mission, true) + '</span></div><span class="count" id="counter"></span></div>' + (mission.count ? '<div class="track"><i id="bar"></i></div>' : "") + '<div id="done"></div>';
    progress();
  }
  function progress() {
    $("counter").textContent = String(state.count) + (mission.count ? " / " + mission.count : " sent");
    if ($("bar")) $("bar").style.width = 100 * state.count / mission.count + "%";
    $("done").innerHTML = state.done ? btn("win", "\u2713 Order complete \xB7 Review", "", "dark") : "";
  }
  var oldStats = "";
  function stats() {
    times2 = times2.filter((t) => sim.time - t < 30);
    const statKey = times2.length + "|" + machineCount();
    if (statKey === oldStats) return;
    oldStats = statKey;
    $("stats").innerHTML = '<span id="rate" title="Accepted shipments per simulated minute, last 10.5 seconds">' + svg("speed") + Math.round(times2.length * 6e4 / (350 * 30)) + '/min</span><span title="Machines including sources, excluding belts and depot">' + svg("machine") + machineCount() + "</span>";
  }
  function setSpeed(n) {
    speed = n;
    if (n) lastSpeed = n;
    $("speed").innerHTML = btn("pause", svg(n ? "pause" : "play"), n ? "Pause (Space)" : "Resume (Space)", !n ? "active" : "") + [1, 2, 4].map((v) => btn("speed" + v, v + "\xD7", "", n === v ? "active" : "")).join("");
  }
  var toolIDs = ["pan", "belt", "src", "add", "mul", "more", "rotate", "erase"];
  var names = { pan: "Move", more: "Machines", rotate: "Rotate", erase: "Remove" };
  var name = (t) => names[t] || catalog[t][0];
  function tools() {
    $("tools").innerHTML = toolIDs.map((v, i) => {
      const t = v === "more" && !toolIDs.includes(tool) ? tool : v;
      return ([1, 6].includes(i) ? '<div class="sep"></div>' : "") + btn(
        v,
        '<span class="key">' + ["V", "B", "S", "A", "M", "E", "R", "X"][i] + "</span>" + (catalog[t] ? img(t, res, t === tool ? dir : 0) : svg(t)) + "<span>" + name(t) + "</span>",
        v === "more" ? "Machine library" : name(t),
        tool === t ? "selected" : ""
      );
    }).join("");
    $("edits").innerHTML = ib("undo", "Undo (Ctrl+Z)") + ib("redo", "Redo (Ctrl+Shift+Z)");
    $("edits").children[0].disabled = !undo.length;
    $("edits").children[1].disabled = !redo.length;
    world.style.cursor = tool === "pan" ? "grab" : "crosshair";
  }
  function choose(t) {
    hide();
    closeInspect();
    tool = t;
    hover = void 0;
    tools();
    if (t === "pan") toast("Drag to move \xB7 Tap a machine to inspect");
    else if (t === "belt") toast("Drag to lay belts \xB7 Tap Rotate to turn");
    else if (t === "erase") toast("Tap or drag across machines to remove them");
    else toast(name(t) + " \xB7 Output " + ["right", "down", "left", "up"][dir]);
  }
  function win() {
    const total = state.finishedCost ?? machineCount(), last = id === levels.length - 1;
    show(
      "Order complete",
      '<div class="tag">' + svg("flag") + esc(mission.name) + "</div><p>" + mission.count + (mission.paired ? " pairs" : " items") + " delivered. " + (total <= mission.par ? "You met the efficiency target." : "Can you do it with fewer machines?") + '</p><div class="output">Machines  ' + total + "    Target  " + mission.par + "    Best  " + state.best + '</div><div class="actions">' + btn("close", "Keep building", "", "outline") + btn("opt", "Optimize", "", "outline") + btn(id >= 0 && !last ? "next" : "menu", id >= 0 && !last ? "Next order" : "All orders", "", "primary") + "</div>"
    );
  }
  function menu() {
    const n = levels.filter((_, i) => read("map" + i, fresh(i)).done).length;
    show(
      "Factory map",
      '<div class="grid">' + btn("load-1", svg("box") + "Sandbox") + btn("load-2", svg("daily") + "Daily challenge") + btn("editor", svg("edit") + "Order editor") + btn("scores", svg("speed") + "Optimization") + "</div><h3>Campaign \xB7 " + n + " / " + levels.length + "</h3>" + domains.map(
        (d, k) => "<h3>" + symbols[k] + " &nbsp; " + d + "</h3>" + levels.map((m2, i) => {
          if (m2.d !== k) return "";
          const s = read("map" + i, fresh(i));
          return btn(
            "load" + i,
            "<b>" + String(i + 1).padStart(2, "0") + "</b><span>" + m2.name + "<small>" + goalHTML(m2) + "</small></span><em>" + (s.done ? "\u2713 " + s.best + " \u2699" : s.count ? s.count + " / " + m2.count : "") + "</em>",
            "",
            "level " + (id === i ? "chosen" : "")
          );
        }).join("")
      ).join("")
    );
  }
  function library(replace) {
    show(
      replace ? "Replace machine" : "Machine library",
      "<p>New tools unlock by domain. Sandbox gives you every machine.</p>" + domains.map(
        (d, i) => "<h3>" + d + (mission.d < i ? " \xB7 Locked" : "") + '</h3><div class="grid">' + Object.entries(catalog).filter(([k, v]) => v[3] === i && !["src", "hub", "belt"].includes(k)).map(
          ([k, v]) => btn(
            "pick-" + k,
            img(k) + "<span>" + v[0] + "<small>" + v[2] + " in \xB7 " + v[4] + "</small></span>"
          ).replace("<button", "<button " + (mission.d < i ? "disabled" : ""))
        ).join("") + "</div>"
      ).join("")
    );
    replacing = replace;
  }
  var replacing;
  function sources(c2) {
    show(
      c2?.id === "register" ? "Choose a seed" : "Choose a source",
      "<p>" + (c2?.id === "register" ? "The seed is sent once each time the line starts." : "Place a source, then drag a belt from its outlet. Tap a placed source to change its value.") + '</p><div class="grid sources">' + resources(mission.d).map(
        (r) => btn(
          "raw-" + r,
          img("src", r) + (r.startsWith("E") || r === "I" ? '<span class="basis-name">' + (r === "I" ? "I" : "E<sub>" + r.slice(1) + "</sub>") + "</span>" + notation(source(r)) : "<span>" + r + "</span>"),
          "",
          (r.startsWith("E") || r === "I" ? "basis " : "") + (r === (c2?.res ?? res) ? "chosen" : "")
        )
      ).join("") + "</div>"
    );
    replacing = c2;
  }
  function closeInspect() {
    selected = void 0;
    $("inspect").hidden = true;
  }
  function live() {
    if (!selected) return;
    const n = sim.at(selected.x, selected.y);
    if (!n) return;
    const a = sim.ports(n), l = sim.arity(n);
    const current = $("current");
    const inputs = a.map((d) => sim.near(n, d)?.last);
    const arrayMode = [...inputs, n.last, ...n.received ?? []].some((v) => v?.k === "m" || v?.k === "row");
    const line = (caption, value, result = false) => '<div class="reading' + (result ? " result" : "") + '"><span>' + caption + '</span><span class="reading-value">' + value + "</span></div>";
    const ports = inputs.map(
      (v, i) => line(
        String.fromCharCode(65 + i) + " \xB7 " + ["right", "bottom", "left", "top"][a[i]],
        v ? notation(v, true) : "\u2026"
      )
    ).join("");
    const summary = l > a.length ? "Connect " + (l - a.length) + " more input(s)" : n.id === "hub" ? n.received?.map(
      (v, i) => line("Received" + (l > 1 ? " " + String.fromCharCode(65 + i) : ""), notation(v, true), true)
    ).join("") || "Waiting for delivery" : line("Output", n.last ? notation(n.last, true) : "\u2014", true);
    const status = n.err || (n.out.size ? "Output blocked" : "");
    const html = (n.id === "hub" && arrayMode && n.received && l === a.length ? "" : ports) + summary + (status ? '<div class="reading-status' + (n.err ? " error" : "") + '">' + esc(status) + "</div>" : "");
    if (current.dataset.last !== html) {
      current.innerHTML = html;
      current.dataset.last = html;
    }
    current.classList.toggle("arrays", arrayMode);
  }
  function inspect(c2) {
    selected = c2;
    const n = sim.at(c2.x, c2.y), k = c2.id;
    const act = (a, t) => btn(a, t, "", "outline");
    $("inspect").innerHTML = '<div class="sectiontop"><h2>' + name(k) + "</h2>" + btn("dismiss", svg("close"), "Close") + "</div><p>" + catalog[k][4] + '</p><div class="output" id="current"></div><div class="row">' + (k === "src" ? act("change", "Change value") : k === "register" ? act("change", "Seed \xB7 " + (c2.res || "1")) : k === "program" ? act("program", "Edit \xB7 " + (c2.program || ["sq"]).map((t) => catalog[t][1]).join(" \u203A ")) : k === "filter" ? act("mode", filters[c2.mode || 0]) : k === "sum" ? act("mode", c2.mode ? "Product" : "Sum") + act("resetAcc", "Reset") : k === "hub" ? act("editor", "Create order") : act("replace", "Replace")) + (k !== "hub" ? act("turn", "Rotate") + act("remove", "Remove") : "") + (sim.arity(n) === 2 ? act("swap", "Swap A / B") : "") + "</div>";
    $("inspect").hidden = false;
    live();
  }
  function program(c2) {
    const options = Object.keys(catalog).filter(
      (k) => catalog[k][2] === 1 && catalog[k][3] <= mission.d && !["program", "belt", "split", "sum", "filter", "register", "hub"].includes(k)
    );
    const steps = c2.program || ["sq"];
    show(
      "Program machine",
      "<p>Operations run from top to bottom. Empty stages pass the item through.</p>" + [0, 1, 2, 3].map(
        (i) => '<label for="stage' + i + '">Stage ' + (i + 1) + '</label><select id="stage' + i + '"><option value="">Pass through</option>' + options.map(
          (k) => '<option value="' + k + '" ' + (steps[i] === k ? "selected" : "") + ">" + catalog[k][0] + "</option>"
        ).join("") + "</select>"
      ).join("") + '<div class="actions">' + btn("close", "Cancel", "", "outline") + btn("applyProgram", "Apply program", "", "primary") + "</div>"
    );
    replacing = c2;
  }
  function snapshot() {
    return state.cells.map((c2) => ({ ...c2 }));
  }
  function updateMap(before) {
    if (JSON.stringify(before) === JSON.stringify(state.cells)) return;
    undo.push(before);
    if (undo.length > 60) undo.shift();
    redo = [];
    changed();
  }
  function changed() {
    if (mission.count && !state.done && state.count) {
      state.count = 0;
      progress();
      toast("Line changed \xB7 New batch started");
    }
    rebuild();
    save();
    tools();
  }
  function replay(from, to) {
    if (!from.length) return;
    to.push(snapshot());
    state.cells = from.pop();
    changed();
  }
  function edit(c2, props, again = false) {
    const before = snapshot();
    if (props) Object.assign(c2, props);
    else state.cells.splice(state.cells.indexOf(c2), 1);
    updateMap(before);
    hide();
    if (again) inspect(c2);
  }
  function resize() {
    let r = Math.min(devicePixelRatio, 2.25);
    world.width = Math.round(innerWidth * r);
    world.height = Math.round(innerHeight * r);
    ctx.setTransform(r, 0, 0, r, 0, 0);
    fit();
  }
  function scaleUI() {
    $("percent").textContent = Math.round(cam.s / base * 100) + "%";
    const guide = $("guide");
    const x = cam.x + 2 * cam.s, y = cam.y - 0.74 * cam.s;
    guide.hidden = !(gap() && x > 70 && x < innerWidth - 70 && y > 110 && y < innerHeight - 60 && !selected);
    guide.style.left = x + "px";
    guide.style.top = y + "px";
    guide.textContent = "Place a belt here";
  }
  function gap() {
    return id === 0 && !state.count && !sim.at(2, 0) && !!sim.at(1, 0) && !!sim.at(3, 0);
  }
  function zoom(f, x = innerWidth / 2, y = innerHeight / 2) {
    const s = Math.max(Math.min(cam.s, 8), Math.min(220, cam.s * f));
    cam.x = x + (cam.x - x) * s / cam.s;
    cam.y = y + (cam.y - y) * s / cam.s;
    cam.s = s;
    scaleUI();
  }
  function fit() {
    let x1 = -5, x2 = 5, y1 = -2, y2 = 2;
    for (const c2 of state.cells) {
      x1 = Math.min(x1, c2.x);
      x2 = Math.max(x2, c2.x);
      y1 = Math.min(y1, c2.y);
      y2 = Math.max(y2, c2.y);
    }
    const top = $("order").getBoundingClientRect().bottom + 10;
    const bottom = $("tools").getBoundingClientRect().top - 10;
    const mid = (top + bottom) / 2;
    cam.s = Math.max(0.1, Math.min(98, innerWidth / (x2 - x1 + 2.9), (bottom - top) / (y2 - y1 + 1.65)));
    cam.x = innerWidth / 2 - (x2 + x1) / 2 * cam.s;
    cam.y = mid - (y1 + y2) / 2 * cam.s - 0.09 * cam.s;
    scaleUI();
  }
  var grid = ({ x, y }) => ({
    x: Math.round((x - cam.x) / cam.s),
    y: Math.round((y - cam.y) / cam.s)
  });
  var points = /* @__PURE__ */ new Map();
  var gesture;
  var pinching = false;
  var find = (p2) => state.cells.find((a) => a.x === p2.x && a.y === p2.y);
  function place(p2, t, d = dir) {
    const old = find(p2);
    if (t === "erase") {
      if (old && old.id !== "hub") state.cells.splice(state.cells.indexOf(old), 1);
      return;
    }
    if (old) {
      if (old.id === "belt" && t === "belt") old.dir = d;
      return;
    }
    if (state.cells.length >= 2500) {
      toast("Construction limit reached");
      return;
    }
    state.cells.push({ ...p2, id: t, dir: d, res: t === "src" ? res : void 0 });
  }
  function tap(p2) {
    const c2 = find(p2);
    if (c2 && tool !== "erase") {
      inspect(c2);
      scaleUI();
      return;
    }
    closeInspect();
    if (tool === "pan") return;
    const before = snapshot();
    place(p2, tool);
    updateMap(before);
    scaleUI();
  }
  function stroke(from, to, del, start2) {
    let { x, y } = from;
    while (x !== to.x || y !== to.y) {
      const d = Math.abs(to.x - x) >= Math.abs(to.y - y) ? to.x > x ? 0 : 2 : to.y > y ? 1 : 3;
      const p2 = { x, y }, old = find(p2);
      if (old && old.id !== "hub" && old.id !== "belt" && !del && p2.x === start2.x && p2.y === start2.y)
        old.dir = d;
      place(p2, del ? "erase" : "belt", d);
      x += dx[d];
      y += dy[d];
      place({ x, y }, del ? "erase" : "belt", d);
    }
  }
  world.oncontextmenu = (e) => e.preventDefault();
  world.onpointerdown = (e) => {
    e.preventDefault();
    world.setPointerCapture(e.pointerId);
    const p2 = { x: e.clientX, y: e.clientY };
    points.set(e.pointerId, p2);
    hover = void 0;
    if (points.size > 1) {
      if (gesture?.drag && !gesture.pan) {
        state.cells = gesture.before;
        rebuild();
      }
      gesture = void 0;
      pinching = true;
      return;
    }
    const del = e.button === 2 || tool === "erase";
    gesture = {
      start: p2,
      prev: p2,
      last: grid(p2),
      pan: !del && (tool === "pan" || e.button === 1 || e.shiftKey),
      del,
      drag: false,
      before: snapshot()
    };
  };
  world.onpointermove = (e) => {
    const p2 = { x: e.clientX, y: e.clientY }, g = gesture, cell = grid(p2);
    if (!points.has(e.pointerId)) {
      if (e.pointerType === "mouse") hover = { ...cell, id: tool, dir, res };
      return;
    }
    const old = [...points.values()];
    points.set(e.pointerId, p2);
    if (pinching) {
      if (points.size === 2) {
        const [a, b] = old, [l, r] = [...points.values()], dist = (u, v) => Math.hypot(u.x - v.x, u.y - v.y);
        const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
        zoom(dist(l, r) / Math.max(1, dist(a, b)), x, y);
        cam.x += (l.x + r.x) / 2 - x;
        cam.y += (l.y + r.y) / 2 - y;
        scaleUI();
      }
      return;
    }
    if (!g) return;
    if (Math.hypot(p2.x - g.start.x, p2.y - g.start.y) > 6) g.drag = true;
    if (g.drag) {
      closeInspect();
      if (g.pan || !g.del && tool !== "belt") {
        cam.x += p2.x - g.prev.x;
        cam.y += p2.y - g.prev.y;
        scaleUI();
      } else if (g.last.x !== cell.x || g.last.y !== cell.y) {
        stroke(g.last, cell, g.del, grid(g.start));
        g.last = cell;
        rebuild();
      }
    }
    g.prev = p2;
  };
  world.onpointerleave = () => hover = void 0;
  world.onpointerup = (e) => {
    const g = gesture;
    points.delete(e.pointerId);
    if (!points.size) pinching = false;
    gesture = void 0;
    if (!g) return;
    if (g.drag) {
      updateMap(g.before);
      return;
    }
    if (e.button === 2) {
      place(g.last, "erase");
      updateMap(g.before);
    } else tap(g.last);
  };
  world.onpointercancel = (e) => {
    points.delete(e.pointerId);
    if (!points.size) pinching = false;
    if (gesture?.drag) updateMap(gesture.before);
    gesture = void 0;
  };
  world.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 9e-3 : e.deltaMode ? 0.08 : 15e-4)), e.clientX, e.clientY);
    },
    { passive: false }
  );
  var macScale = 1;
  for (const type of ["gesturestart", "gesturechange", "gestureend"])
    world.addEventListener(
      type,
      (e) => {
        e.preventDefault();
        const ev = e;
        if (type === "gesturestart") macScale = 1;
        if (type === "gesturechange" && !pinching && ev.scale > 0) {
          zoom(ev.scale / macScale, ev.clientX || innerWidth / 2, ev.clientY || innerHeight / 2);
          macScale = ev.scale;
        }
      },
      { passive: false }
    );
  function editor() {
    const v = lastOutput[0];
    show(
      "Order editor",
      '<p>Capture a depot delivery as an exact target or enter coefficients below. Share the resulting link with another builder.</p><label for="type">Target type</label><select id="type">' + [
        "Integer",
        "Rational",
        "Complex \xB7 real, imaginary",
        "Polynomial \xB7 constant first",
        "Matrix \xB7 row by row"
      ].map((s, i) => '<option value="' + i + '">' + s + "</option>").join("") + (v && v.k !== "row" ? '<option selected value="5">Capture \xB7 ' + (v.k === "m" ? "Delivered matrix" : esc(str(v))) + "</option>" : "") + '</select><div id="plain-values"><label for="values">Values separated by commas \xB7 fractions allowed</label><input id="values" value="11" maxlength="160"></div><div id="matrix-fields" hidden></div><div id="matrix-preview" hidden></div><label for="copies">Batch size \xB7 1 to 99</label><input id="copies" type="number" min="1" max="99" value="8"><label for="par">Machine target \xB7 1 to 99</label><input id="par" type="number" value="5" min="1" max="99"><p id="validation" class="error"></p><div class="actions">' + btn("share", "Create link", "", "outline") + btn("build", "Play order", "", "primary") + '</div><div id="link"></div>'
    );
    const select = $("type"), box = $("values");
    const fields = $("matrix-fields"), preview = $("matrix-preview");
    fields.innerHTML = "<label>Matrix entries \xB7 fractions allowed</label>" + arrayFrame(
      ["1", "2", "0", "1"].map(
        (value, i) => '<input aria-label="Row ' + (1 + (i >> 1)) + ", column " + (1 + i % 2) + '" maxlength="98" value="' + value + '" autocomplete="off" spellcheck="false">'
      ).join("")
    );
    const updateEntries = () => {
      const raw = Array.from(fields.querySelectorAll("input"), (el) => el.value.trim().replaceAll("\u2212", "-"));
      box.value = raw.join(",");
      $("link").innerHTML = "";
      try {
        const coeffs = raw.map((text) => {
          if (!/^[-+]?\d{1,48}(\/\d{1,48})?$/.test(text)) throw Error();
          const [n, d = "1"] = text.split("/");
          return q(BigInt(n), BigInt(d));
        });
        preview.innerHTML = notation(make("m", ...coeffs));
      } catch {
        preview.textContent = "Enter four integers or fractions with nonzero denominators.";
      }
    };
    fields.oninput = updateEntries;
    const refresh = () => {
      const manual = select.value === "4", captured = select.value === "5" && v?.k === "m";
      $("plain-values").hidden = manual || captured;
      fields.hidden = !manual;
      preview.hidden = !manual && !captured;
      $("link").innerHTML = "";
      $("validation").textContent = "";
      box.disabled = select.value === "5";
      box.value = ["11", "7/5", "3, -2", "4, 10, 6", "1, 2, 0, 1", v ? str(v) : ""][+select.value];
      if (manual) updateEntries();
      if (captured) preview.innerHTML = notation(v);
    };
    select.onchange = refresh;
    refresh();
  }
  function parseCode(data) {
    if (data.length > 1800) throw Error();
    const [d, k, raw, count, par] = JSON.parse(data);
    if (!Number.isInteger(d) || d < 0 || d > 4 || !Array.isArray(raw) || !["n", "c", "p", "m", "sqrt", "rad", "angle"].includes(k) || ![count, par].every((x) => Number.isInteger(x) && x >= 1 && x <= 99))
      throw Error();
    if (k === "p" ? raw.length < 2 || raw.length > 17 : raw.length !== { n: 1, c: 2, m: 4, sqrt: 1, rad: 3, angle: 2 }[k])
      throw Error();
    const v = make(
      k,
      ...raw.map((x) => {
        if (typeof x !== "string" || !/^[-+]?\d{1,48}(\/\d{1,48})?$/.test(x.trim())) throw Error();
        const [a, b = "1"] = x.trim().split("/");
        return q(BigInt(a), BigInt(b));
      })
    );
    if (!d && v.v[0][1] !== 1n) throw Error();
    if (d < { n: 0, c: 2, p: 3, m: 4, sqrt: 2, rad: 2, angle: 2 }[k]) throw Error();
    custom = exact(
      "Custom order",
      d,
      v,
      "Combine raw sources to match the exact target. The machine target is optional.",
      par,
      count
    );
    customCode = data;
  }
  function createShare(play) {
    try {
      const val = (id2) => $(id2).value;
      let d = +val("type"), k = ["n", "n", "c", "p", "m"][d], raw = val("values").split(",");
      if (d === 5) {
        const v = lastOutput[0];
        k = v.k;
        d = mission.d;
        raw = v.v.map(([x, y]) => x + "/" + y);
      }
      parseCode(JSON.stringify([d, k, raw, +val("copies"), +val("par")]));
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
      "<p>Build a line that repeatedly delivers the target to the yellow depot. A change to the layout restarts the current batch.</p><h3>1 \xB7 Supply</h3><p>Choose Source, select a raw item and tap a free tile. The small triangle marks the outlet. Tap any machine to inspect it, rotate it or change its settings.</p><h3>2 \xB7 Connect</h3><p>Select Belt. Drag from a source to a machine, then from the machine to the depot. Belts turn as you drag. Leave at least one tile for each machine. Tap a belt to replace it with a processor.</p><h3>3 \xB7 Process</h3><p>Feed different sides for A and B. Facing right, the input order is top, left, bottom. Inspect to swap. Each belt accepts one stream. Splitters copy the rear input to connected outputs.</p><h3>4 \xB7 Optimize</h3><p>Sources produce one item every three ticks. An idle line may be waiting for input or backed up. Inspect a red warning to find the cause. The rate measures accepted deliveries over 30 ticks.</p><h3>Feedback loops</h3><p>Connect a Register to Add and feed 1 into its other side. Send the sum to a Splitter. Loop one output back to the Register and send the other to the depot. The register supplies the starting value. Any layout change restarts the simulation.</p><h3>Controls</h3><p>Pinch or scroll to zoom the floor. Use Move or Shift-drag to pan. Right-click removes a tile. R turns the build direction, V selects Move, B selects Belt and Space pauses. Undo with Ctrl or \u2318 + Z.</p><p>Each order has its own local save. In Sandbox all tools are available. The editor can capture an item from the depot.</p>"
    );
  }
  function settings() {
    show(
      "Workshop settings",
      "<p>Version " + version + " \xB7 " + (storageOK ? "Autosave on this device" : "Storage unavailable") + '</p><div class="actions">' + btn("labels", "Labels \xB7 " + (labels ? "On" : "Off"), "", "outline") + btn("manual", "Save now", "", "outline") + '</div><h3>Current floor</h3><p>Reset returns to the starting layout. Clear removes all machines except the depot. Both keep your best score.</p><div class="actions">' + btn("reset", "Reset layout", "", "outline") + btn("clear", "Clear floor", "", "outline") + '</div><div class="actions">' + btn("menu", "Game modes", "", "dark") + btn("help", "How to play", "", "outline") + "</div>"
    );
  }
  function dispatch(a) {
    const c2 = selected;
    if (a.startsWith("load")) {
      start(+a.slice(4));
      return;
    }
    if (a.startsWith("speed")) {
      setSpeed(+a.slice(5));
      return;
    }
    if (a.startsWith("pick-") || a.startsWith("raw-")) {
      const raw = a.startsWith("raw-"), v = a.split("-")[1];
      if (replacing)
        edit(replacing, raw ? { res: v } : { id: v, mode: 0, flip: false, program: void 0, res: void 0 });
      else {
        if (raw) res = v;
        choose(raw ? "src" : v);
      }
      replacing = void 0;
      return;
    }
    switch (a) {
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
      case "manual":
        save();
        hide();
        toast(storageOK ? "Workshop saved" : "Local storage unavailable");
        break;
      case "reset":
      case "clear":
        show(
          a === "clear" ? "Clear this floor?" : "Reset this floor?",
          '<p>This starts a new batch. Your best score will be kept.</p><div class="actions">' + btn("close", "Cancel", "", "outline") + btn(a === "clear" ? "clearYes" : "resetYes", "Confirm", "", "primary") + "</div>"
        );
        break;
      case "resetYes":
      case "clearYes": {
        const before = snapshot();
        state.cells = layout(a === "clearYes" ? -1 : id);
        state.done = false;
        state.count = 0;
        updateMap(before);
        hide();
        rebuild();
        order();
        tools();
        fit();
        save();
        break;
      }
      case "win":
        win();
        break;
      case "opt":
        state.done = false;
        state.count = 0;
        hide();
        rebuild();
        order();
        save();
        break;
      case "next":
        start(id + 1);
        break;
      case "scores":
        show(
          "Optimization",
          "<p>Finish a batch at or below the machine target. Belts and the depot are free. Choose an order to improve your record.</p>" + levels.map((m2, i) => {
            const best = read("map" + i, fresh(i)).best;
            return btn(
              "load" + i,
              "<span>" + m2.name + "</span><em>" + (best && best <= m2.par ? "\u2605 " : "") + (best || "\u2014") + " / " + m2.par + "</em>",
              "",
              "level"
            );
          }).join("")
        );
        break;
      case "editor":
        editor();
        break;
      case "share":
      case "build":
        createShare(a === "build");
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
        show(
          mission.name,
          '<div class="output">' + goalHTML(mission) + "</div><p>" + mission.hint + "</p>" + (mission.par ? "<p>Efficiency target \xB7 " + mission.par + " machines, including sources.</p>" : "") + '<div class="actions">' + btn("help", "How to play", "", "outline") + btn("close", "Back to work", "", "primary") + "</div>"
        );
        break;
      case "guide":
        tool = "belt";
        dir = 0;
        tap({ x: 2, y: 0 });
        break;
      case "more":
        library();
        break;
      case "program":
        program(c2);
        break;
      case "applyProgram":
        if (replacing)
          edit(
            replacing,
            { program: [0, 1, 2, 3].map((i) => $("stage" + i).value).filter(Boolean) },
            true
          );
        replacing = void 0;
        break;
      case "replace":
        library(c2);
        break;
      case "src":
        sources();
        break;
      case "change":
        sources(c2);
        break;
      case "remove":
        edit(c2);
        break;
      case "swap":
        edit(c2, { flip: !c2.flip }, true);
        break;
      case "mode":
        edit(c2, { mode: ((c2.mode || 0) + 1) % (c2.id === "sum" ? 2 : filters.length) }, true);
        break;
      case "resetAcc": {
        const n = sim.at(c2.x, c2.y);
        n.acc = void 0;
        toast("Accumulator reset");
        break;
      }
      case "turn":
        edit(c2, { dir: (c2.dir + 1) % 4 }, true);
        break;
      case "rotate":
        if (c2 && c2.id !== "hub") dispatch("turn");
        else {
          dir = (dir + 1) % 4;
          if (!catalog[tool]) tool = "belt";
          choose(tool);
        }
        break;
      case "install":
        installApp();
        break;
      case "update":
        updateApp();
        break;
      default:
        if (toolIDs.includes(a)) choose(a);
    }
    scaleUI();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b?.dataset.a === "magnify") {
      const value = b.querySelector(".math-array");
      const title = value.querySelector(".array-body").childElementCount === 4 ? "Matrix" : "Row vector";
      $("toast").hidden = true;
      modal.innerHTML = '<div class="sectiontop"><h2>' + title + "</h2>" + btn("close", svg("close"), "Close", "close") + '</div><div class="magnified">' + value.outerHTML + "</div>";
      modal.showModal();
      return;
    }
    if (b) dispatch(b.dataset.a || b.id);
    if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) hide();
    }
  });
  window.addEventListener("keydown", (e) => {
    if (modal.open) return;
    const k = e.key.toLowerCase();
    if (e.metaKey || e.ctrlKey) {
      if (k === "z") {
        e.preventDefault();
        dispatch(e.shiftKey ? "redo" : "undo");
      }
      return;
    }
    const a = {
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
    if (a) {
      e.preventDefault();
      dispatch(a);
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
    try {
      if (!reg) throw Error();
      if (!reg.waiting) await reg.update();
      const w = reg.installing;
      if (w)
        await new Promise(
          (ok, err) => w.addEventListener("statechange", () => {
            if (w.state === "installed" || w.state === "activated") ok();
            if (w.state === "redundant") err();
          })
        );
      if (reg.waiting) {
        save();
        reloading = true;
        reg.waiting.postMessage("activate");
        toast("Applying update\u2026");
      } else toast("Up to date \xB7 v" + version);
    } catch {
      toast("Could not check for updates. Check your connection.");
    }
  }
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then((r) => {
      reg = r;
      watch();
      reg.addEventListener("updatefound", watch);
    }).catch(() => toast("Offline mode unavailable"));
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (reloading) location.reload();
      else if (reg?.active && $("update").classList.contains("new")) {
        save();
        location.reload();
      }
    });
  }
  for (const a of ["install", "update", "settings", "help"])
    $(a).innerHTML = svg(a) + (["install", "update"].includes(a) ? "<span>" + (a === "install" ? "Install" : "Update") + "</span>" : "");
  $("install").hidden = !!installed();
  $("zoom").innerHTML = ib("minus", "Zoom out") + '<span id="percent"></span>' + ib("plus", "Zoom in") + ib("fit", "Fit factory (0)");
  var init = () => {
    if (location.hash.startsWith("#order=")) {
      try {
        parseCode(decodeURIComponent(location.hash.slice(7)));
        start(-3);
        return;
      } catch {
        toast("Invalid order link");
      }
    }
    start(read("active", 0));
  };
  init();
  resize();
  document.fonts.ready.then(() => {
    iconCache.clear();
    tools();
    fit();
  });
  window.onresize = resize;
  window.onhashchange = init;
  window.onpagehide = save;
  document.onvisibilitychange = () => {
    if (document.hidden) save();
    else reg?.update().catch(() => {
    });
  };
  var then = performance.now();
  var lastGap = false;
  function render(now) {
    const elapsed = Math.min(250, now - then);
    then = now;
    if (speed && !modal.open && !gesture?.drag && !pinching && !document.hidden) {
      phase += speed * elapsed / 350;
      while (phase >= 1 && !modal.open) {
        phase--;
        sim.step();
        stats();
        live();
      }
    }
    if (gap() !== lastGap) {
      scaleUI();
      lastGap = gap();
    }
    paint(ctx, innerWidth, innerHeight, cam, sim, phase, hover, gap(), labels);
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
})();
