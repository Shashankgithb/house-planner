// ==================== CALCULATOR-SPECIFIC FUNCTIONS ====================

let currentSoilType = 'medium';
let currentProgress = 1;

// Initialize calculator
document.addEventListener('DOMContentLoaded', function() {
    // Load design data if available
    const designData = loadDesignData();
    if (designData) {
        if (designData.soilType) {
            currentSoilType = designData.soilType;
            const soilTypeSelect = document.getElementById('soilType');
            if (soilTypeSelect) soilTypeSelect.value = designData.soilType;
        }
        if (designData.area) {
            const areaInput = document.getElementById('area');
            if (areaInput) areaInput.value = parseInt(designData.area);
        }
        if (designData.quality) {
            const qualitySelect = document.getElementById('quality');
            if (qualitySelect) qualitySelect.value = designData.quality;
        }
        if (designData.floors) {
            const floorsInput = document.getElementById('floors');
            if (floorsInput) floorsInput.value = designData.floors;
        }
    }
    
    createProgressTracker();
    updateProgress(1);
    loadPriceSettings();
});

function createProgressTracker() {
    const calculatorSection = document.getElementById('calculator');
    if (!calculatorSection) {
        console.error('Calculator section not found');
        return;
    }
    
    const progressHTML = `
        <div class="progress-tracker">
            <h3>📋 Project Progress</h3>
            <div class="progress-steps">
                <div class="progress-bar"></div>
                <div class="progress-step active">
                    <div class="step-number">1</div>
                    <div class="step-label">Planning</div>
                </div>
                <div class="progress-step">
                    <div class="step-number">2</div>
                    <div class="step-label">Design</div>
                </div>
                <div class="progress-step">
                    <div class="step-number">3</div>
                    <div class="step-label">Calculate</div>
                </div>
                <div class="progress-step">
                    <div class="step-number">4</div>
                    <div class="step-label">Results</div>
                </div>
            </div>
        </div>
    `;
    calculatorSection.insertAdjacentHTML('afterbegin', progressHTML);
}

function updateProgress(step) {
    currentProgress = step;
    const progressBar = document.querySelector('.progress-bar');
    const steps = document.querySelectorAll('.progress-step');
    
    if (!progressBar || steps.length === 0) {
        console.error('Progress tracker elements not found');
        return;
    }
    
    const progressWidth = ((step - 1) / (steps.length - 1)) * 100;
    progressBar.style.width = progressWidth + '%';
    
    steps.forEach((stepEl, index) => {
        if (index + 1 <= step) {
            stepEl.classList.add('active');
        } else {
            stepEl.classList.remove('active');
        }
    });
}

function calculateMaterials() {
    const areaInput = document.getElementById('area');
    const floorsInput = document.getElementById('floors');
    const qualitySelect = document.getElementById('quality');
    const soilTypeSelect = document.getElementById('soilType');
    
    if (!areaInput || !floorsInput || !qualitySelect || !soilTypeSelect) {
        alert('Calculator form elements not found');
        return;
    }
    
    const area = parseFloat(areaInput.value);
    const floors = parseInt(floorsInput.value);
    const quality = qualitySelect.value;
    currentSoilType = soilTypeSelect.value;
    
    if (!area || area <= 0) {
        alert('Please enter a valid area');
        return;
    }
    
    if (!floors || floors <= 0) {
        alert('Please enter a valid number of floors');
        return;
    }
    
    const totalArea = area * floors;
    
    try {
        // Calculate foundation requirements
        const foundationData = calculateFoundationRequirements(totalArea, quality, currentSoilType);
        
        // Calculate superstructure materials
        const superstructureData = calculateSuperstructureMaterials(totalArea, quality);
        
        // Calculate totals
        const materials = {
            foundation_cement: foundationData.cement,
            foundation_sand: foundationData.sand,
            foundation_aggregate: foundationData.aggregate,
            foundation_steel: foundationData.steel,
            super_cement: superstructureData.cement,
            super_sand: superstructureData.sand,
            super_bricks: superstructureData.bricks,
            super_steel: superstructureData.steel,
            super_paint: superstructureData.paint,
            total_cement: foundationData.cement + superstructureData.cement,
            total_sand: foundationData.sand + superstructureData.sand,
            total_aggregate: foundationData.aggregate,
            total_steel: foundationData.steel + superstructureData.steel,
            total_bricks: superstructureData.bricks
        };
        
        displayResults(materials, totalArea, quality, foundationData, superstructureData);
        updateProgress(4);
    } catch (error) {
        console.error('Error in calculation:', error);
        alert('Error calculating materials. Please check your inputs and try again.');
    }
}

