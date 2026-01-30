/* =================================================================
   VALENTINE'S PROPOSAL WEBSITE - HIGH PRECISION VERSION
   ================================================================= */

/* 1. CONFIGURATION */
const pages = [
    { file: 'index.html', name: 'START' },
    { file: 'page01.html', name: 'FEB, 25' },
    { file: 'page02.html', name: 'MAR, 25' },
    { file: 'page03.html', name: 'APR, 25' },
    { file: 'page04.html', name: 'MAY, 25' },
    { file: 'page05.html', name: 'JUN, 25' },
    { file: 'page06.html', name: 'JUL, 25' },
    { file: 'page07.html', name: 'AUG, 25' },
    { file: 'page08.html', name: 'SEP, 25' },
    { file: 'page09.html', name: 'NOV, 25' },
    { file: 'page10.html', name: 'DEC, 25' },
    { file: 'final.html', name: 'FINAL' }
];

/* 2. TYPEWRITER */
function typeWriter(elementId, text, baseSpeed = 90) {
    const el = document.getElementById(elementId);
    if (!el || el.dataset.typing === "1") return;

    el.dataset.typing = "1";
    el.innerHTML = "";
    el.classList.add("typing-cursor");

    let i = 0;
    (function type() {
        if (i < text.length) {
            const c = text[i++];
            el.innerHTML += c;
            let d = baseSpeed + (Math.random() * 40 - 20);
            if (c === ",") d *= 5;
            if (c === "." || c === "?") d *= 8;
            setTimeout(type, d);
        } else {
            delete el.dataset.typing;
            setTimeout(() => el.classList.remove("typing-cursor"), 2500);
        }
    })();
}

/* 3. PAGE TRANSITION */
function navigateTo(url) {
    let overlay = document.getElementById("transition-overlay");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "transition-overlay";
        document.body.appendChild(overlay);
    }
    overlay.innerHTML = "";
    overlay.classList.add("active");

    for (let i = 0; i < 8; i++) {
        const c = document.createElement("div");
        c.className = "trans-cloud";
        c.style.width = 200 + Math.random() * 300 + "px";
        c.style.height = 120 + Math.random() * 200 + "px";
        c.style.left = Math.random() * 100 + "%";
        c.style.top = Math.random() * 100 + "%";
        overlay.appendChild(c);
    }

    setTimeout(() => (window.location.href = url), 1200);
}

/* 4. SNAKE MAP WITH SIDE-TRAVELING HEARTS */
function createWindingMap() {
    const wrapper = document.createElement("div");
    wrapper.className = "roadmap-wrapper";

    const width = 140;
    const height = 750;
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "map-svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

    let pathName = location.pathname.split("/").pop() || "index.html";
    let activeIndex = pages.findIndex(p => p.file === pathName);
    if (activeIndex < 0) activeIndex = 0;

    let lastIndex = parseInt(sessionStorage.getItem("mapLastIndex"), 10);
    if (isNaN(lastIndex) || lastIndex > activeIndex) lastIndex = activeIndex;
    sessionStorage.setItem("mapLastIndex", activeIndex);

    const startT = lastIndex / (pages.length - 1);
    const stopT = activeIndex / (pages.length - 1);

    let fullPath = "";
    let heartPath = "";
    let first = true;

    const steps = 100;
    const waveHeight = height - 40;

    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const y = 20 + t * waveHeight;

        const baseX = 70 + Math.sin(t * Math.PI * 5) * 40;
        const heartX = baseX > 70 ? baseX - 28 : baseX + 28;

        fullPath += `${i === 0 ? "M" : "L"} ${baseX},${y} `;

        if (t >= startT - 0.001 && t <= stopT + 0.01) {
            heartPath += `${first ? "M" : "L"} ${heartX},${y} `;
            first = false;
        }
    }

    const road = document.createElementNS(svgNS, "path");
    road.setAttribute("d", fullPath);
    road.setAttribute("class", "map-path");
    svg.appendChild(road);

    const isMoving = lastIndex !== activeIndex;
    const dur = isMoving ? "2.5s" : "0s";

    ["❤️", "💖"].forEach((char, i) => {
        const g = document.createElementNS(svgNS, "g");
        const t = document.createElementNS(svgNS, "text");
        t.textContent = char;
        t.setAttribute("font-size", "18px");
        t.setAttribute("x", "-10");
        t.setAttribute("y", "8");

        const a = document.createElementNS(svgNS, "animateMotion");
        a.setAttribute("path", heartPath || "M 70,20");
        a.setAttribute("dur", dur);
        a.setAttribute("begin", isMoving ? `${i * 0.2}s` : "0s");
        a.setAttribute("fill", "freeze");

        g.appendChild(t);
        g.appendChild(a);
        svg.appendChild(g);
    });

    pages.forEach((p, i) => {
        const t = i / (pages.length - 1);
        const y = 20 + t * waveHeight;
        const x = 70 + Math.sin(t * Math.PI * 5) * 40;

        const g = document.createElementNS(svgNS, "g");
        g.onclick = () => navigateTo(p.file);

        const c = document.createElementNS(svgNS, "circle");
        c.setAttribute("cx", x);
        c.setAttribute("cy", y);
        c.setAttribute("r", "4");
        c.setAttribute("class", "map-dot");

        if (i === activeIndex) c.classList.add("active");
        else if (i < activeIndex) c.classList.add("past");

        const txt = document.createElementNS(svgNS, "text");
        txt.textContent = p.name;
        txt.setAttribute("x", x > 70 ? x - 15 : x + 15);
        txt.setAttribute("y", y + 4);
        txt.setAttribute("text-anchor", x > 70 ? "end" : "start");
        txt.setAttribute("class", "map-label");

        g.appendChild(c);
        g.appendChild(txt);
        svg.appendChild(g);
    });

    wrapper.appendChild(svg);
    document.body.appendChild(wrapper);
}

