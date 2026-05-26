// ==========================================
// CARD 1: BEAM DEFLECTION ENGINE (SIA CONFIG)
// ==========================================
function calculateBeamDeflection() {
    const E = parseFloat(document.getElementById('beamMaterial').value);
    const L_ft = parseFloat(document.getElementById('spanLength').value);
    const w_lbft = parseFloat(document.getElementById('udl').value);

    if (isNaN(E) || isNaN(L_ft) || isNaN(w_lbft) || L_ft <= 0) {
        alert("Please enter valid positive values for the beam fields.");
        return;
    }

    // Convert length from feet to inches
    const L_in = L_ft * 12;
    // Convert UDL from lbs/ft to lbs/in
    const w_lbin = w_lbft / 12;

    // Idealized Moment of Inertia for a baseline structural test section (in^4)
    const I = 150.0; 

    // Statics Formulas: Max Moment = (w * L^2) / 8
    const maxMoment_lbft = (w_lbft * Math.pow(L_ft, 2)) / 8;
    
    // Max Deflection = (5 * w * L^4) / (384 * E * I)
    const maxDeflection_in = (5 * w_lbin * Math.pow(L_in, 4)) / (384 * E * I);

    document.getElementById('momentOutput').innerText = maxMoment_lbft.toLocaleString(undefined, {maximumFractionDigits: 1});
    document.getElementById('deflectionOutput').innerText = maxDeflection_in.toFixed(4);
    document.getElementById('beamResult').style.display = 'block';
}


// ==========================================
// CARD 2: CAD COMPONENT GEOMETRY (FIREFLY CONFIG)
// ==========================================
function toggleCadInputs() {
    const shape = document.getElementById('sectionShape').value;
    const label1 = document.getElementById('cadDim1Label');
    const label2 = document.getElementById('cadDim2Label');

    if (shape === 'circle') {
        label1.innerText = "Outer Diam (in):";
        label2.innerText = "Wall Thick (in):";
    } else {
        label1.innerText = "Width (in):";
        label2.innerText = "Height (in):";
    }
}

function calculateGeometricProperties() {
    const shape = document.getElementById('sectionShape').value;
    const val1 = parseFloat(document.getElementById('cadDim1').value);
    const val2 = parseFloat(document.getElementById('cadDim2').value);

    if (isNaN(val1) || isNaN(val2) || val1 <= 0 || val2 <= 0) {
        alert("Please enter valid dimensions.");
        return;
    }

    let area = 0;
    let inertia = 0;

    if (shape === 'circle') {
        const outerDiam = val1;
        const wallThick = val2;
        const innerDiam = outerDiam - (2 * wallThick);

        if (innerDiam <= 0) {
            alert("Wall thickness cannot exceed or equal the outer radius!");
            return;
        }

        // Area = pi * (D^2 - d^2) / 4
        area = (Math.PI * (Math.pow(outerDiam, 2) - Math.pow(innerDiam, 2))) / 4;
        // Inertia = pi * (D^4 - d^4) / 64
        inertia = (Math.PI * (Math.pow(outerDiam, 4) - Math.pow(innerDiam, 4))) / 64;
    } else {
        const width = val1;
        const height = val2;

        // Area = b * h
        area = width * height;
        // Inertia = (b * h^3) / 12
        inertia = (width * Math.pow(height, 3)) / 12;
    }

    document.getElementById('areaOutput').innerText = area.toFixed(3);
    document.getElementById('inertiaOutput').innerText = inertia.toFixed(2);
    document.getElementById('cadResult').style.display = 'block';
}


// ==========================================
// CARD 3: 1D ELEMENT FEA ENGINE (YORK CONFIG)
// ==========================================
function runFeaSolver() {
    const E_psi = parseFloat(document.getElementById('feaMaterial').value);
    const L = parseFloat(document.getElementById('feaLength').value);
    const A = parseFloat(document.getElementById('feaArea').value);

    if (isNaN(E_psi) || isNaN(L) || isNaN(A) || L <= 0 || A <= 0) {
        alert("Please enter valid finite element properties.");
        return;
    }

    // Element Stiffness Matrix formula for 1D axial bar component: k = (A * E) / L
    const stiffness_lbin = (A * E_psi) / L;

    document.getElementById('kOutput').innerText = stiffness_lbin.toLocaleString(undefined, {maximumFractionDigits: 0});
    document.getElementById('feaResult').style.display = 'block';
}


// ==========================================
// CARD 4: MATERIAL MARGIN EXPLORER (ORIGINAL ENGINE)
// ==========================================
const profiles = {
    york: [
        { name: "Alloy 7075-T6 (Spacecraft Struts)", Ftu: 78000 },
        { name: "Alloy 6061-T6 (Bus Panels)", Ftu: 42000 }
    ],
    firefly: [
        { name: "Titanium 6Al-4V (Engine Mounts)", Ftu: 130000 },
        { name: "Carbon Fiber Epoxy Composite", Ftu: 85000 }
    ],
    sia: [
        { name: "Structural Steel A36 (Framing)", Ftu: 58000 },
        { name: "Stainless Steel 316 (Cryo Piping)", Ftu: 75000 }
    ]
};

function updateProfile() {
    const selectedProfile = document.getElementById("profileSelect").value;
    const materialSelect = document.getElementById("materialSelect");
    
    materialSelect.innerHTML = "";

    profiles[selectedProfile].forEach(material => {
        let option = document.createElement("option");
        option.value = material.Ftu;
        option.text = `${material.name} (Ftu = ${material.Ftu.toLocaleString()} PSI)`;
        materialSelect.appendChild(option);
    });
}

function calculateMarginOfSafety() {
    const Ftu = parseFloat(document.getElementById("materialSelect").value);
    const force = parseFloat(document.getElementById("force").value);
    const area = parseFloat(document.getElementById("area").value);
    const safetyFactor = parseFloat(document.getElementById("safetyFactor").value);

    if (isNaN(force) || isNaN(area) || isNaN(safetyFactor) || area <= 0 || safetyFactor <= 0) {
        alert("Please enter valid numeric variables.");
        return;
    }

    // Stress = P / A
    const calculatedStress = force / area;
    // Allowable Stress = Ftu / FS_ultimate
    const allowableStress = Ftu / safetyFactor;
    // MS = (Allowable Stress / Calculated Stress) - 1
    const marginOfSafety = (allowableStress / calculatedStress) - 1;

    const resultDisplay = document.getElementById("resultDisplay");
    const statusHeader = document.getElementById("statusHeader");
    const stressOutput = document.getElementById("stressOutput");
    const msOutput = document.getElementById("msOutput");

    stressOutput.innerText = calculatedStress.toLocaleString(undefined, { maximumFractionDigits: 0 });
    msOutput.innerText = marginOfSafety.toFixed(2);

    if (marginOfSafety >= 0) {
        statusHeader.innerText = "STRUCTURE VALIDATED: PASS";
        statusHeader.style.color = "#22c55e"; 
        resultDisplay.style.borderColor = "#22c55e";
        msOutput.style.color = "#22c55e";
    } else {
        statusHeader.innerText = "STRUCTURAL FAILURE: MARGIN NEGATIVE";
        statusHeader.style.color = "#ef4444"; 
        resultDisplay.style.borderColor = "#ef4444";
        msOutput.style.color = "#ef4444";
    }

    resultDisplay.style.display = "block";
}

// Automatically populate original dropdown configurations when the site page loads
window.onload = function() {
    updateProfile();
};