function displayResults(materials, totalArea, quality, foundationData, superstructureData) {
    const resultsDiv = document.getElementById('results');
    const materialList = document.getElementById('material-list');
    
    if (!resultsDiv || !materialList) {
        alert('Results display elements not found');
        return;
    }
    
    try {
        // Calculate costs
        const costs = calculateCosts(materials, totalArea);
        
        // Get smart recommendations
        const floorsInput = document.getElementById('floors');
        const floors = floorsInput ? parseInt(floorsInput.value) : 1;
        const recommendations = getSmartRecommendations(currentSoilType, quality, totalArea, floors);
        
        // Generate timeline
        const timeline = generateDetailedTimeline(totalArea, quality, floors);
        
        // Get material constants safely
        const materialConst = materialConstants[quality] || materialConstants.standard;
        
        materialList.innerHTML = `
            <div class="material-item">
                <strong>Total Construction Area:</strong> ${totalArea.toLocaleString()} sq. ft. (${(totalArea * 0.0929).toFixed(1)} m²)
            </div>
            <div class="material-item">
                <strong>Construction Quality:</strong> ${quality.charAt(0).toUpperCase() + quality.slice(1)}
            </div>
            <div class="material-item">
                <strong>Concrete Grade:</strong> ${materialConst.cement_grade}
            </div>
            <div class="material-item">
                <strong>Steel Grade:</strong> ${materialConst.steel_grade}
            </div>
            
            <!-- Cost Summary -->
            <div style="margin: 1rem 0; padding: 1rem; background: #4CAF50; color: white; border-radius: 6px;">
                <h4 style="margin-bottom: 0.5rem;">💰 Total Estimated Cost: ₹${costs.grand_total.toLocaleString()}</h4>
                <div style="font-size: 0.9em;">
                    <div>Materials: ₹${costs.total_materials.toLocaleString()}</div>
                    <div>Labor & Finishing: ₹${costs.total_labor.toLocaleString()}</div>
                </div>
            </div>
            
            <!-- Smart Recommendations -->
            <div style="margin: 1rem 0; padding: 1rem; background: #e8f4fd; border-radius: 6px;">
                <h4 style="color: #2c3e50; margin-bottom: 0.5rem;">🤖 Smart Recommendations</h4>
                <div class="material-item">
                    <strong>Foundation Cement:</strong> ${recommendations.foundation.cement}
                </div>
                <div class="material-item">
                    <strong>Foundation Steel:</strong> ${recommendations.foundation.steel}
                </div>
                <div class="material-item">
                    <strong>Brick Type:</strong> ${recommendations.superstructure.bricks}
                </div>
                <div class="material-item">
                    <strong>Roofing:</strong> ${recommendations.roofing.material}
                </div>
                ${recommendations.additional.length > 0 ? `
                    <div style="margin-top: 10px; padding: 10px; background: #fff3e0; border-radius: 4px;">
                        <strong>Additional Tips:</strong>
                        ${recommendations.additional.map(tip => `<div>• ${tip}</div>`).join('')}
                    </div>
                ` : ''}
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
            
            <!-- Timeline -->
            <div style="margin: 1rem 0; padding: 1rem; background: #f8f9fa; border-radius: 6px;">
                <h4 style="color: #2c3e50; margin-bottom: 0.5rem;">📅 Construction Timeline</h4>
                <div class="material-item">
                    <strong>Total Duration:</strong> ${timeline.totalWeeks} weeks (${timeline.totalDays} days)
                </div>
                <div class="material-item">
                    <strong>Start Date:</strong> ${timeline.startDate.toLocaleDateString()}
                </div>
                <div class="material-item">
                    <strong>Completion:</strong> ${timeline.endDate.toLocaleDateString()}
                </div>
                
                <div style="margin-top: 15px;">
                    <h5 style="color: #2c3e50; margin-bottom: 10px;">Project Phases:</h5>
                    ${timeline.phases.map(phase => `
                        <div style="padding: 8px; margin: 5px 0; background: white; border-radius: 4px; border-left: 4px solid ${phase.color};">
                            <strong>${phase.name}</strong> - ${phase.duration} days
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div style="margin: 1rem 0; padding: 1rem; background: #fff0f0; border-radius: 6px;">
                <h4 style="color: #2c3e50; margin-bottom: 0.5rem;">💡 Engineering Notes:</h4>
                <div style="font-size: 0.9em; color: #666;">
                    <p>• Foundation depth calculated based on soil bearing capacity of ${SOIL_TYPES[currentSoilType]?.bearingCapacity || 150} kN/m²</p>
                    <p>• Concrete mix design as per IS 456-2000</p>
                    <p>• Load calculations as per IS 875 (Part 1 & 2)</p>
                    <p>• Brickwork as per IS 2212-1991</p>
                    <p>• Prices are estimates - actual costs may vary based on location and market conditions</p>
                </div>
            </div>
            
            <div class="tool-group" style="margin-top: 1rem;">
                <button onclick="generatePDFReport()" class="action-btn">📄 PDF Report</button>
                <button onclick="showPriceEditor()" class="action-btn">💰 Edit Prices</button>
                <button onclick="exportCalculation()" class="action-btn">📤 Export</button>
                <button onclick="location.href='designer.html'" class="action-btn primary">🎨 Open Designer</button>
            </div>
        `;
        
        resultsDiv.style.display = 'block';
        resultsDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (error) {
        console.error('Error displaying results:', error);
        materialList.innerHTML = `<div style="color: red; padding: 20px; text-align: center;">
            <h3>Error displaying results</h3>
            <p>Please try again with different inputs.</p>
        </div>`;
        resultsDiv.style.display = 'block';
    }
}

function generatePDFReport() {
    alert('PDF report generation would be implemented here! For now, you can print this page using Ctrl+P');
    window.print();
}

function showPriceEditor() {
    // Remove existing modal if any
    const existingModal = document.getElementById('priceModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const modal = document.createElement('div');
    modal.id = 'priceModal';
    modal.className = 'modal';
    modal.style.cssText = `
        display: block;
        position: fixed;
        z-index: 1000;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0,0,0,0.5);
    `;
    
    modal.innerHTML = `
        <div class="modal-content" style="
            background-color: #fefefe;
            margin: 5% auto;
            padding: 20px;
            border: 1px solid #888;
            width: 90%;
            max-width: 500px;
            border-radius: 8px;
            position: relative;
        ">
            <span class="close" onclick="document.getElementById('priceModal').remove()" style="
                color: #aaa;
                float: right;
                font-size: 28px;
                font-weight: bold;
                cursor: pointer;
                line-height: 1;
            ">&times;</span>
            <h2 style="margin-top: 0;">💰 Material Price Editor</h2>
            <div class="price-editor">
                ${Object.entries(MATERIAL_PRICES).map(([material, price]) => `
                    <div class="price-input-group" style="margin: 10px 0; display: flex; align-items: center; gap: 10px;">
                        <label style="flex: 1; font-weight: bold;">${material.charAt(0).toUpperCase() + material.slice(1)}:</label>
                        <input type="number" id="price-${material}" value="${price}" 
                               onchange="updateMaterialPrice('${material}', this.value)"
                               style="padding: 5px; border: 1px solid #ddd; border-radius: 4px; width: 100px;">
                        <span style="color: #666;">${getPriceUnit(material)}</span>
                    </div>
                `).join('')}
            </div>
            <div style="margin-top: 20px; display: flex; gap: 10px;">
                <button onclick="savePriceSettings()" style="background: #27ae60; color: white; padding: 10px 20px; border: none; border-radius: 6px; cursor: pointer; flex: 1;">
                    💾 Save Prices
                </button>
                <button onclick="resetPriceSettings()" style="background: #e74c3c; color: white; padding: 10px 20px; border: none; border-radius: 6px; cursor: pointer; flex: 1;">
                    🔄 Reset
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function getPriceUnit(material) {
    const units = {
        cement: '/bag', sand: '/ton', aggregate: '/ton', bricks: '/brick',
        steel: '/kg', paint: '/liter', labor: '/sq ft', finishing: '/sq ft'
    };
    return units[material] || '';
}

function updateMaterialPrice(material, price) {
    const numPrice = parseFloat(price);
    if (!isNaN(numPrice) && numPrice > 0) {
        MATERIAL_PRICES[material] = numPrice;
    }
}

function savePriceSettings() {
    try {
        localStorage.setItem('materialPrices', JSON.stringify(MATERIAL_PRICES));
        showNotification('Material prices saved successfully!');
        
        const modal = document.getElementById('priceModal');
        if (modal) {
            modal.remove();
        }
        
        // Recalculate if we have results
        const resultsDiv = document.getElementById('results');
        if (resultsDiv && resultsDiv.style.display === 'block') {
            calculateMaterials();
        }
    } catch (error) {
        console.error('Error saving price settings:', error);
        alert('Error saving prices. Please try again.');
    }
}

function resetPriceSettings() {
    if (confirm('Reset all prices to default values?')) {
        const defaultPrices = {
            cement: 400, sand: 1200, aggregate: 1000, bricks: 8,
            steel: 60, paint: 300, labor: 250, finishing: 200
        };
        Object.assign(MATERIAL_PRICES, defaultPrices);
        savePriceSettings();
    }
}

function loadPriceSettings() {
    try {
        const savedPrices = localStorage.getItem('materialPrices');
        if (savedPrices) {
            const parsedPrices = JSON.parse(savedPrices);
            Object.assign(MATERIAL_PRICES, parsedPrices);
        }
    } catch (error) {
        console.error('Error loading price settings:', error);
    }
}

function exportCalculation() {
    try {
        const areaInput = document.getElementById('area');
        const floorsInput = document.getElementById('floors');
        const qualitySelect = document.getElementById('quality');
        
        if (!areaInput || !floorsInput || !qualitySelect) {
            alert('Required form elements not found');
            return;
        }
        
        const area = parseFloat(areaInput.value) || 0;
        const floors = parseInt(floorsInput.value) || 1;
        const quality = qualitySelect.value || 'standard';
        const totalArea = area * floors;
        
        const foundationData = calculateFoundationRequirements(totalArea, quality, currentSoilType);
        const superstructureData = calculateSuperstructureMaterials(totalArea, quality);
        const materials = {
            foundation_cement: foundationData.cement,
            foundation_sand: foundationData.sand,
            foundation_aggregate: foundationData.aggregate,
            foundation_steel: foundationData.steel,
            super_cement: superstructureData.cement,
            super_sand: superstructureData.sand,
            super_bricks: superstructureData.bricks,
            super_steel: superstructureData.steel,
            super_paint: superstructureData.paint
        };
        const costs = calculateCosts(materials, totalArea);
        
        const report = `
CONSTRUCTION CALCULATION REPORT
===============================

PROJECT DETAILS:
• Total Area: ${totalArea.toLocaleString()} sq ft
• Floors: ${floors}
• Quality: ${quality}
• Soil Type: ${SOIL_TYPES[currentSoilType]?.name || 'Medium Soil'}

COST SUMMARY:
• Total Materials: ₹${costs.total_materials.toLocaleString()}
• Total Labor: ₹${costs.total_labor.toLocaleString()}
• GRAND TOTAL: ₹${costs.grand_total.toLocaleString()}

MATERIALS REQUIRED:
• Cement: ${materials.foundation_cement + materials.super_cement} bags
• Sand: ${materials.foundation_sand + materials.super_sand} tons
• Bricks: ${materials.super_bricks.toLocaleString()} bricks
• Steel: ${(materials.foundation_steel + materials.super_steel).toLocaleString()} kg
• Paint: ${materials.super_paint} liters

FOUNDATION DESIGN:
• Recommended Depth: ${foundationData.depth.toFixed(2)}m
• Soil Pressure: ${foundationData.soilPressure.toFixed(1)} kN/m²

TIMELINE:
• Total Duration: ${generateDetailedTimeline(totalArea, quality, floors).totalWeeks} weeks
• Start: ${new Date().toLocaleDateString()}

Generated on: ${new Date().toLocaleString()}
        `.trim();
        
        const blob = new Blob([report], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `construction-report-${new Date().getTime()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showNotification('Calculation exported successfully!');
    } catch (error) {
        console.error('Error exporting calculation:', error);
        alert('Error exporting calculation. Please try again.');
    }
}

// Template loading for calculator
function loadTemplate(templateId) {
    const template = TEMPLATES[templateId];
    if (template) {
        const areaInput = document.getElementById('area');
        const floorsInput = document.getElementById('floors');
        if (areaInput) areaInput.value = template.area;
        if (floorsInput) floorsInput.value = template.floors;
        showNotification(`${template.name} template loaded!`);
    } else {
        alert('Template not found');
    }
}

// Add CSS for modal if not already present
if (!document.querySelector('style#modal-styles')) {
    const style = document.createElement('style');
    style.id = 'modal-styles';
    style.textContent = `
        .modal {
            display: none;
            position: fixed;
            z-index: 1000;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0,0,0,0.5);
        }
        .modal-content {
            background-color: #fefefe;
            margin: 5% auto;
            padding: 20px;
            border: 1px solid #888;
            width: 90%;
            max-width: 500px;
            border-radius: 8px;
            position: relative;
        }
        .close {
            color: #aaa;
            float: right;
            font-size: 28px;
            font-weight: bold;
            cursor: pointer;
            line-height: 1;
        }
        .close:hover {
            color: black;
        }
    `;
    document.head.appendChild(style);
}