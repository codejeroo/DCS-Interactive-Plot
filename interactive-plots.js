/**
 * Interactive Canvas Plots for Digital Control Systems
 * Handles pole sliders, step response animation, Nyquist plots, and parameter space visualization
 */

const plotUtils = {
    // Color scheme matching the presentation
    colors: {
        darkOlive: '#41431B',
        sage: '#AEB784',
        beige: '#E3DBBB',
        cream: '#F8F3E1',
        stable: '#10b981',
        unstable: '#ef4444',
        marginal: '#f59e0b'
    },

    // Calculate poles from characteristic polynomial
    calculatePoles(coefficients) {
        const a = coefficients[0];
        const b = coefficients[1];
        const c = coefficients[2];
        
        const discriminant = b * b - 4 * a * c;
        
        if (discriminant >= 0) {
            const sqrt = Math.sqrt(discriminant);
            const real1 = (-b + sqrt) / (2 * a);
            const real2 = (-b - sqrt) / (2 * a);
            return [
                { real: real1, imag: 0 },
                { real: real2, imag: 0 }
            ];
        } else {
            const real = -b / (2 * a);
            const imag = Math.sqrt(-discriminant) / (2 * a);
            return [
                { real: real, imag: imag },
                { real: real, imag: -imag }
            ];
        }
    },

    // Check if pole is inside unit circle (stable)
    isStable(pole) {
        const magnitude = Math.sqrt(pole.real * pole.real + pole.imag * pole.imag);
        return magnitude < 1;
    },

    // Get stability status for display
    getStabilityStatus(poles) {
        const allStable = poles.every(p => this.isStable(p));
        if (allStable) return { status: 'STABLE', class: 'stable', color: this.colors.stable };
        
        const anyUnstable = poles.some(p => {
            const mag = Math.sqrt(p.real * p.real + p.imag * p.imag);
            return mag > 1;
        });
        if (anyUnstable) return { status: 'UNSTABLE', class: 'unstable', color: this.colors.unstable };
        
        return { status: 'MARGINAL', class: 'marginal', color: this.colors.marginal };
    },

    // Scale coordinates from math space to canvas space
    scaleToCanvas(mathX, mathY, canvasWidth, canvasHeight, scale = 150) {
        const centerX = canvasWidth / 2;
        const centerY = canvasHeight / 2;
        return {
            x: centerX + mathX * scale,
            y: centerY - mathY * scale
        };
    }
};

/**
 * Pole Slider Interactive Plot
 * User slides to vary gain K, poles move in real-time
 */
