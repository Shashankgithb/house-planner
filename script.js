// Real Construction Calculator with Scientific Formulas
const materialConstants = {
    economy: {
        cement_grade: 'M20',
        steel_grade: 'Fe415',
        brick_quality: 'Class B'
    },
    standard: {
        cement_grade: 'M25', 
        steel_grade: 'Fe500',
        brick_quality: 'Class A'
    },
    premium: {
        cement_grade: 'M30',
        steel_grade: 'Fe550',
        brick_quality: 'Premium'
    }
};

// Concrete mix ratios as per IS codes
const CONCRETE_MIX = {
    'M20': { cement: 1, sand: 1.5, aggregate: 3, water: 0.5 },
    'M25': { cement: 1, sand: 1, aggregate: 2, water: 0.45 },
    'M30': { cement: 1, sand: 0.8, aggregate: 1.5, water: 0.4 }
};
// Electrical and Plumbing configurations
const ELECTRICAL_ITEMS = {
    socket: { width: 15, height: 15, color: '#f39c12', type: 'electrical' },
    switch: { width: 12, height: 12, color: '#e74c3c', type: 'electrical' },
    light: { width: 20, height: 20, color: '#f1c40f', type: 'electrical' },
    fan: { width: 25, height: 25, color: '#3498db', type: 'electrical' }
};

const PLUMBING_ITEMS = {
    sink: { width: 30, height: 20, color: '#2980b9', type: 'plumbing' },
    toilet: { width: 25, height: 35, color: '#16a085', type: 'plumbing' },
    shower: { width: 35, height: 35, color: '#8e44ad', type: 'plumbing' },
    pipe: { width: 8, height: 8, color: '#7f8c8d', type: 'plumbing' }
};

// Material densities (kg/m³)
const DENSITY = {
    cement: 1440,
    sand: 1600,
    aggregate: 1500,
    brick: 1800,
    steel: 7850
};

// Current market prices (update these regularly)
const MATERIAL_PRICES = {
    cement: 400,        // per bag
    sand: 1200,         // per ton
    aggregate: 1000,    // per ton
    bricks: 8,          // per brick
    steel: 60,          // per kg
    paint: 300,         // per liter
    labor: 250,         // per sq ft
    finishing: 200      // per sq ft for finishing work
};

// Furniture dimensions (in pixels)
const FURNITURE_SIZES = {
    bed: { width: 80, height: 60 },
    sofa: { width: 70, height: 30 },
    table: { width: 40, height: 40 },
    kitchen: { width: 60, height: 40 }
};

// Soil types for foundation design
const SOIL_TYPES = {
    soft: { bearingCapacity: 75, name: "Soft Clay" },
    medium: { bearingCapacity: 150, name: "Medium Soil" },
    hard: { bearingCapacity: 300, name: "Hard Soil/Rock" }
};

// Foundation calculation constants
const FOUNDATION_CONSTANTS = {
    footing: {
        width: 2,    // feet
        depth: 1,    // feet
        steel_per_meter: 8 // kg per meter
    },
    column: {
        size: 1,     // feet square
        steel_per_meter: 12 // kg per meter
    },
    foundation: {
        depth: 0.5   // feet
    }
};

// Global variables
let currentTool = 'wall';
let canvas, ctx;
let isDrawing = false;
let startX, startY;
let objects = [];
let selectedObject = null;
let currentSoilType = 'medium';

// Initialize the application
window.onload = function() {
    initializeCanvas();
    setupEventListeners();
    updateObjectCount();
    createFoundationReportModal();
    createSoilTypeSelector();
};

// ==================== CONSTRUCTION CALCULATOR FUNCTIONS ====================

function calculateMaterials() {
    const area = parseFloat(document.getElementById('area').value);
    const floors = parseInt(document.getElementById('floors').value);
    const quality = document.getElementById('quality').value;
    
    if (!area || area <= 0) {
        alert('Please enter a valid area');
        return;
    }
    
    const totalArea = area * floors;
    const constants = materialConstants[quality];
    
    // Calculate foundation requirements first
    const foundationData = calculateFoundationRequirements(totalArea, quality);
    
    // Calculate superstructure materials
    const superstructureData = calculateSuperstructureMaterials(totalArea, quality);
    
    // Calculate totals
    const materials = {
        // Foundation materials
        foundation_cement: foundationData.cement,
        foundation_sand: foundationData.sand,
        foundation_aggregate: foundationData.aggregate,
        foundation_steel: foundationData.steel,
        
        // Superstructure materials
        super_cement: superstructureData.cement,
        super_sand: superstructureData.sand,
        super_bricks: superstructureData.bricks,
        super_steel: superstructureData.steel,
        super_paint: superstructureData.paint,
        
        // Totals
        total_cement: foundationData.cement + superstructureData.cement,
        total_sand: foundationData.sand + superstructureData.sand,
        total_aggregate: foundationData.aggregate,
        total_steel: foundationData.steel + superstructureData.steel,
        total_bricks: superstructureData.bricks
    };
    
    displayResults(materials, totalArea, quality, foundationData, superstructureData);
}

// Scientific foundation calculation as per IS 1904 & IS 1080
function calculateFoundationRequirements(totalArea, quality) {
    // Calculate foundation depth based on soil bearing capacity and structure load
    const soilBearingCapacity = SOIL_TYPES[currentSoilType].bearingCapacity;
    const structureLoad = calculateStructureLoad(totalArea, quality);
    
    // Foundation depth calculation (simplified Terzaghi's formula)
    const foundationDepth = calculateFoundationDepth(structureLoad, soilBearingCapacity);
    
    // Calculate foundation volume
    const foundationVolume = calculateFoundationVolume(totalArea, foundationDepth);
    
    // Calculate materials for foundation
    const mix = CONCRETE_MIX[materialConstants[quality].cement_grade];
    const totalVolume = foundationVolume;
    
    // Cement calculation (1 bag = 50 kg = 0.0347 m³)
    const cementVolume = totalVolume / (mix.cement + mix.sand + mix.aggregate);
    const cementBags = Math.ceil((cementVolume * DENSITY.cement) / 50);
    
    // Sand calculation
    const sandVolume = cementVolume * mix.sand;
    const sandWeight = Math.ceil(sandVolume * DENSITY.sand / 1000); // in tons
    
    // Aggregate calculation
    const aggregateVolume = cementVolume * mix.aggregate;
    const aggregateWeight = Math.ceil(aggregateVolume * DENSITY.aggregate / 1000); // in tons
    
    // Steel calculation for foundation (1.5% of concrete volume as per IS 456)
    const steelWeight = Math.ceil(totalVolume * 0.015 * DENSITY.steel); // kg
    
    return {
        cement: cementBags,
        sand: sandWeight,
        aggregate: aggregateWeight,
        steel: steelWeight,
        depth: foundationDepth,
        volume: foundationVolume,
        soilPressure: structureLoad / (totalArea * 0.0929) // Convert to kN/m²
    };
}

// Calculate structure load as per IS 875
function calculateStructureLoad(totalArea, quality) {
    const areaSqM = totalArea * 0.0929; // Convert sq ft to sq m
    
    // Dead load (self-weight)
    const slabThickness = 0.15; // 150mm RCC slab
    const slabLoad = areaSqM * slabThickness * 25; // 25 kN/m³ for concrete
    
    // Wall load (assuming 230mm thick walls)
    const wallLength = Math.sqrt(totalArea) * 3.28; // Approximate perimeter
    const wallHeight = 3; // 3 meters
    const wallLoad = wallLength * wallHeight * 0.23 * 20; // 20 kN/m³ for brickwork
    
    // Live load as per IS 875
    const liveLoad = areaSqM * 2; // 2 kN/m² for residential
    
    // Total load
    const totalLoad = slabLoad + wallLoad + liveLoad;
    
    // Safety factor
    const safetyFactor = quality === 'premium' ? 1.8 : quality === 'standard' ? 1.6 : 1.5;
    
    return totalLoad * safetyFactor;
}

