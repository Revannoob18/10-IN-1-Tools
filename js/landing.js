// Landing Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Force black background theme
    document.body.style.background = '#0a0a0a';
    document.body.style.transition = 'none';

    // Performance optimization - limit background elements
    let backgroundElementCount = 0;
    const maxBackgroundElements = 25;

    // Loading screen (only if it exists)
    const loadingScreen = document.getElementById('loading-screen');

    if (loadingScreen) {
        // Immediately hide loading screen to show content
        loadingScreen.style.display = 'none';
    }

    // Scroll reveal animation
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    // Observe all elements with 'reveal' class
    document.querySelectorAll('.reveal').forEach(el => {
        observer.observe(el);
    });

    // Add reveal class to sections
    document.querySelectorAll('section').forEach(section => {
        section.classList.add('reveal');
    });

    // Enhanced navbar scroll effect with smooth transition
    const navbar = document.querySelector('.navbar');
    let lastScrollTop = 0;
    let navbarVisible = true;

    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (scrollTop > lastScrollTop && scrollTop > 100 && navbarVisible) {
            // Scrolling down - hide navbar
            navbar.style.transform = 'translateY(-100%)';
            navbarVisible = false;
        } else if (scrollTop < lastScrollTop && !navbarVisible) {
            // Scrolling up - show navbar
            navbar.style.transform = 'translateY(0)';
            navbarVisible = true;
        }

        lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;

        // Parallax effect for hero background
        const heroBg = document.querySelector('.hero-bg');
        if (heroBg && scrollTop < window.innerHeight) {
            heroBg.style.transform = `translateY(${scrollTop * 0.5}px)`;
        }
    });

    // Add scroll-based reveal animations
    const scrollObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    // Observe sections for scroll animations
    document.querySelectorAll('section').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(50px)';
        section.style.transition = 'all 0.8s ease';
        scrollObserver.observe(section);
    });

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Enhanced Particle animation with floating effect
    function createParticle() {
        const particle = document.createElement('div');
        particle.className = 'floating-particle';

        // Random properties for variety
        const size = Math.random() * 8 + 3; // 3-11px
        const colors = ['rgba(255, 255, 255, 0.7)', 'rgba(200, 200, 200, 0.6)', 'rgba(150, 150, 150, 0.5)', 'rgba(102, 126, 234, 0.4)', 'rgba(240, 147, 251, 0.4)'];
        const color = colors[Math.floor(Math.random() * colors.length)];

        particle.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: particleFloat ${Math.random() * 12 + 18}s linear infinite;
            pointer-events: none;
            box-shadow: 0 0 ${size * 2}px ${color.replace('0.7', '0.3').replace('0.6', '0.25').replace('0.5', '0.2').replace('0.4', '0.15')};
        `;

        const particlesContainer = document.querySelector('.particles');
        if (particlesContainer) {
            particlesContainer.appendChild(particle);
        }

        setTimeout(() => {
            if (particle.parentNode) {
                particle.remove();
            }
        }, 30000);
    }

    // Create particles more frequently and with more variety
    setInterval(createParticle, 600);

    // Create geometric shapes periodically
    setInterval(createGeometricShape, 3000);

    // Create initial background elements immediately
    for (let i = 0; i < 5; i++) {
        createGeometricShape();
        createFloatingDot();
        createFlowingCurve();
    }
    createTwinklingStar();
    createGridPattern();

    // Create floating geometric shapes
    function createGeometricShape() {
        const shapes = ['circle', 'square', 'triangle', 'diamond', 'hexagon'];
        const shape = shapes[Math.floor(Math.random() * shapes.length)];

        const element = document.createElement('div');
        element.className = `geometric-shape ${shape}`;

        // Random properties
        const size = Math.random() * 60 + 20; // 20-80px
        const colors = [
            'rgba(255, 255, 255, 0.1)',
            'rgba(200, 200, 200, 0.08)',
            'rgba(150, 150, 150, 0.06)',
            'rgba(100, 100, 100, 0.08)',
            'rgba(80, 80, 80, 0.06)',
            'rgba(60, 60, 60, 0.08)'
        ];
        const color = colors[Math.floor(Math.random() * colors.length)];

        // Random position
        const startX = Math.random() * 100;
        const startY = Math.random() * 100;

        element.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            left: ${startX}%;
            top: ${startY}%;
            animation: geometricFloat ${Math.random() * 20 + 30}s linear infinite;
            animation-delay: ${Math.random() * 10}s;
            pointer-events: none;
            z-index: 0;
        `;

        // Add shape-specific styles
        switch(shape) {
            case 'circle':
                element.style.borderRadius = '50%';
                break;
            case 'triangle':
                element.style.width = '0';
                element.style.height = '0';
                element.style.borderLeft = `${size/2}px solid transparent`;
                element.style.borderRight = `${size/2}px solid transparent`;
                element.style.borderBottom = `${size}px solid ${color}`;
                element.style.background = 'none';
                break;
            case 'diamond':
                element.style.transform = 'rotate(45deg)';
                break;
            case 'hexagon':
                element.style.clipPath = 'polygon(50% 0%, 93.3% 25%, 93.3% 75%, 50% 100%, 6.7% 75%, 6.7% 25%)';
                break;
        }

        addBackgroundElement(element);

        // Remove after animation cycle
        setTimeout(() => {
            removeBackgroundElement(element);
        }, 50000);
    }

    // Create organic wave shapes
    function createWaveShape() {
        const wave = document.createElement('div');
        wave.className = 'wave-shape';

        const width = Math.random() * 200 + 100; // 100-300px
        const height = Math.random() * 40 + 20; // 20-60px
        const colors = [
            'rgba(255, 255, 255, 0.05)',
            'rgba(200, 200, 200, 0.04)',
            'rgba(150, 150, 150, 0.03)',
            'rgba(100, 100, 100, 0.04)'
        ];
        const color = colors[Math.floor(Math.random() * colors.length)];

        wave.style.cssText = `
            position: absolute;
            width: ${width}px;
            height: ${height}px;
            background: ${color};
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            border-radius: ${height/2}px;
            animation: waveFlow ${Math.random() * 25 + 35}s ease-in-out infinite;
            animation-delay: ${Math.random() * 15}s;
            pointer-events: none;
            z-index: 0;
            transform: rotate(${Math.random() * 360}deg);
        `;

        addBackgroundElement(wave);

        setTimeout(() => {
            removeBackgroundElement(wave);
        }, 60000);
    }

    // Create wave shapes periodically
    setInterval(createWaveShape, 5000);

    // Create floating dots periodically
    setInterval(createFloatingDot, 2000);

    // Create flowing curves periodically
    setInterval(createFlowingCurve, 6000);

    // Create grid patterns periodically
    setInterval(createGridPattern, 8000);

    // Create twinkling stars periodically
    setInterval(createTwinklingStar, 4000);

    // Create floating dots
    function createFloatingDot() {
        const dot = document.createElement('div');
        dot.className = 'floating-dot';

        const size = Math.random() * 8 + 4; // 4-12px
        const colors = [
            'rgba(255, 255, 255, 0.4)',
            'rgba(200, 200, 200, 0.3)',
            'rgba(150, 150, 150, 0.3)',
            'rgba(100, 100, 100, 0.3)',
            'rgba(80, 80, 80, 0.3)'
        ];
        const color = colors[Math.floor(Math.random() * colors.length)];

        dot.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: dotFloat ${Math.random() * 15 + 20}s ease-in-out infinite;
            animation-delay: ${Math.random() * 10}s;
            pointer-events: none;
            z-index: 0;
            box-shadow: 0 0 ${size * 2}px ${color.replace('0.4', '0.2').replace('0.3', '0.15')};
        `;

        addBackgroundElement(dot);

        setTimeout(() => {
            removeBackgroundElement(dot);
        }, 35000);
    }

    // Create flowing curve elements
    function createFlowingCurve() {
        const curve = document.createElement('div');
        curve.className = 'flowing-curve';

        const length = Math.random() * 150 + 100; // 100-250px
        const thickness = Math.random() * 3 + 1; // 1-4px
        const colors = [
            'rgba(255, 255, 255, 0.15)',
            'rgba(200, 200, 200, 0.12)',
            'rgba(150, 150, 150, 0.12)',
            'rgba(100, 100, 100, 0.12)'
        ];
        const color = colors[Math.floor(Math.random() * colors.length)];

        curve.style.cssText = `
            position: absolute;
            width: ${length}px;
            height: ${thickness}px;
            background: linear-gradient(45deg, transparent, ${color}, transparent);
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            border-radius: ${thickness/2}px;
            animation: curveFlow ${Math.random() * 30 + 40}s ease-in-out infinite;
            animation-delay: ${Math.random() * 20}s;
            pointer-events: none;
            z-index: 0;
            transform-origin: center;
        `;

        addBackgroundElement(curve);

        setTimeout(() => {
            removeBackgroundElement(curve);
        }, 70000);
    }

    // Create flowing curves periodically
    setInterval(createFlowingCurve, 6000);

    // Create subtle grid pattern
    function createGridPattern() {
        const grid = document.createElement('div');
        grid.className = 'grid-pattern';

        const size = Math.random() * 80 + 40; // 40-120px
        const opacity = Math.random() * 0.05 + 0.02; // 0.02-0.07

        grid.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            background-image:
                linear-gradient(rgba(255,255,255,${opacity}) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,${opacity}) 1px, transparent 1px);
            background-size: 20px 20px;
            animation: gridDrift ${Math.random() * 50 + 60}s linear infinite;
            animation-delay: ${Math.random() * 30}s;
            pointer-events: none;
            z-index: 0;
            border-radius: 10px;
        `;

        addBackgroundElement(grid);

        setTimeout(() => {
            removeBackgroundElement(grid);
        }, 110000);
    }

    // Create twinkling stars
    function createTwinklingStar() {
        const star = document.createElement('div');
        star.className = 'twinkling-star';

        const size = Math.random() * 3 + 1; // 1-4px
        const colors = [
            'rgba(255, 255, 255, 0.8)',
            'rgba(200, 200, 200, 0.6)',
            'rgba(150, 150, 150, 0.6)',
            'rgba(100, 100, 100, 0.7)'
        ];
        const color = colors[Math.floor(Math.random() * colors.length)];

        star.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            border-radius: 50%;
            animation: twinkle ${Math.random() * 3 + 2}s ease-in-out infinite;
            animation-delay: ${Math.random() * 5}s;
            pointer-events: none;
            z-index: 0;
            box-shadow: 0 0 ${size * 3}px ${color.replace('0.8', '0.4').replace('0.6', '0.3').replace('0.7', '0.4')};
        `;

        addBackgroundElement(star);

        setTimeout(() => {
            removeBackgroundElement(star);
        }, 10000);
    }

    // Performance optimization - limit background elements (moved to top)

    function addBackgroundElement(element) {
        if (backgroundElementCount >= maxBackgroundElements) {
            // Remove oldest element
            const oldestElement = document.querySelector('.hero-bg > :first-child');
            if (oldestElement) {
                oldestElement.remove();
                backgroundElementCount--;
            }
        }

        const heroBg = document.querySelector('.hero-bg');
        if (heroBg) {
            heroBg.appendChild(element);
            backgroundElementCount++;
        }
    }

    function removeBackgroundElement(element) {
        if (element.parentNode) {
            element.remove();
            backgroundElementCount--;
        }
    }

    // Add all background animation styles
    const backgroundStyle = document.createElement('style');
    backgroundStyle.textContent = `
        @keyframes floatingParticle {
            0% {
                transform: translateY(0px) translateX(0px) rotate(0deg);
                opacity: 0;
            }
            10% {
                opacity: 1;
            }
            90% {
                opacity: 1;
            }
            100% {
                transform: translateY(-100vh) translateX(${Math.random() * 200 - 100}px) rotate(360deg);
                opacity: 0;
            }
        }

        @keyframes geometricFloat {
            0% {
                transform: translateY(0px) translateX(0px) rotate(0deg);
                opacity: 0.3;
            }
            25% {
                transform: translateY(-30px) translateX(20px) rotate(90deg);
                opacity: 0.6;
            }
            50% {
                transform: translateY(-15px) translateX(-15px) rotate(180deg);
                opacity: 0.4;
            }
            75% {
                transform: translateY(-40px) translateX(10px) rotate(270deg);
                opacity: 0.7;
            }
            100% {
                transform: translateY(-60px) translateX(0px) rotate(360deg);
                opacity: 0.3;
            }
        }

        @keyframes waveFlow {
            0% {
                transform: translateY(0px) translateX(0px) scale(1) rotate(0deg);
                opacity: 0.2;
            }
            33% {
                transform: translateY(-25px) translateX(30px) scale(1.1) rotate(120deg);
                opacity: 0.4;
            }
            66% {
                transform: translateY(-10px) translateX(-20px) scale(0.9) rotate(240deg);
                opacity: 0.3;
            }
            100% {
                transform: translateY(-35px) translateX(0px) scale(1) rotate(360deg);
                opacity: 0.2;
            }
        }

        @keyframes curveFlow {
            0% {
                transform: translateY(0px) translateX(0px) rotate(0deg) scaleX(1);
                opacity: 0.3;
            }
            25% {
                transform: translateY(-20px) translateX(25px) rotate(45deg) scaleX(1.2);
                opacity: 0.5;
            }
            50% {
                transform: translateY(-5px) translateX(-15px) rotate(90deg) scaleX(0.8);
                opacity: 0.4;
            }
            75% {
                transform: translateY(-30px) translateX(10px) rotate(135deg) scaleX(1.1);
                opacity: 0.6;
            }
            100% {
                transform: translateY(-45px) translateX(0px) rotate(180deg) scaleX(1);
                opacity: 0.3;
            }
        }

        @keyframes gridDrift {
            0% {
                transform: translateY(0px) translateX(0px) rotate(0deg);
                opacity: 0.1;
            }
            33% {
                transform: translateY(-25px) translateX(35px) rotate(15deg);
                opacity: 0.2;
            }
            66% {
                transform: translateY(-10px) translateX(-25px) rotate(-10deg);
                opacity: 0.15;
            }
            100% {
                transform: translateY(-40px) translateX(0px) rotate(5deg);
                opacity: 0.1;
            }
        }

        .geometric-shape.circle {
            box-shadow: 0 0 20px rgba(255, 255, 255, 0.2);
        }

        .geometric-shape.square {
            box-shadow: 0 0 15px rgba(200, 200, 200, 0.15);
        }

        .geometric-shape.triangle {
            filter: drop-shadow(0 0 10px rgba(150, 150, 150, 0.2));
        }

        .geometric-shape.diamond {
            box-shadow: 0 0 25px rgba(100, 100, 100, 0.18);
        }

        .geometric-shape.hexagon {
            box-shadow: 0 0 18px rgba(80, 80, 80, 0.16);
        }

        .wave-shape {
            backdrop-filter: blur(1px);
        }

        @keyframes twinkle {
            0%, 100% {
                opacity: 0.3;
                transform: scale(1);
            }
            50% {
                opacity: 1;
                transform: scale(1.5);
            }
        }

        @keyframes dotFloat {
            0% {
                transform: translateY(0px) translateX(0px) rotate(0deg);
                opacity: 0.4;
            }
            25% {
                transform: translateY(-20px) translateX(15px) rotate(90deg);
                opacity: 0.7;
            }
            50% {
                transform: translateY(-10px) translateX(-10px) rotate(180deg);
                opacity: 0.5;
            }
            75% {
                transform: translateY(-25px) translateX(5px) rotate(270deg);
                opacity: 0.8;
            }
            100% {
                transform: translateY(-35px) translateX(0px) rotate(360deg);
                opacity: 0.4;
            }
        }

        @keyframes ripple-animation {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(backgroundStyle);

    // Mouse parallax effect for background
    document.addEventListener('mousemove', function(e) {
        const particles = document.querySelector('.particles');
        if (particles) {
            const x = (e.clientX / window.innerWidth - 0.5) * 20;
            const y = (e.clientY / window.innerHeight - 0.5) * 20;
            particles.style.transform = `translate(${x}px, ${y}px)`;
        }
    });

    // Enhanced feature cards hover effect with 3D tilt
    document.querySelectorAll('.feature-card').forEach(card => {
        card.addEventListener('mouseenter', function(e) {
            this.style.transform = 'translateY(-15px) scale(1.08) rotateX(5deg)';
            this.style.boxShadow = '0 20px 40px rgba(255, 255, 255, 0.4)';

            // Add glow effect to icon
            const icon = this.querySelector('.feature-icon');
            if (icon) {
                icon.style.animation = 'pulse 1s ease-in-out infinite';
            }
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1) rotateX(0deg)';
            this.style.boxShadow = '';

            const icon = this.querySelector('.feature-icon');
            if (icon) {
                icon.style.animation = '';
            }
        });

        // Mouse move for 3D tilt effect
        card.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;

            this.style.transform = `translateY(-15px) scale(1.08) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
    });

    // Enhanced tool cards hover effect
    document.querySelectorAll('.tool-card').forEach(card => {
        card.addEventListener('mouseenter', function(e) {
            this.style.transform = 'translateY(-10px) scale(1.05) rotateY(5deg)';
            this.style.boxShadow = '0 15px 30px rgba(255, 255, 255, 0.3)';

            // Animate icon
            const icon = this.querySelector('.tool-icon');
            if (icon) {
                icon.style.transform = 'scale(1.2) rotate(5deg)';
                icon.style.transition = 'transform 0.3s ease';
            }
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1) rotateY(0deg)';
            this.style.boxShadow = '';

            const icon = this.querySelector('.tool-icon');
            if (icon) {
                icon.style.transform = 'scale(1) rotate(0deg)';
            }
        });
    });

    // Dynamic background color change on scroll (removed for static red-blue hero)

    // Enhanced CTA button effects
    document.querySelectorAll('.cta-btn, .hero-cta').forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.animation = 'glow 1s ease-in-out infinite, pulse 1s ease-in-out infinite';
            this.style.transform = 'scale(1.05)';
        });

        button.addEventListener('mouseleave', function() {
            this.style.animation = 'glow 2s ease-in-out infinite';
            this.style.transform = 'scale(1)';
        });

        button.addEventListener('click', function(e) {
            // Enhanced ripple effect
            const ripple = document.createElement('span');
            ripple.className = 'ripple';
            this.appendChild(ripple);

            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.cssText = `
                position: absolute;
                border-radius: 50%;
                background: rgba(0, 0, 0, 0.8);
                transform: scale(0);
                animation: ripple-animation 0.8s linear;
                width: ${size}px;
                height: ${size}px;
                left: ${x + size/2}px;
                top: ${y + size/2}px;
                pointer-events: none;
            `;

            setTimeout(() => {
                ripple.remove();
            }, 800);

            // Add click feedback
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = 'scale(1.05)';
            }, 100);
        });
    });
});

// Force black background on window load
window.addEventListener('load', function() {
    document.body.style.background = '#0a0a0a';
    document.body.style.transition = 'none';
});