/* 5. HEART CURSOR TRAIL */
const cursorHearts = ["❤️","💖","✨","🌸"];
let lastTime = 0;

document.addEventListener("mousemove", e => {
    const now = Date.now();
    if (now - lastTime > 60) {
        lastTime = now;
        const h = document.createElement("div");
        h.className = "cursor-heart";
        h.innerText = cursorHearts[Math.floor(Math.random()*cursorHearts.length)];
        h.style.left = e.clientX + "px";
        h.style.top = e.clientY + "px";
        document.body.appendChild(h);
        setTimeout(() => h.remove(), 1000);
    }
});

/* INIT */
document.addEventListener("DOMContentLoaded", () => {
    createWindingMap();
});

/* FINAL BUTTON */
function moveButton() {
    const btn = document.getElementById("noBtn");
    if (!btn) return;
    btn.style.position = "fixed";
    btn.style.left = Math.random() * (innerWidth - btn.offsetWidth) + "px";
    btn.style.top = Math.random() * (innerHeight - btn.offsetHeight) + "px";
}
/* =================================================================
   FEATURE: ADVANCED COSMIC DUST (Glowing, Colliding, Color-Shifting)
   ================================================================= */
function initCosmicDust() {
    // 1. Setup Canvas
    const existingCanvas = document.getElementById('particle-canvas');
    if (existingCanvas) existingCanvas.remove(); // Clean up old one

    const canvas = document.createElement('canvas');
    canvas.id = 'particle-canvas';
    document.body.appendChild(canvas);
    
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    
    // 🎨 CONFIGURATION
    const particleCount = 70; // Fewer particles for better collision performance
    const connectionDist = 100;
    const mouseDist = 200;
    
    // Resize Handling
    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    // Mouse Tracking
    const mouse = { x: null, y: null };
    window.addEventListener('mousemove', e => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });
    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // 🌟 PARTICLE CLASS
    class Particle {
        constructor() {
            this.radius = Math.random() * 3 + 2; // Bigger size (2px to 5px)
            this.x = Math.random() * (width - this.radius * 2) + this.radius;
            this.y = Math.random() * (height - this.radius * 2) + this.radius;
            
            // Random Velocity
            this.vx = (Math.random() - 0.5) * 1.5; 
            this.vy = (Math.random() - 0.5) * 1.5;
            
            this.mass = this.radius; // Mass depends on size
            
            // Color Logic (Pink/Purple Range: Hue 280 - 340)
            this.hue = Math.floor(Math.random() * 60) + 280; 
            this.hueSpeed = 0.2; // How fast color changes
        }

        update() {
            // 1. Move
            this.x += this.vx;
            this.y += this.vy;

            // 2. Color Shifting (Cycle between Purple and Pink)
            this.hue += this.hueSpeed;
            if (this.hue > 340 || this.hue < 280) {
                this.hueSpeed = -this.hueSpeed; // Reverse color cycle
            }

            // 3. Wall Bouncing
            if (this.x - this.radius <= 0 || this.x + this.radius >= width) {
                this.vx = -this.vx;
            }
            if (this.y - this.radius <= 0 || this.y + this.radius >= height) {
                this.vy = -this.vy;
            }

            // 4. Mouse Antigravity (Push Away)
            if (mouse.x != null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx*dx + dy*dy);

                if (distance < mouseDist) {
                    const forceDirectionX = dx / distance;
                    const forceDirectionY = dy / distance;
                    const force = (mouseDist - distance) / mouseDist;
                    
                    // Gentle push
                    this.vx -= forceDirectionX * force * 0.5;
                    this.vy -= forceDirectionY * force * 0.5;
                }
            }
        }

        draw() {
            ctx.beginPath();
            
            // 🌟 GLOW EFFECT: Radial Gradient
            // Inner color is white/bright, Outer color is the dynamic hue
            const gradient = ctx.createRadialGradient(
                this.x, this.y, this.radius * 0.2, // Inner circle
                this.x, this.y, this.radius        // Outer circle
            );
            
            const colorMain = `hsla(${this.hue}, 100%, 70%, 1)`;
            const colorFade = `hsla(${this.hue}, 100%, 50%, 0)`;

            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)'); // Bright center
            gradient.addColorStop(0.4, colorMain);                // Main color
            gradient.addColorStop(1, colorFade);                  // Fade out

            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            
            // Extra Glow Shadow
            ctx.shadowBlur = 15;
            ctx.shadowColor = colorMain;
            
            ctx.fill();
            ctx.closePath();
            
            // Reset shadow for performance
            ctx.shadowBlur = 0;
        }
    }

    // 💥 COLLISION PHYSICS ENGINE
    function resolveCollisions() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const p1 = particles[i];
                const p2 = particles[j];

                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // Check collision
                if (distance < p1.radius + p2.radius) {
                    
                    // 1. Resolve Overlap (prevent sticking)
                    const overlap = (p1.radius + p2.radius - distance) / 2;
                    const nx = dx / distance; // Normal vector X
                    const ny = dy / distance; // Normal vector Y
                    
                    p1.x -= nx * overlap;
                    p1.y -= ny * overlap;
                    p2.x += nx * overlap;
                    p2.y += ny * overlap;

                    // 2. Elastic Collision (Velocity Swap)
                    // Simplified 1D collision formula along the normal vector
                    const v1n = p1.vx * nx + p1.vy * ny;
                    const v2n = p2.vx * nx + p2.vy * ny;

                    // Swap normal velocities (assuming roughly equal mass for visual smoothness)
                    // To make it physically accurate with mass:
                    const m1 = p1.mass;
                    const m2 = p2.mass;

                    const newV1n = (v1n * (m1 - m2) + 2 * m2 * v2n) / (m1 + m2);
                    const newV2n = (v2n * (m2 - m1) + 2 * m1 * v1n) / (m1 + m2);

                    // Update velocities
                    p1.vx = p1.vx + (newV1n - v1n) * nx;
                    p1.vy = p1.vy + (newV1n - v1n) * ny;
                    p2.vx = p2.vx + (newV2n - v2n) * nx;
                    p2.vy = p2.vy + (newV2n - v2n) * ny;
                }
            }
        }
    }

    // Init & Animate
    function init() {
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        
        // Use 'screen' mode to make overlapping particles glow brighter
        ctx.globalCompositeOperation = 'screen'; 

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }
        
        resolveCollisions(); // Check for bounces
        
        ctx.globalCompositeOperation = 'source-over'; // Reset
        requestAnimationFrame(animate);
    }

    init();
    animate();
}
/* =================================================================
   FEATURE: RISING GLITTER (Smaller, Sparkly, Gyro-Controlled)
   ================================================================= */
