// script.js

// --- Global Variables ---
let currentWater = 70;
let currentTemp = 25.0;
let currentHum = 60;
let timeLabels = [];
let tempData = [];
let humData = [];
const maxDataPoints = 15;
let mainChart;

// --- Initialize when DOM is ready ---
document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initTheme();
    initNavigation();
    initChart();
    
    // Initial data point
    updateChartData();
    
    // Start simulations
    setInterval(simulateSensorData, 3000);
    setInterval(updateChartData, 3000);
    setInterval(simulateRainDrop, 300); // Randomly create rain drops if raining
});

// --- Theme Management ---
function initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlEl = document.documentElement;
    const icon = themeToggleBtn.querySelector('i');
    
    // Check local storage
    const savedTheme = localStorage.getItem('theme') || 'dark';
    htmlEl.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme, icon);

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlEl.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        htmlEl.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme, icon);
        
        // Re-init particles based on theme
        initParticles();
        
        // Update Chart colors
        updateChartColors(newTheme);
    });
}

function updateThemeIcon(theme, icon) {
    if (theme === 'light') {
        icon.className = 'fa-solid fa-moon';
    } else {
        icon.className = 'fa-solid fa-sun';
    }
}

// --- Navigation ---
function initNavigation() {
    const navbar = document.querySelector('.navbar');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    // Scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Active link highlight
        let current = '';
        const sections = document.querySelectorAll('section');
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (pageYOffset >= sectionTop - 100) {
                current = section.getAttribute('id');
            }
        });
        
        document.querySelectorAll('.nav-links a').forEach(a => {
            a.classList.remove('active');
            if (a.getAttribute('href') === `#${current}`) {
                a.classList.add('active');
            }
        });
    });

    // Mobile menu
    mobileMenuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const icon = mobileMenuBtn.querySelector('i');
        if (navLinks.classList.contains('active')) {
            icon.className = 'fa-solid fa-xmark';
        } else {
            icon.className = 'fa-solid fa-bars';
        }
    });
    
    // Close mobile menu on click
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            mobileMenuBtn.querySelector('i').className = 'fa-solid fa-bars';
        });
    });
}

// --- Particles.js ---
function initParticles() {
    const theme = document.documentElement.getAttribute('data-theme');
    const color = theme === 'light' ? '#3b82f6' : '#10b981';
    
    if(window.particlesJS) {
        particlesJS('particles-js', {
            "particles": {
                "number": { "value": 60, "density": { "enable": true, "value_area": 800 } },
                "color": { "value": color },
                "shape": { "type": "circle" },
                "opacity": { "value": 0.3, "random": false },
                "size": { "value": 3, "random": true },
                "line_linked": {
                    "enable": true,
                    "distance": 150,
                    "color": color,
                    "opacity": 0.2,
                    "width": 1
                },
                "move": {
                    "enable": true,
                    "speed": 2,
                    "direction": "none",
                    "random": false,
                    "straight": false,
                    "out_mode": "out",
                    "bounce": false
                }
            },
            "interactivity": {
                "detect_on": "canvas",
                "events": {
                    "onhover": { "enable": true, "mode": "grab" },
                    "onclick": { "enable": true, "mode": "push" },
                    "resize": true
                },
                "modes": {
                    "grab": { "distance": 140, "line_linked": { "opacity": 0.8 } },
                    "push": { "particles_nb": 4 }
                }
            },
            "retina_detect": true
        });
    }
}

// --- Chart.js ---
function initChart() {
    const ctx = document.getElementById('mainChart').getContext('2d');
    const theme = document.documentElement.getAttribute('data-theme');
    const gridColor = theme === 'light' ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)';
    const textColor = theme === 'light' ? '#475569' : '#94a3b8';

    mainChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: timeLabels,
            datasets: [
                {
                    label: 'Temperature (°C)',
                    data: tempData,
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    yAxisID: 'y'
                },
                {
                    label: 'Humidity (%)',
                    data: humData,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: {
                    labels: { color: textColor, font: { family: "'Inter', sans-serif" } }
                }
            },
            scales: {
                x: {
                    grid: { color: gridColor },
                    ticks: { color: textColor, font: { family: "'Inter', sans-serif" } }
                },
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: { display: true, text: 'Temp (°C)', color: textColor },
                    grid: { color: gridColor },
                    ticks: { color: textColor }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: { display: true, text: 'Humidity (%)', color: textColor },
                    grid: { drawOnChartArea: false },
                    ticks: { color: textColor }
                }
            }
        }
    });
}

function updateChartColors(theme) {
    if(!mainChart) return;
    const gridColor = theme === 'light' ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)';
    const textColor = theme === 'light' ? '#475569' : '#94a3b8';
    
    mainChart.options.scales.x.grid.color = gridColor;
    mainChart.options.scales.x.ticks.color = textColor;
    mainChart.options.scales.y.grid.color = gridColor;
    mainChart.options.scales.y.ticks.color = textColor;
    mainChart.options.scales.y.title.color = textColor;
    mainChart.options.scales.y1.ticks.color = textColor;
    mainChart.options.scales.y1.title.color = textColor;
    mainChart.options.plugins.legend.labels.color = textColor;
    mainChart.update();
}