// Calculate foundation depth using simplified Terzaghi's bearing capacity
function calculateFoundationDepth(structureLoad, soilBearingCapacity) {
    const foundationArea = structureLoad / soilBearingCapacity;
    const foundationWidth = Math.sqrt(foundationArea);
    
    // Simplified depth calculation (minimum 1.5m as per IS 1904)
    const minDepth = 1.5; // meters
    const calculatedDepth = foundationWidth * 0.3; // Empirical relation
    
    return Math.max(minDepth, Math.min(calculatedDepth, 3.0)); // Limit to 3m max
}

// Calculate foundation volume
function calculateFoundationVolume(totalArea, foundationDepth) {
    const areaSqM = totalArea * 0.0929;
    
    // Assume strip footing around perimeter + isolated footings for columns
    const perimeter = Math.sqrt(areaSqM) * 4;
    const stripFootingVolume = perimeter * 0.6 * foundationDepth; // 600mm wide strip
    
    // Column footings (assume 9 columns for a typical house)
    const columnFootingsVolume = 9 * (1.2 * 1.2 * foundationDepth); // 1.2x1.2m column footings
    
    return stripFootingVolume + columnFootingsVolume;
}

// Calculate superstructure materials as per IS codes
function calculateSuperstructureMaterials(totalArea, quality) {
    const areaSqM = totalArea * 0.0929;
    
    // Brickwork calculation (as per IS 2212)
    const wallHeight = 3; // meters
    const wallThickness = 0.23; // 230mm
    const wallLength = Math.sqrt(areaSqM) * 4 * 0.8; // 80% of perimeter for walls
    const brickVolume = wallLength * wallHeight * wallThickness;
    
    // Bricks required (standard brick: 190×90×90 mm with 10mm mortar)
    const bricksPerCum = 500; // Approximately 500 bricks per m³
    const bricksRequired = Math.ceil(brickVolume * bricksPerCum);
    
    // Mortar calculation (25-30% of brick volume)
    const mortarVolume = brickVolume * 0.3;
    const mortarMix = CONCRETE_MIX[materialConstants[quality].cement_grade];
    const cementForMortar = Math.ceil((mortarVolume * DENSITY.cement) / (mortarMix.cement + mortarMix.sand) / 50);
    const sandForMortar = Math.ceil(mortarVolume * mortarMix.sand * DENSITY.sand / 1000);
    
    // RCC slab materials (as per IS 456)
    const slabThickness = 0.15; // 150mm
    const slabVolume = areaSqM * slabThickness;
    const slabMix = CONCRETE_MIX[materialConstants[quality].cement_grade];
    
    const slabCementVolume = slabVolume / (slabMix.cement + slabMix.sand + slabMix.aggregate);
    const slabCement = Math.ceil((slabCementVolume * DENSITY.cement) / 50);
    const slabSand = Math.ceil(slabCementVolume * slabMix.sand * DENSITY.sand / 1000);
    const slabAggregate = Math.ceil(slabCementVolume * slabMix.aggregate * DENSITY.aggregate / 1000);
    
    // Steel for slab (1% of volume as per IS 456)
    const slabSteel = Math.ceil(slabVolume * 0.01 * DENSITY.steel);
    
    // Steel for beams and columns (additional 1%)
    const frameSteel = Math.ceil(areaSqM * 0.01 * DENSITY.steel);
    
    // Paint calculation (as per manufacturer specs)
    const paintArea = areaSqM * 3.5; // Walls + ceiling
    const paintLiters = Math.ceil(paintArea / 12); // 12 m² per liter
    
    return {
        cement: slabCement + cementForMortar,
        sand: slabSand + sandForMortar,
        bricks: bricksRequired,
        steel: slabSteel + frameSteel,
        paint: paintLiters,
        brickVolume: brickVolume,
        slabVolume: slabVolume
    };
}

// Calculate costs with current market prices
function calculateCosts(materials, totalArea) {
    const costs = {
        foundation_cement: materials.foundation_cement * MATERIAL_PRICES.cement,
        foundation_sand: materials.foundation_sand * MATERIAL_PRICES.sand,
        foundation_aggregate: materials.foundation_aggregate * MATERIAL_PRICES.aggregate,
        foundation_steel: materials.foundation_steel * MATERIAL_PRICES.steel,
        
        super_cement: materials.super_cement * MATERIAL_PRICES.cement,
        super_sand: materials.super_sand * MATERIAL_PRICES.sand,
        super_bricks: materials.super_bricks * MATERIAL_PRICES.bricks,
        super_steel: materials.super_steel * MATERIAL_PRICES.steel,
        super_paint: materials.super_paint * MATERIAL_PRICES.paint,
        
        labor: totalArea * MATERIAL_PRICES.labor,
        finishing: totalArea * MATERIAL_PRICES.finishing
    };
    
    // Calculate totals
    costs.total_materials = costs.foundation_cement + costs.foundation_sand + costs.foundation_aggregate + 
                           costs.foundation_steel + costs.super_cement + costs.super_sand + 
                           costs.super_bricks + costs.super_steel + costs.super_paint;
    
    costs.total_labor = costs.labor + costs.finishing;
    costs.grand_total = costs.total_materials + costs.total_labor;
    
    return costs;
}

