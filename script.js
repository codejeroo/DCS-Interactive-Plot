/**
 * Main presentation script
 * Handles slide navigation, parameter validation, and initialization
 */

let currentSlide = 0;
let lastDirection = 1; // 1 for forward, -1 for backward
let slides;
let progressBar;

// Enhanced parameter validation system
const parameterLimits = {
    K: { min: -1000, max: 1000, step: 0.01, description: 'Gain' },
    zeta: { min: 0.01, max: 2, step: 0.01, description: 'Damping Ratio' },
    omega_n: { min: 0.01, max: 100, step: 0.01, description: 'Natural Frequency' },
    T_s: { min: 0.001, max: 1, step: 0.001, description: 'Sampling Period' },
    phase_margin: { min: 0, max: 180, step: 1, description: 'Phase Margin (deg)' },
    gain_margin_db: { min: 0, max: 40, step: 0.1, description: 'Gain Margin (dB)' }
};

function validateParameter(paramName, value) {
    if (!parameterLimits[paramName]) {
        return { valid: true, value: value, message: '' };
    }
    
    const limits = parameterLimits[paramName];
    const numValue = parseFloat(value);
    
    if (isNaN(numValue)) {
        return { 
            valid: false, 
            value: value, 
            message: `Invalid input. Expected a number.` 
        };
    }
    
    if (numValue < limits.min) {
        return { 
            valid: false, 
            value: limits.min, 
            message: `${limits.description} cannot be less than ${limits.min}. Clamped to minimum.` 
        };
    }
    
    if (numValue > limits.max) {
        return { 
            valid: false, 
            value: limits.max, 
            message: `${limits.description} cannot exceed ${limits.max}. Clamped to maximum.` 
        };
    }
    
    return { valid: true, value: numValue, message: '' };
}

function applyParameterValidation(inputElement, paramName) {
    const validation = validateParameter(paramName, inputElement.value);
    inputElement.value = validation.value;
    
    if (!validation.valid) {
        inputElement.classList.add('error');
        const warningElement = document.getElementById(`${paramName}-warning`);
        if (warningElement) {
            warningElement.textContent = validation.message;
            warningElement.style.display = 'block';
        }
    } else {
        inputElement.classList.remove('error');
        const warningElement = document.getElementById(`${paramName}-warning`);
        if (warningElement) {
            warningElement.style.display = 'none';
        }
    }
    
    return validation.value;
}

function updateSlide() {
    slides.forEach((slide, index) => {
        if (index === currentSlide) {
            // Apply directional transition classes
            slide.classList.remove('slide-enter-left', 'slide-exit-left', 'slide-exit-right');
            if (lastDirection === 1) {
                slide.classList.add('slide-enter-left');
            } else {
                slide.classList.add('slide-enter-left');
            }
            // Use requestAnimationFrame to ensure class is applied before active
            setTimeout(() => {
                slide.classList.add('active');
                // Initialize interactive plots if they exist on this slide
                initializeInteractivePlots(slide);
                // Render math for this slide (async, non-blocking)
                if (window.MathJax && window.MathJax.typesetPromise) {
                    window.MathJax.typesetPromise([slide]).catch(() => {});
                }
            }, 10);
        } else {
            slide.classList.remove('active', 'slide-enter-left', 'slide-exit-left', 'slide-exit-right');
            if (currentSlide > index) {
                slide.classList.add('slide-exit-left');
            } else {
                slide.classList.add('slide-exit-right');
            }
        }
    });
    
    // Update progress bar
    const progress = ((currentSlide + 1) / slides.length) * 100;
    progressBar.style.width = `${progress}%`;
    
    // Button state with disabled attribute
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (currentSlide === 0) {
        prevBtn.disabled = true;
        prevBtn.style.opacity = '0.5';
    } else {
        prevBtn.disabled = false;
        prevBtn.style.opacity = '1';
    }
    
    if (currentSlide === slides.length - 1) {
        nextBtn.disabled = true;
        nextBtn.style.opacity = '0.5';
    } else {
        nextBtn.disabled = false;
        nextBtn.style.opacity = '1';
    }
}

function changeSlide(direction) {
    const newSlide = currentSlide + direction;
    if (newSlide < 0 || newSlide >= slides.length) return;
    
    lastDirection = direction;
    currentSlide = newSlide;
    updateSlide();
}

