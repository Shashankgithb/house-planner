// ==================== SHARED CONSTANTS & CONFIGURATIONS ====================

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

// Smart material recommendation engine
const MATERIAL_RECOMMENDATIONS = {
    foundation: {
        soft: { cement: 'OPC 43 Grade', steel: 'Fe 500', concrete: 'M25' },
        medium: { cement: 'OPC 53 Grade', steel: 'Fe 550', concrete: 'M30' },
        hard: { cement: 'PPC', steel: 'Fe 500', concrete: 'M25' }
    },
    superstructure: {
        economy: { bricks: 'Clay Bricks', windows: 'Aluminum', doors: 'Flush Doors' },
        standard: { bricks: 'Fly Ash Bricks', windows: 'UPVC', doors: 'Teak Wood' },
        premium: { bricks: 'AAC Blocks', windows: 'Aluminum Thermal Break', doors: 'Engineered Wood' }
    },
    roofing: {
        flat: { material: 'RCC', thickness: '150mm', insulation: 'Brick Bat Coba' },
        sloped: { material: 'Mangalore Tiles', structure: 'Wooden Truss', insulation: 'False Ceiling' }
    }
};

// Template designs
// Add to TEMPLATES in shared.js
const TEMPLATES = {
    'empty': {
        name: "Empty Canvas",
        area: 0,
        floors: 1,
        objects: []
    },
    '1bhk': {
        name: "1 BHK Apartment",
        area: 600,
        floors: 1,
        soilType: 'medium',
        objects: [
            { type: 'wall', x1: 100, y1: 100, x2: 400, y2: 100, id: 1 },
            { type: 'wall', x1: 400, y1: 100, x2: 400, y2: 300, id: 2 },
            { type: 'wall', x1: 400, y1: 300, x2: 100, y2: 300, id: 3 },
            { type: 'wall', x1: 100, y1: 300, x2: 100, y2: 100, id: 4 },
            { type: 'wall', x1: 250, y1: 100, x2: 250, y2: 200, id: 5 }, // Room divider
            { type: 'door', x: 175, y: 100, width: 40, height: 20, id: 6 },
            { type: 'window', x: 350, y: 110, width: 60, height: 10, id: 7 },
            { type: 'window', x: 120, y: 290, width: 60, height: 10, id: 8 },
            { type: 'bed', x: 120, y: 120, width: 80, height: 60, id: 9 },
            { type: 'kitchen', x: 270, y: 120, width: 60, height: 40, id: 10 },
            { type: 'sofa', x: 150, y: 220, width: 70, height: 30, id: 11 },
            { type: 'table', x: 300, y: 220, width: 40, height: 40, id: 12 }
        ]
    },
    '2bhk': {
        name: "2 BHK Apartment", 
        area: 900,
        floors: 1,
        soilType: 'medium',
        objects: [
            { type: 'wall', x1: 100, y1: 100, x2: 500, y2: 100, id: 1 },
            { type: 'wall', x1: 500, y1: 100, x2: 500, y2: 350, id: 2 },
            { type: 'wall', x1: 500, y1: 350, x2: 100, y2: 350, id: 3 },
            { type: 'wall', x1: 100, y1: 350, x2: 100, y2: 100, id: 4 },
            { type: 'wall', x1: 250, y1: 100, x2: 250, y2: 225, id: 5 }, // Room divider 1
            { type: 'wall', x1: 250, y1: 225, x2: 400, y2: 225, id: 6 }, // Room divider 2
            { type: 'wall', x1: 400, y1: 225, x2: 400, y2: 350, id: 7 }, // Room divider 3
            { type: 'door', x: 175, y: 100, width: 40, height: 20, id: 8 },
            { type: 'door', x: 265, y: 225, width: 40, height: 20, id: 9 },
            { type: 'window', x: 450, y: 110, width: 60, height: 10, id: 10 },
            { type: 'window', x: 120, y: 340, width: 60, height: 10, id: 11 },
            { type: 'window', x: 300, y: 340, width: 60, height: 10, id: 12 },
            { type: 'bed', x: 120, y: 120, width: 80, height: 60, id: 13 },
            { type: 'bed', x: 270, y: 120, width: 80, height: 60, id: 14 },
            { type: 'kitchen', x: 420, y: 240, width: 60, height: 40, id: 15 },
            { type: 'sofa', x: 150, y: 250, width: 70, height: 30, id: 16 },
            { type: 'table', x: 320, y: 250, width: 40, height: 40, id: 17 }
        ]
    },
    'studio': {
        name: "Studio Apartment",
        area: 400,
        floors: 1,
        soilType: 'medium',
        objects: [
            { type: 'wall', x1: 150, y1: 150, x2: 450, y2: 150, id: 1 },
            { type: 'wall', x1: 450, y1: 150, x2: 450, y2: 350, id: 2 },
            { type: 'wall', x1: 450, y1: 350, x2: 150, y2: 350, id: 3 },
            { type: 'wall', x1: 150, y1: 350, x2: 150, y2: 150, id: 4 },
            { type: 'door', x: 200, y: 150, width: 40, height: 20, id: 5 },
            { type: 'window', x: 400, y: 160, width: 60, height: 10, id: 6 },
            { type: 'window', x: 170, y: 340, width: 60, height: 10, id: 7 },
            { type: 'bed', x: 170, y: 170, width: 80, height: 60, id: 8 },
            { type: 'kitchen', x: 350, y: 170, width: 60, height: 40, id: 9 },
            { type: 'sofa', x: 250, y: 250, width: 70, height: 30, id: 10 },
            { type: 'table', x: 170, y: 250, width: 40, height: 40, id: 11 }
        ]
    }
};