function updateChartData() {
    const now = new Date();
    const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().padStart(2, '0')}`;
    
    timeLabels.push(timeString);
    tempData.push(currentTemp);
    humData.push(currentHum);
    
    if (timeLabels.length > maxDataPoints) {
        timeLabels.shift();
        tempData.shift();
        humData.shift();
    }
    
    if (mainChart) mainChart.update();
}

// --- Data Simulation & UI Updates ---
function simulateSensorData() {
    // 1. Temperature Simulation (Random walk between 20 and 40)
    let tempDelta = (Math.random() - 0.5) * 2;
    currentTemp = Math.max(20, Math.min(40, currentTemp + tempDelta));
    const tempStr = currentTemp.toFixed(1);
    document.getElementById('val-temp').innerText = tempStr;
    
    const tempBar = document.getElementById('bar-temp');
    const tempStatus = document.getElementById('status-temp');
    // Calculate percentage (20 to 40 range)
    const tempPercent = ((currentTemp - 20) / 20) * 100;
    tempBar.style.width = `${tempPercent}%`;
    
    if (currentTemp > 35) {
        tempBar.style.backgroundColor = 'var(--status-danger)';
        tempStatus.innerText = 'High Alert';
        tempStatus.style.color = 'var(--status-danger)';
    } else if (currentTemp > 30) {
        tempBar.style.backgroundColor = 'var(--status-warn)';
        tempStatus.innerText = 'Warning';
        tempStatus.style.color = 'var(--status-warn)';
    } else {
        tempBar.style.backgroundColor = 'var(--status-good)';
        tempStatus.innerText = 'Normal';
        tempStatus.style.color = 'var(--status-good)';
    }

    // 2. Humidity Simulation (Random walk between 30 and 90)
    let humDelta = Math.floor((Math.random() - 0.5) * 5);
    currentHum = Math.max(30, Math.min(90, currentHum + humDelta));
    document.getElementById('val-hum').innerText = currentHum;
    
    const humCirc = document.getElementById('circ-hum');
    humCirc.style.background = `conic-gradient(var(--secondary) ${currentHum * 3.6}deg, rgba(255,255,255,0.1) 0deg)`;

    // 3. Soil Moisture Simulation
    const soilRand = Math.random();
    const soilVal = document.getElementById('val-soil');
    const soilLevel = document.getElementById('soil-level');
    
    if (soilRand < 0.3) {
        soilVal.innerText = 'Dry';
        soilVal.style.color = 'var(--status-danger)';
        soilLevel.style.height = '20%';
        triggerAlert('Warning: Soil is too dry. Irrigation recommended.', 'warn');
    } else if (soilRand < 0.7) {
        soilVal.innerText = 'Moderate';
        soilVal.style.color = 'var(--status-good)';
        soilLevel.style.height = '60%';
    } else {
        soilVal.innerText = 'Wet';
        soilVal.style.color = 'var(--status-info)';
        soilLevel.style.height = '90%';
    }

    // 4. Rain Simulation
    const rainRand = Math.random();
    const rainVal = document.getElementById('val-rain');
    const rainAnim = document.getElementById('rain-anim');
    
    if (rainRand < 0.2) {
        rainVal.innerText = 'Rain Detected';
        rainVal.style.color = 'var(--status-info)';
        rainAnim.style.opacity = '1';
        window.isRaining = true;
    } else {
        rainVal.innerText = 'No Rain';
        rainVal.style.color = 'var(--text-secondary)';
        rainAnim.style.opacity = '0';
        window.isRaining = false;
    }

    // 5. LDR / Light Simulation
    const ldrRand = Math.random();
    const ldrVal = document.getElementById('val-ldr');
    const sun = document.querySelector('.the-sun');
    const moon = document.querySelector('.the-moon');
    
    if (ldrRand < 0.6) {
        ldrVal.innerText = 'Day Mode';
        sun.style.display = 'block';
        moon.style.display = 'none';
    } else {
        ldrVal.innerText = 'Night Mode';
        sun.style.display = 'none';
        moon.style.display = 'block';
    }

    // Water Level
     currentWater = Math.floor(Math.random() * 40) + 60;

    document.getElementById('val-water').textContent = currentWater;
    document.getElementById('bar-water').style.width = currentWater + '%';

    if(currentWater > 60){
      document.getElementById('status-water').textContent = 'Good';
    } else {
       document.getElementById('status-water').textContent = 'Low Water';
    }
    const healthText = document.getElementById('plant-health');
// update
if(currentTemp >= 20 && currentTemp <= 30 && currentHum >= 50 && currentHum <= 70){
    healthText.textContent = 'Plant is Healthy 🌱';
} else {
    healthText.textContent = 'Plant Needs Attention ⚠️';
}
}

// Generate animated raindrops
function simulateRainDrop() {
    if (!window.isRaining) return;
    
    const rainAnim = document.getElementById('rain-anim');
    const drop = document.createElement('div');
    drop.classList.add('drop');
    
    // Random position and delay
    drop.style.left = `${Math.random() * 100}%`;
    drop.style.animationDuration = `${0.5 + Math.random() * 0.5}s`;
    
    rainAnim.appendChild(drop);
    
    // Remove after animation completes to prevent DOM bloat
    setTimeout(() => {
        drop.remove();
    }, 1000);
}

// --- Notifications ---
function triggerAlert(message, type = 'info') {
    // Only show alert occasionally to avoid spamming
    if (Math.random() > 0.3) return; 

    const panel = document.getElementById('notification-panel');
    
    // Max 3 alerts
    if (panel.children.length >= 3) {
        panel.removeChild(panel.lastChild);
    }
    
    const item = document.createElement('div');
    item.className = `notification-item ${type}`;
    
    let iconClass = 'fa-info-circle';
    if (type === 'warn') iconClass = 'fa-triangle-exclamation';
    if (type === 'alert') iconClass = 'fa-circle-exclamation';
    
    item.innerHTML = `<i class="fa-solid ${iconClass}"></i> ${message}`;
    
    panel.insertBefore(item, panel.firstChild);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (item.parentNode === panel) {
            item.style.opacity = '0';
            setTimeout(() => {
                if (item.parentNode === panel) panel.removeChild(item);
            }, 500);
        }
    }, 5000);
}
