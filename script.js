// ============================================================
// Theme Management (Default: Dark Mode)
// ============================================================
(function initThemeToggle() {
    const STORAGE_KEY = 'plezique-theme';
    const root = document.documentElement;

    function applyTheme(theme) {
        const normalized = theme === 'light' ? 'light' : 'dark';
        root.setAttribute('data-theme', normalized);
        try {
            localStorage.setItem(STORAGE_KEY, normalized);
        } catch (e) {
            // Ignore storage restrictions
        }

        const labelEl = document.querySelector('.theme-toggle-label');
        if (labelEl) {
            labelEl.textContent = normalized === 'dark' ? 'Dark mode' : 'Light mode';
        }
    }

    const initialTheme = root.getAttribute('data-theme') || 'dark';
    applyTheme(initialTheme);

    let transitionTimer = null;

    function toggleTheme(e) {
        const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        const nextTheme = current === 'dark' ? 'light' : 'dark';

        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            root.classList.add('theme-transitioning');
            clearTimeout(transitionTimer);
            transitionTimer = setTimeout(() => {
                root.classList.remove('theme-transitioning');
            }, 520);

            const ripple = document.createElement('div');
            ripple.className = 'theme-transition-ripple';
            if (e && e.currentTarget) {
                const rect = e.currentTarget.getBoundingClientRect();
                ripple.style.setProperty('--ripple-x', `${rect.left + rect.width / 2}px`);
                ripple.style.setProperty('--ripple-y', `${rect.top + rect.height / 2}px`);
            }
            ripple.style.setProperty(
                '--ripple-color',
                nextTheme === 'light' ? 'rgba(255, 255, 255, 0.42)' : 'rgba(106, 161, 124, 0.28)'
            );
            document.body.appendChild(ripple);
            ripple.addEventListener('animationend', () => ripple.remove());
        }

        applyTheme(nextTheme);
    }

    document.addEventListener('DOMContentLoaded', function () {
        applyTheme(root.getAttribute('data-theme') || 'dark');
        const desktopBtn = document.getElementById('themeToggleDesktop');
        const mobileBtn = document.getElementById('themeToggleMobile');
        if (desktopBtn) desktopBtn.addEventListener('click', toggleTheme);
        if (mobileBtn) mobileBtn.addEventListener('click', toggleTheme);
    });
})();

// ============================================================
// Sidebar Navigation (Collapsible, Live Time & Mobile Drawer)
// ============================================================
(function initSidebar() {
    const SIDEBAR_STORAGE_KEY = 'plezique-sidebar-collapsed';
    const root = document.documentElement;
    const sidebar = document.getElementById('sidebarNav');
    const collapseBtn = document.getElementById('sidebarCollapseBtn');
    const mobileToggleBtn = document.getElementById('mobileSidebarToggle');
    const backdrop = document.getElementById('sidebarBackdrop');

    function syncCollapseButtonState(collapsed) {
        if (!collapseBtn) return;
        collapseBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        collapseBtn.setAttribute('title', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
        collapseBtn.setAttribute('aria-label', collapsed ? 'Expand navigation sidebar' : 'Collapse navigation sidebar');
    }

    syncCollapseButtonState(root.classList.contains('sidebar-is-collapsed'));

    if (collapseBtn) {
        collapseBtn.addEventListener('click', function () {
            const isCollapsed = root.classList.toggle('sidebar-is-collapsed');
            syncCollapseButtonState(isCollapsed);
            try {
                localStorage.setItem(SIDEBAR_STORAGE_KEY, isCollapsed ? 'true' : 'false');
            } catch (e) {
                // Ignore storage restrictions
            }
        });
    }

    function openMobileSidebar() {
        if (!sidebar) return;
        sidebar.classList.add('mobile-open');
        if (backdrop) backdrop.classList.add('active');
        if (mobileToggleBtn) mobileToggleBtn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function closeMobileSidebar() {
        if (!sidebar) return;
        sidebar.classList.remove('mobile-open');
        if (backdrop) backdrop.classList.remove('active');
        if (mobileToggleBtn) mobileToggleBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    if (mobileToggleBtn) {
        mobileToggleBtn.addEventListener('click', function () {
            if (sidebar && sidebar.classList.contains('mobile-open')) {
                closeMobileSidebar();
            } else {
                openMobileSidebar();
            }
        });
    }

    if (backdrop) {
        backdrop.addEventListener('click', closeMobileSidebar);
    }

    if (sidebar) {
        sidebar.querySelectorAll('a.sidebar-link').forEach(link => {
            link.addEventListener('click', function () {
                if (window.innerWidth < 992) {
                    closeMobileSidebar();
                }
            });
        });
    }

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && sidebar && sidebar.classList.contains('mobile-open')) {
            closeMobileSidebar();
        }
    });

    window.addEventListener('resize', function () {
        if (window.innerWidth >= 992 && sidebar && sidebar.classList.contains('mobile-open')) {
            closeMobileSidebar();
        }
    });

    // Live Philippines Time (Asia/Manila)
    const timeValueEl = document.querySelector('#sidebarLocalTime .sidebar-time-value');
    function updateManilaTime() {
        if (!timeValueEl) return;
        try {
            const now = new Date();
            const formatted = new Intl.DateTimeFormat('en-US', {
                timeZone: 'Asia/Manila',
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            }).format(now);
            timeValueEl.textContent = formatted;
        } catch (e) {
            timeValueEl.textContent = 'PH Time';
        }
    }
    updateManilaTime();
    setInterval(updateManilaTime, 15000);
})();

