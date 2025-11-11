// ==================== DESIGNER-SPECIFIC FUNCTIONS ====================

let currentTool = 'wall';
let canvas, ctx;
let isDrawing = false;
let startX, startY;
let objects = [];
let selectedObject = null;
let currentSoilType = 'medium';
let collaborationSession = null;
let currentUsers = [];
let currentFloor = 1;
let floors = { 1: [] };

// Initialize designer
window.onload = function() {
    initializeCanvas();
    setupEventListeners();
    createFloorControls();
    updateObjectCount();
    createFoundationReportModal();
    createSoilTypeSelector();
    loadAutoSave();
    updateProgress(2);
};

function initializeCanvas() {
    canvas = document.getElementById('designCanvas');
    ctx = canvas.getContext('2d');
    drawGrid();
}

function setupEventListeners() {
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);
    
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
    
    document.querySelectorAll('.tool-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    const toolBtn = document.querySelector(`[data-tool="${tool}"]`);
    if (toolBtn) toolBtn.classList.add('active');
    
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
    } else if (currentTool === 'floorFoundation') {
        drawFloorFoundationPreview(startX, startY, currentX, currentY);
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
    // ELECTRICAL & PLUMBING TOOLS:
    else if (Object.keys(ELECTRICAL_ITEMS).includes(currentTool)) {
        drawElectricalPreview(currentX, currentY, currentTool);
    } else if (Object.keys(PLUMBING_ITEMS).includes(currentTool)) {
        drawPlumbingPreview(currentX, currentY, currentTool);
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

function saveObject(startX, startY, endX, endY) {
    const object = {
        type: currentTool,
        x1: startX,
        y1: startY,
        x2: endX,
        y2: endY,
        id: Date.now(),
        floor: currentFloor
    };
    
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
        case 'floorFoundation':
            object.width = Math.abs(endX - startX);
            object.height = Math.abs(endY - startY);
            object.x = Math.min(startX, endX);
            object.y = Math.min(startY, endY);
            object.area = (object.width * object.height / 400).toFixed(1);
            object.depth = calculateFoundationDepth(object.width, object.height);
            object.concrete = (object.width * object.height * object.depth / 40000).toFixed(1);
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
        // ELECTRICAL ITEMS:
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
        // PLUMBING ITEMS:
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

function drawElectricalPreview(x, y, type) {
    const item = ELECTRICAL_ITEMS[type];
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - item.width/2, y - item.height/2, item.width, item.height);
    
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
            ctx.beginPath();
            ctx.arc(x, y + 2, 6, 0, Math.PI * 2);
            ctx.stroke();
        } else if (type === 'toilet') {
            ctx.beginPath();
            ctx.ellipse(x, y - 5, 8, 4, 0, 0, Math.PI * 2);
            ctx.stroke();
        } else if (type === 'shower') {
            ctx.beginPath();
            ctx.arc(x, y - 10, 5, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
}

function drawFloorFoundationPreview(startX, startY, endX, endY) {
    const width = Math.abs(endX - startX);
    const height = Math.abs(endY - startY);
    const x = Math.min(startX, endX);
    const y = Math.min(startY, endY);
    
    // Draw foundation outline
    ctx.strokeStyle = '#8e44ad';
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, width, height);
    
    // Draw foundation fill
    ctx.fillStyle = 'rgba(142, 68, 173, 0.1)';
    ctx.fillRect(x, y, width, height);
    
    // Draw foundation pattern (cross-hatching)
    ctx.strokeStyle = 'rgba(142, 68, 173, 0.3)';
    ctx.lineWidth = 1;
    
    // Diagonal lines
    const spacing = 20;
    for (let i = -width; i < width + height; i += spacing) {
        ctx.beginPath();
        ctx.moveTo(x + i, y);
        ctx.lineTo(x + i + height, y + height);
        ctx.stroke();
    }
    
    for (let i = -height; i < width + height; i += spacing) {
        ctx.beginPath();
        ctx.moveTo(x, y + i);
        ctx.lineTo(x + width, y + i + width);
        ctx.stroke();
    }
    
    // Calculate foundation specifications
    const areaSqM = (width * height / 400).toFixed(1);
    const foundationDepth = calculateFoundationDepth(width, height);
    const concreteVolume = (width * height * foundationDepth / 40000).toFixed(1);
    
    // Display foundation info
    ctx.fillStyle = '#8e44ad';
    ctx.font = '12px Arial';
    ctx.fillText(`Foundation: ${width}x${height}px`, x + 5, y + 15);
    ctx.fillText(`Area: ${areaSqM}m² | Depth: ${foundationDepth}m`, x + 5, y + 30);
    ctx.fillText(`Concrete: ${concreteVolume}m³`, x + 5, y + 45);
}

function calculateFoundationDepth(width, height) {
    const areaSqM = (width * height / 400);
    const structureLoad = areaSqM * 15; // Increased load for multi-floor
    const soilCapacity = SOIL_TYPES[currentSoilType].bearingCapacity;
    const foundationArea = structureLoad / soilCapacity;
    const foundationWidth = Math.sqrt(foundationArea);
    
    // Adjust depth based on floor count
    const floorMultiplier = 1 + (currentFloor * 0.2);
    const calculatedDepth = foundationWidth * 0.3 * floorMultiplier;
    
    return Math.max(0.5, Math.min(calculatedDepth, 4.0)).toFixed(2);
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

function drawFootingPreview(startX, startY, endX, endY) {
    ctx.strokeStyle = '#e67e22';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    
    const length = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
    const scale = length / 100;
    const footingWidth = 20 * scale;
    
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
    
    ctx.beginPath();
    ctx.moveTo(x - size/2, y - size/2);
    ctx.lineTo(x + size/2, y + size/2);
    ctx.moveTo(x + size/2, y - size/2);
    ctx.lineTo(x - size/2, y + size/2);
    ctx.stroke();
    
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
    
    ctx.fillStyle = '#d35400';
    ctx.font = '10px Arial';
    const width = Math.abs(endX - startX);
    const depth = calculateFoundationDepthFromArea(width * Math.abs(endY - startY));
    ctx.fillText(`Depth: ${depth.toFixed(2)}m`, startX + 5, startY + 15);
}

function calculateFoundationDepthFromArea(areaPixels) {
    const areaSqM = (areaPixels / 400) * 100;
    const structureLoad = areaSqM * 10;
    const soilCapacity = SOIL_TYPES[currentSoilType].bearingCapacity;
    const foundationArea = structureLoad / soilCapacity;
    const foundationWidth = Math.sqrt(foundationArea);
    const calculatedDepth = foundationWidth * 0.3;
    return Math.max(1.0, Math.min(calculatedDepth, 3.0));
}

function drawBedPreview(x, y) {
    const size = FURNITURE_SIZES.bed;
    ctx.strokeStyle = '#9b59b6';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - size.width/2, y - size.height/2, size.width, size.height);
    ctx.fillStyle = 'rgba(155, 89, 182, 0.1)';
    ctx.fillRect(x - size.width/2, y - size.height/2, size.width, size.height);
    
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
    
    ctx.fillStyle = '#95a5a6';
    ctx.fillRect(x - size.width/2, y - size.height/2, size.width, 6);
    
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
            
        case 'floorFoundation':
            // Draw foundation outline
            ctx.strokeStyle = '#8e44ad';
            ctx.lineWidth = 4;
            ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);
            
            // Draw foundation fill
            ctx.fillStyle = 'rgba(142, 68, 173, 0.1)';
            ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
            
            // Draw foundation pattern
            ctx.strokeStyle = 'rgba(142, 68, 173, 0.3)';
            ctx.lineWidth = 1;
            
            const spacing = 20;
            for (let i = -obj.width; i < obj.width + obj.height; i += spacing) {
                ctx.beginPath();
                ctx.moveTo(obj.x + i, obj.y);
                ctx.lineTo(obj.x + i + obj.height, obj.y + obj.height);
                ctx.stroke();
            }
            
            for (let i = -obj.height; i < obj.width + obj.height; i += spacing) {
                ctx.beginPath();
                ctx.moveTo(obj.x, obj.y + i);
                ctx.lineTo(obj.x + obj.width, obj.y + i + obj.width);
                ctx.stroke();
            }
            
            // Display foundation info
            ctx.fillStyle = '#8e44ad';
            ctx.font = '11px Arial';
            ctx.fillText(`F${obj.floor} Foundation`, obj.x + 5, obj.y + 15);
            ctx.fillText(`${obj.area}m² | ${obj.depth}m deep`, obj.x + 5, obj.y + 30);
            ctx.fillText(`${obj.concrete}m³ concrete`, obj.x + 5, obj.y + 45);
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
            
        // ELECTRICAL OBJECTS:
        case 'socket':
        case 'switch':
        case 'light':
        case 'fan':
            drawElectricalObject(obj);
            break;
            
        // PLUMBING OBJECTS:
        case 'sink':
        case 'toilet':
        case 'shower':
        case 'pipe':
            drawPlumbingObject(obj);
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
            ctx.fillRect(x + 5, y + 5, 15, 10);
            ctx.fillRect(x + width - 20, y + 5, 15, 10);
            break;
        case 'sofa':
            ctx.fillRect(x, y, width, 8);
            break;
        case 'table':
            ctx.fillRect(x + 5, y + 5, 4, 4);
            ctx.fillRect(x + width - 9, y + 5, 4, 4);
            ctx.fillRect(x + 5, y + height - 9, 4, 4);
            ctx.fillRect(x + width - 9, y + height - 9, 4, 4);
            break;
        case 'kitchen':
            ctx.fillRect(x, y, width, 6);
            ctx.strokeStyle = '#34495e';
            ctx.beginPath();
            ctx.arc(x + width/2, y + height/2, 8, 0, Math.PI * 2);
            ctx.stroke();
            break;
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
        floorFoundation: '#8e44ad',
        bed: '#9b59b6',
        sofa: '#e67e22',
        table: '#795548',
        kitchen: '#7f8c8d',
        // ELECTRICAL & PLUMBING:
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

function getObjectLineWidth(type) {
    const widths = {
        wall: 4,
        footing: 6,
        column: 3,
        foundation: 2,
        floorFoundation: 4,
        door: 2,
        window: 2,
        bed: 2,
        sofa: 2,
        table: 2,
        kitchen: 2,
        // ELECTRICAL & PLUMBING:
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
    } else if (obj.type === 'foundation' || obj.type === 'floorFoundation') {
        const padding = 5;
        ctx.strokeRect(obj.x - padding, obj.y - padding, (obj.width || Math.abs(obj.x2 - obj.x1)) + 2*padding, (obj.height || Math.abs(obj.y2 - obj.y1)) + 2*padding);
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
        } else if (obj.type === 'foundation' || obj.type === 'floorFoundation') {
            const left = obj.x || Math.min(obj.x1, obj.x2);
            const right = (obj.x + obj.width) || Math.max(obj.x1, obj.x2);
            const top = obj.y || Math.min(obj.y1, obj.y2);
            const bottom = (obj.y + obj.height) || Math.max(obj.y1, obj.y2);
            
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

function createFloorControls() {
    const floorControls = document.createElement('div');
    floorControls.className = 'floor-controls';
    floorControls.innerHTML = `
        <div style="margin: 10px 0; padding: 15px; background: #f8f9fa; border-radius: 8px; border: 2px solid #e9ecef;">
            <div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap;">
                <label style="font-weight: bold; color: #2c3e50;">🏢 Floor Foundation:</label>
                
                <button onclick="setTool('floorFoundation')" style="background: #9b59b6; color: white; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer;">
                    🏗️ Draw Floor Foundation
                </button>
                
                <select id="floorSelect" onchange="changeFloor(parseInt(this.value))" style="padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px;">
                    <option value="1">Ground Floor</option>
                </select>
                
                <button onclick="addNewFloor()" style="background: #27ae60; color: white; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer;">
                    ➕ Add Floor
                </button>
                
                <button onclick="removeCurrentFloor()" style="background: #e74c3c; color: white; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer;">
                    ➖ Remove Floor
                </button>
                
                <span id="floorInfo" style="margin-left: auto; font-size: 0.9em; color: #666; background: white; padding: 5px 10px; border-radius: 4px; border: 1px solid #ddd;">
                    Ground Floor • 0 objects
                </span>
            </div>
        </div>
    `;
    document.querySelector('.design-area').insertBefore(floorControls, document.querySelector('.canvas-container'));
}

function changeFloor(floorNumber) {
    // Save current floor objects
    floors[currentFloor] = [...objects];
    
    // Load new floor objects
    currentFloor = floorNumber;
    objects = floors[floorNumber] || [];
    
    redrawCanvas();
    updateObjectCount();
    calculateTotalArea();
    updateFloorInfo();
}

function addNewFloor() {
    const floorSelect = document.getElementById('floorSelect');
    const maxFloor = Math.max(...Array.from(floorSelect.options).map(opt => parseInt(opt.value)));
    const newFloor = maxFloor + 1;
    
    // Add option to select
    const newOption = document.createElement('option');
    newOption.value = newFloor;
    newOption.textContent = getFloorName(newFloor);
    floorSelect.appendChild(newOption);
    
    // Initialize empty floor
    floors[newFloor] = [];
    
    showNotification(`✅ New floor added: ${getFloorName(newFloor)}`);
}

function removeCurrentFloor() {
    if (currentFloor === 1) {
        alert("Cannot remove the ground floor!");
        return;
    }
    
    if (confirm(`Are you sure you want to remove ${getFloorName(currentFloor)}? All objects on this floor will be lost.`)) {
        const floorSelect = document.getElementById('floorSelect');
        
        // Remove from floors data
        delete floors[currentFloor];
        
        // Remove from select options
        const options = Array.from(floorSelect.options);
        const currentOption = options.find(opt => parseInt(opt.value) === currentFloor);
        if (currentOption) {
            floorSelect.removeChild(currentOption);
        }
        
        // Switch to ground floor
        changeFloor(1);
        
        showNotification(`🗑️ ${getFloorName(currentFloor)} removed`);
    }
}

function getFloorName(floorNumber) {
    const names = {
        1: 'Ground Floor',
        2: 'First Floor', 
        3: 'Second Floor',
        4: 'Third Floor'
    };
    return names[floorNumber] || `Floor ${floorNumber}`;
}

function updateFloorInfo() {
    const floorInfo = document.getElementById('floorInfo');
    if (floorInfo) {
        const floorObjects = objects.length;
        const foundations = objects.filter(obj => obj.type === 'floorFoundation').length;
        floorInfo.textContent = `${getFloorName(currentFloor)} • ${floorObjects} objects • ${foundations} foundations`;
    }
}

function updateObjectCount() {
    document.getElementById('objectCount').textContent = objects.length;
}

function calculateTotalArea() {
    const walls = objects.filter(obj => obj.type === 'wall');
    const rooms = detectRooms(walls);
    const totalAreaSqM = rooms.reduce((total, room) => total + room.area, 0);
    const totalAreaSqFt = totalAreaSqM * 10.764;
    
    document.getElementById('totalArea').textContent = Math.round(totalAreaSqFt).toLocaleString();
    document.getElementById('roomCount').textContent = rooms.length;
    
    return totalAreaSqFt;
}

// ==================== ADVANCED FEATURES ====================

function createSoilTypeSelector() {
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
    document.querySelector('.design-area').insertBefore(soilSelector, document.querySelector('.status-panel'));
}

function changeSoilType(type) {
    currentSoilType = type;
    document.getElementById('soilTypeDisplay').textContent = SOIL_TYPES[type].name;
    if (objects.length > 0) {
        calculateTotalArea();
    }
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

function showDesignSummary() {
    const walls = objects.filter(obj => obj.type === 'wall');
    const rooms = detectRooms(walls);
    const furniture = objects.filter(obj => ['bed', 'sofa', 'table', 'kitchen'].includes(obj.type));
    const electrical = objects.filter(obj => Object.keys(ELECTRICAL_ITEMS).includes(obj.type));
    const plumbing = objects.filter(obj => Object.keys(PLUMBING_ITEMS).includes(obj.type));
    const foundationElements = objects.filter(obj => ['footing', 'column', 'foundation', 'floorFoundation'].includes(obj.type));
    
    // Calculate total foundation area and concrete
    const floorFoundations = objects.filter(obj => obj.type === 'floorFoundation');
    const totalFoundationArea = floorFoundations.reduce((total, foundation) => total + parseFloat(foundation.area), 0);
    const totalConcrete = floorFoundations.reduce((total, foundation) => total + parseFloat(foundation.concrete), 0);
    
    const totalAreaSqFt = calculateTotalArea();
    
    const modal = document.getElementById('foundationModal');
    const content = document.getElementById('foundationReportContent');
    
    content.innerHTML = `
        <div class="foundation-report">
            <h3>📊 Multi-Floor Design Summary</h3>
            
            <h4>Building Information:</h4>
            <div class="foundation-item">
                <strong>Total Floors:</strong> ${Object.keys(floors).length}
            </div>
            <div class="foundation-item">
                <strong>Current Floor:</strong> ${getFloorName(currentFloor)}
            </div>
            
            <h4>Foundation Details:</h4>
            <div class="foundation-item">
                <strong>Floor Foundations:</strong> ${floorFoundations.length}
            </div>
            <div class="foundation-item">
                <strong>Total Foundation Area:</strong> ${totalFoundationArea.toFixed(1)} m²
            </div>
            <div class="foundation-item">
                <strong>Concrete Required:</strong> ${totalConcrete.toFixed(1)} m³
            </div>
            
            <h4>Design Elements:</h4>
            <div class="foundation-item">
                <strong>Total Rooms:</strong> ${rooms.length}
            </div>
            <div class="foundation-item">
                <strong>Total Area:</strong> ${totalAreaSqFt.toLocaleString()} sq. ft.
            </div>
            <div class="foundation-item">
                <strong>Furniture:</strong> ${furniture.length} items
            </div>
            <div class="foundation-item">
                <strong>Electrical:</strong> ${electrical.length} points
            </div>
            <div class="foundation-item">
                <strong>Plumbing:</strong> ${plumbing.length} fixtures
            </div>
            
            <div class="foundation-total">
                <strong>Multi-Floor Design Complete!</strong> Ready for cost estimation.
            </div>
            
            <button onclick="sendToCalculator()" style="background: #27ae60; color: white; width: 100%; padding: 12px; border: none; border-radius: 6px; margin-top: 10px; font-size: 1.1em;">
                🧮 Calculate Construction Cost
            </button>
        </div>
    `;
    
    modal.style.display = 'block';
}

function sendToCalculator() {
    const designData = {
        area: document.getElementById('totalArea').textContent,
        soilType: currentSoilType,
        objects: objects,
        timestamp: new Date().toISOString()
    };
    
    saveDesignData(designData);
    showNotification('Design sent to calculator!');
    
    // Redirect to calculator
    setTimeout(() => {
        window.location.href = 'calculator.html';
    }, 1000);
}

function showTemplateGallery() {
    const modal = document.getElementById('foundationModal');
    const content = document.getElementById('foundationReportContent');
    
    content.innerHTML = `
        <div class="template-gallery">
            <h3>🏠 Choose a Template</h3>
            <div class="template-grid">
                ${Object.entries(TEMPLATES).map(([id, template]) => `
                    <div class="template-card" onclick="loadTemplate('${id}')">
                        <div class="template-preview">
                            <!-- Simple visual representation -->
                            <div class="template-visual" style="width: 100%; height: 120px; background: #f0f0f0; position: relative;">
                                ${template.objects.filter(obj => obj.type === 'wall').map(wall => `
                                    <div style="position: absolute; left: ${wall.x1/6}px; top: ${wall.y1/6}px; width: ${Math.abs(wall.x2-wall.x1)/6}px; height: ${Math.abs(wall.y2-wall.y1)/6}px; background: #2c3e50; transform: translate(${wall.x1 < wall.x2 ? 0 : -Math.abs(wall.x2-wall.x1)/6}px, ${wall.y1 < wall.y2 ? 0 : -Math.abs(wall.y2-wall.y1)/6}px);"></div>
                                `).join('')}
                            </div>
                        </div>
                        <div class="template-info">
                            <h4>${template.name}</h4>
                            <p>${template.area} sq ft • ${template.floors} floor</p>
                        </div>
                    </div>
                `).join('')}
            </div>
            <button onclick="document.getElementById('foundationModal').style.display='none'" 
                    style="margin-top: 20px; padding: 10px 20px; background: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer;">
                Close
            </button>
        </div>
    `;
    
    modal.style.display = 'block';
}

function addTemplateGalleryButton() {
    const toolbar = document.querySelector('.toolbar');
    const templateButton = document.createElement('button');
    templateButton.className = 'tool-btn';
    templateButton.innerHTML = '📁 Templates';
    templateButton.onclick = showTemplateGallery;
    toolbar.appendChild(templateButton);
}

addTemplateGalleryButton();

function loadTemplate(templateId) {
    if (templateId === 'empty') {
        if (confirm('Clear current design and start with empty canvas?')) {
            clearCanvas();
        }
        return;
    }
    
    const template = TEMPLATES[templateId];
    if (!template) {
        alert('Template not found!');
        return;
    }
    
    if (!confirm(`Load "${template.name}" template? This will replace your current design.`)) {
        return;
    }
    
    try {
        // Clear current objects
        objects = [];
        
        // Load template objects with proper IDs
        template.objects.forEach(obj => {
            objects.push({
                ...obj,
                id: obj.id || Date.now() + Math.random() // Ensure unique ID
            });
        });
        
        // Update area display
        document.getElementById('totalArea').textContent = template.area;
        
        // Update soil type if specified in template
        if (template.soilType) {
            currentSoilType = template.soilType;
            const soilTypeSelect = document.getElementById('soilType');
            if (soilTypeSelect) soilTypeSelect.value = currentSoilType;
            document.getElementById('soilTypeDisplay').textContent = SOIL_TYPES[currentSoilType].name;
        }
        
        // Redraw canvas and update counts
        redrawCanvas();
        updateObjectCount();
        calculateTotalArea();
        
        showNotification(`✅ "${template.name}" template loaded! Area: ${template.area} sq ft`);
        
    } catch (error) {
        console.error('Error loading template:', error);
        alert('Error loading template. Please try again.');
    }
}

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
        showNotification(`Design "${designName}" saved successfully!`);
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
                
                showNotification(`Design "${designName}" loaded successfully!`);
            } catch (e) {
                alert('Error loading design. The file may be corrupted.');
            }
        } else {
            alert(`Design "${designName}" not found!`);
        }
    }
}

function exportDesign() {
    const designData = {
        objects: objects,
        area: document.getElementById('totalArea').textContent,
        timestamp: new Date().toISOString(),
        soilType: currentSoilType,
        roomCount: document.getElementById('roomCount').textContent
    };
    
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(designData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `house-design-${new Date().getTime()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    document.body.removeChild(downloadAnchor);
    
    showNotification('Design exported successfully!');
}

function importDesign(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const designData = JSON.parse(e.target.result);
            objects = designData.objects || [];
            
            if (designData.area) {
                document.getElementById('totalArea').textContent = designData.area;
            }
            if (designData.soilType) {
                currentSoilType = designData.soilType;
                document.getElementById('soilType').value = designData.soilType;
            }
            
            redrawCanvas();
            updateObjectCount();
            calculateTotalArea();
            
            showNotification('Design imported successfully!');
        } catch (error) {
            alert('❌ Error importing design file. Please check the file format.');
        }
    };
    reader.readAsText(file);
    
    // Reset file input
    event.target.value = '';
}

function loadAutoSave() {
    const saved = localStorage.getItem('autosave_design');
    if (saved) {
        try {
            const designData = JSON.parse(saved);
            objects = designData.objects || [];
            if (designData.area) {
                document.getElementById('totalArea').textContent = designData.area;
            }
            redrawCanvas();
            updateObjectCount();
            calculateTotalArea();
        } catch (e) {
            console.log('No auto-saved design found');
        }
    }
}

// Auto-save functionality
setInterval(() => {
    if (objects.length > 0) {
        const designData = {
            objects: objects,
            area: document.getElementById('totalArea').textContent,
            timestamp: new Date().toISOString(),
            soilType: currentSoilType
        };
        localStorage.setItem('autosave_design', JSON.stringify(designData));
    }
}, 30000);

function updateProgress(step) {
    currentProgress = step;
}

// Real-time collaboration (simulated)
function startCollaboration() {
    const sessionId = generateSessionId();
    collaborationSession = {
        id: sessionId,
        users: [],
        lastUpdate: Date.now()
    };
    
    showCollaborationInterface();
    simulateCollaborators();
    
    showNotification(`🎉 Collaboration session started!\nSession ID: ${sessionId}`);
}

function generateSessionId() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function showCollaborationInterface() {
    const collaborationUI = document.createElement('div');
    collaborationUI.id = 'collaboration-ui';
    collaborationUI.innerHTML = `
        <div style="position: fixed; top: 10px; right: 10px; background: rgba(52, 152, 219, 0.9); color: white; padding: 10px 15px; border-radius: 20px; z-index: 1000; backdrop-filter: blur(10px);">
            <div style="display: flex; align-items: center; gap: 10px;">
                <span>👥 ${currentUsers.length} Users Online</span>
                <button onclick="stopCollaboration()" style="background: #e74c3c; color: white; border: none; border-radius: 15px; padding: 5px 10px; font-size: 0.8em;">Stop</button>
            </div>
            <div id="user-list" style="margin-top: 5px; font-size: 0.8em;"></div>
        </div>
    `;
    document.body.appendChild(collaborationUI);
    
    updateUserList();
}

function simulateCollaborators() {
    const fakeUsers = ['Alice', 'Bob', 'Charlie', 'Diana'];
    
    fakeUsers.forEach((user, index) => {
        setTimeout(() => {
            if (collaborationSession) {
                currentUsers.push({ name: user, color: getRandomColor() });
                updateUserList();
                showUserJoinNotification(user);
            }
        }, (index + 1) * 2000);
    });
    
    setInterval(() => {
        if (collaborationSession && Math.random() > 0.7) {
            simulateUserEdit();
        }
    }, 5000);
}

function getRandomColor() {
    const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6'];
    return colors[Math.floor(Math.random() * colors.length)];
}

function updateUserList() {
    const userList = document.getElementById('user-list');
    if (userList) {
        userList.innerHTML = currentUsers.map(user => 
            `<span style="color: ${user.color}">● ${user.name}</span>`
        ).join(' • ');
    }
}

function showUserJoinNotification(userName) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed; top: 60px; right: 10px; background: rgba(46, 204, 113, 0.9); 
        color: white; padding: 10px 15px; border-radius: 5px; z-index: 1000;
        backdrop-filter: blur(10px); animation: slideInRight 0.3s ease;
    `;
    notification.textContent = `👋 ${userName} joined the session`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function simulateUserEdit() {
    if (objects.length > 0 && currentUsers.length > 0) {
        const randomUser = currentUsers[Math.floor(Math.random() * currentUsers.length)];
        const editTypes = ['added a wall', 'placed a door', 'moved furniture', 'added electrical point'];
        const randomEdit = editTypes[Math.floor(Math.random() * editTypes.length)];
        
        showEditNotification(randomUser.name, randomEdit);
        
        const canvas = document.getElementById('designCanvas');
        canvas.style.boxShadow = `0 0 20px ${randomUser.color}`;
        setTimeout(() => {
            canvas.style.boxShadow = 'none';
        }, 1000);
    }
}

function showEditNotification(userName, action) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed; top: 100px; right: 10px; background: rgba(52, 152, 219, 0.9); 
        color: white; padding: 10px 15px; border-radius: 5px; z-index: 1000;
        backdrop-filter: blur(10px); animation: slideInRight 0.3s ease;
    `;
    notification.textContent = `✏️ ${userName} ${action}`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 2000);
}

function stopCollaboration() {
    collaborationSession = null;
    currentUsers = [];
    const collaborationUI = document.getElementById('collaboration-ui');
    if (collaborationUI) {
        collaborationUI.remove();
    }
    showNotification('Collaboration session ended.');
}

// AR Preview (simulated)
function showARPreview() {
    const modal = document.getElementById('foundationModal');
    const content = document.getElementById('foundationReportContent');
    
    content.innerHTML = `
        <div class="foundation-report">
            <h3>📱 Augmented Reality Preview</h3>
            <div style="width: 100%; height: 300px; background: linear-gradient(45deg, #667eea, #764ba2); border-radius: 8px; margin: 15px 0; display: flex; align-items: center; justify-content: center; color: white; flex-direction: column;">
                <div style="font-size: 4em;">📱</div>
                <h3>AR Simulation Mode</h3>
                <p>Point your device around to view your design</p>
                <div style="margin-top: 20px; background: rgba(255,255,255,0.2); padding: 15px; border-radius: 8px;">
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
                        <div style="text-align: center;">
                            <div style="font-size: 2em;">🏠</div>
                            <small>Living Room</small>
                        </div>
                        <div style="text-align: center;">
                            <div style="font-size: 2em;">🛏️</div>
                            <small>Bedroom</small>
                        </div>
                        <div style="text-align: center;">
                            <div style="font-size: 2em;">🍳</div>
                            <small>Kitchen</small>
                        </div>
                        <div style="text-align: center;">
                            <div style="font-size: 2em;">🚿</div>
                            <small>Bathroom</small>
                        </div>
                    </div>
                </div>
            </div>
            <p style="text-align: center; color: #666;">AR preview requires camera access and works best on mobile devices</p>
        </div>
    `;
    
    modal.style.display = 'block';
}