function displayResults(materials, totalArea, quality, foundationData, superstructureData) {
    const resultsDiv = document.getElementById('results');
    const materialList = document.getElementById('material-list');
    
    // Calculate costs
    const costs = calculateCosts(materials, totalArea);
    
    materialList.innerHTML = `
        <div class="material-item">
            <strong>Total Construction Area:</strong> ${totalArea.toLocaleString()} sq. ft. (${(totalArea * 0.0929).toFixed(1)} m²)
        </div>
        <div class="material-item">
            <strong>Construction Quality:</strong> ${quality.charAt(0).toUpperCase() + quality.slice(1)}
        </div>
        <div class="material-item">
            <strong>Concrete Grade:</strong> ${materialConstants[quality].cement_grade}
        </div>
        <div class="material-item">
            <strong>Steel Grade:</strong> ${materialConstants[quality].steel_grade}
        </div>
        
        <!-- Cost Summary -->
        <div style="margin: 1rem 0; padding: 1rem; background: #4CAF50; color: white; border-radius: 6px;">
            <h4 style="margin-bottom: 0.5rem;">💰 Total Estimated Cost: ₹${costs.grand_total.toLocaleString()}</h4>
            <div style="font-size: 0.9em;">
                <div>Materials: ₹${costs.total_materials.toLocaleString()}</div>
                <div>Labor & Finishing: ₹${costs.total_labor.toLocaleString()}</div>
            </div>
        </div>
        
        <div style="margin: 1rem 0; padding: 1rem; background: #fff3e0; border-radius: 6px;">
            <h4 style="color: #2c3e50; margin-bottom: 0.5rem;">🏗️ Foundation Design (as per IS 1904):</h4>
            <div class="material-item">
                <strong>Recommended Depth:</strong> ${foundationData.depth.toFixed(2)} meters
            </div>
            <div class="material-item">
                <strong>Soil Pressure:</strong> ${foundationData.soilPressure.toFixed(1)} kN/m²
            </div>
            <div class="material-item">
                <strong>Foundation Cement:</strong> ${materials.foundation_cement.toLocaleString()} bags (₹${costs.foundation_cement.toLocaleString()})
            </div>
            <div class="material-item">
                <strong>Foundation Sand:</strong> ${materials.foundation_sand.toLocaleString()} tons (₹${costs.foundation_sand.toLocaleString()})
            </div>
            <div class="material-item">
                <strong>Foundation Aggregate:</strong> ${materials.foundation_aggregate.toLocaleString()} tons (₹${costs.foundation_aggregate.toLocaleString()})
            </div>
            <div class="material-item">
                <strong>Foundation Steel:</strong> ${materials.foundation_steel.toLocaleString()} kg (₹${costs.foundation_steel.toLocaleString()})
            </div>
        </div>
        
        <div style="margin: 1rem 0; padding: 1rem; background: #e8f4fd; border-radius: 6px;">
            <h4 style="color: #2c3e50; margin-bottom: 0.5rem;">🏠 Superstructure Materials (as per IS codes):</h4>
            <div class="material-item">
                <strong>Cement:</strong> ${materials.super_cement.toLocaleString()} bags (₹${costs.super_cement.toLocaleString()})
            </div>
            <div class="material-item">
                <strong>Sand:</strong> ${materials.super_sand.toLocaleString()} tons (₹${costs.super_sand.toLocaleString()})
            </div>
            <div class="material-item">
                <strong>Bricks:</strong> ${materials.super_bricks.toLocaleString()} bricks (₹${costs.super_bricks.toLocaleString()})
            </div>
            <div class="material-item">
                <strong>Steel:</strong> ${materials.super_steel.toLocaleString()} kg (₹${costs.super_steel.toLocaleString()})
            </div>
            <div class="material-item">
                <strong>Paint:</strong> ${materials.super_paint.toLocaleString()} liters (₹${costs.super_paint.toLocaleString()})
            </div>
        </div>
        
        <div style="margin: 1rem 0; padding: 1rem; background: #f0f8ff; border-radius: 6px;">
            <h4 style="color: #2c3e50; margin-bottom: 0.5rem;">👷 Labor & Services:</h4>
            <div class="material-item">
                <strong>Construction Labor:</strong> ₹${costs.labor.toLocaleString()}
            </div>
            <div class="material-item">
                <strong>Finishing Work:</strong> ₹${costs.finishing.toLocaleString()}
            </div>
        </div>
        
        <div style="margin: 1rem 0; padding: 1rem; background: #fff0f0; border-radius: 6px;">
            <h4 style="color: #2c3e50; margin-bottom: 0.5rem;">💡 Engineering Notes:</h4>
            <div style="font-size: 0.9em; color: #666;">
                <p>• Foundation depth calculated based on soil bearing capacity of ${SOIL_TYPES[currentSoilType].bearingCapacity} kN/m²</p>
                <p>• Concrete mix design as per IS 456-2000</p>
                <p>• Load calculations as per IS 875 (Part 1 & 2)</p>
                <p>• Brickwork as per IS 2212-1991</p>
                <p>• Prices are estimates - actual costs may vary based on location and market conditions</p>
            </div>
        </div>
        
        <button onclick="generatePDFReport()" style="background: #e74c3c; color: white; padding: 12px 20px; border: none; border-radius: 6px; cursor: pointer; width: 100%; font-size: 1.1em;">
            📄 Generate Detailed PDF Report
        </button>
    `;
    
    resultsDiv.style.display = 'block';
    resultsDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function generatePDFReport() {
    alert('PDF report generation would be implemented here! For now, you can print this page using Ctrl+P');
    // In a real implementation, you would use a library like jsPDF
    window.print();
}
// Electrical Drawing Functions
function drawElectricalPreview(x, y, type) {
    const item = ELECTRICAL_ITEMS[type];
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - item.width/2, y - item.height/2, item.width, item.height);
    
    // Add electrical symbol
    ctx.fillStyle = item.color;
    if (type === 'socket') {
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
    } else if (type === 'switch') {
        ctx.fillRect(x - 3, y - 6, 6, 12);
    } else if (type === 'light') {
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();
    } else if (type === 'fan') {
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.stroke();
        // Fan blades
        for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI) / 2;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(angle) * 8, y + Math.sin(angle) * 8);
            ctx.stroke();
        }
    }
}