function initPoleSlider(canvasId, outputId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    function drawPoleSlider(K) {
        // Clear canvas
        ctx.fillStyle = plotUtils.colors.cream;
        ctx.fillRect(0, 0, width, height);

        // Unit circle
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = 150;

        // Draw unit circle background (stable region)
        ctx.fillStyle = plotUtils.colors.beige;
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.fill();
        ctx.globalAlpha = 1.0;

        ctx.strokeStyle = plotUtils.colors.sage;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.stroke();

        // Axes
        ctx.strokeStyle = plotUtils.colors.darkOlive;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(30, centerY);
        ctx.lineTo(width - 30, centerY);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(centerX, 30);
        ctx.lineTo(centerX, height - 30);
        ctx.stroke();

        // Improved pole calculation: system becomes unstable as K increases
        // Base system with conjugate poles
        const baseReal = 0.5;
        const baseImag = 0.5;
        
        // Scale magnitude with K: at K=0, |p|≈0.707; at K≈1.5, |p|>1 (unstable)
        const baseMagnitude = Math.sqrt(baseReal * baseReal + baseImag * baseImag);
        const scaledMagnitude = baseMagnitude + K * 0.20; // Increases with K
        
        // Keep angle constant, scale magnitude
        const angle = Math.atan2(baseImag, baseReal);
        const pole1 = {
            real: scaledMagnitude * Math.cos(angle),
            imag: scaledMagnitude * Math.sin(angle)
        };
        const pole2 = {
            real: scaledMagnitude * Math.cos(angle),
            imag: -scaledMagnitude * Math.sin(angle)
        };

        // Draw poles
        const p1 = plotUtils.scaleToCanvas(pole1.real, pole1.imag, width, height, radius);
        const p2 = plotUtils.scaleToCanvas(pole2.real, pole2.imag, width, height, radius);

        const magnitude = scaledMagnitude;
        const isStable = magnitude < 1;

        ctx.fillStyle = isStable ? plotUtils.colors.stable : plotUtils.colors.unstable;
        ctx.beginPath();
        ctx.arc(p1.x, p1.y, 10, 0, 2 * Math.PI);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p2.x, p2.y, 10, 0, 2 * Math.PI);
        ctx.fill();

        // Draw pole trajectories (locus from K=0)
        ctx.strokeStyle = plotUtils.colors.sage;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        const k_steps = K / 0.1;
        for (let i = 0; i < k_steps; i++) {
            const k_val = i * 0.1;
            const mag_prev = baseMagnitude + k_val * 0.15;
            const mag_curr = baseMagnitude + (k_val + 0.1) * 0.15;
            
            const p1_prev = plotUtils.scaleToCanvas(mag_prev * Math.cos(angle), mag_prev * Math.sin(angle), width, height, radius);
            const p1_curr = plotUtils.scaleToCanvas(mag_curr * Math.cos(angle), mag_curr * Math.sin(angle), width, height, radius);
            
            ctx.beginPath();
            ctx.moveTo(p1_prev.x, p1_prev.y);
            ctx.lineTo(p1_curr.x, p1_curr.y);
            ctx.stroke();
        }
        ctx.setLineDash([]);

        // Labels
        ctx.fillStyle = plotUtils.colors.darkOlive;
        ctx.font = 'bold 14px Arial';
        ctx.fillText('Re[z]', width - 50, centerY + 25);
        ctx.fillText('Im[z]', centerX + 25, 35);
        ctx.font = 'bold 16px Arial';
        ctx.fillText(`|p| = ${magnitude.toFixed(3)}`, 15, 25);

        // Update display with slider value
        const K_display = document.getElementById('K-display');
        if (K_display) {
            K_display.textContent = K.toFixed(2);
        }

        // Update output
        if (outputId) {
            document.getElementById(outputId).innerHTML = 
                `<strong>K = ${K.toFixed(2)}</strong> | Poles: ${pole1.real.toFixed(3)} ± ${Math.abs(pole1.imag).toFixed(3)}j<br/>` +
                `Magnitude: ${magnitude.toFixed(3)} | <span class="stability-indicator ${isStable ? 'stable' : 'unstable'}">${isStable ? '✓ STABLE' : '✗ UNSTABLE'}</span><br/>` +
                `<span style="font-size: 0.85em; color: var(--dark-olive);">Transition to unstable around K ≈ 1.5</span>`;
        }
    }

    return {
        update: drawPoleSlider,
        draw: () => drawPoleSlider(0)
    };
}

/**
 * Step Response Animation
 * Shows how output responds over time as poles change
 */