// ============================================================
// Smooth Scrolling for Navigation Links
// ============================================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            const headerOffset = window.innerWidth >= 992 ? 20 : 84;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// ============================================================
// Scroll Progress Bar & Active Sidebar Section Highlight
// ============================================================
const scrollProgressBar = document.getElementById('scrollProgressBar');
const pageSections = document.querySelectorAll('section[id]');
const sidebarNavLinks = document.querySelectorAll('.sidebar-nav a.sidebar-link[href^="#"]');

function handleScrollEffects() {
    const scrollY = window.scrollY;

    // Progress bar
    if (scrollProgressBar) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
        scrollProgressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }

    // Active sidebar nav link
    if (pageSections.length > 0 && sidebarNavLinks.length > 0) {
        let current = '';
        const scrollPosition = window.pageYOffset + 180;

        pageSections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        // If scrolled near the very bottom, highlight Contact
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
            const lastSection = pageSections[pageSections.length - 1];
            if (lastSection) current = lastSection.getAttribute('id');
        }

        sidebarNavLinks.forEach(link => {
            link.classList.remove('active');
            if (current && link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }
}

window.addEventListener('scroll', handleScrollEffects, { passive: true });
handleScrollEffects();

// ============================================================
// Hero Interactive Network Topology Canvas
// ============================================================
(function initNetworkCanvas() {
    const canvas = document.getElementById('networkCanvas');
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let nodes = [];
    const mouse = { x: null, y: null, radius: 165 };

    function resize() {
        const rect = canvas.parentElement.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = rect.width;
        height = rect.height;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const targetCount = Math.max(24, Math.min(60, Math.floor((width * height) / 22000)));
        nodes = [];
        for (let i = 0; i < targetCount; i++) {
            nodes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.55,
                vy: (Math.random() - 0.5) * 0.55,
                radius: Math.random() * 2 + 1.5,
                isAmber: i % 7 === 0
            });
        }
    }

    canvas.parentElement.addEventListener('mousemove', function (e) {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    canvas.parentElement.addEventListener('mouseleave', function () {
        mouse.x = null;
        mouse.y = null;
    });

    function animate() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            n.x += n.vx;
            n.y += n.vy;

            if (n.x < 0 || n.x > width) n.vx *= -1;
            if (n.y < 0 || n.y > height) n.vy *= -1;

            // Connect nearby nodes
            for (let j = i + 1; j < nodes.length; j++) {
                const m = nodes[j];
                const dx = n.x - m.x;
                const dy = n.y - m.y;
                const dist = Math.hypot(dx, dy);
                if (dist < 145) {
                    const alpha = (1 - dist / 145) * 0.35;
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(106, 161, 124, ${alpha})`;
                    ctx.lineWidth = 1;
                    ctx.moveTo(n.x, n.y);
                    ctx.lineTo(m.x, m.y);
                    ctx.stroke();
                }
            }

            // Connect to cursor
            if (mouse.x !== null && mouse.y !== null) {
                const dx = n.x - mouse.x;
                const dy = n.y - mouse.y;
                const dist = Math.hypot(dx, dy);
                if (dist < mouse.radius) {
                    const alpha = (1 - dist / mouse.radius) * 0.65;
                    ctx.beginPath();
                    ctx.strokeStyle = n.isAmber
                        ? `rgba(235, 150, 30, ${alpha})`
                        : `rgba(142, 224, 169, ${alpha})`;
                    ctx.lineWidth = 1.2;
                    ctx.moveTo(n.x, n.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
            }

            // Draw node
            ctx.beginPath();
            ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
            ctx.fillStyle = n.isAmber ? 'rgba(235, 150, 30, 0.85)' : 'rgba(130, 214, 158, 0.85)';
            ctx.fill();
        }

        requestAnimationFrame(animate);
    }

    resize();
    window.addEventListener('resize', resize);
    animate();
})();

// ============================================================
// Cursor Spotlight Effect on Cards
// ============================================================
document.querySelectorAll('.spotlight-card').forEach(card => {
    card.addEventListener('mousemove', function (e) {
        const rect = this.getBoundingClientRect();
        this.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        this.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
});

// ============================================================
// IntersectionObserver Animations
// ============================================================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
};

// About Section Reveal
const aboutSection = document.querySelector('.about-section');
if (aboutSection) {
    const aboutObserver = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const image = entry.target.querySelector('.id-card-container');
                const content = entry.target.querySelector('.about-content');

                if (image) {
                    setTimeout(() => {
                        image.style.opacity = '1';
                        image.style.transform = 'translateY(0)';
                    }, 150);
                }
                if (content) {
                    setTimeout(() => {
                        content.style.opacity = '1';
                        content.style.transform = 'translateY(0)';
                    }, 300);
                }
                aboutObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    aboutObserver.observe(aboutSection);
}

// ID Card Flip Functionality
const idCard = document.getElementById('idCard');
if (idCard) {
    idCard.addEventListener('click', function () {
        this.classList.toggle('flipped');
    });
}

// Skills Section Reveal (Software icons)
const skillsSection = document.querySelector('.skills-section');
if (skillsSection) {
    const skillsObserver = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const icons = entry.target.querySelectorAll('.software-icon-item');
                icons.forEach((icon, index) => {
                    setTimeout(() => {
                        icon.style.opacity = '1';
                        icon.style.transform = 'translateY(0)';
                    }, index * 80);
                });
                skillsObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    skillsObserver.observe(skillsSection);
}

// Services / Capabilities Section Reveal
const servicesSection = document.querySelector('.services-section');
if (servicesSection) {
    const servicesObserver = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const serviceCards = entry.target.querySelectorAll('.service-card');
                serviceCards.forEach((card, index) => {
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, index * 100);
                });
                servicesObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    servicesObserver.observe(servicesSection);
}

// IT Projects Section Reveal
const itProjectsSection = document.querySelector('.it-projects-section');
if (itProjectsSection) {
    const itObserver = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const cards = entry.target.querySelectorAll('.it-project-card');
                cards.forEach((card, index) => {
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, index * 90);
                });
                itObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    itObserver.observe(itProjectsSection);
}

// Certificates & Seminars Section Reveal
const certificatesSection = document.querySelector('.certificates-section');
if (certificatesSection) {
    const certObserver = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const certCards = entry.target.querySelectorAll('.cert-card');
                certCards.forEach((card, index) => {
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, Math.min(index, 8) * 65);
                });
                certObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    certObserver.observe(certificatesSection);
}

// Graphic Design Portfolio Section Reveal
const portfolioSection = document.querySelector('.portfolio-section');
if (portfolioSection) {
    const portfolioObserver = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const portfolioItems = entry.target.querySelectorAll('.portfolio-item');
                portfolioItems.forEach((item, index) => {
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'translateY(0)';
                    }, index * 80);
                });
                portfolioObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    portfolioObserver.observe(portfolioSection);
}

// ============================================================
// Dual Filtering: IT Projects & Graphic Design Archive
// ============================================================
const itFilterButtons = document.querySelectorAll('.it-filter-btn');
const itProjectCards = document.querySelectorAll('.it-project-card');

itFilterButtons.forEach(button => {
    button.addEventListener('click', function () {
        itFilterButtons.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');

        const filterValue = this.getAttribute('data-it-filter');
        itProjectCards.forEach(card => {
            const cat = card.getAttribute('data-it-category');
            if (filterValue === 'all' || cat === filterValue) {
                card.style.display = 'flex';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 40);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'translateY(16px)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 260);
            }
        });
    });
});

const certFilterButtons = document.querySelectorAll('.cert-filter-btn');
const certCards = document.querySelectorAll('.cert-card');

certFilterButtons.forEach(button => {
    button.addEventListener('click', function () {
        certFilterButtons.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');

        const filterValue = this.getAttribute('data-cert-filter');
        certCards.forEach(card => {
            const certCategory = card.getAttribute('data-cert-category');
            if (filterValue === 'all' || certCategory === filterValue) {
                card.style.display = 'flex';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 40);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'translateY(16px)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 260);
            }
        });
    });
});

const designFilterButtons = document.querySelectorAll('.design-filter-btn');
const portfolioItems = document.querySelectorAll('.portfolio-item');

designFilterButtons.forEach(button => {
    button.addEventListener('click', function () {
        designFilterButtons.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');

        const filterValue = this.getAttribute('data-filter');
        portfolioItems.forEach(item => {
            const itemCategory = item.getAttribute('data-category');
            if (filterValue === 'all' || itemCategory === filterValue) {
                item.style.display = 'block';
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'translateY(0)';
                }, 40);
            } else {
                item.style.opacity = '0';
                item.style.transform = 'translateY(18px)';
                setTimeout(() => {
                    item.style.display = 'none';
                }, 260);
            }
        });
    });
});

// ============================================================
// Gallery Lightbox Functionality (Graphic Design Detail Pages)
// ============================================================
(function () {
    const lightbox = document.getElementById('galleryLightbox');
    if (!lightbox) return;

    const mainImage = document.getElementById('galleryMainImage');
    const thumbnailsContainer = document.getElementById('galleryThumbnails');
    const prevBtn = document.getElementById('galleryPrev');
    const nextBtn = document.getElementById('galleryNext');
    const closeBtn = document.getElementById('galleryClose');
    const zoomBtn = document.getElementById('galleryZoom');
    const fullscreenBtn = document.getElementById('galleryFullscreen');

    let currentIndex = 0;
    let images = [];

    function initGallery() {
        const galleryItems = document.querySelectorAll('.work-gallery-item img, .cert-preview img');
        if (galleryItems.length === 0) return;

        images = Array.from(galleryItems).map(img => img.src);

        thumbnailsContainer.innerHTML = '';
        images.forEach((thumb, index) => {
            const thumbnail = document.createElement('img');
            thumbnail.src = thumb;
            thumbnail.className = 'gallery-lightbox-thumbnail';
            thumbnail.dataset.index = index;
            thumbnail.addEventListener('click', () => goToImage(index));
            thumbnailsContainer.appendChild(thumbnail);
        });

        galleryItems.forEach((img, index) => {
            const galleryItem = img.parentElement;
            galleryItem.style.cursor = 'pointer';
            galleryItem.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                openGallery(index);
            });

            const certCard = img.closest('.cert-card');
            if (certCard) {
                const viewBtn = certCard.querySelector('.cert-view-btn');
                if (viewBtn) {
                    viewBtn.addEventListener('click', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        openGallery(index);
                    });
                }
            }
        });
    }

    function openGallery(index) {
        currentIndex = index;
        updateGallery();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeGallery() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    function updateGallery() {
        if (images.length === 0) return;

        mainImage.src = images[currentIndex];
        mainImage.style.transform = 'scale(1)';

        const thumbnails = thumbnailsContainer.querySelectorAll('.gallery-lightbox-thumbnail');
        thumbnails.forEach((thumb, index) => {
            if (index === currentIndex) {
                thumb.classList.add('active');
                thumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            } else {
                thumb.classList.remove('active');
            }
        });
    }

    function goToImage(index) {
        if (index < 0) index = images.length - 1;
        if (index >= images.length) index = 0;
        currentIndex = index;
        updateGallery();
    }

    function nextImage() {
        goToImage(currentIndex + 1);
    }

    function prevImage() {
        goToImage(currentIndex - 1);
    }

    if (prevBtn) prevBtn.addEventListener('click', prevImage);
    if (nextBtn) nextBtn.addEventListener('click', nextImage);
    if (closeBtn) closeBtn.addEventListener('click', closeGallery);

    document.addEventListener('keydown', function (e) {
        if (!lightbox.classList.contains('active')) return;

        switch (e.key) {
            case 'Escape':
                closeGallery();
                break;
            case 'ArrowLeft':
                prevImage();
                break;
            case 'ArrowRight':
                nextImage();
                break;
        }
    });

    lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) {
            closeGallery();
        }
    });

    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', function () {
            if (!document.fullscreenElement) {
                mainImage.requestFullscreen().catch(() => {});
            } else {
                document.exitFullscreen();
            }
        });
    }

    if (zoomBtn) {
        zoomBtn.addEventListener('click', function () {
            mainImage.style.transform = mainImage.style.transform === 'scale(2)' ? 'scale(1)' : 'scale(2)';
            mainImage.style.transition = 'transform 0.3s ease';
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initGallery);
    } else {
        initGallery();
    }
})();