function drawPlumbingPreview(x, y, type) {
    const item = PLUMBING_ITEMS[type];
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 2;
    
    if (type === 'pipe') {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.stroke();
    } else {
        ctx.strokeRect(x - item.width/2, y - item.height/2, item.width, item.height);
        
        if (type === 'sink') {
            // Sink bowl
            ctx.beginPath();
            ctx.arc(x, y + 2, 6, 0, Math.PI * 2);
            ctx.stroke();
        } else if (type === 'toilet') {
            // Toilet seat
            ctx.beginPath();
            ctx.ellipse(x, y - 5, 8, 4, 0, 0, Math.PI * 2);
            ctx.stroke();
        } else if (type === 'shower') {
            // Shower head
            ctx.beginPath();
            ctx.arc(x, y - 10, 5, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
}
function draw(e) {
    if (!isDrawing) return;
    
    const rect = canvas.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;
    
    redrawCanvas();
    
    // Draw preview
    ctx.strokeStyle = '#3498db';
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);
    
    if (currentTool === 'wall') {
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(currentX, currentY);
        ctx.stroke();
    } else if (currentTool === 'door') {
        drawDoorPreview(currentX, currentY);
    } else if (currentTool === 'window') {
        drawWindowPreview(currentX, currentY);
    } else if (currentTool === 'footing') {
        drawFootingPreview(startX, startY, currentX, currentY);
    } else if (currentTool === 'column') {
        drawColumnPreview(currentX, currentY);
    } else if (currentTool === 'foundation') {
        drawFoundationPreview(startX, startY, currentX, currentY);
    } else if (currentTool === 'bed') {
        drawBedPreview(currentX, currentY);
    } else if (currentTool === 'sofa') {
        drawSofaPreview(currentX, currentY);
    } else if (currentTool === 'table') {
        drawTablePreview(currentX, currentY);
    } else if (currentTool === 'kitchen') {
        drawKitchenPreview(currentX, currentY);
    }
    // ⭐ ELECTRICAL & PLUMBING TOOLS:
    else if (Object.keys(ELECTRICAL_ITEMS).includes(currentTool)) {
        drawElectricalPreview(currentX, currentY, currentTool);
    } else if (Object.keys(PLUMBING_ITEMS).includes(currentTool)) {
        drawPlumbingPreview(currentX, currentY, currentTool);
    }
    
    ctx.setLineDash([]);
}

// ==================== DESIGN STUDIO FUNCTIONS ====================

function createSoilTypeSelector() {
    const designerSection = document.getElementById('designer');
    const soilSelector = document.createElement('div');
    soilSelector.className = 'soil-selector';
    soilSelector.innerHTML = `
        <div style="margin: 10px 0; padding: 10px; background: #f8f9fa; border-radius: 6px;">
            <label style="font-weight: bold;">Soil Type: </label>
            <select id="soilType" onchange="changeSoilType(this.value)">
                <option value="soft">Soft Clay (75 kN/m²)</option>
                <option value="medium" selected>Medium Soil (150 kN/m²)</option>
                <option value="hard">Hard Soil/Rock (300 kN/m²)</option>
            </select>
        </div>
    `;
    designerSection.insertBefore(soilSelector, designerSection.querySelector('.toolbar'));
}

function changeSoilType(type) {
    currentSoilType = type;
    document.getElementById('soilTypeDisplay').textContent = SOIL_TYPES[type].name;
    // Recalculate if we have existing design
    if (objects.length > 0) {
        calculateTotalArea();
    }
}

function initializeCanvas() {
    canvas = document.getElementById('designCanvas');
    ctx = canvas.getContext('2d');
    drawGrid();
}

function setupEventListeners() {
    // Canvas events
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);
    
    // Keyboard events
    document.addEventListener('keydown', handleKeyPress);
}

function handleKeyPress(e) {
    if (e.key === 'Delete' && selectedObject) {
        deleteSelectedObject();
    }
}

function setTool(tool) {
    currentTool = tool;
    document.getElementById('currentTool').textContent = tool.charAt(0).toUpperCase() + tool.slice(1);
    
    // Update active tool button
    document.querySelectorAll('.tool-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tool="${tool}"]`).classList.add('active');
    
    // Change cursor
    canvas.style.cursor = tool === 'select' ? 'pointer' : 'crosshair';
}

function drawGrid() {
    const gridSize = 20;
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    
    for (let x = 0; x <= canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    for (let y = 0; y <= canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

function startDrawing(e) {
    if (currentTool === 'select') {
        handleSelection(e);
        return;
    }
    
    isDrawing = true;
    const rect = canvas.getBoundingClientRect();
    startX = e.clientX - rect.left;
    startY = e.clientY - rect.top;
}
function drawElectricalObject(obj) {
    const item = ELECTRICAL_ITEMS[obj.type];
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(obj.x, obj.y, item.width, item.height);
    
    ctx.fillStyle = item.color;
    if (obj.type === 'socket') {
        ctx.beginPath();
        ctx.arc(obj.x + item.width/2, obj.y + item.height/2, 5, 0, Math.PI * 2);
        ctx.fill();
    } else if (obj.type === 'switch') {
        ctx.fillRect(obj.x + item.width/2 - 3, obj.y + item.height/2 - 6, 6, 12);
    } else if (obj.type === 'light') {
        ctx.beginPath();
        ctx.arc(obj.x + item.width/2, obj.y + item.height/2, 8, 0, Math.PI * 2);
        ctx.fill();
    } else if (obj.type === 'fan') {
        ctx.beginPath();
        ctx.arc(obj.x + item.width/2, obj.y + item.height/2, 10, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI) / 2;
            ctx.beginPath();
            ctx.moveTo(obj.x + item.width/2, obj.y + item.height/2);
            ctx.lineTo(obj.x + item.width/2 + Math.cos(angle) * 8, obj.y + item.height/2 + Math.sin(angle) * 8);
            ctx.stroke();
        }
    }
}

function drawPlumbingObject(obj) {
    const item = PLUMBING_ITEMS[obj.type];
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 2;
    
    if (obj.type === 'pipe') {
        ctx.beginPath();
        ctx.arc(obj.x, obj.y, 4, 0, Math.PI * 2);
        ctx.stroke();
    } else {
        ctx.strokeRect(obj.x, obj.y, item.width, item.height);
        
        if (obj.type === 'sink') {
            ctx.beginPath();
            ctx.arc(obj.x + item.width/2, obj.y + item.height/2 + 2, 6, 0, Math.PI * 2);
            ctx.stroke();
        } else if (obj.type === 'toilet') {
            ctx.beginPath();
            ctx.ellipse(obj.x + item.width/2, obj.y + item.height/2 - 5, 8, 4, 0, 0, Math.PI * 2);
            ctx.stroke();
        } else if (obj.type === 'shower') {
            ctx.beginPath();
            ctx.arc(obj.x + item.width/2, obj.y + item.height/2 - 10, 5, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
}

function draw(e) {
    if (!isDrawing) return;
    
    const rect = canvas.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;
    
    redrawCanvas();
    
    // Draw preview
    ctx.strokeStyle = '#3498db';
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);
    
    if (currentTool === 'wall') {
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(currentX, currentY);
        ctx.stroke();
    } else if (currentTool === 'door') {
        drawDoorPreview(currentX, currentY);
    } else if (currentTool === 'window') {
        drawWindowPreview(currentX, currentY);
    } else if (currentTool === 'footing') {
        drawFootingPreview(startX, startY, currentX, currentY);
    } else if (currentTool === 'column') {
        drawColumnPreview(currentX, currentY);
    } else if (currentTool === 'foundation') {
        drawFoundationPreview(startX, startY, currentX, currentY);
    } else if (currentTool === 'bed') {
        drawBedPreview(currentX, currentY);
    } else if (currentTool === 'sofa') {
        drawSofaPreview(currentX, currentY);
    } else if (currentTool === 'table') {
        drawTablePreview(currentX, currentY);
    } else if (currentTool === 'kitchen') {
        drawKitchenPreview(currentX, currentY);
    }
    
    ctx.setLineDash([]);
}

function stopDrawing(e) {
    if (!isDrawing || currentTool === 'select') return;
    
    const rect = canvas.getBoundingClientRect();
    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;
    
    saveObject(startX, startY, endX, endY);
    isDrawing = false;
    updateObjectCount();
    calculateTotalArea();
}

function handleSelection(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    selectedObject = getObjectAt(x, y);
    redrawCanvas();
}
// UPDATE message creation in script.js
function createMessageElement(message, role) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message message-${role}`;
  
  const contentDiv = document.createElement('div');
  contentDiv.className = 'message-content';
  contentDiv.textContent = message;
  
  const metaDiv = document.createElement('div');
  metaDiv.className = 'message-meta';
  metaDiv.innerHTML = `
    <span class="timestamp">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
    ${role === 'user' ? '<span class="status">✓</span>' : ''}
  `;
  
  messageDiv.appendChild(contentDiv);
  messageDiv.appendChild(metaDiv);
  return messageDiv;
}

// UPDATE input section in script.js
function updateInputSection() {
  const inputSection = document.querySelector('.input-section') || createInputSection();
  // Replace with enhanced input HTML structure
}

function saveObject(startX, startY, endX, endY) {
    const object = {
        type: currentTool,
        x1: startX,
        y1: startY,
        x2: endX,
        y2: endY,
        id: Date.now()
    };
    function saveObject(startX, startY, endX, endY) {
    const object = {
        type: currentTool,
        x1: startX,
        y1: startY,
        x2: endX,
        y2: endY,
        id: Date.now()
    };
    
    switch(currentTool) {
        case 'door':
            // ... existing door code
            break;
            
        case 'window':
            // ... existing window code
            break;
            
        case 'column':
            // ... existing column code
            break;
            
        case 'bed':
        case 'sofa':
        case 'table':
        case 'kitchen':
            // ... existing furniture code
            break;
            
        // ⭐ ADD ELECTRICAL & PLUMBING:
        case 'socket':
        case 'switch':
        case 'light':
        case 'fan':
            const electricalItem = ELECTRICAL_ITEMS[currentTool];
            object.x = endX - electricalItem.width/2;
            object.y = endY - electricalItem.height/2;
            object.width = electricalItem.width;
            object.height = electricalItem.height;
            break;
            
        case 'sink':
        case 'toilet':
        case 'shower':
        case 'pipe':
            const plumbingItem = PLUMBING_ITEMS[currentTool];
            object.x = endX - plumbingItem.width/2;
            object.y = endY - plumbingItem.height/2;
            object.width = plumbingItem.width;
            object.height = plumbingItem.height;
            break;
    }
    
    objects.push(object);
}
    
    // Set specific properties for different object types
    switch(currentTool) {
        case 'door':
            object.width = 40;
            object.height = 20;
            object.x = endX - 20;
            object.y = endY - 10;
            break;
        case 'window':
            object.width = 60;
            object.height = 10;
            object.x = endX - 30;
            object.y = endY - 5;
            break;
        case 'column':
            object.size = 20;
            object.x = endX - 10;
            object.y = endY - 10;
            break;
        case 'bed':
        case 'sofa':
        case 'table':
        case 'kitchen':
            const size = FURNITURE_SIZES[currentTool];
            object.x = endX - size.width/2;
            object.y = endY - size.height/2;
            object.width = size.width;
            object.height = size.height;
            break;
    }
    
    objects.push(object);
}

// Foundation Drawing Functions
function drawFootingPreview(startX, startY, endX, endY) {
    ctx.strokeStyle = '#e67e22';
    ctx.lineWidth = 6; // Thicker for footings
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    
    // Add dimension indicators
    const length = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
    const scale = length / 100; // Approximate scale
    const footingWidth = 20 * scale; // Proportional width
    
    const angle = Math.atan2(endY - startY, endX - startX);
    const dx = Math.sin(angle) * footingWidth;
    const dy = -Math.cos(angle) * footingWidth;
    
    ctx.beginPath();
    ctx.moveTo(startX + dx, startY + dy);
    ctx.lineTo(endX + dx, endY + dy);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(startX - dx, startY - dy);
    ctx.lineTo(endX - dx, endY - dy);
    ctx.stroke();
}

function drawColumnPreview(x, y) {
    ctx.strokeStyle = '#8e44ad';
    ctx.lineWidth = 3;
    const size = 20;
    ctx.strokeRect(x - size/2, y - size/2, size, size);
    
    // Reinforcement pattern
    ctx.beginPath();
    ctx.moveTo(x - size/2, y - size/2);
    ctx.lineTo(x + size/2, y + size/2);
    ctx.moveTo(x + size/2, y - size/2);
    ctx.lineTo(x - size/2, y + size/2);
    ctx.stroke();
    
    // Column dimensions
    ctx.fillStyle = '#8e44ad';
    ctx.font = '10px Arial';
    ctx.fillText('230×230', x - 15, y - 10);
}

function drawFoundationPreview(startX, startY, endX, endY) {
    ctx.strokeStyle = '#d35400';
    ctx.lineWidth = 2;
    ctx.strokeRect(startX, startY, endX - startX, endY - startY);
    
    ctx.fillStyle = 'rgba(211, 84, 0, 0.1)';
    ctx.fillRect(startX, startY, endX - startX, endY - startY);
    
    // Add depth indicator
    ctx.fillStyle = '#d35400';
    ctx.font = '10px Arial';
    const width = Math.abs(endX - startX);
    const depth = calculateFoundationDepthFromArea(width * Math.abs(endY - startY));
    ctx.fillText(`Depth: ${depth.toFixed(2)}m`, startX + 5, startY + 15);
}

function calculateFoundationDepthFromArea(areaPixels) {
    // Convert pixel area to approximate real area
    const areaSqM = (areaPixels / 400) * 100; // Rough conversion
    const structureLoad = areaSqM * 10; // Approximate load
    const soilCapacity = SOIL_TYPES[currentSoilType].bearingCapacity;
    
    const foundationArea = structureLoad / soilCapacity;
    const foundationWidth = Math.sqrt(foundationArea);
    const calculatedDepth = foundationWidth * 0.3;
    
    return Math.max(1.0, Math.min(calculatedDepth, 3.0));
}

// Furniture Drawing Functions
function drawBedPreview(x, y) {
    const size = FURNITURE_SIZES.bed;
    ctx.strokeStyle = '#9b59b6';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - size.width/2, y - size.height/2, size.width, size.height);
    ctx.fillStyle = 'rgba(155, 89, 182, 0.1)';
    ctx.fillRect(x - size.width/2, y - size.height/2, size.width, size.height);
    
    // Draw pillows
    ctx.fillStyle = '#8e44ad';
    ctx.fillRect(x - size.width/2 + 5, y - size.height/2 + 5, 15, 10);
    ctx.fillRect(x + size.width/2 - 20, y - size.height/2 + 5, 15, 10);
}

function drawSofaPreview(x, y) {
    const size = FURNITURE_SIZES.sofa;
    ctx.strokeStyle = '#e67e22';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - size.width/2, y - size.height/2, size.width, size.height);
    ctx.fillStyle = 'rgba(230, 126, 34, 0.1)';
    ctx.fillRect(x - size.width/2, y - size.height/2, size.width, size.height);
    
    // Draw sofa back
    ctx.fillStyle = '#d35400';
    ctx.fillRect(x - size.width/2, y - size.height/2, size.width, 8);
}

function drawTablePreview(x, y) {
    const size = FURNITURE_SIZES.table;
    ctx.strokeStyle = '#795548';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - size.width/2, y - size.height/2, size.width, size.height);
    ctx.fillStyle = 'rgba(121, 85, 72, 0.1)';
    ctx.fillRect(x - size.width/2, y - size.height/2, size.width, size.height);
    
    // Draw table legs
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(x - size.width/2 + 5, y - size.height/2 + 5, 4, 4);
    ctx.fillRect(x + size.width/2 - 9, y - size.height/2 + 5, 4, 4);
    ctx.fillRect(x - size.width/2 + 5, y + size.height/2 - 9, 4, 4);
    ctx.fillRect(x + size.width/2 - 9, y + size.height/2 - 9, 4, 4);
}

function drawKitchenPreview(x, y) {
    const size = FURNITURE_SIZES.kitchen;
    ctx.strokeStyle = '#7f8c8d';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - size.width/2, y - size.height/2, size.width, size.height);
    ctx.fillStyle = 'rgba(127, 140, 141, 0.1)';
    ctx.fillRect(x - size.width/2, y - size.height/2, size.width, size.height);
    
    // Draw countertop
    ctx.fillStyle = '#95a5a6';
    ctx.fillRect(x - size.width/2, y - size.height/2, size.width, 6);
    
    // Draw sink
    ctx.strokeStyle = '#34495e';
    ctx.beginPath();
    ctx.arc(x, y + 5, 8, 0, Math.PI * 2);
    ctx.stroke();
}

function drawDoorPreview(x, y) {
    const width = 40;
    const height = 20;
    ctx.strokeRect(x - width/2, y - height/2, width, height);
    ctx.beginPath();
    ctx.arc(x - width/2, y - height/2, height, 0, Math.PI/2);
    ctx.stroke();
}

function drawWindowPreview(x, y) {
    const width = 60;
    const height = 10;
    ctx.strokeRect(x - width/2, y - height/2, width, height);
    ctx.beginPath();
    ctx.moveTo(x - width/3, y - height/2);
    ctx.lineTo(x - width/3, y + height/2);
    ctx.moveTo(x + width/3, y - height/2);
    ctx.lineTo(x + width/3, y + height/2);
    ctx.stroke();
}

function redrawCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();
    
    objects.forEach(obj => {
        drawObject(obj);
    });
    
    if (selectedObject) {
        drawSelectionHighlight(selectedObject);
    }
}

function drawObject(obj) {
    ctx.strokeStyle = getObjectColor(obj.type);
    ctx.lineWidth = getObjectLineWidth(obj.type);
    ctx.setLineDash([]);
    function drawObject(obj) {
    ctx.strokeStyle = getObjectColor(obj.type);
    ctx.lineWidth = getObjectLineWidth(obj.type);
    ctx.setLineDash([]);
    
    switch (obj.type) {
        case 'wall':
            // ... existing wall code
            break;
            
        case 'door':
            // ... existing door code
            break;
            
        case 'window':
            // ... existing window code
            break;
            
        // ... other existing cases
        
        // ⭐ ADD THESE NEW CASES FOR ELECTRICAL & PLUMBING:
        case 'socket':
        case 'switch':
        case 'light':
        case 'fan':
            drawElectricalObject(obj);
            break;
            
        case 'sink':
        case 'toilet':
        case 'shower':
        case 'pipe':
            drawPlumbingObject(obj);
            break;
            
        // ... rest of existing cases
    }
}
    
    switch (obj.type) {
        case 'wall':
            ctx.beginPath();
            ctx.moveTo(obj.x1, obj.y1);
            ctx.lineTo(obj.x2, obj.y2);
            ctx.stroke();
            break;
            
        case 'door':
            ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);
            ctx.beginPath();
            ctx.arc(obj.x, obj.y, obj.height, 0, Math.PI/2);
            ctx.stroke();
            break;
            
        case 'window':
            ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);
            ctx.beginPath();
            ctx.moveTo(obj.x + obj.width/3, obj.y);
            ctx.lineTo(obj.x + obj.width/3, obj.y + obj.height);
            ctx.moveTo(obj.x + 2*obj.width/3, obj.y);
            ctx.lineTo(obj.x + 2*obj.width/3, obj.y + obj.height);
            ctx.stroke();
            break;
            
        case 'footing':
            ctx.beginPath();
            ctx.moveTo(obj.x1, obj.y1);
            ctx.lineTo(obj.x2, obj.y2);
            ctx.stroke();
            
            const length = Math.sqrt(Math.pow(obj.x2 - obj.x1, 2) + Math.pow(obj.y2 - obj.y1, 2));
            const scale = length / 100;
            const footingWidth = 20 * scale;
            
            const angle = Math.atan2(obj.y2 - obj.y1, obj.x2 - obj.x1);
            const dx = Math.sin(angle) * footingWidth;
            const dy = -Math.cos(angle) * footingWidth;
            
            ctx.beginPath();
            ctx.moveTo(obj.x1 + dx, obj.y1 + dy);
            ctx.lineTo(obj.x2 + dx, obj.y2 + dy);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(obj.x1 - dx, obj.y1 - dy);
            ctx.lineTo(obj.x2 - dx, obj.y2 - dy);
            ctx.stroke();
            break;
            
        case 'column':
            const size = obj.size || 20;
            ctx.strokeRect(obj.x, obj.y, size, size);
            ctx.beginPath();
            ctx.moveTo(obj.x, obj.y);
            ctx.lineTo(obj.x + size, obj.y + size);
            ctx.moveTo(obj.x + size, obj.y);
            ctx.lineTo(obj.x, obj.y + size);
            ctx.stroke();
            break;
            
        case 'foundation':
            ctx.strokeRect(obj.x1, obj.y1, obj.x2 - obj.x1, obj.y2 - obj.y1);
            ctx.fillStyle = 'rgba(211, 84, 0, 0.1)';
            ctx.fillRect(obj.x1, obj.y1, obj.x2 - obj.x1, obj.y2 - obj.y1);
            
            // Show depth
            const area = Math.abs(obj.x2 - obj.x1) * Math.abs(obj.y2 - obj.y1);
            const depth = calculateFoundationDepthFromArea(area);
            ctx.fillStyle = '#d35400';
            ctx.font = '10px Arial';
            ctx.fillText(`${depth.toFixed(1)}m`, obj.x1 + 5, obj.y1 + 15);
            break;
            
        case 'bed':
        case 'sofa':
        case 'table':
        case 'kitchen':
            ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);
            ctx.fillStyle = getFurnitureFillColor(obj.type);
            ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
            drawFurnitureDetails(obj.type, obj.x, obj.y, obj.width, obj.height);
            break;
    }
}

function getFurnitureFillColor(type) {
    const colors = {
        bed: 'rgba(155, 89, 182, 0.1)',
        sofa: 'rgba(230, 126, 34, 0.1)',
        table: 'rgba(121, 85, 72, 0.1)',
        kitchen: 'rgba(127, 140, 141, 0.1)'
    };
    return colors[type] || 'rgba(0, 0, 0, 0.1)';
}

function drawFurnitureDetails(type, x, y, width, height) {
    ctx.fillStyle = getObjectColor(type);
    switch(type) {
        case 'bed':
            // Draw pillows
            ctx.fillRect(x + 5, y + 5, 15, 10);
            ctx.fillRect(x + width - 20, y + 5, 15, 10);
            break;
        case 'sofa':
            // Draw sofa back
            ctx.fillRect(x, y, width, 8);
            break;
        case 'table':
            // Draw table legs
            ctx.fillRect(x + 5, y + 5, 4, 4);
            ctx.fillRect(x + width - 9, y + 5, 4, 4);
            ctx.fillRect(x + 5, y + height - 9, 4, 4);
            ctx.fillRect(x + width - 9, y + height - 9, 4, 4);
            break;
        case 'kitchen':
            // Draw counter and sink
            ctx.fillRect(x, y, width, 6);
            ctx.strokeStyle = '#34495e';
            ctx.beginPath();
            ctx.arc(x + width/2, y + height/2, 8, 0, Math.PI * 2);
            ctx.stroke();
            break;
    }
    function getObjectColor(type) {
    const colors = {
        wall: '#2c3e50',
        door: '#27ae60',
        window: '#3498db',
        footing: '#e67e22',
        column: '#8e44ad',
        foundation: '#d35400',
        bed: '#9b59b6',
        sofa: '#e67e22',
        table: '#795548',
        kitchen: '#7f8c8d',
        // ⭐ ADD ELECTRICAL & PLUMBING COLORS:
        socket: '#f39c12',
        switch: '#e74c3c',
        light: '#f1c40f',
        fan: '#3498db',
        sink: '#2980b9',
        toilet: '#16a085',
        shower: '#8e44ad',
        pipe: '#7f8c8d'
    };
    return colors[type] || '#000';
}
}

function getObjectColor(type) {
    const colors = {
        wall: '#2c3e50',
        door: '#27ae60',
        window: '#3498db',
        footing: '#e67e22',
        column: '#8e44ad',
        foundation: '#d35400',
        bed: '#9b59b6',
        sofa: '#e67e22',
        table: '#795548',
        kitchen: '#7f8c8d'
    };
    return colors[type] || '#000';
}

function getObjectLineWidth(type) {
    const widths = {
        wall: 4,
        footing: 6,
        column: 3,
        foundation: 2,
        door: 2,
        window: 2,
        bed: 2,
        sofa: 2,
        table: 2,
        kitchen: 2
    };
    return widths[type] || 2;
}
function getObjectLineWidth(type) {
    const widths = {
        wall: 4,
        footing: 6,
        column: 3,
        foundation: 2,
        door: 2,
        window: 2,
        bed: 2,
        sofa: 2,
        table: 2,
        kitchen: 2,
        // ⭐ ADD ELECTRICAL & PLUMBING WIDTHS:
        socket: 2,
        switch: 2,
        light: 2,
        fan: 2,
        sink: 2,
        toilet: 2,
        shower: 2,
        pipe: 2
    };
    return widths[type] || 2;
}

function drawSelectionHighlight(obj) {
    ctx.strokeStyle = '#e74c3c';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    
    if (obj.type === 'wall' || obj.type === 'footing') {
        ctx.beginPath();
        ctx.moveTo(obj.x1, obj.y1);
        ctx.lineTo(obj.x2, obj.y2);
        ctx.stroke();
    } else if (obj.type === 'column') {
        const size = obj.size || 20;
        const padding = 5;
        ctx.strokeRect(obj.x - padding, obj.y - padding, size + 2*padding, size + 2*padding);
    } else if (obj.type === 'foundation') {
        const padding = 5;
        ctx.strokeRect(obj.x1 - padding, obj.y1 - padding, (obj.x2 - obj.x1) + 2*padding, (obj.y2 - obj.y1) + 2*padding);
    } else {
        const padding = 3;
        ctx.strokeRect(
            obj.x - padding, 
            obj.y - padding, 
            (obj.width || Math.abs(obj.x2 - obj.x1)) + 2*padding, 
            (obj.height || Math.abs(obj.y2 - obj.y1)) + 2*padding
        );
    }
    
    ctx.setLineDash([]);
}

function getObjectAt(x, y) {
    for (let i = objects.length - 1; i >= 0; i--) {
        const obj = objects[i];
        
        if (obj.type === 'wall' || obj.type === 'footing') {
            if (isPointNearLine(x, y, obj.x1, obj.y1, obj.x2, obj.y2, 8)) {
                return obj;
            }
        } else if (obj.type === 'column') {
            const size = obj.size || 20;
            const left = obj.x;
            const right = obj.x + size;
            const top = obj.y;
            const bottom = obj.y + size;
            
            if (x >= left && x <= right && y >= top && y <= bottom) {
                return obj;
            }
        } else if (obj.type === 'foundation') {
            const left = Math.min(obj.x1, obj.x2);
            const right = Math.max(obj.x1, obj.x2);
            const top = Math.min(obj.y1, obj.y2);
            const bottom = Math.max(obj.y1, obj.y2);
            
            if (x >= left && x <= right && y >= top && y <= bottom) {
                return obj;
            }
        } else {
            const left = obj.x;
            const right = obj.x + (obj.width || Math.abs(obj.x2 - obj.x1));
            const top = obj.y;
            const bottom = obj.y + (obj.height || Math.abs(obj.y2 - obj.y1));
            
            if (x >= left && x <= right && y >= top && y <= bottom) {
                return obj;
            }
        }
    }
    return null;
}

function isPointNearLine(px, py, x1, y1, x2, y2, tolerance) {
    const A = px - x1;
    const B = py - y1;
    const C = x2 - x1;
    const D = y2 - y1;

    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;
    
    if (lenSq !== 0) param = dot / lenSq;

    let xx, yy;

    if (param < 0) {
        xx = x1;
        yy = y1;
    } else if (param > 1) {
        xx = x2;
        yy = y2;
    } else {
        xx = x1 + param * C;
        yy = y1 + param * D;
    }

    const dx = px - xx;
    const dy = py - yy;
    return Math.sqrt(dx * dx + dy * dy) <= tolerance;
}

function deleteSelectedObject() {
    if (selectedObject) {
        objects = objects.filter(obj => obj.id !== selectedObject.id);
        selectedObject = null;
        redrawCanvas();
        updateObjectCount();
        calculateTotalArea();
    }
}

function updateObjectCount() {
    document.getElementById('objectCount').textContent = objects.length;
}

// ==================== ROOM DETECTION AND AREA CALCULATION ====================

// Advanced room detection and area calculation
function detectRooms() {
    const walls = objects.filter(obj => obj.type === 'wall');
    const rooms = [];
    
    // Simple room detection based on enclosed wall rectangles
    const wallGroups = groupConnectedWalls(walls);
    
    wallGroups.forEach(group => {
        if (group.length >= 3) { // Minimum 3 walls for a room
            const roomArea = calculateRoomArea(group);
            if (roomArea > 0) {
                rooms.push({
                    walls: group,
                    area: roomArea,
                    perimeter: calculatePerimeter(group)
                });
            }
        }
    });
    
    return rooms;
}

function groupConnectedWalls(walls) {
    const groups = [];
    const usedWalls = new Set();
    
    walls.forEach(wall => {
        if (!usedWalls.has(wall.id)) {
            const group = [wall];
            usedWalls.add(wall.id);
            
            let foundNew = true;
            while (foundNew) {
                foundNew = false;
                walls.forEach(otherWall => {
                    if (!usedWalls.has(otherWall.id) && areWallsConnected(wall, otherWall)) {
                        group.push(otherWall);
                        usedWalls.add(otherWall.id);
                        foundNew = true;
                    }
                });
            }
            
            if (group.length >= 2) {
                groups.push(group);
            }
        }
    });
    
    return groups;
}

function areWallsConnected(wall1, wall2) {
    // Check if walls share endpoints (simplified connection detection)
    const tolerance = 5;
    return (distance(wall1.x1, wall1.y1, wall2.x1, wall2.y2) < tolerance ||
            distance(wall1.x1, wall1.y1, wall2.x2, wall2.y2) < tolerance ||
            distance(wall1.x2, wall1.y2, wall2.x1, wall2.y1) < tolerance ||
            distance(wall1.x2, wall1.y2, wall2.x2, wall2.y2) < tolerance);
}

function distance(x1, y1, x2, y2) {
    return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
}

function calculateRoomArea(walls) {
    // Simplified area calculation using bounding box
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    
    walls.forEach(wall => {
        minX = Math.min(minX, wall.x1, wall.x2);
        minY = Math.min(minY, wall.y1, wall.y2);
        maxX = Math.max(maxX, wall.x1, wall.x2);
        maxY = Math.max(maxY, wall.y1, wall.y2);
    });
    
    const width = maxX - minX;
    const height = maxY - minY;
    
    // Convert pixels to square meters (approximate conversion)
    const areaSqM = (width * height) / 400; // 400 pixels ≈ 1 square meter
    return areaSqM > 0 ? areaSqM : 0;
}

function calculatePerimeter(walls) {
    return walls.reduce((total, wall) => {
        return total + Math.sqrt(Math.pow(wall.x2 - wall.x1, 2) + Math.pow(wall.y2 - wall.y1, 2));
    }, 0);
}

function calculateTotalArea() {
    const rooms = detectRooms();
    const totalAreaSqM = rooms.reduce((total, room) => total + room.area, 0);
    const totalAreaSqFt = totalAreaSqM * 10.764; // Convert to square feet
    
    document.getElementById('totalArea').textContent = Math.round(totalAreaSqFt).toLocaleString();
    
    // Update room count display
    document.getElementById('roomCount').textContent = rooms.length;
    
    return totalAreaSqFt;
}

// ==================== DESIGN SUMMARY AND REPORTING ====================

function updateCalculatorFromDesign() {
    const designArea = parseInt(document.getElementById('totalArea').textContent.replace(/,/g, ''));
    if (designArea > 0) {
        document.getElementById('area').value = designArea;
        calculateMaterials();
        document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
    } else {
        alert('Please design some walls first to calculate area.');
    }
}

function showDesignSummary() {
    const rooms = detectRooms();
    const furniture = objects.filter(obj => ['bed', 'sofa', 'table', 'kitchen'].includes(obj.type));
    const foundationElements = objects.filter(obj => ['footing', 'column', 'foundation'].includes(obj.type));
    
    const totalAreaSqFt = calculateTotalArea();
    
    const modal = document.getElementById('foundationModal');
    const content = document.getElementById('foundationReportContent');
    
    content.innerHTML = `
        <div class="foundation-report">
            <h3>📊 Design Summary</h3>
            
            <h4>Rooms Layout:</h4>
            <div class="foundation-item">
                <strong>Total Rooms:</strong> ${rooms.length}
            </div>
            <div class="foundation-item">
                <strong>Total Area:</strong> ${totalAreaSqFt.toLocaleString()} sq. ft. (${(totalAreaSqFt * 0.0929).toFixed(1)} m²)
            </div>
            
            ${rooms.map((room, index) => `
                <div class="foundation-item">
                    <strong>Room ${index + 1}:</strong> ${room.area.toFixed(1)} m² (${(room.area * 10.764).toFixed(0)} sq ft)
                </div>
            `).join('')}
            
            <h4>Furniture & Elements:</h4>
            <div class="foundation-item">
                <strong>Beds:</strong> ${furniture.filter(f => f.type === 'bed').length}
            </div>
            <div class="foundation-item">
                <strong>Sofas:</strong> ${furniture.filter(f => f.type === 'sofa').length}
            </div>
            <div class="foundation-item">
                <strong>Tables:</strong> ${furniture.filter(f => f.type === 'table').length}
            </div>
            <div class="foundation-item">
                <strong>Kitchen units:</strong> ${furniture.filter(f => f.type === 'kitchen').length}
            </div>
            
            <h4>Foundation Elements:</h4>
            <div class="foundation-item">
                <strong>Footings:</strong> ${foundationElements.filter(f => f.type === 'footing').length}
            </div>
            <div class="foundation-item">
                <strong>Columns:</strong> ${foundationElements.filter(f => f.type === 'column').length}
            </div>
            <div class="foundation-item">
                <strong>Foundation slabs:</strong> ${foundationElements.filter(f => f.type === 'foundation').length}
            </div>
            
            <div class="foundation-total">
                <strong>Design Complete!</strong> Ready for cost estimation.
            </div>
            
            <button onclick="updateCalculatorFromDesign()" style="background: #27ae60; color: white; width: 100%; padding: 12px; border: none; border-radius: 6px; margin-top: 10px; font-size: 1.1em;">
                🧮 Calculate Construction Cost
            </button>
        </div>
    `;
    
    modal.style.display = 'block';
}

function showFoundationReport() {
    const designArea = parseInt(document.getElementById('totalArea').textContent.replace(/,/g, '')) || 1000;
    const foundationData = calculateFoundationRequirements(designArea, document.getElementById('quality').value);
    
    const modal = document.getElementById('foundationModal');
    const content = document.getElementById('foundationReportContent');
    
    content.innerHTML = `
        <div class="foundation-report">
            <h3>🏗️ Structural Foundation Report</h3>
            <p><strong>Soil Type:</strong> ${SOIL_TYPES[currentSoilType].name}</p>
            <p><strong>Bearing Capacity:</strong> ${SOIL_TYPES[currentSoilType].bearingCapacity} kN/m²</p>
            
            <h4>Design Recommendations:</h4>
            <div class="foundation-item">
                <strong>Foundation Depth:</strong> ${foundationData.depth.toFixed(2)} meters
            </div>
            <div class="foundation-item">
                <strong>Foundation Type:</strong> ${foundationData.depth > 2 ? 'Deep Foundation' : 'Shallow Foundation'}
            </div>
            <div class="foundation-item">
                <strong>Soil Pressure:</strong> ${foundationData.soilPressure.toFixed(1)} kN/m²
            </div>
            
            <h4>Material Requirements:</h4>
            <div class="foundation-item">
                <strong>Cement:</strong> ${foundationData.cement.toLocaleString()} bags (50kg each)
            </div>
            <div class="foundation-item">
                <strong>Sand:</strong> ${foundationData.sand.toLocaleString()} tons
            </div>
            <div class="foundation-item">
                <strong>Aggregate:</strong> ${foundationData.aggregate.toLocaleString()} tons
            </div>
            <div class="foundation-item">
                <strong>Steel:</strong> ${foundationData.steel.toLocaleString()} kg
            </div>
            
            <div class="foundation-total">
                Estimated Foundation Cost: ₹${Math.round(foundationData.cement * 400 + foundationData.steel * 60).toLocaleString()}
            </div>
            
            <div style="margin-top: 1rem; font-size: 0.9em; color: #666;">
                <p><strong>Note:</strong> Calculations based on IS 1904, IS 456, and IS 875. Actual design should be verified by a licensed structural engineer.</p>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}

function createFoundationReportModal() {
    const modal = document.createElement('div');
    modal.id = 'foundationModal';
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close">&times;</span>
            <h2>🏗️ Foundation Design Report</h2>
            <div id="foundationReportContent"></div>
        </div>
    `;
    document.body.appendChild(modal);
    
    modal.querySelector('.close').onclick = function() {
        modal.style.display = 'none';
    };
    
    window.onclick = function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    };
}

// ==================== SAVE AND LOAD FUNCTIONALITY ====================

function clearCanvas() {
    if (confirm('Are you sure you want to clear the entire design?')) {
        objects = [];
        selectedObject = null;
        redrawCanvas();
        updateObjectCount();
        document.getElementById('totalArea').textContent = '0';
        document.getElementById('roomCount').textContent = '0';
    }
}

function saveDesign() {
    if (objects.length === 0) {
        alert('No design to save! Please create a design first.');
        return;
    }
    
    const designData = {
        objects: objects,
        area: document.getElementById('totalArea').textContent,
        timestamp: new Date().toLocaleString(),
        objectCount: objects.length,
        soilType: currentSoilType
    };
    
    const designName = prompt('Enter a name for your design:') || `HouseDesign_${new Date().getTime()}`;
    
    try {
        localStorage.setItem(`houseDesign_${designName}`, JSON.stringify(designData));
        alert(`Design "${designName}" saved successfully!`);
    } catch (e) {
        alert('Error saving design. Your browser may not support localStorage.');
    }
}

function loadDesign() {
    const designs = [];
    
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('houseDesign_')) {
            designs.push(key.replace('houseDesign_', ''));
        }
    }
    
    if (designs.length === 0) {
        alert('No saved designs found!');
        return;
    }
    
    const designName = prompt(`Enter design name to load:\n\nAvailable designs:\n• ${designs.join('\n• ')}`);
    
    if (designName) {
        const savedData = localStorage.getItem(`houseDesign_${designName}`);
        
        if (savedData) {
            try {
                const designData = JSON.parse(savedData);
                objects = designData.objects;
                document.getElementById('totalArea').textContent = designData.area;
                if (designData.soilType) {
                    currentSoilType = designData.soilType;
                    document.getElementById('soilType').value = designData.soilType;
                    document.getElementById('soilTypeDisplay').textContent = SOIL_TYPES[designData.soilType].name;
                }
                
                redrawCanvas();
                updateObjectCount();
                calculateTotalArea();
                
                alert(`Design "${designName}" loaded successfully!\nCreated: ${designData.timestamp}`);
            } catch (e) {
                alert('Error loading design. The file may be corrupted.');
            }
        } else {
            alert(`Design "${designName}" not found!`);
        }
    }
    // ==================== UTILITY FUNCTIONS ====================

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}
// ADD to script.js
function createQuickActions() {
  const quickActions = document.createElement('div');
  quickActions.className = 'quick-actions';
  quickActions.innerHTML = `
    <button onclick="setQuickAction('Explain this in simple terms:')">🎯 Simplify</button>
    <button onclick="setQuickAction('Can you provide examples?')">💡 Examples</button>
    <button onclick="setQuickAction('Summarize the key points:')">📝 Summarize</button>
  `;
  return quickActions;
}

function setQuickAction(text) {
  const messageInput = document.querySelector('.message-input');
  if (messageInput) {
    messageInput.value = text;
    messageInput.focus();
  }
}

function validateDesign() {
    const errors = [];
    
    // Check if design has walls
    const walls = objects.filter(obj => obj.type === 'wall');
    if (walls.length < 3) {
        errors.push('Add at least 3 walls to create a room');
    }
    
    // Check if design has doors
    const doors = objects.filter(obj => obj.type === 'door');
    if (doors.length === 0) {
        errors.push('Add at least one door for access');
    }
    
    return errors;
}

function autoSave() {
    if (objects.length > 0) {
        const designData = {
            objects: objects,
            area: document.getElementById('totalArea').textContent,
            timestamp: new Date().toISOString(),
            soilType: currentSoilType
        };
        localStorage.setItem('autosave_design', JSON.stringify(designData));
    }
}

function loadAutoSave() {
    const saved = localStorage.getItem('autosave_design');
    if (saved) {
        if (confirm('Found an auto-saved design. Would you like to restore it?')) {
            const designData = JSON.parse(saved);
            objects = designData.objects;
            document.getElementById('totalArea').textContent = designData.area;
            if (designData.soilType) {
                currentSoilType = designData.soilType;
                document.getElementById('soilType').value = designData.soilType;
            }
            
            redrawCanvas();
            updateObjectCount();
            calculateTotalArea();
            showNotification('Auto-saved design restored!');
        }
    }
}

// Auto-save every 30 seconds
setInterval(autoSave, 30000);

// Load auto-save on startup
window.onload = function() {
    initializeCanvas();
    setupEventListeners();
    updateObjectCount();
    createFoundationReportModal();
    createSoilTypeSelector();
    loadPriceSettings();
    createProgressTracker();
    updateProgress(1);
    loadAutoSave(); // Load auto-saved design
};
// ADD to script.js (usually at the bottom or in initialization)
document.addEventListener('keydown', function(e) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    const messageInput = document.querySelector('.message-input');
    if (messageInput) messageInput.focus();
  }
  if (e.key === 'Escape') {
    const messageInput = document.querySelector('.message-input');
    if (messageInput) messageInput.value = '';
  }
});
}