// Enhanced UI/UX Effects
document.addEventListener('DOMContentLoaded', function() {
    // Custom cursor effect
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    cursor.style.cssText = `
        position: fixed;
        width: 20px;
        height: 20px;
        background: linear-gradient(45deg, var(--accent-color), var(--accent-secondary));
        border-radius: 50%;
        pointer-events: none;
        z-index: 9999;
        transition: all 0.1s ease;
        mix-blend-mode: difference;
        opacity: 0;
    `;
    document.body.appendChild(cursor);

    const cursorDot = document.createElement('div');
    cursorDot.className = 'custom-cursor-dot';
    cursorDot.style.cssText = `
        position: fixed;
        width: 6px;
        height: 6px;
        background: #ffffff;
        border-radius: 50%;
        pointer-events: none;
        z-index: 10000;
        transition: all 0.05s ease;
        opacity: 0;
    `;
    document.body.appendChild(cursorDot);

    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    let dotX = 0, dotY = 0;

    document.addEventListener('mousemove', function(e) {
        mouseX = e.clientX;
        mouseY = e.clientY;

        cursor.style.opacity = '1';
        cursorDot.style.opacity = '1';
    });

    function updateCursor() {
        cursorX += (mouseX - cursorX) * 0.1;
        cursorY += (mouseY - cursorY) * 0.1;
        dotX += (mouseX - dotX) * 0.2;
        dotY += (mouseY - dotY) * 0.2;

        cursor.style.left = cursorX - 10 + 'px';
        cursor.style.top = cursorY - 10 + 'px';
        cursorDot.style.left = dotX - 3 + 'px';
        cursorDot.style.top = dotY - 3 + 'px';

        requestAnimationFrame(updateCursor);
    }
    updateCursor();

    // Cursor hover effects
    document.querySelectorAll('a, button, .tool-card, .feature-card, .cta-btn, .hero-cta').forEach(el => {
        el.addEventListener('mouseenter', function() {
            cursor.style.transform = 'scale(1.5)';
            cursor.style.background = 'linear-gradient(45deg, #ffffff, #e0e0e0)';
        });
        el.addEventListener('mouseleave', function() {
            cursor.style.transform = 'scale(1)';
            cursor.style.background = 'linear-gradient(45deg, var(--accent-color), var(--accent-secondary))';
        });
    });

    // Smooth scroll with momentum
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offsetTop = target.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Parallax scroll effect
    let scrollY = 0;
    function updateParallax() {
        const newScrollY = window.scrollY;
        const diff = newScrollY - scrollY;
        scrollY = newScrollY;

        // Parallax for hero background
        const heroBg = document.querySelector('.hero-bg');
        if (heroBg) {
            heroBg.style.transform = `translateY(${scrollY * 0.3}px)`;
        }

        // Parallax for particles
        const particles = document.querySelector('.particles');
        if (particles) {
            particles.style.transform = `translateY(${scrollY * 0.2}px)`;
        }

        requestAnimationFrame(updateParallax);
    }
    updateParallax();

    // Dynamic background color change based on scroll
    const body = document.body;
    window.addEventListener('scroll', function() {
        const scrollPercent = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
        const hue = scrollPercent * 360;

        // Subtle color shift for background
        if (scrollPercent > 0.1 && scrollPercent < 0.9) {
            body.style.background = `linear-gradient(135deg,
                hsl(${hue}, 70%, 20%) 0%,
                hsl(${hue + 60}, 70%, 25%) 100%)`;
        }
    });

    // Magnetic effect for buttons
    document.querySelectorAll('.cta-btn, .hero-cta, .tool-btn').forEach(btn => {
        btn.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            this.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px) scale(1.05)`;
        });

        btn.addEventListener('mouseleave', function() {
            this.style.transform = 'translate(0px, 0px) scale(1)';
        });
    });

    // Typing effect for hero title
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        const text = heroTitle.textContent;
        heroTitle.textContent = '';
        let i = 0;

        function typeWriter() {
            if (i < text.length) {
                heroTitle.textContent += text.charAt(i);
                i++;
                setTimeout(typeWriter, 50);
            }
        }

        // Start typing effect after a delay
        setTimeout(typeWriter, 1000);
    }

    // Staggered animation for tool cards
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const cardObserver = new IntersectionObserver(function(entries) {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0) scale(1)';
                }, index * 100);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.tool-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(50px) scale(0.9)';
        card.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        cardObserver.observe(card);
    });

    // Ripple effect for buttons
    function createRipple(event, element) {
        const circle = document.createElement('span');
        const diameter = Math.max(element.clientWidth, element.clientHeight);
        const radius = diameter / 2;

        const rect = element.getBoundingClientRect();
        circle.style.width = circle.style.height = diameter + 'px';
        circle.style.left = event.clientX - rect.left - radius + 'px';
        circle.style.top = event.clientY - rect.top - radius + 'px';
        circle.classList.add('ripple-effect');

        circle.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.3);
            transform: scale(0);
            animation: ripple-animation 0.6s linear;
            pointer-events: none;
            z-index: 1;
        `;

        element.appendChild(circle);

        setTimeout(() => {
            circle.remove();
        }, 600);
    }

    document.querySelectorAll('.cta-btn, .hero-cta, .tool-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            createRipple(e, this);
        });
    });

    // Add ripple animation styles
    const rippleStyle = document.createElement('style');
    rippleStyle.textContent = `
        @keyframes ripple-animation {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(rippleStyle);

    // Performance optimization - reduce animations on low-end devices
    if ('deviceMemory' in navigator && navigator.deviceMemory < 4) {
        document.documentElement.style.setProperty('--animation-duration', '0.3s');
    }

    // Add loading animation for tool cards
    document.querySelectorAll('.tool-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.animationPlayState = 'paused';
        });

        card.addEventListener('mouseleave', function() {
            this.style.animationPlayState = 'running';
        });
    });
});