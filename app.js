/**
 * Core Operational Engine Module Script
 * Handles processing math, routing inputs, dynamic UI rendering, and drawing the canvas normal curve.
 */

document.addEventListener("DOMContentLoaded", () => {
    
    // --- APP TABS SWITCH ROUTING STATE ARCHITECTURE ---
    const tabManual = document.getElementById("tab-manual");
    const tabCsv = document.getElementById("tab-csv");
    const secManual = document.getElementById("section-manual");
    const secCsv = document.getElementById("section-csv");

    tabManual.addEventListener("click", () => {
        switchTabs("manual");
    });
    tabCsv.addEventListener("click", () => {
        switchTabs("csv");
    });

    function switchTabs(target) {
        if (target === "manual") {
            tabManual.classList.replace("bg-indigo-500", "bg-indigo-700");
            tabCsv.classList.replace("bg-indigo-700", "bg-indigo-500");
            secManual.classList.remove("hidden");
            secCsv.classList.add("hidden");
            calculateManualTest();
        } else {
            tabCsv.classList.replace("bg-indigo-500", "bg-indigo-700");
            tabManual.classList.replace("bg-indigo-700", "bg-indigo-500");
            secCsv.classList.remove("hidden");
            secManual.classList.add("hidden");
            if (globalCsvData && globalCsvData.length > 0) {
                processAndRunCsvAnalysis();
            }
        }
    }

    // --- MATHEMATICAL PROBABILITY COMPUTATIONS ---
    /**
     * Highly accurate structural polynomial approximation logic computing Standard Normal CDF Profile.
     * Yields output precision bounding errors down below 1e-7 range limits.
     */
    function calculateNormalCDF(z) {
        const sign = z < 0 ? -1 : 1;
        const absZ = Math.abs(z);
        const p = 0.2316419;
        const b1 = 0.319381530;
        const b2 = -0.356563782;
        const b3 = 1.781477937;
        const b4 = -1.821255978;
        const b5 = 1.330274429;
        
        const t = 1.0 / (1.0 + p * absZ);
        const poly = t * (b1 + t * (b2 + t * (b3 + t * (b4 + t * b5))));
        const probDensity = (1.0 / Math.sqrt(2.0 * Math.PI)) * Math.exp(-0.5 * absZ * absZ);
        let cdf = 1.0 - probDensity * poly;
        
        return sign === 1 ? cdf : 1.0 - cdf;
    }

    function computePValue(z, direction) {
        const cdf = calculateNormalCDF(z);
        if (direction === "left-tailed") return cdf;
        if (direction === "right-tailed") return 1.0 - cdf;
        // Two-tailed logic evaluation framework
        return 2.0 * Math.min(cdf, 1.0 - cdf);
    }

    function computeCriticalZ(alpha, direction) {
        // Approximate critical values for key alpha levels
        if (direction === "two-tailed") {
            if (Math.abs(alpha - 0.10) < 0.01) return 1.645;
            if (Math.abs(alpha - 0.05) < 0.01) return 1.960;
            if (Math.abs(alpha - 0.01) < 0.01) return 2.576;
            return 1.96;
        } else {
            // One-tailed variations
            if (Math.abs(alpha - 0.10) < 0.01) return 1.282;
            if (Math.abs(alpha - 0.05) < 0.01) return 1.645;
            if (Math.abs(alpha - 0.01) < 0.01) return 2.326;
            return 1.645;
        }
    }

    // --- MANUAL CONTROL MODE CORE MODULE DATA STATES ---
    let activeManualMode = "proportion"; // 'proportion' or 'mean'
    
    const modePropBtn = document.getElementById("btn-mode-prop");
    const modeMeanBtn = document.getElementById("btn-mode-mean");
    const manualParamsWrapper = document.getElementById("manual-parameters-container");
    const manualDirSelect = document.getElementById("manual-direction");
    const manualAlphaSelect = document.getElementById("manual-alpha");

    // Default configuration parameter state registers
    const paramState = {
        prop: { p0: 0.50, pHat: 0.55, n: 200 },
        mean: { mu0: 100, xBar: 105, sigma: 15, n: 50 }
    };

    modePropBtn.addEventListener("click", () => changeManualMode("proportion"));
    modeMeanBtn.addEventListener("click", () => changeManualMode("mean"));
    manualDirSelect.addEventListener("change", calculateManualTest);
    manualAlphaSelect.addEventListener("change", calculateManualTest);

    function changeManualMode(mode) {
        activeManualMode = mode;
        if (mode === "proportion") {
            modePropBtn.className = "py-1.5 text-sm font-medium rounded-md bg-white text-gray-800 shadow-sm transition";
            modeMeanBtn.className = "py-1.5 text-sm font-medium rounded-md text-gray-500 hover:text-gray-800 transition";
        } else {
            modeMeanBtn.className = "py-1.5 text-sm font-medium rounded-md bg-white text-gray-800 shadow-sm transition";
            modePropBtn.className = "py-1.5 text-sm font-medium rounded-md text-gray-500 hover:text-gray-800 transition";
        }
        buildParamSliders();
        calculateManualTest();
    }

    function buildParamSliders() {
        manualParamsWrapper.innerHTML = "";
        let definitions = [];

        if (activeManualMode === "proportion") {
            definitions = [
                { id: "p0", label: "Null Proportion Base ($p_0$)", min: 0.01, max: 0.99, step: 0.01, val: paramState.prop.p0 },
                { id: "pHat", label: "Observed Sample Proportion ($\hat{p}$)", min: 0.01, max: 0.99, step: 0.01, val: paramState.prop.pHat },
                { id: "n", label: "Sample Size Structure ($n$)", min: 10, max: 1000, step: 1, val: paramState.prop.n }
            ];
        } else {
            definitions = [
                { id: "mu0", label: "Null Expected Mean Baseline ($\mu_0$)", min: 1, max: 500, step: 1, val: paramState.mean.mu0 },
                { id: "xBar", label: "Observed Evaluated Sample Mean ($\bar{x}$)", min: 1, max: 500, step: 1, val: paramState.mean.xBar },
                { id: "sigma", label: "Population Standard Deviation ($\sigma$)", min: 1, max: 100, step: 1, val: paramState.mean.sigma },
                { id: "n", label: "Sample Size Base Count ($n$)", min: 5, max: 500, step: 1, val: paramState.mean.n }
            ];
        }

        definitions.forEach(d => {
            const wrap = document.createElement("div");
            wrap.className = "space-y-1.5";
            wrap.innerHTML = `
                <div class="flex justify-between items-center">
                    <label class="text-xs font-semibold text-gray-600">${d.label}</label>
                    <input type="number" id="input-num-${d.id}" min="${d.min}" max="${d.max}" step="${d.step}" value="${d.val}" class="w-20 text-right bg-gray-50 border border-gray-300 rounded px-1.5 py-0.5 text-xs font-mono focus:ring-indigo-500" />
                </div>
                <div class="flex items-center space-x-3">
                    <input type="range" id="input-slide-${d.id}" min="${d.min}" max="${d.max}" step="${d.step}" value="${d.val}" class="flex-1" />
                </div>
            `;
            manualParamsWrapper.appendChild(wrap);

            const numIn = wrap.querySelector(`#input-num-${d.id}`);
            const slideIn = wrap.querySelector(`#input-slide-${d.id}`);

            // Dual-binding event listener setup synchronization loops
            numIn.addEventListener("input", (e) => {
                let val = parseFloat(e.target.value) || d.min;
                if (val < d.min) val = d.min;
                if (val > d.max) val = d.max;
                slideIn.value = val;
                updateParamLocalState(d.id, val);
            });

            slideIn.addEventListener("input", (e) => {
                let val = parseFloat(e.target.value);
                numIn.value = val;
                updateParamLocalState(d.id, val);
            });
        });
    }

    function updateParamLocalState(key, value) {
        if (activeManualMode === "proportion") {
            paramState.prop[key] = value;
        } else {
            paramState.mean[key] = value;
        }
        calculateManualTest();
    }

    function calculateManualTest() {
        let z = 0;
        const direction = manualDirSelect.value;
        const alpha = parseFloat(manualAlphaSelect.value);

        if (activeManualMode === "proportion") {
            const { p0, pHat, n } = paramState.prop;
            const standardError = Math.sqrt((p0 * (1.0 - p0)) / n);
            z = standardError === 0 ? 0 : (pHat - p0) / standardError;
        } else {
            const { mu0, xBar, sigma, n } = paramState.mean;
            const standardError = sigma / Math.sqrt(n);
            z = standardError === 0 ? 0 : (xBar - mu0) / standardError;
        }

        const pValue = computePValue(z, direction);
        const critZ = computeCriticalZ(alpha, direction);
        
        let decision = "Fail to Reject H₀";
        let isRejected = false;

        if (direction === "two-tailed") {
            if (Math.abs(z) >= critZ) isRejected = true;
        } else if (direction === "left-tailed") {
            if (z <= -critZ) isRejected = true;
        } else if (direction === "right-tailed") {
            if (z >= critZ) isRejected = true;
        }

        if (isRejected) decision = "Reject Null Hypothesis";

        // Render UI panels text targets
        document.getElementById("manual-out-z").textContent = z.toFixed(4);
        document.getElementById("manual-out-p").textContent = pValue.toFixed(4);
        
        const card = document.getElementById("manual-decision-card");
        document.getElementById("manual-out-decision").textContent = decision;
        
        if (isRejected) {
            card.className = "p-5 rounded-xl shadow-sm border bg-red-600 border-red-700 text-white flex flex-col justify-center";
        } else {
            card.className = "p-5 rounded-xl shadow-sm border bg-emerald-600 border-emerald-700 text-white flex flex-col justify-center";
        }

        // Contextualized text compiler engine output formatting
        let contextualText = "";
        if (activeManualMode === "proportion") {
            contextualText = `We evaluated sample proportions relative to the null framework reference standard value ($p_0 = ${paramState.prop.p0}$). The data yielded an observed sample rate value of ${paramState.prop.pHat}. Since the calculated $p$-value (${pValue.toFixed(4)}) is ${isRejected ? 'less' : 'greater'} than our alpha threshold limit ($\alpha = ${alpha}$), we ${isRejected ? 'found sufficient statistical evidence to reject' : 'do not have sufficient evidence to reject'} the null hypothesis. There is ${isRejected ? 'a statistically significant change' : 'no statistically significant difference'} observed in the population proportion.`;
        } else {
            contextualText = `We analyzed the mean performance standard configuration compared against the null expected state ($\mu_0 = ${paramState.mean.mu0}$). The sample dataset generated an experimental average value of ${paramState.mean.xBar}. Given that the computed test statistic ($z$-score = ${z.toFixed(4)}) ${isRejected ? 'reaches' : 'fails to reach'} the critical boundaries standard ($c = ${critZ.toFixed(3)}$), we ${isRejected ? 'conclude that the data shows a significant difference' : 'conclude that the observed variations are within normal chance limits'}.`;
        }
        document.getElementById("manual-out-conclusion").textContent = contextualText;

        // Render distribution plot canvas visual graphics loop update
        drawNormalCurveGraphic("manual-canvas", z, alpha, direction, critZ);
    }

    // --- VISUAL GRAPHICS ENGINE PATTERN (CANVAS RENDERING) ---
    function drawNormalCurveGraphic(canvasId, observedZ, alpha, direction, critZ) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        const w = canvas.width;
        const h = canvas.height;
        
        ctx.clearRect(0, 0, w, h);

        const paddingLeft = 50;
        const paddingRight = 50;
        const paddingTop = 30;
        const paddingBottom = 40;
        
        const graphW = w - paddingLeft - paddingRight;
        const graphH = h - paddingTop - paddingBottom;

        // Map math coordinates to the pixel workspace area
        const xMin = -4.0;
        const xMax = 4.0;
        const yMin = 0.0;
        const yMax = 0.45; // Max density profile of Normal distribution standard profile is around 0.3989

        function getCanvasX(valZ) {
            return paddingLeft + ((valZ - xMin) / (xMax - xMin)) * graphW;
        }
        function getCanvasY(valY) {
            return h - paddingBottom - (valY / yMax) * graphH;
        }

        // Calculate continuous mathematical standard normal function
        function normalPDF(x) {
            return (1.0 / Math.sqrt(2.0 * Math.PI)) * Math.exp(-0.5 * x * x);
        }

        // --- SHADING STEP 1: REJECTION (CRITICAL) REGIONS ---
        ctx.fillStyle = "rgba(239, 68, 68, 0.25)"; // Soft light red fill
        
        function fillRegion(fromZ, toZ) {
            ctx.beginPath();
            let first = true;
            for (let z = fromZ; z <= toZ; z += 0.02) {
                let cx = getCanvasX(z);
                let cy = getCanvasY(normalPDF(z));
                if (first) {
                    ctx.moveTo(cx, getCanvasY(0));
                    first = false;
                }
                ctx.lineTo(cx, cy);
            }
            ctx.lineTo(getCanvasX(toZ), getCanvasY(0));
            ctx.closePath();
            ctx.fill();
        }

        if (direction === "two-tailed") {
            fillRegion(-4.0, -critZ);
            fillRegion(critZ, 4.0);
        } else if (direction === "left-tailed") {
            fillRegion(-4.0, -critZ);
        } else if (direction === "right-tailed") {
            fillRegion(critZ, 4.0);
        }

        // --- SHADING STEP 2: OBSERVED P-VALUE REGION ---
        ctx.fillStyle = "rgba(79, 70, 229, 0.3)"; // Soft purple-indigo fill
        if (direction === "left-tailed") {
            if (observedZ > -4.0) fillRegion(-4.0, Math.min(observedZ, 4.0));
        } else if (direction === "right-tailed") {
            if (observedZ < 4.0) fillRegion(Math.max(observedZ, -4.0), 4.0);
        } else if (direction === "two-tailed") {
            let absZ = Math.abs(observedZ);
            if (absZ < 4.0) {
                fillRegion(-4.0, -absZ);
                fillRegion(absZ, 4.0);
            }
        }

        // --- DRAW STEP 3: MAIN DENSITY PLOT LINE ---
        ctx.beginPath();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#475569"; // Slate gray line
        for (let x = xMin; x <= xMax; x += 0.05) {
            let cx = getCanvasX(x);
            let cy = getCanvasY(normalPDF(x));
            if (x === xMin) ctx.moveTo(cx, cy);
            else ctx.lineTo(cx, cy);
        }
        ctx.stroke();

        // --- DRAW STEP 4: GRID BASE AXIS LAYER ---
        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "#cbd5e1";
        ctx.moveTo(paddingLeft, h - paddingBottom);
        ctx.lineTo(w - paddingRight, h - paddingBottom);
        ctx.stroke();

        // Draw structural standard deviation tick coordinates labels
        ctx.fillStyle = "#64748b";
        ctx.font = "11px monospace";
        ctx.textAlign = "center";
        for (let sd = -3; sd <= 3; sd++) {
            let cx = getCanvasX(sd);
            ctx.beginPath();
            ctx.moveTo(cx, h - paddingBottom);
            ctx.lineTo(cx, h - paddingBottom + 5);
            ctx.stroke();
            ctx.fillText((sd > 0 ? "+" : "") + sd + "σ", cx, h - paddingBottom + 18);
        }

        // --- DRAW STEP 5: TEST STATISTIC MARKER LINE ---
        let obsCX = getCanvasX(observedZ);
        // Bind visualization inside safe draw view window limits
        obsCX = Math.max(paddingLeft, Math.min(obsCX, w - paddingRight));
        
        ctx.beginPath();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#4f46e5"; // Bright Indigo indicator
        ctx.setLineDash([4, 3]);
        ctx.moveTo(obsCX, paddingTop);
        ctx.lineTo(obsCX, h - paddingBottom);
        ctx.stroke();
        ctx.setLineDash([]); // Reset line formatting rules

        // Add context data flag marker pin bubble
        ctx.fillStyle = "#4f46e5";
        ctx.beginPath();
        ctx.arc(obsCX, paddingTop, 4, 0, 2 * Math.PI);
        ctx.fill();

        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = observedZ >= 0 ? "left" : "right";
        ctx.fillText(`z-stat: ${observedZ.toFixed(2)}`, obsCX + (observedZ >= 0 ? 6 : -6), paddingTop + 4);
    }


    // --- CSV CONTROLLER AND PARSING WORKFLOW ENGINE ---
    let globalCsvData = null;
    let csvHeaders = [];

    const fileInput = document.getElementById("csv-file-input");
    const fileNameDisplay = document.getElementById("csv-file-name");
    const colGroupSelect = document.getElementById("csv-col-group");
    const colValSelect = document.getElementById("csv-col-val");
    
    const csvColsWrap = document.getElementById("csv-column-selectors");
    const csvControlsWrap = document.getElementById("csv-test-controls");
    const csvPlaceholder = document.getElementById("csv-placeholder");
    const csvResultsPanel = document.getElementById("csv-results-panel");
    
    const csvTestGrpSelect = document.getElementById("csv-select-test-group");
    const csvBenchGrpSelect = document.getElementById("csv-select-bench-group");
    const csvDirSelect = document.getElementById("csv-direction");
    const csvAlphaSelect = document.getElementById("csv-alpha");

    fileInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;
        fileNameDisplay.textContent = file.name;

        const reader = new FileReader();
        reader.onload = function(evt) {
            parseRawCSVStringData(evt.target.result);
        };
        reader.readAsText(file);
    });

    function parseRawCSVStringData(textStr) {
        // Simple, clean CSV parsing logic to extract headers and rows
        const lines = textStr.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
        if (lines.length < 2) {
            alert("The loaded dataset does not contain sufficient data observations.");
            return;
        }

        csvHeaders = lines[0].split(",").map(h => h.trim().replace(/^["']|["']$/g, ''));
        
        globalCsvData = [];
        for (let i = 1; i < lines.length; i++) {
            let cells = lines[i].split(",").map(c => c.trim().replace(/^["']|["']$/g, ''));
            if (cells.length === csvHeaders.length) {
                let rowObj = {};
                csvHeaders.forEach((h, idx) => {
                    rowObj[h] = cells[idx];
                });
                globalCsvData.push(rowObj);
            }
        }

        // Initialize mapping control states updates inside view layout elements
        populateDropdownSelectorOptions();
    }

    function populateDropdownSelectorOptions() {
        colGroupSelect.innerHTML = "";
        colValSelect.innerHTML = "";

        csvHeaders.forEach(h => {
            let opt1 = document.createElement("option");
            opt1.value = h; opt1.textContent = h;
            colGroupSelect.appendChild(opt1);

            let opt2 = document.createElement("option");
            opt2.value = h; opt2.textContent = h;
            colValSelect.appendChild(opt2);
        });

        // Smart heuristics selector setup: default configuration matching guessing strategies
        if (csvHeaders.length >= 2) {
            colValSelect.selectedIndex = 1; 
        }

        // Bind update triggers to configuration options
        colGroupSelect.onchange = handleTargetColumnsModified;
        colValSelect.onchange = handleTargetColumnsModified;

        handleTargetColumnsModified();
        
        // Update layout flags visibility states panels view elements
        csvColsWrap.classList.remove("hidden");
        csvControlsWrap.classList.remove("hidden");
        csvPlaceholder.classList.add("hidden");
        csvResultsPanel.classList.remove("hidden");
    }

    function handleTargetColumnsModified() {
        const groupCol = colGroupSelect.value;
        
        // Extract distinct grouping cohorts to assign testing models structural profiles
        const uniqueGroups = [...new Set(globalCsvData.map(r => r[groupCol]).filter(v => v !== undefined && v !== ""))];
        
        csvTestGrpSelect.innerHTML = "";
        csvBenchGrpSelect.innerHTML = "";

        uniqueGroups.forEach((g, idx) => {
            let o1 = document.createElement("option"); o1.value = g; o1.textContent = g;
            let o2 = document.createElement("option"); o2.value = g; o2.textContent = g;
            
            csvTestGrpSelect.appendChild(o1);
            csvBenchGrpSelect.appendChild(o2);
        });

        if (uniqueGroups.length >= 2) {
            csvBenchGrpSelect.selectedIndex = 1; // Pick second option as default baseline group
        }

        csvTestGrpSelect.onchange = processAndRunCsvAnalysis;
        csvBenchGrpSelect.onchange = processAndRunCsvAnalysis;
        csvDirSelect.onchange = processAndRunCsvAnalysis;
        csvAlphaSelect.onchange = processAndRunCsvAnalysis;

        processAndRunCsvAnalysis();
    }

    function processAndRunCsvAnalysis() {
        const groupCol = colGroupSelect.value;
        const valueCol = colValSelect.value;
        const testGrpKey = csvTestGrpSelect.value;
        const benchGrpKey = csvBenchGrpSelect.value;
        const direction = csvDirSelect.value;
        const alpha = parseFloat(csvAlphaSelect.value);

        if (testGrpKey === benchGrpKey) {
            document.getElementById("csv-out-conclusion").innerHTML = "<span class='text-red-500 font-semibold'>Error: Please select two different groups to compare.</span>";
            return;
        }

        // Filter and compile target subgroups data structures vectors
        const testSampleData = globalCsvData.filter(r => r[groupCol] === testGrpKey).map(r => parseFloat(r[valueCol])).filter(v => !isNaN(v));
        const benchSampleData = globalCsvData.filter(r => r[groupCol] === benchGrpKey).map(r => parseFloat(r[valueCol])).filter(v => !isNaN(v));

        if (testSampleData.length < 2 || benchSampleData.length < 2) {
            document.getElementById("csv-out-conclusion").innerHTML = "<span class='text-amber-600 font-medium'>Insufficient numeric observations found within the selected groups.</span>";
            return;
        }

        // Compute descriptive profiling parameters
        function getSummaryStats(arr) {
            const n = arr.length;
            const mean = arr.reduce((a, b) => a + b, 0) / n;
            const variance = arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (n - 1);
            return { n, mean, sd: Math.sqrt(variance) };
        }

        const statsTest = getSummaryStats(testSampleData);
        const statsBench = getSummaryStats(benchSampleData);

        // Render Summary Descriptive Matrix Rows
        const tbody = document.getElementById("csv-table-body");
        tbody.innerHTML = `
            <tr>
                <td class="px-4 py-2 font-medium text-indigo-700">${testGrpKey} (Test)</td>
                <td class="px-4 py-2 font-mono">${statsTest.n}</td>
                <td class="px-4 py-2 font-mono">${statsTest.mean.toFixed(3)}</td>
                <td class="px-4 py-2 font-mono">${statsTest.sd.toFixed(3)}</td>
            </tr>
            <tr>
                <td class="px-4 py-2 font-medium text-slate-600">${benchGrpKey} (Bench)</td>
                <td class="px-4 py-2 font-mono">${statsBench.n}</td>
                <td class="px-4 py-2 font-mono">${statsBench.mean.toFixed(3)}</td>
                <td class="px-4 py-2 font-mono">${statsBench.sd.toFixed(3)}</td>
            </tr>
        `;

        // Compute two-sample independent z-test statistic
        const standardError = Math.sqrt((Math.pow(statsTest.sd, 2) / statsTest.n) + (Math.pow(statsBench.sd, 2) / statsBench.n));
        const zScore = standardError === 0 ? 0 : (statsTest.mean - statsBench.mean) / standardError;

        const pVal = computePValue(zScore, direction);
        const critZ = computeCriticalZ(alpha, direction);

        let isRejected = false;
        if (direction === "two-tailed") {
            if (Math.abs(zScore) >= critZ) isRejected = true;
        } else if (direction === "left-tailed") {
            if (zScore <= -critZ) isRejected = true;
        } else if (direction === "right-tailed") {
            if (zScore >= critZ) isRejected = true;
        }

        const decisionText = isRejected ? "Reject Null Hypothesis" : "Fail to Reject H₀";

        // Display results to the output fields
        document.getElementById("csv-out-z").textContent = zScore.toFixed(4);
        document.getElementById("csv-out-p").textContent = pVal.toFixed(4);
        document.getElementById("csv-out-decision").textContent = decisionText;

        const card = document.getElementById("csv-decision-card");
        if (isRejected) {
            card.className = "p-5 rounded-xl shadow-sm border bg-red-600 border-red-700 text-white flex flex-col justify-center";
        } else {
            card.className = "p-5 rounded-xl shadow-sm border bg-emerald-600 border-emerald-700 text-white flex flex-col justify-center";
        }

        // Construct contextual interpretation conclusion text summary block
        const textSummary = `An automated independent two-sample hypothesis test evaluated group [${testGrpKey}] against baseline benchmark [${benchGrpKey}] across metric target parameter [${valueCol}]. The computed analytical test statistic ($z$) is ${zScore.toFixed(4)}, yielding a localized asymptotic $p$-value estimation equal to ${pVal.toFixed(4)}. Evaluated at significance setting $\alpha = ${alpha}$, we ${isRejected ? 'conclude that the difference between means is statistically significant' : 'fail to find a statistically significant variance between the two sample sets'}. Therefore, we ${isRejected ? 'reject' : 'retain'} the null model hypothesis configuration framework.`;
        document.getElementById("csv-out-conclusion").textContent = textSummary;

        // Render distribution plot canvas visual graphics loop update
        drawNormalCurveGraphic("csv-canvas", zScore, alpha, direction, critZ);
    }

    // Initialize application default states
    buildParamSliders();
    calculateManualTest();
});