function initCosmicDust() {
    const existingCanvas = document.getElementById('particle-canvas');
    if (existingCanvas) existingCanvas.remove();

    const canvas = document.createElement('canvas');
    canvas.id = 'particle-canvas';
    document.body.appendChild(canvas);
    
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    
    // 🎨 CONFIGURATION
    const particleCount = 100; // Slightly more particles since they are smaller
    
    // 📱 GYROSCOPE STATE
    let windX = 0;
    let windY = -0.3; // Slower natural upward drift for glitter
    
    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    // 📱 GYROSCOPE LISTENER
    window.addEventListener('deviceorientation', (e) => {
        if (e.gamma !== null) windX = e.gamma / 20; 
        if (e.beta !== null) windY = -0.5 + ((e.beta - 45) / 50); 
    }, true);

    // 🖱️ MOUSE FALLBACK
    window.addEventListener('mousemove', e => {
        windX = (e.clientX - width/2) / (width/2) * 0.5; 
    });
    window.addEventListener('mouseout', () => { windX = 0; });

    // 🌟 GLITTER PARTICLE CLASS
    class Glitter {
        constructor() {
            this.reset(true);
        }

        reset(randomStart = false) {
            // 1. DECREASED SIZE (Tiny!)
            // Radius is now 0.3px to 1.5px
            this.radius = Math.random() * 1.2 + 0.3; 
            
            this.x = Math.random() * width;
            this.y = randomStart ? Math.random() * height : height + 10;
            
            // Movement
            this.vx = (Math.random() - 0.5) * 0.3; 
            this.vy = -(Math.random() * 0.3 + 0.1); // Slow rise
            
            // Color: Gold/Yellow hues for glitter
            this.hue = Math.floor(Math.random() * 30) + 45; // 45-75 (Gold-Yellow)
            
            // Glitter/Blink Properties
            this.alpha = Math.random(); 
            // Faster blink speed for sparkling effect
            this.blinkSpeed = 0.05 + Math.random() * 0.05; 
            this.blinkOffset = Math.random() * Math.PI * 2;
        }

        update() {
            this.x += this.vx + windX;
            this.y += this.vy + windY;

            // 2. GLITTER EFFECT (Sharp flickering)
            this.blinkOffset += this.blinkSpeed;
            // Instead of smooth sine, we use power to make peaks sharper
            // This creates sudden bright flashes (sparkles)
            let sineVal = (Math.sin(this.blinkOffset) + 1) / 2; // map to 0-1
            this.alpha = 0.1 + Math.pow(sineVal, 8) * 0.9; // Sharp peak up to 1.0

            // Wrapping
            if (this.y < -10) this.reset();
            if (this.y > height + 10) this.y = -10;
            if (this.x > width) this.x = 0;
            if (this.x < 0) this.x = width;
        }

        draw() {
            ctx.beginPath();
            
            // GLOW: Tiny hard center + larger soft glow
            const gradient = ctx.createRadialGradient(
                this.x, this.y, 0, // White hot center point
                this.x, this.y, this.radius * 6 // Large glow radius relative to tiny size
            );
            
            // Core is pure white for maximum sparkle
            gradient.addColorStop(0, `rgba(255, 255, 255, ${this.alpha})`); 
            // Mid color is the gold hue
            gradient.addColorStop(0.1, `hsla(${this.hue}, 100%, 70%, ${this.alpha * 0.8})`);   
            // Fade out
            gradient.addColorStop(1, `hsla(${this.hue}, 100%, 50%, 0)`);    

            ctx.fillStyle = gradient;
            // Draw a larger area to account for the glow, even though the particle core is small
            ctx.arc(this.x, this.y, this.radius * 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.closePath();
        }
    }

    function init() {
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Glitter());
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        // 'lighter' blend mode makes overlapping glitter super bright
        ctx.globalCompositeOperation = 'lighter'; 

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }
        
        ctx.globalCompositeOperation = 'source-over'; 
        requestAnimationFrame(animate);
    }

    init();
    animate();
}

initCosmicDust();
// Start the Lantern Loop (Spawn one every 3 seconds)
setInterval(createLantern, 3000);

// Spawn a few immediately so the screen isn't empty
setTimeout(createLantern, 500);
setTimeout(createLantern, 1500);
setTimeout(createLantern, 2500);