function initStepResponse(canvasId, K) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const maxSamples = 50;

    function generateStepResponse(K, numSamples = maxSamples) {
        // Match pole slider's pole magnitude calculation
        // Base magnitude: sqrt(0.5^2 + 0.5^2) ≈ 0.707
        // Scale with K: magnitude increases by 0.20 per unit K
        const baseMagnitude = Math.sqrt(0.5 * 0.5 + 0.5 * 0.5);
        const poleMagnitude = baseMagnitude + K * 0.20;
        
        // System is stable when |pole| < 1, unstable when |pole| >= 1
        const isStable = poleMagnitude < 1;
        
        const response = [];
        
        if (isStable) {
            // Stable response: exponential decay with oscillation
            for (let k = 0; k < numSamples; k++) {
                // Decay envelope multiplied by oscillation
                const decay = Math.pow(poleMagnitude, k);
                const oscillation = 1 + 0.6 * Math.cos(k * 0.5);
                const y = decay * oscillation;
                response.push(y);
            }
        } else {
            // Unstable response: exponential growth
            for (let k = 0; k < numSamples; k++) {
                const growth = Math.pow(poleMagnitude, k);
                const oscillation = 1 + 0.3 * Math.cos(k * 0.5);
                const y = growth * oscillation;
                response.push(Math.min(y, 20)); // Cap at 20 for visualization
            }
        }
        
        return { response, isStable, magnitude: poleMagnitude };
    }

    function drawStepResponse(K) {
        ctx.fillStyle = plotUtils.colors.cream;
        ctx.fillRect(0, 0, width, height);

        const { response, isStable, magnitude } = generateStepResponse(K);
        const maxY = Math.max(...response.map(Math.abs), 1.5);
        const marginX = 40;
        const marginY = 60;
        const plotWidth = width - 2 * marginX;
        const plotHeight = height - 2 * marginY;

        // Background color indicating stability
        ctx.fillStyle = isStable ? plotUtils.colors.beige : '#ffebee';
        ctx.globalAlpha = 0.2;
        ctx.fillRect(marginX, marginY, plotWidth, plotHeight);
        ctx.globalAlpha = 1.0;

        // Draw axes
        ctx.strokeStyle = plotUtils.colors.darkOlive;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(marginX, marginY);
        ctx.lineTo(marginX, height - marginY);
        ctx.lineTo(width - marginX, height - marginY);
        ctx.stroke();

        // Draw horizontal line at y=1 (reference)
        ctx.strokeStyle = plotUtils.colors.sage;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        const refY = height - marginY - ((1) / (maxY + 0.5)) * plotHeight;
        ctx.beginPath();
        ctx.moveTo(marginX, refY);
        ctx.lineTo(width - marginX, refY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw grid
        ctx.strokeStyle = plotUtils.colors.beige;
        ctx.lineWidth = 0.5;
        for (let i = 0; i <= 5; i++) {
            const y = marginY + (i / 5) * plotHeight;
            ctx.beginPath();
            ctx.moveTo(marginX, y);
            ctx.lineTo(width - marginX, y);
            ctx.stroke();
        }

        // Draw response curve with thick line
        ctx.strokeStyle = isStable ? plotUtils.colors.stable : plotUtils.colors.unstable;
        ctx.lineWidth = 3;
        ctx.beginPath();
        
        for (let i = 0; i < response.length; i++) {
            const x = marginX + (i / maxSamples) * plotWidth;
            const y = height - marginY - ((response[i]) / (maxY + 0.5)) * plotHeight;
            
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Draw circle markers at each sample point
        ctx.fillStyle = isStable ? plotUtils.colors.stable : plotUtils.colors.unstable;
        for (let i = 0; i < response.length; i += 5) {
            const x = marginX + (i / maxSamples) * plotWidth;
            const y = height - marginY - ((response[i]) / (maxY + 0.5)) * plotHeight;
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, 2 * Math.PI);
            ctx.fill();
        }

        // Axis labels
        ctx.fillStyle = plotUtils.colors.darkOlive;
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Sample (k)', width / 2, height - 10);
        
        ctx.save();
        ctx.translate(12, height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.textAlign = 'center';
        ctx.fillText('Amplitude y(k)', 0, 0);
        ctx.restore();

        // Status indicator
        ctx.textAlign = 'left';
        ctx.font = 'bold 18px Arial';
        ctx.fillStyle = isStable ? plotUtils.colors.stable : plotUtils.colors.unstable;
        const statusText = isStable ? '✓ STABLE' : '✗ UNSTABLE';
        ctx.fillText(statusText, marginX + 10, marginY - 25);
        
        // Stability info
        ctx.font = 'bold 13px Arial';
        ctx.fillStyle = plotUtils.colors.darkOlive;
        ctx.fillText(`K = ${K.toFixed(2)} | |pole| = ${magnitude.toFixed(3)}`, marginX + 10, marginY - 5);
        
        if (isStable) {
            ctx.font = '12px Arial';
            ctx.fillStyle = plotUtils.colors.sage;
            ctx.fillText('Response decays to zero (exponential decay)', marginX + 10, marginY + 15);
        } else {
            ctx.font = '12px Arial';
            ctx.fillStyle = plotUtils.colors.unstable;
            ctx.fillText('Response grows without bound (UNSTABLE!)', marginX + 10, marginY + 15);
        }

        // Reference line label
        ctx.font = '11px Arial';
        ctx.fillStyle = plotUtils.colors.sage;
        ctx.textAlign = 'left';
        ctx.fillText('Initial = 1.0', width - marginX + 5, refY - 5);

        // Update slider display value
        const display = document.getElementById('step-K-display');
        if (display) {
            display.textContent = K.toFixed(2);
        }
    }

    return { update: drawStepResponse, draw: () => drawStepResponse(K) };
}

/**
 * Nyquist Plot Animation
 * Shows open-loop frequency response as frequency varies
 */
function initNyquistPlot(canvasId, omega_start = 0, omega_end = Math.PI) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    function getOpenLoopFrequencyResponse(omega, K = 1) {
        // Example: L(e^jωT) for a simple system
        // This is simplified for visualization
        const realPart = K * (Math.cos(omega) - 0.5) / (1 + 0.3 * omega);
        const imagPart = K * (Math.sin(omega) - 0.3) / (1 + 0.3 * omega);
        return { real: realPart, imag: imagPart };
    }

    function drawNyquistPlot(omega) {
        ctx.fillStyle = plotUtils.colors.cream;
        ctx.fillRect(0, 0, width, height);

        const centerX = width / 2;
        const centerY = height / 2;
        const scale = 100;

        // Draw axes
        ctx.strokeStyle = plotUtils.colors.darkOlive;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(30, centerY);
        ctx.lineTo(width - 30, centerY);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(centerX, 30);
        ctx.lineTo(centerX, height - 30);
        ctx.stroke();

        // Draw critical point (-1, 0)
        ctx.fillStyle = plotUtils.colors.unstable;
        ctx.beginPath();
        ctx.arc(centerX - scale, centerY, 7, 0, 2 * Math.PI);
        ctx.fill();

        // Draw Nyquist curve (from ω = 0 to π)
        ctx.strokeStyle = plotUtils.colors.sage;
        ctx.lineWidth = 3;
        ctx.beginPath();

        let isFirst = true;
        for (let w = 0; w <= Math.PI; w += Math.PI / 50) {
            const resp = getOpenLoopFrequencyResponse(w);
            const x = centerX + resp.real * scale;
            const y = centerY - resp.imag * scale;

            if (isFirst) {
                ctx.moveTo(x, y);
                isFirst = false;
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();

        // Highlight current frequency point
        const currentResp = getOpenLoopFrequencyResponse(omega);
        const currentX = centerX + currentResp.real * scale;
        const currentY = centerY - currentResp.imag * scale;

        ctx.fillStyle = plotUtils.colors.stable;
        ctx.beginPath();
        ctx.arc(currentX, currentY, 6, 0, 2 * Math.PI);
        ctx.fill();

        // Labels
        ctx.fillStyle = plotUtils.colors.darkOlive;
        ctx.font = 'bold 14px Arial';
        ctx.fillText('Re', width - 40, centerY + 20);
        ctx.fillText('Im', centerX + 20, 30);
        ctx.fillText(`ω = ${omega.toFixed(2)} rad/s`, 15, 25);
        ctx.fillText('(-1,0) Critical', centerX - scale - 40, centerY + 30);
        
        // Update slider display
        const display = document.getElementById('omega-display');
        if (display) {
            display.textContent = omega.toFixed(2);
        }
    }

    return { update: drawNyquistPlot, draw: () => drawNyquistPlot(0) };
}

/**
 * Parameter Space Visualization (2D)
 * Shows stable/unstable regions as gain and damping vary
 */
function initParameterSpace(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const marginX = 50;
    const marginY = 50;
    const plotWidth = width - 2 * marginX;
    const plotHeight = height - 2 * marginY;

    // Limits
    const K_min = 0, K_max = 10;
    const zeta_min = 0.1, zeta_max = 2;

    // Current parameters (will be updated by event listeners)
    let currentK = 2.5;
    let currentZeta = 0.8;

    function isSystemStable(K, zeta) {
        // Better stability criterion for 2nd order discrete-time system
        // Characteristic equation affects poles based on K and damping ratio
        const T_s = 0.1;  // Sampling period
        const omega_n = 5; // Natural frequency
        
        // For a 2nd order system with damping, the pole magnitude depends on zeta
        // Using standard continuous to discrete mapping (matched pole method)
        let poleReal, poleImag;
        
        if (zeta >= 1) {
            // Overdamped: two real poles
            const lambda1 = -zeta * omega_n + omega_n * Math.sqrt(zeta * zeta - 1);
            const lambda2 = -zeta * omega_n - omega_n * Math.sqrt(zeta * zeta - 1);
            const z1 = Math.exp(lambda1 * T_s);
            const z2 = Math.exp(lambda2 * T_s);
            
            // For overdamped case, check larger pole
            poleReal = Math.max(z1, z2);
            poleImag = 0;
        } else {
            // Underdamped: complex conjugate poles
            const sigma = zeta * omega_n;
            const omega_d = omega_n * Math.sqrt(1 - zeta * zeta);
            
            // Continuous pole: -sigma ± j*omega_d
            // Discrete pole magnitude from matched pole method
            const magnitude_continuous = Math.sqrt(sigma * sigma + omega_d * omega_d);
            const magnitude_discrete = Math.exp(-sigma * T_s);
            
            poleReal = magnitude_discrete * Math.cos(omega_d * T_s);
            poleImag = magnitude_discrete * Math.sin(omega_d * T_s);
        }
        
        let magnitude = Math.sqrt(poleReal * poleReal + poleImag * poleImag);
        
        // Gain K affects pole magnitude (more realistic relationship)
        magnitude = magnitude * (1 + K * 0.05);
        
        return magnitude < 1.0;
    }

    function drawParameterSpace() {
        ctx.fillStyle = plotUtils.colors.cream;
        ctx.fillRect(0, 0, width, height);

        // Draw stability map as 2D grid
        const gridSize = 25;
        for (let i = 0; i < gridSize; i++) {
            for (let j = 0; j < gridSize; j++) {
                const K = K_min + (i / gridSize) * (K_max - K_min);
                const zeta = zeta_min + (j / gridSize) * (zeta_max - zeta_min);
                
                const stable = isSystemStable(K, zeta);
                ctx.fillStyle = stable ? plotUtils.colors.stable : plotUtils.colors.unstable;
                ctx.globalAlpha = 0.4;

                const x = marginX + (i / gridSize) * plotWidth;
                const y = marginY + (j / gridSize) * plotHeight;
                const cellWidth = plotWidth / gridSize;
                const cellHeight = plotHeight / gridSize;

                ctx.fillRect(x, y, cellWidth, cellHeight);
            }
        }
        ctx.globalAlpha = 1.0;

        // Draw axes
        ctx.strokeStyle = plotUtils.colors.darkOlive;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(marginX, height - marginY);
        ctx.lineTo(marginX, marginY);
        ctx.lineTo(width - marginX, marginY);
        ctx.stroke();

        // Axis labels
        ctx.fillStyle = plotUtils.colors.darkOlive;
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Gain K', width / 2, height - 10);
        
        ctx.save();
        ctx.translate(18, height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('Damping ζ', 0, 0);
        ctx.restore();

        // Tick marks and labels
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        for (let i = 0; i <= 5; i++) {
            const x = marginX + (i / 5) * plotWidth;
            const K_val = K_min + (i / 5) * (K_max - K_min);
            ctx.fillText(K_val.toFixed(1), x, height - marginY + 25);
        }

        ctx.textAlign = 'right';
        for (let j = 0; j <= 5; j++) {
            const y = height - marginY - (j / 5) * plotHeight;
            const zeta_val = zeta_min + (j / 5) * (zeta_max - zeta_min);
            ctx.fillText(zeta_val.toFixed(1), marginX - 15, y + 6);
        }

        // Draw current operating point
        const pointX = marginX + ((currentK - K_min) / (K_max - K_min)) * plotWidth;
        const pointY = height - marginY - ((currentZeta - zeta_min) / (zeta_max - zeta_min)) * plotHeight;
        
        // Circle marker for current point
        ctx.fillStyle = plotUtils.colors.darkOlive;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pointX, pointY, 12, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
        
        // Add crosshair
        ctx.strokeStyle = plotUtils.colors.darkOlive;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(marginX, pointY);
        ctx.lineTo(width - marginX, pointY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(pointX, marginY);
        ctx.lineTo(pointX, height - marginY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Legend
        ctx.font = 'bold 13px Arial';
        ctx.textAlign = 'left';
        ctx.fillStyle = plotUtils.colors.stable;
        ctx.fillRect(width - 180, 15, 16, 16);
        ctx.fillStyle = plotUtils.colors.darkOlive;
        ctx.fillText('Stable Region', width - 155, 28);

        ctx.fillStyle = plotUtils.colors.unstable;
        ctx.fillRect(width - 180, 45, 16, 16);
        ctx.fillStyle = plotUtils.colors.darkOlive;
        ctx.fillText('Unstable Region', width - 155, 58);

        // Current status box
        const status = isSystemStable(currentK, currentZeta) ? 'STABLE' : 'UNSTABLE';
        const statusColor = isSystemStable(currentK, currentZeta) ? plotUtils.colors.stable : plotUtils.colors.unstable;
        ctx.font = 'bold 12px Arial';
        ctx.fillStyle = statusColor;
        ctx.fillText(`Current: K=${currentK.toFixed(2)}, ζ=${currentZeta.toFixed(2)} → ${status}`, 
                     width - 180, height - 15);
    }

    function updateFromInputs() {
        const K_input = document.querySelector('[data-param="K-2d"]');
        const zeta_input = document.querySelector('[data-param="zeta-2d"]');
        
        if (K_input) currentK = parseFloat(K_input.value) || 2.5;
        if (zeta_input) currentZeta = parseFloat(zeta_input.value) || 0.8;
        
        drawParameterSpace();
    }

    // Set up event listeners after initial draw
    setTimeout(() => {
        const K_input = document.querySelector('[data-param="K-2d"]');
        const zeta_input = document.querySelector('[data-param="zeta-2d"]');
        
        if (K_input) {
            K_input.addEventListener('input', updateFromInputs);
            K_input.addEventListener('change', updateFromInputs);
        }
        
        if (zeta_input) {
            zeta_input.addEventListener('input', updateFromInputs);
            zeta_input.addEventListener('change', updateFromInputs);
        }
    }, 100);

    return { 
        update: drawParameterSpace, 
        draw: drawParameterSpace,
        setParameters: (K, zeta) => {
            currentK = K;
            currentZeta = zeta;
            drawParameterSpace();
        }
    };
}

// Export functions for use in HTML
window.plotUtils = plotUtils;
window.initPoleSlider = initPoleSlider;
window.initStepResponse = initStepResponse;
window.initNyquistPlot = initNyquistPlot;
window.initParameterSpace = initParameterSpace;