// ==================== SHARED UTILITY FUNCTIONS ====================

// Save design data to localStorage for cross-page communication
function saveDesignData(designData) {
    try {
        localStorage.setItem('currentDesign', JSON.stringify(designData));
        return true;
    } catch (error) {
        console.error('Error saving design data:', error);
        return false;
    }
}

function loadDesignData() {
    try {
        const data = localStorage.getItem('currentDesign');
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Error loading design data:', error);
        return null;
    }
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed; top: 20px; right: 20px; 
        background: ${type === 'success' ? '#27ae60' : '#e74c3c'}; 
        color: white; padding: 15px 20px; border-radius: 5px; 
        box-shadow: 0 3px 10px rgba(0,0,0,0.2); z-index: 1000;
        animation: slideInRight 0.3s ease;
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function getSmartRecommendations(soilType, quality, totalArea, floors) {
    const foundationRec = MATERIAL_RECOMMENDATIONS.foundation[soilType] || MATERIAL_RECOMMENDATIONS.foundation.medium;
    const structureRec = MATERIAL_RECOMMENDATIONS.superstructure[quality] || MATERIAL_RECOMMENDATIONS.superstructure.standard;
    
    // Determine roofing type based on area and floors
    const roofingType = floors > 1 ? 'flat' : 'sloped';
    const roofingRec = MATERIAL_RECOMMENDATIONS.roofing[roofingType] || MATERIAL_RECOMMENDATIONS.roofing.flat;
    
    return {
        foundation: foundationRec,
        superstructure: structureRec,
        roofing: roofingRec,
        additional: getAdditionalRecommendations(totalArea, floors)
    };
}

function getAdditionalRecommendations(area, floors) {
    const recommendations = [];
    
    if (area > 2000) {
        recommendations.push("Consider structural steel frame for large spans");
    }
    
    if (floors > 2) {
        recommendations.push("Use M30 concrete for columns and beams");
        recommendations.push("Install elevator shaft in design");
    }
    
    if (area > 1500) {
        recommendations.push("Plan for solar water heating system");
        recommendations.push("Include rainwater harvesting system");
    }
    
    return recommendations;
}

// Advanced project timeline with Gantt chart
function generateDetailedTimeline(area, quality, floors) {
    const startDate = new Date();
    const phases = [];
    let currentDay = 0;
    
    // Foundation Phase
    const foundationDuration = area > 1500 ? 25 : area > 1000 ? 20 : 15;
    phases.push({
        name: "Foundation Work",
        duration: foundationDuration,
        color: "#e74c3c",
        tasks: [
            { name: "Site Preparation", duration: 3, start: currentDay },
            { name: "Excavation", duration: 5, start: currentDay + 3 },
            { name: "Footing & Foundation", duration: 10, start: currentDay + 8 }
        ]
    });
    currentDay += foundationDuration;
    
    // Superstructure Phase
    const structureDuration = Math.ceil(area * floors * 0.03);
    phases.push({
        name: "Superstructure",
        duration: structureDuration,
        color: "#3498db",
        tasks: [
            { name: "Column Construction", duration: Math.ceil(structureDuration * 0.3), start: currentDay },
            { name: "Brick Work", duration: Math.ceil(structureDuration * 0.4), start: currentDay + Math.ceil(structureDuration * 0.3) },
            { name: "Slab Casting", duration: Math.ceil(structureDuration * 0.3), start: currentDay + Math.ceil(structureDuration * 0.7) }
        ]
    });
    currentDay += structureDuration;
    
    // Finishing Phase
    const finishingDuration = Math.ceil(area * 0.04);
    phases.push({
        name: "Finishing Work",
        duration: finishingDuration,
        color: "#27ae60",
        tasks: [
            { name: "Plastering", duration: Math.ceil(finishingDuration * 0.3), start: currentDay },
            { name: "Electrical & Plumbing", duration: Math.ceil(finishingDuration * 0.3), start: currentDay + Math.ceil(finishingDuration * 0.3) },
            { name: "Flooring", duration: Math.ceil(finishingDuration * 0.2), start: currentDay + Math.ceil(finishingDuration * 0.6) },
            { name: "Painting", duration: Math.ceil(finishingDuration * 0.2), start: currentDay + Math.ceil(finishingDuration * 0.8) }
        ]
    });
    currentDay += finishingDuration;
    
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + currentDay);
    
    return {
        startDate,
        endDate,
        totalDays: currentDay,
        totalWeeks: Math.ceil(currentDay / 7),
        phases
    };
}

