/* ============================================================
   Modelo climático · Arequipa 2011–2024
   Regresión lineal, polinómica, armónica (Fourier), k-NN
   y una red neuronal MLP, todo implementado sin librerías.
   ============================================================ */

(function () {
  "use strict";

  /* ---------------- 1. Datos ---------------- */

  const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio",
    "Agosto","Setiembre","Octubre","Noviembre","Diciembre"];

  const YEARS = [2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024];

  // TABLE[monthIndex][yearIndex]
  const TABLE = [
    [18.59,18.18,18.14,17.94,19.21,19.39,18.33,19.22,19.8,19.9,18.3,18.5,17.5,18.5],
    [17.10,17.84,18.15,18.75,18.36,19.12,20.04,18.50,19.3,19.2,19.1,18.1,18.2,19.2],
    [17.37,18.37,18.54,19.02,18.66,19.93,17.95,17.87,19.6,19.2,17.6,18.3,18.4,17.4],
    [17.66,17.12,16.77,17.33,16.62,17.28,17.37,17.16,18.0,18.0,16.8,16.9,16.5,16.5],
    [14.75,14.77,14.88,14.49,14.76,14.47,14.67,15.11,15.1,16.1,14.7,14.2,13.2,12.2],
    [12.79,12.65,11.80,12.55,13.87,12.27,12.90,11.95,13.5,13.8,12.2,11.6,10.6,10.6],
    [11.11,12.39,12.04,12.14,11.68,12.19,13.16,12.49,13.0,13.2,12.3,13.1,12.1,11.1],
    [13.56,13.67,13.15,13.68,13.58,13.95,14.11,13.29,14.6,14.0,13.1,13.6,12.6,13.6],
    [14.78,16.24,14.99,15.59,15.65,15.38,16.01,15.79,16.7,16.2,16.6,15.8,15.9,14.2],
    [16.04,17.37,17.12,18.17,17.38,17.11,17.69,18.05,18.6,18.0,18.6,16.7,15.7,15.1],
    [18.16,18.91,18.88,18.55,18.68,18.10,19.32,19.57,20.2,19.3,19.1,18.7,18.2,18.4],
    [18.35,18.61,18.43,19.03,19.00,19.20,18.72,18.61,20.9,19.6,18.0,18.4,18.1,17.2]
  ];

  // Serie cronológica: t = 0 (Ene 2011) .. 167 (Dic 2024)
  const SERIES = [];
  YEARS.forEach((year, yi) => {
    MONTHS.forEach((m, mi) => {
      SERIES.push({ t: SERIES.length, year, monthIndex: mi, month: m, y: TABLE[mi][yi] });
    });
  });

  const N = SERIES.length; // 168
  const TEST_YEARS = 2;    // últimos 2 años como prueba
  const TEST_SIZE = TEST_YEARS * 12;
  const TRAIN = SERIES.slice(0, N - TEST_SIZE);
  const TEST = SERIES.slice(N - TEST_SIZE);

  /* ---------------- 2. Álgebra lineal mínima ---------------- */

  function matMul(A, B) {
    const r = A.length, k = A[0].length, c = B[0].length;
    const out = Array.from({ length: r }, () => new Array(c).fill(0));
    for (let i = 0; i < r; i++)
      for (let j = 0; j < c; j++) {
        let s = 0;
        for (let x = 0; x < k; x++) s += A[i][x] * B[x][j];
        out[i][j] = s;
      }
    return out;
  }

  function transpose(A) {
    const r = A.length, c = A[0].length;
    const out = Array.from({ length: c }, () => new Array(r).fill(0));
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) out[j][i] = A[i][j];
    return out;
  }

  // Inversa por Gauss-Jordan con pivoteo parcial
  function invert(A) {
    const n = A.length;
    const M = A.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
    for (let col = 0; col < n; col++) {
      let pivot = col;
      for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
      [M[col], M[pivot]] = [M[pivot], M[col]];
      let pv = M[col][col];
      if (Math.abs(pv) < 1e-10) pv = 1e-10;
      for (let j = 0; j < 2 * n; j++) M[col][j] /= pv;
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const factor = M[r][col];
        for (let j = 0; j < 2 * n; j++) M[r][j] -= factor * M[col][j];
      }
    }
    return M.map((row) => row.slice(n));
  }

  // Mínimos cuadrados: w = (XᵀX + λI)⁻¹ Xᵀy  (λ pequeño = ridge leve, estabiliza)
  function leastSquares(X, y, lambda = 1e-6) {
    const Xt = transpose(X);
    const XtX = matMul(Xt, X);
    for (let i = 0; i < XtX.length; i++) XtX[i][i] += lambda;
    const XtY = matMul(Xt, y.map((v) => [v]));
    const XtXinv = invert(XtX);
    const w = matMul(XtXinv, XtY);
    return w.map((row) => row[0]);
  }

  function predictLinear(features, w) {
    return features.map((row) => row.reduce((s, v, i) => s + v * w[i], 0));
  }

  /* ---------------- 3. Constructores de características ---------------- */

  const featureBuilders = {
    lineal: (d) => [1, d.t],
    poli2: (d) => [1, d.t, d.t ** 2],
    poli3: (d) => [1, d.t, d.t ** 2, d.t ** 3],
    fourier1: (d) => [1, d.t, Math.sin((2 * Math.PI * d.t) / 12), Math.cos((2 * Math.PI * d.t) / 12)],
    fourier2: (d) => [
      1, d.t,
      Math.sin((2 * Math.PI * d.t) / 12), Math.cos((2 * Math.PI * d.t) / 12),
      Math.sin((4 * Math.PI * d.t) / 12), Math.cos((4 * Math.PI * d.t) / 12)
    ]
  };

  function buildX(data, key) {
    return data.map((d) => featureBuilders[key](d));
  }

  /* ---------------- 4. k-NN estacional ---------------- */

  function knnPredict(train, query, k) {
    const dists = train.map((d) => {
      const cyc = Math.min(
        Math.abs(d.monthIndex - query.monthIndex),
        12 - Math.abs(d.monthIndex - query.monthIndex)
      );
      const yearGap = Math.abs(d.year - query.year);
      const dist = cyc * cyc + 0.35 * yearGap * yearGap;
      return { dist, y: d.y };
    });
    dists.sort((a, b) => a.dist - b.dist);
    const top = dists.slice(0, k);
    return top.reduce((s, o) => s + o.y, 0) / top.length;
  }

  /* ---------------- 5. Red neuronal (MLP, backprop manual) ---------------- */

  function makeMLP(nIn, nHidden, seed) {
    let s = seed;
    const rnd = () => {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return (s / 0x7fffffff) * 2 - 1;
    };
    return {
      W1: Array.from({ length: nHidden }, () => Array.from({ length: nIn }, () => rnd() * 0.5)),
      b1: new Array(nHidden).fill(0),
      W2: Array.from({ length: nHidden }, () => rnd() * 0.5),
      b2: 0
    };
  }

  function mlpForward(net, x) {
    const h = net.W1.map((row, i) => Math.tanh(row.reduce((s, w, j) => s + w * x[j], 0) + net.b1[i]));
    const out = h.reduce((s, hv, i) => s + hv * net.W2[i], 0) + net.b2;
    return { h, out };
  }

  function trainMLP(data, { epochs = 900, lr = 0.02, nHidden = 8 } = {}) {
    const inputs = data.map((d) => [
      d.t / N,
      Math.sin((2 * Math.PI * d.t) / 12),
      Math.cos((2 * Math.PI * d.t) / 12)
    ]);
    const targets = data.map((d) => d.y);
    const net = makeMLP(3, nHidden, 42);

    for (let e = 0; e < epochs; e++) {
      for (let i = 0; i < inputs.length; i++) {
        const x = inputs[i];
        const { h, out } = mlpForward(net, x);
        const err = out - targets[i];

        for (let j = 0; j < nHidden; j++) {
          const gradW2 = err * h[j];
          const gradH = err * net.W2[j] * (1 - h[j] * h[j]);
          for (let k = 0; k < x.length; k++) net.W1[j][k] -= lr * gradH * x[k];
          net.b1[j] -= lr * gradH;
          net.W2[j] -= lr * gradW2;
        }
        net.b2 -= lr * err;
      }
    }
    return net;
  }

  function mlpPredictSeries(net, data) {
    return data.map((d) => {
      const x = [d.t / N, Math.sin((2 * Math.PI * d.t) / 12), Math.cos((2 * Math.PI * d.t) / 12)];
      return mlpForward(net, x).out;
    });
  }

  /* ---------------- 6. Métricas ---------------- */

  function metrics(yTrue, yPred) {
    const nrows = yTrue.length;
    let se = 0, ae = 0;
    for (let i = 0; i < nrows; i++) {
      const e = yPred[i] - yTrue[i];
      se += e * e;
      ae += Math.abs(e);
    }
    const mean = yTrue.reduce((s, v) => s + v, 0) / nrows;
    let ssTot = 0;
    for (let i = 0; i < nrows; i++) ssTot += (yTrue[i] - mean) ** 2;
    const mse = se / nrows;
    return {
      rmse: Math.sqrt(mse),
      mae: ae / nrows,
      r2: ssTot === 0 ? 1 : 1 - se / ssTot
    };
  }

  /* ---------------- 7. Definición de modelos ---------------- */

  const MODEL_DEFS = [
    { key: "lineal", label: "Regresión lineal" },
    { key: "poli2", label: "Polinómica (grado 2)" },
    { key: "poli3", label: "Polinómica (grado 3)" },
    { key: "fourier1", label: "Armónica de Fourier (1 armónico)" },
    { key: "fourier2", label: "Armónica de Fourier (2 armónicos)" },
    { key: "knn5", label: "k-NN estacional (k=5)" },
    { key: "mlp", label: "Red neuronal (MLP, 8 ocultas)" }
  ];

  let RESULTS = {};   // key -> { fitTrain, fitTest, fitAll, metricsTest, metricsTrain, forecast2025 }
  let BEST_KEY = null;

  function runAllModels(onProgress) {
    RESULTS = {};
    const steps = MODEL_DEFS.length;
    let done = 0;

    const report = (label) => {
      done++;
      onProgress(done / steps, label);
    };

    // --- Modelos lineales por mínimos cuadrados ---
    ["lineal", "poli2", "poli3", "fourier1", "fourier2"].forEach((key) => {
      const Xtrain = buildX(TRAIN, key);
      const yTrain = TRAIN.map((d) => d.y);
      const w = leastSquares(Xtrain, yTrain);

      const fitTrain = predictLinear(Xtrain, w);
      const fitTest = predictLinear(buildX(TEST, key), w);
      const fitAll = predictLinear(buildX(SERIES, key), w);

      const wFull = leastSquares(buildX(SERIES, key), SERIES.map((d) => d.y));
      const future = futureSlots().map((d) => featureBuilders[key](d));
      const forecast2025 = predictLinear(future, wFull);

      RESULTS[key] = {
        fitTrain, fitTest, fitAll, forecast2025,
        metricsTrain: metrics(yTrain, fitTrain),
        metricsTest: metrics(TEST.map((d) => d.y), fitTest)
      };
      report(MODEL_DEFS.find((m) => m.key === key).label);
    });

    // --- k-NN ---
    {
      const k = 5;
      const fitTrain = TRAIN.map((d) => knnPredict(TRAIN.filter((o) => o.t !== d.t), d, k));
      const fitTest = TEST.map((d) => knnPredict(TRAIN, d, k));
      const fitAll = SERIES.map((d) => knnPredict(TRAIN, d, k));
      const forecast2025 = futureSlots().map((d) => knnPredict(SERIES, d, k));

      RESULTS.knn5 = {
        fitTrain, fitTest, fitAll, forecast2025,
        metricsTrain: metrics(TRAIN.map((d) => d.y), fitTrain),
        metricsTest: metrics(TEST.map((d) => d.y), fitTest)
      };
      report("k-NN estacional (k=5)");
    }

    // --- MLP ---
    {
      const net = trainMLP(TRAIN);
      const fitTrain = mlpPredictSeries(net, TRAIN);
      const fitTest = mlpPredictSeries(net, TEST);
      const fitAll = mlpPredictSeries(net, SERIES);

      const netFull = trainMLP(SERIES);
      const forecast2025 = mlpPredictSeries(netFull, futureSlots());

      RESULTS.mlp = {
        fitTrain, fitTest, fitAll, forecast2025,
        metricsTrain: metrics(TRAIN.map((d) => d.y), fitTrain),
        metricsTest: metrics(TEST.map((d) => d.y), fitTest)
      };
      report("Red neuronal (MLP)");
    }

    BEST_KEY = MODEL_DEFS
      .map((m) => m.key)
      .sort((a, b) => RESULTS[a].metricsTest.rmse - RESULTS[b].metricsTest.rmse)[0];
  }

  function futureSlots() {
    // t = N .. N+11 representa Ene-Dic 2025
    return Array.from({ length: 12 }, (_, i) => ({
      t: N + i,
      year: 2025,
      monthIndex: i,
      month: MONTHS[i]
    }));
  }

  /* ---------------- 8. Render: stats de cabecera ---------------- */

  function renderHeroStats() {
    const values = SERIES.map((d) => d.y);
    document.getElementById("statMin").textContent = Math.min(...values).toFixed(1);
    document.getElementById("statMax").textContent = Math.max(...values).toFixed(1);
    document.getElementById("statMean").textContent = (values.reduce((s, v) => s + v, 0) / values.length).toFixed(1);
    document.getElementById("statN").textContent = values.length;
  }

  /* ---------------- 9. Render: tabla de resultados ---------------- */

  function renderResultsTable() {
    const body = document.getElementById("resultsBody");
    body.innerHTML = "";
    const ordered = [...MODEL_DEFS].sort(
      (a, b) => RESULTS[a.key].metricsTest.rmse - RESULTS[b.key].metricsTest.rmse
    );
    ordered.forEach((m) => {
      const r = RESULTS[m.key];
      const tr = document.createElement("tr");
      if (m.key === BEST_KEY) tr.className = "is-winner";
      tr.innerHTML = `
        <td>${m.label}</td>
        <td>${r.metricsTest.rmse.toFixed(3)}</td>
        <td>${r.metricsTest.mae.toFixed(3)}</td>
        <td>${r.metricsTest.r2.toFixed(3)}</td>
        <td>${r.metricsTrain.rmse.toFixed(3)}</td>
      `;
      body.appendChild(tr);
    });

    const best = MODEL_DEFS.find((m) => m.key === BEST_KEY);
    document.getElementById("winnerCard").innerHTML =
      `<strong>${best.label}</strong> generaliza mejor: sobre los 24 meses de prueba (2023–2024) ` +
      `logra un error típico de <strong>${RESULTS[BEST_KEY].metricsTest.rmse.toFixed(2)} °C</strong> ` +
      `(R² = ${RESULTS[BEST_KEY].metricsTest.r2.toFixed(3)}), el más bajo de los siete modelos evaluados.`;
  }

  /* ---------------- 10. Render: gráfico de ajuste (canvas) ---------------- */

  let currentModelKey = null;

  function renderModelPicker() {
    const wrap = document.getElementById("modelPicker");
    wrap.innerHTML = "";
    MODEL_DEFS.forEach((m) => {
      const chip = document.createElement("button");
      chip.className = "chip" + (m.key === BEST_KEY ? " active" : "");
      chip.textContent = m.key === BEST_KEY ? `★ ${m.label}` : m.label;
      chip.addEventListener("click", () => {
        currentModelKey = m.key;
        [...wrap.children].forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        drawFitChart(m.key);
      });
      wrap.appendChild(chip);
    });
    currentModelKey = BEST_KEY;
  }

  function drawFitChart(key) {
    const canvas = document.getElementById("fitChart");
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const padL = 46, padR = 16, padT = 18, padB = 34;
    ctx.clearRect(0, 0, W, H);

    const real = SERIES.map((d) => d.y);
    const pred = RESULTS[key].fitAll;
    const allVals = real.concat(pred);
    const yMin = Math.min(...allVals) - 1;
    const yMax = Math.max(...allVals) + 1;

    const xAt = (t) => padL + (t / (N - 1)) * (W - padL - padR);
    const yAt = (v) => H - padB - ((v - yMin) / (yMax - yMin)) * (H - padT - padB);

    // zona de prueba
    ctx.fillStyle = "rgba(232,163,61,0.08)";
    ctx.fillRect(xAt(N - TEST_SIZE), padT, W - padR - xAt(N - TEST_SIZE), H - padT - padB);

    // ejes
    ctx.strokeStyle = "#2a3142";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, H - padB);
    ctx.lineTo(W - padR, H - padB);
    ctx.stroke();

    // etiquetas eje Y
    ctx.fillStyle = "#95a0b7";
    ctx.font = "11px IBM Plex Mono, monospace";
    ctx.textAlign = "right";
    for (let v = Math.ceil(yMin); v <= yMax; v += 2) {
      const y = yAt(v);
      ctx.fillText(v.toFixed(0), padL - 8, y + 3);
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(W - padR, y);
      ctx.stroke();
    }

    // etiquetas eje X (años)
    ctx.textAlign = "center";
    YEARS.forEach((yr, i) => {
      if (i % 2 !== 0) return;
      const t = i * 12;
      ctx.fillText(yr, xAt(t), H - padB + 16);
    });

    // línea real
    drawLine(ctx, real.map((v, t) => [xAt(t), yAt(v)]), "#4fb6ac", 2);
    // línea predicha
    drawLine(ctx, pred.map((v, t) => [xAt(t), yAt(v)]), "#e8a33d", 2);
  }

  function drawLine(ctx, points, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  }

  /* ---------------- 11. Render: pronóstico 2025 ---------------- */

  function renderForecast() {
    const head = document.getElementById("forecastHead");
    const row = document.getElementById("forecastRow");
    head.innerHTML = '<th style="text-align:left;">Mes</th>' + MONTHS.map((m) => `<th>${m.slice(0, 3)}</th>`).join("");
    const values = RESULTS[BEST_KEY].forecast2025;
    row.innerHTML = '<td style="text-align:left;color:var(--text-muted);">°C</td>' +
      values.map((v) => `<td>${v.toFixed(1)}</td>`).join("");

    const canvas = document.getElementById("forecastChart");
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const padL = 46, padR = 16, padT = 20, padB = 34;
    ctx.clearRect(0, 0, W, H);

    const recent = SERIES.slice(-12).map((d) => d.y);
    const allVals = recent.concat(values);
    const yMin = Math.min(...allVals) - 1;
    const yMax = Math.max(...allVals) + 1;

    const xAt = (i) => padL + (i / 11) * (W - padL - padR);
    const yAt = (v) => H - padB - ((v - yMin) / (yMax - yMin)) * (H - padT - padB);

    ctx.strokeStyle = "#2a3142";
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, H - padB);
    ctx.lineTo(W - padR, H - padB);
    ctx.stroke();

    ctx.fillStyle = "#95a0b7";
    ctx.font = "11px IBM Plex Mono, monospace";
    ctx.textAlign = "center";
    MONTHS.forEach((m, i) => ctx.fillText(m.slice(0, 3), xAt(i), H - padB + 16));

    ctx.textAlign = "right";
    for (let v = Math.ceil(yMin); v <= yMax; v += 2) {
      const y = yAt(v);
      ctx.fillText(v.toFixed(0), padL - 8, y + 3);
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(W - padR, y);
      ctx.stroke();
    }

    drawLine(ctx, recent.map((v, i) => [xAt(i), yAt(v)]), "#4fb6ac", 2);
    drawLine(ctx, values.map((v, i) => [xAt(i), yAt(v)]), "#e8a33d", 2.5);

    values.forEach((v, i) => {
      ctx.fillStyle = "#e8a33d";
      ctx.beginPath();
      ctx.arc(xAt(i), yAt(v), 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  /* ---------------- 12. Orquestación ---------------- */

  function reveal(id) {
    document.getElementById(id).hidden = false;
  }

  function handleTrainClick() {
    const btn = document.getElementById("trainBtn");
    const progressRow = document.getElementById("progressRow");
    const fill = document.getElementById("progressFill");
    const label = document.getElementById("progressLabel");

    btn.disabled = true;
    progressRow.hidden = false;

    setTimeout(() => {
      runAllModels((pct, name) => {
        fill.style.width = `${pct * 100}%`;
        label.textContent = name;
      });

      reveal("resultsPanel");
      reveal("chartPanel");
      reveal("forecastPanel");
      renderResultsTable();
      renderModelPicker();
      drawFitChart(BEST_KEY);
      renderForecast();

      label.textContent = "listo — 7 de 7 modelos entrenados";
      btn.textContent = "Reentrenar";
      btn.disabled = false;
    }, 50);
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderHeroStats();
    document.getElementById("trainBtn").addEventListener("click", handleTrainClick);
  });
})();