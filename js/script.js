// Optimized JavaScript with performance and accessibility improvements
(function() {
    'use strict';

    // Use passive event listeners for better scrolling performance
    const supportsPassive = (() => {
        let supportsPassive = false;
        try {
            const opts = Object.defineProperty({}, 'passive', {
                get: function() {
                    supportsPassive = true;
                }
            });
            window.addEventListener('testPassive', null, opts);
            window.removeEventListener('testPassive', null, opts);
        } catch (e) {}
        return supportsPassive;
    })();

    const eventOptions = supportsPassive ? { passive: true } : false;

    // Request Animation Frame polyfill
    const raf = window.requestAnimationFrame || 
                window.webkitRequestAnimationFrame || 
                window.mozRequestAnimationFrame || 
                window.msRequestAnimationFrame || 
                function(callback) { return setTimeout(callback, 1000 / 60); };

    // DOM Ready
    const domReady = (callback) => {
        if (document.readyState !== 'loading') {
            callback();
        } else {
            document.addEventListener('DOMContentLoaded', callback, eventOptions);
        }
    };

    // Initialize when DOM is ready
    domReady(() => {
        // Mobile Menu Toggle with Accessibility
        const menuToggle = document.querySelector('.menu-toggle');
        const navMenu = document.querySelector('.nav-menu');
        const body = document.body;
        let isMenuOpen = false;

        // Toggle menu function
        const toggleMenu = (state) => {
            isMenuOpen = typeof state === 'boolean' ? state : !isMenuOpen;
            
            // Toggle classes
            menuToggle.classList.toggle('active', isMenuOpen);
            navMenu.classList.toggle('active', isMenuOpen);
            body.classList.toggle('no-scroll', isMenuOpen);
            
            // Update ARIA attributes
            menuToggle.setAttribute('aria-expanded', isMenuOpen);
            
            // Trap focus when menu is open
            if (isMenuOpen) {
                const focusableElements = navMenu.querySelectorAll('a, button, [tabindex="0"]');
                const firstFocusable = focusableElements[0];
                const lastFocusable = focusableElements[focusableElements.length - 1];
                
                // Focus first element
                firstFocusable.focus();
                
                // Trap focus within menu
                navMenu.addEventListener('keydown', trapFocus);
            } else {
                navMenu.removeEventListener('keydown', trapFocus);
            }
        };

        // Trap focus within menu when open
        function trapFocus(e) {
            if (e.key === 'Tab' || e.keyCode === 9) {
                const focusableElements = navMenu.querySelectorAll('a, button, [tabindex="0"]');
                const firstFocusable = focusableElements[0];
                const lastFocusable = focusableElements[focusableElements.length - 1];

                if (e.shiftKey) {
                    if (document.activeElement === firstFocusable) {
                        lastFocusable.focus();
                        e.preventDefault();
                    }
                } else {
                    if (document.activeElement === lastFocusable) {
                        firstFocusable.focus();
                        e.preventDefault();
                    }
                }
            } else if (e.key === 'Escape' || e.keyCode === 27) {
                toggleMenu(false);
                menuToggle.focus();
            }
        }

        // Toggle menu on button click
        menuToggle.addEventListener('click', (e) => {
            e.preventDefault();
            toggleMenu();
        }, false);

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (isMenuOpen && !navMenu.contains(e.target) && !menuToggle.contains(e.target)) {
                toggleMenu(false);
            }
        }, false);

        // Close menu on ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isMenuOpen) {
                toggleMenu(false);
                menuToggle.focus();
            }
        }, false);

        // Close menu when clicking on nav links
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                toggleMenu(false);
            });
        });

        // Product Gallery
        const galleryContainer = document.querySelector('.gallery-images');
        const galleryItems = document.querySelectorAll('.gallery-item');
        const mainProduct = document.querySelector('.main-product');
        const upArrow = document.querySelector('.nav-arrow.up');
        const downArrow = document.querySelector('.nav-arrow.down');
        let currentIndex = 0;
        let isAnimating = false;
        let galleryInterval;

        // Set first item as active by default
        const setInitialActive = () => {
            if (galleryItems.length > 0) {
                galleryItems[0].classList.add('active');
                // Preload the first image
                const firstImg = galleryItems[0].querySelector('img');
                if (firstImg && firstImg.complete) {
                    firstImg.classList.add('loaded');
                }
            }
        };

        // Update main product image with animation
        const updateMainImage = (item) => {
            if (isAnimating) return;
            isAnimating = true;
            
            const img = item.querySelector('img');
            
            // Fade out current image
            mainProduct.style.opacity = '0';
            
            // After fade out, update source and fade in
            setTimeout(() => {
                // Update main product image source
                const newSrc = img.src;
                
                // Use requestAnimationFrame for smooth transition
                raf(() => {
                    mainProduct.src = newSrc;
                    mainProduct.onload = () => {
                        mainProduct.style.opacity = '1';
                        isAnimating = false;
                    };
                    // Handle case where image is cached
                    if (mainProduct.complete) {
                        mainProduct.style.opacity = '1';
                        isAnimating = false;
                    }
                });
            }, 200); // Match this with your CSS transition time
        };

        // Update active state with animation
        const updateActiveState = (index) => {
            galleryItems.forEach((item, i) => {
                if (i === index) {
                    item.classList.add('active');
                    updateMainImage(item);
                } else {
                    item.classList.remove('active');
                }
            });
        };

        // Navigation arrows functionality
        const updateGallery = (direction) => {
            if (isAnimating) return;
            
            galleryItems[currentIndex].classList.remove('active');
            
            if (direction === 'up') {
                currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
            } else {
                currentIndex = (currentIndex + 1) % galleryItems.length;
            }
            
            updateActiveState(currentIndex);
            
            // Scroll gallery item into view on mobile
            if (window.innerWidth <= 1024) {
                galleryItems[currentIndex].scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest',
                    inline: 'center'
                });
            }
        };

        // Initialize gallery
        const initGallery = () => {
            setInitialActive();
            
            // Event delegation for gallery items
            galleryContainer.addEventListener('click', (e) => {
                const item = e.target.closest('.gallery-item');
                if (!item) return;
                
                e.preventDefault();
                const index = Array.from(galleryItems).indexOf(item);
                if (index !== -1) {
                    currentIndex = index;
                    updateActiveState(currentIndex);
                }
            });
            
            // Keyboard navigation
            document.addEventListener('keydown', (e) => {
                if (!galleryContainer.contains(document.activeElement)) return;
                
                switch(e.key) {
                    case 'ArrowUp':
                        e.preventDefault();
                        updateGallery('up');
                        break;
                    case 'ArrowDown':
                        e.preventDefault();
                        updateGallery('down');
                        break;
                }
            });
            
            // Swipe support for touch devices
            let touchStartY = 0;
            let touchEndY = 0;
            
            galleryContainer.addEventListener('touchstart', (e) => {
                touchStartY = e.changedTouches[0].screenY;
            }, eventOptions);
            
            galleryContainer.addEventListener('touchend', (e) => {
                touchEndY = e.changedTouches[0].screenY;
                handleSwipe();
            }, eventOptions);
            
            const handleSwipe = () => {
                const swipeThreshold = 50; // Minimum swipe distance
                const swipeDistance = touchEndY - touchStartY;
                
                if (Math.abs(swipeDistance) < swipeThreshold) return;
                
                if (swipeDistance > 0) {
                    // Swipe down - go to previous
                    updateGallery('up');
                } else {
                    // Swipe up - go to next
                    updateGallery('down');
                }
            };
            
            // Auto-rotate gallery (optional)
            const startAutoRotate = () => {
                galleryInterval = setInterval(() => {
                    if (!document.hidden) {
                        updateGallery('down');
                    }
                }, 5000);
            };
            
            // Start auto-rotation
            startAutoRotate();
            
            // Pause auto-rotation on hover
            galleryContainer.addEventListener('mouseenter', () => {
                clearInterval(galleryInterval);
            });
            
            galleryContainer.addEventListener('mouseleave', () => {
                clearInterval(galleryInterval);
                startAutoRotate();
            });
        };
        
        // Initialize the gallery if elements exist
        if (galleryContainer && galleryItems.length > 0) {
            initGallery();
            
            // Event listeners for navigation arrows
            if (upArrow && downArrow) {
                // Use non-passive event listeners since we need preventDefault
                upArrow.addEventListener('click', (e) => {
                    e.preventDefault();
                    updateGallery('up');
                }, { passive: false });
                
                downArrow.addEventListener('click', (e) => {
                    e.preventDefault();
                    updateGallery('down');
                }, { passive: false });
            }
        }

        // Animation on scroll functionality
        const animateOnScroll = () => {
            const elements = document.querySelectorAll('.animate-on-scroll');
            
            if ('IntersectionObserver' in window) {
                const observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('visible');
                            observer.unobserve(entry.target);
                        }
                    });
                }, {
                    root: null,
                    rootMargin: '0px',
                    threshold: 0.1
                });
                
                elements.forEach(element => {
                    observer.observe(element);
                });
            } else {
                // Fallback for browsers that don't support IntersectionObserver
                const checkIfInView = () => {
                    elements.forEach(element => {
                        const elementTop = element.getBoundingClientRect().top;
                        const windowHeight = window.innerHeight;
                        
                        if (elementTop < windowHeight - 100) {
                            element.classList.add('visible');
                        }
                    });
                };
                
                // Throttle scroll events for better performance
                let isScrolling;
                window.addEventListener('scroll', () => {
                    window.cancelAnimationFrame(isScrolling);
                    isScrolling = setTimeout(checkIfInView, 50);
                }, eventOptions);
                
                // Initial check
                checkIfInView();
            }
        };

        // Initialize animations when everything is loaded
        const initAnimations = () => {
            // Add loaded class to body to trigger animations
            document.body.classList.add('loaded');
            
            // Initialize scroll animations
            animateOnScroll();
            
            // Add smooth scrolling for anchor links
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function(e) {
                    e.preventDefault();
                    const targetId = this.getAttribute('href');
                    if (targetId === '#') return;
                    
                    const targetElement = document.querySelector(targetId);
                    if (targetElement) {
                        targetElement.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }
                });
            });
            
            // Add loading class to images for fade-in effect
            document.querySelectorAll('img').forEach(img => {
                if (img.complete) {
                    img.classList.add('loaded');
                } else {
                    img.addEventListener('load', function() {
                        this.classList.add('loaded');
                    });
                }
            });
        };
        
        // Run initialization when window is fully loaded
        if (document.readyState === 'complete') {
            initAnimations();
        } else {
            window.addEventListener('load', initAnimations);
        }
    });
})();