// Room detection and area calculation
function detectRooms(walls) {
    const rooms = [];
    const wallGroups = groupConnectedWalls(walls);
    
    wallGroups.forEach(group => {
        if (group.length >= 3) {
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
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    
    walls.forEach(wall => {
        minX = Math.min(minX, wall.x1, wall.x2);
        minY = Math.min(minY, wall.y1, wall.y2);
        maxX = Math.max(maxX, wall.x1, wall.x2);
        maxY = Math.max(maxY, wall.y1, wall.y2);
    });
    
    const width = maxX - minX;
    const height = maxY - minY;
    const areaSqM = (width * height) / 400;
    return areaSqM > 0 ? areaSqM : 0;
}

function calculatePerimeter(walls) {
    return walls.reduce((total, wall) => {
        return total + Math.sqrt(Math.pow(wall.x2 - wall.x1, 2) + Math.pow(wall.y2 - wall.y1, 2));
    }, 0);
}

// Scientific foundation calculation as per IS 1904 & IS 1080
function calculateFoundationRequirements(totalArea, quality, soilType) {
    const soilBearingCapacity = SOIL_TYPES[soilType]?.bearingCapacity || SOIL_TYPES.medium.bearingCapacity;
    const structureLoad = calculateStructureLoad(totalArea, quality);
    
    const foundationDepth = calculateFoundationDepth(structureLoad, soilBearingCapacity);
    const foundationVolume = calculateFoundationVolume(totalArea, foundationDepth);
    
    const qualityGrade = materialConstants[quality]?.cement_grade || 'M25';
    const mix = CONCRETE_MIX[qualityGrade];
    const totalVolume = foundationVolume;
    
    const cementVolume = totalVolume / (mix.cement + mix.sand + mix.aggregate);
    const cementBags = Math.ceil((cementVolume * DENSITY.cement) / 50);
    const sandVolume = cementVolume * mix.sand;
    const sandWeight = Math.ceil(sandVolume * DENSITY.sand / 1000);
    const aggregateVolume = cementVolume * mix.aggregate;
    const aggregateWeight = Math.ceil(aggregateVolume * DENSITY.aggregate / 1000);
    const steelWeight = Math.ceil(totalVolume * 0.015 * DENSITY.steel);
    
    return {
        cement: cementBags,
        sand: sandWeight,
        aggregate: aggregateWeight,
        steel: steelWeight,
        depth: foundationDepth,
        volume: foundationVolume,
        soilPressure: structureLoad / (totalArea * 0.0929)
    };
}

function calculateStructureLoad(totalArea, quality) {
    const areaSqM = totalArea * 0.0929;
    const slabThickness = 0.15;
    const slabLoad = areaSqM * slabThickness * 25;
    const wallLength = Math.sqrt(totalArea) * 3.28;
    const wallHeight = 3;
    const wallLoad = wallLength * wallHeight * 0.23 * 20;
    const liveLoad = areaSqM * 2;
    const totalLoad = slabLoad + wallLoad + liveLoad;
    const safetyFactor = quality === 'premium' ? 1.8 : quality === 'standard' ? 1.6 : 1.5;
    
    return totalLoad * safetyFactor;
}

function calculateFoundationDepth(structureLoad, soilBearingCapacity) {
    const foundationArea = structureLoad / soilBearingCapacity;
    const foundationWidth = Math.sqrt(foundationArea);
    const minDepth = 1.5;
    const calculatedDepth = foundationWidth * 0.3;
    return Math.max(minDepth, Math.min(calculatedDepth, 3.0));
}

function calculateFoundationVolume(totalArea, foundationDepth) {
    const areaSqM = totalArea * 0.0929;
    const perimeter = Math.sqrt(areaSqM) * 4;
    const stripFootingVolume = perimeter * 0.6 * foundationDepth;
    const columnFootingsVolume = 9 * (1.2 * 1.2 * foundationDepth);
    return stripFootingVolume + columnFootingsVolume;
}

function calculateSuperstructureMaterials(totalArea, quality) {
    const areaSqM = totalArea * 0.0929;
    const wallHeight = 3;
    const wallThickness = 0.23;
    const wallLength = Math.sqrt(areaSqM) * 4 * 0.8;
    const brickVolume = wallLength * wallHeight * wallThickness;
    const bricksPerCum = 500;
    const bricksRequired = Math.ceil(brickVolume * bricksPerCum);
    const mortarVolume = brickVolume * 0.3;
    const qualityGrade = materialConstants[quality]?.cement_grade || 'M25';
    const mortarMix = CONCRETE_MIX[qualityGrade];
    const cementForMortar = Math.ceil((mortarVolume * DENSITY.cement) / (mortarMix.cement + mortarMix.sand) / 50);
    const sandForMortar = Math.ceil(mortarVolume * mortarMix.sand * DENSITY.sand / 1000);
    const slabThickness = 0.15;
    const slabVolume = areaSqM * slabThickness;
    const slabMix = CONCRETE_MIX[qualityGrade];
    const slabCementVolume = slabVolume / (slabMix.cement + slabMix.sand + slabMix.aggregate);
    const slabCement = Math.ceil((slabCementVolume * DENSITY.cement) / 50);
    const slabSand = Math.ceil(slabCementVolume * slabMix.sand * DENSITY.sand / 1000);
    const slabAggregate = Math.ceil(slabCementVolume * slabMix.aggregate * DENSITY.aggregate / 1000);
    const slabSteel = Math.ceil(slabVolume * 0.01 * DENSITY.steel);
    const frameSteel = Math.ceil(areaSqM * 0.01 * DENSITY.steel);
    const paintArea = areaSqM * 3.5;
    const paintLiters = Math.ceil(paintArea / 12);
    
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
    
    costs.total_materials = costs.foundation_cement + costs.foundation_sand + costs.foundation_aggregate + 
                           costs.foundation_steel + costs.super_cement + costs.super_sand + 
                           costs.super_bricks + costs.super_steel + costs.super_paint;
    costs.total_labor = costs.labor + costs.finishing;
    costs.grand_total = costs.total_materials + costs.total_labor;
    
    return costs;
}

// Export for use in other modules (if using modules)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        materialConstants,
        CONCRETE_MIX,
        DENSITY,
        MATERIAL_PRICES,
        SOIL_TYPES,
        FOUNDATION_CONSTANTS,
        ELECTRICAL_ITEMS,
        PLUMBING_ITEMS,
        MATERIAL_RECOMMENDATIONS,
        TEMPLATES,
        saveDesignData,
        loadDesignData,
        showNotification,
        getSmartRecommendations,
        generateDetailedTimeline,
        detectRooms,
        calculateFoundationRequirements,
        calculateSuperstructureMaterials,
        calculateCosts
    };
}