function initializeInteractivePlots(slide) {
    // Initialize pole slider if present
    const poleSliderCanvas = slide.querySelector('[data-plot="pole-slider"]');
    if (poleSliderCanvas) {
        const slider = slide.querySelector('[data-slider="K"]');
        const outputDiv = slide.querySelector('[data-output="pole-info"]');
        
        if (slider) {
            const plotObj = initPoleSlider(poleSliderCanvas.id, outputDiv ? outputDiv.id : null);
            const K = parseFloat(slider.value);
            plotObj.update(K);
            
            slider.addEventListener('input', (e) => {
                const K = parseFloat(e.target.value);
                plotObj.update(K);
            });
        }
    }

    // Initialize step response if present
    const stepResponseCanvas = slide.querySelector('[data-plot="step-response"]');
    if (stepResponseCanvas) {
        const slider = slide.querySelector('[data-slider="step-K"]');
        const plotObj = initStepResponse(stepResponseCanvas.id, 0);
        plotObj.draw();
        
        if (slider) {
            slider.addEventListener('input', (e) => {
                const K = parseFloat(e.target.value);
                plotObj.update(K);
            });
        }
    }

    // Initialize Nyquist plot if present
    const nyquistCanvas = slide.querySelector('[data-plot="nyquist"]');
    if (nyquistCanvas) {
        const slider = slide.querySelector('[data-slider="omega"]');
        const plotObj = initNyquistPlot(nyquistCanvas.id);
        plotObj.draw();
        
        if (slider) {
            slider.addEventListener('input', (e) => {
                const omega = parseFloat(e.target.value);
                plotObj.update(omega);
            });
        }
    }

    // Initialize parameter space if present
    const paramSpaceCanvas = slide.querySelector('[data-plot="parameter-space"]');
    if (paramSpaceCanvas) {
        const plotObj = initParameterSpace(paramSpaceCanvas.id);
        plotObj.draw();
        
        // Set up event listeners for parameter inputs
        const K_input = slide.querySelector('[data-param="K-2d"]');
        const zeta_input = slide.querySelector('[data-param="zeta-2d"]');
        
        const redrawParameterSpace = () => {
            const K = parseFloat(K_input?.value) || 2.5;
            const zeta = parseFloat(zeta_input?.value) || 0.8;
            plotObj.setParameters(K, zeta);
        };
        
        if (K_input) {
            K_input.addEventListener('input', redrawParameterSpace);
            K_input.addEventListener('change', redrawParameterSpace);
        }
        
        if (zeta_input) {
            zeta_input.addEventListener('input', redrawParameterSpace);
            zeta_input.addEventListener('change', redrawParameterSpace);
        }
    }
}

// Keyboard navigation and initialization - wrapped in DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize DOM references FIRST
    slides = document.querySelectorAll('.slide');
    progressBar = document.getElementById('progressBar');
    
    // Initial slide display - DO NOT WAIT FOR MATHJAX
    updateSlide();
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === ' ') {
            changeSlide(1);
        } else if (e.key === 'ArrowLeft') {
            changeSlide(-1);
        }
    });
    
    // Render math on active slide only (async, non-blocking)
    const renderMathForSlide = () => {
        if (window.MathJax && window.MathJax.typesetPromise) {
            const activeSlide = slides[currentSlide];
            if (activeSlide) {
                window.MathJax.typesetPromise([activeSlide]).catch(() => {});
            }
        }
    };
    
    // Initial math render (async)
    setTimeout(renderMathForSlide, 100);
});

// Export global functions for onclick handlers
window.changeSlide = changeSlide;
window.validateParameter = validateParameter;
window.applyParameterValidation = applyParameterValidation;

/**
 * Proper PDF export function that ensures all MathJax equations
 * are fully rendered before triggering browser's print dialog
 * Creates standalone PDF without any files or external dependencies
 */
window.exportToPDF = async function() {
    // Show visual feedback
    const exportBtn = document.querySelector('button[onclick="window.exportToPDF()"]');
    const originalText = exportBtn ? exportBtn.textContent : '📥 Export PDF';
    const originalBgColor = exportBtn?.style.backgroundColor;
    
    if (exportBtn) {
        exportBtn.textContent = '⏳ Rendering...';
        exportBtn.disabled = true;
        exportBtn.style.opacity = '0.6';
    }
    
    try {
        // Render math for all slides
        const allSlides = document.querySelectorAll('.slide');
        
        // Typeset all slides to ensure equations are fully rendered to SVG
        if (window.MathJax && window.MathJax.typesetPromise) {
            await window.MathJax.typesetPromise(Array.from(allSlides));
        }
        
        // Give rendering time to complete
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Use browser's native print-to-PDF functionality
        // This is completely standalone and creates only a single PDF file
        window.print();
        
    } catch (error) {
        console.error('Error preparing PDF export:', error);
        alert('Error preparing PDF. Please use "Print to PDF" from your print dialog.');
    } finally {
        // Restore button state
        if (exportBtn) {
            exportBtn.textContent = originalText;
            exportBtn.disabled = false;
            exportBtn.style.opacity = '1';
            if (originalBgColor) {
                exportBtn.style.backgroundColor = originalBgColor;
            }
        }
    }
};
