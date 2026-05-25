// Phoenix Travels Interactive Scripts

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================================================
  // 1. Preloader logic
  // ==========================================================================
  const preloader = document.getElementById('preloader');
  
  window.addEventListener('load', () => {
    // Small timeout to allow logo line animation to finish elegantly
    setTimeout(() => {
      preloader.classList.add('fade-out');
      
      // Initialize GSAP Entry animations once loader is gone
      initGSAPEntry();
    }, 1200);
  });

  // Fallback: hide preloader if load event takes too long
  setTimeout(() => {
    if (!preloader.classList.contains('fade-out')) {
      preloader.classList.add('fade-out');
      initGSAPEntry();
    }
  }, 4000);

  // ==========================================================================
  // Animated Phoenix Logo Transition System
  // ==========================================================================
  const heroPlaceholder = document.getElementById('hero-logo-placeholder');
  const navPlaceholder = document.getElementById('nav-logo-placeholder');
  const animatingLogo = document.getElementById('animating-logo-container');

  let startX = 0, startY = 0, startW = 0, startH = 0;
  let endX = 0, endY = 0, endW = 0, endH = 0;
  let measurementTimeout = null;

  function measureLogoPositions() {
    if (!heroPlaceholder || !navPlaceholder || !animatingLogo) return;
    
    // Clear styles for accurate layout bounding box calculations
    animatingLogo.style.left = '';
    animatingLogo.style.top = '';
    animatingLogo.style.width = '';
    animatingLogo.style.height = '';
    animatingLogo.classList.remove('at-hero');

    const scrollY = window.scrollY || window.pageYOffset;

    // 1. Measure Hero position (unaffected by header sticky state)
    const heroRect = heroPlaceholder.getBoundingClientRect();
    startX = heroRect.left;
    startY = heroRect.top + scrollY;
    startW = heroRect.width;
    startH = heroRect.height;

    // 2. Measure Header Nav position (force scrolled state to get final docked target)
    const headerEl = document.getElementById('header');
    if (headerEl) {
      const wasScrolled = headerEl.classList.contains('scrolled');
      const originalTransition = headerEl.style.transition;
      
      // Temporarily disable transition and force scrolled class
      headerEl.style.transition = 'none';
      if (!wasScrolled) {
        headerEl.classList.add('scrolled');
      }
      
      // Force layout reflow
      headerEl.offsetHeight;

      const navRect = navPlaceholder.getBoundingClientRect();
      endX = navRect.left;
      endY = navRect.top;
      endW = navRect.width;
      endH = navRect.height;

      // Restore original header state
      if (!wasScrolled) {
        headerEl.classList.remove('scrolled');
      }
      headerEl.offsetHeight; // Force layout reflow
      headerEl.style.transition = originalTransition;
    } else {
      const navRect = navPlaceholder.getBoundingClientRect();
      endX = navRect.left;
      endY = navRect.top;
      endW = navRect.width;
      endH = navRect.height;
    }

    updateLogoFlight(scrollY);
  }

  const scrollThreshold = 350;

  function updateLogoFlight(scrollY) {
    if (!heroPlaceholder || !navPlaceholder || !animatingLogo) return;

    const p = Math.max(0, Math.min(1, scrollY / scrollThreshold));

    if (p === 0) {
      animatingLogo.classList.add('at-hero');
      animatingLogo.style.left = `${startX}px`;
      animatingLogo.style.top = `${startY}px`;
      animatingLogo.style.width = `${startW}px`;
      animatingLogo.style.height = `${startH}px`;
    } else {
      animatingLogo.classList.remove('at-hero');

      // easeInOutCubic
      const ease = p < 0.5 
        ? 4 * p * p * p 
        : 1 - Math.pow(-2 * p + 2, 3) / 2;

      const w = startW + (endW - startW) * ease;
      const h = startH + (endH - startH) * ease;

      const straightX = startX + (endX - startX) * ease;
      const straightY = (startY - scrollY) + (endY - (startY - scrollY)) * ease;

      const dx = endX - startX;
      const dy = endY - (startY - scrollY);
      const len = Math.sqrt(dx * dx + dy * dy);

      const arcAmplitude = 30;
      const arcOffset = Math.sin(p * Math.PI) * arcAmplitude;

      const px = len > 0 ? -dy / len : 0;
      const py = len > 0 ? dx / len : 0;

      const finalX = straightX + px * arcOffset;
      const finalY = straightY + py * arcOffset;

      animatingLogo.style.left = `${finalX}px`;
      animatingLogo.style.top = `${finalY}px`;
      animatingLogo.style.width = `${w}px`;
      animatingLogo.style.height = `${h}px`;
    }
  }

  // Set up listeners for load and resize
  const initLogoTransition = () => {
    document.body.classList.add('js-loaded');
    setTimeout(measureLogoPositions, 100);
  };

  if (document.readyState === 'complete') {
    initLogoTransition();
  } else {
    window.addEventListener('load', initLogoTransition);
  }

  window.addEventListener('resize', () => {
    if (measurementTimeout) clearTimeout(measurementTimeout);
    measurementTimeout = setTimeout(measureLogoPositions, 150);
  });

  // ==========================================================================
  // 2. Scroll Header & Progress Bar
  // ==========================================================================
  const header = document.getElementById('header');
  const scrollProgressBar = document.getElementById('scroll-progress');

  const handleScroll = () => {
    const scrollY = window.scrollY;
    
    // Header Glassmorphism Toggle
    if (scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Scroll Progress bar percentage calculation
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (docHeight > 0) {
      const scrollPercent = (scrollY / docHeight) * 100;
      scrollProgressBar.style.width = `${scrollPercent}%`;
    }

    // Update logo flight position
    updateLogoFlight(scrollY);
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  // Initial check in case of page refresh mid-page
  handleScroll();

  // ==========================================================================
  // 3. Mobile Hamburger Menu & Fullscreen Navigation Overlay
  // ==========================================================================
  const hamburgerBtn = document.getElementById('hamburger-menu-btn');
  const mobileOverlay = document.getElementById('mobile-nav-overlay');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  const toggleMobileMenu = () => {
    const isOpen = hamburgerBtn.classList.toggle('active');
    mobileOverlay.classList.toggle('active', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  hamburgerBtn.addEventListener('click', toggleMobileMenu);

  // Close mobile nav when clicking a link
  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      hamburgerBtn.classList.remove('active');
      mobileOverlay.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // ==========================================================================
  // 4. GSAP Parallax & Reveal Animations
  // ==========================================================================
  function initGSAPEntry() {
    // Check if GSAP is available
    if (typeof gsap === 'undefined') {
      // Fallback: manually display elements if GSAP CDN fails to load
      document.querySelectorAll('.animate-reveal, .animate-reveal-scroll').forEach(el => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      });
      return;
    }

    // Register ScrollTrigger plugin
    gsap.registerPlugin(ScrollTrigger);

    // Hero Section staggered intro
    gsap.to('.hero-title, .hero-subtitle, .hero-tag, .hero-buttons', {
      opacity: 1,
      y: 0,
      duration: 1.2,
      stagger: 0.2,
      ease: 'power3.out'
    });

    // Parallax scrolling on Hero background image
    gsap.to('.hero-bg', {
      scrollTrigger: {
        trigger: '.hero-section',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      },
      yPercent: 20,
      scale: 1.1,
      ease: 'none'
    });

    // Smooth reveal animations for other sections on scroll
    const scrollRevealElements = document.querySelectorAll('.animate-reveal-scroll');
    scrollRevealElements.forEach((element) => {
      gsap.to(element, {
        scrollTrigger: {
          trigger: element,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 1,
        y: 0,
        duration: 1.0,
        ease: 'power3.out'
      });
    });

    // Stat Count Up animation
    const statsSection = document.querySelector('.about-stats-column');
    if (statsSection) {
      gsap.from('.stat-number', {
        scrollTrigger: {
          trigger: statsSection,
          start: 'top 80%',
          onEnter: () => {
            document.querySelectorAll('.stat-number').forEach(stat => {
              const target = parseInt(stat.getAttribute('data-target'), 10);
              animateValue(stat, 0, target, 2000);
            });
          }
        }
      });
    }

    // Navbar link active state synchronization during scroll
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.desktop-nav .nav-link');

    window.addEventListener('scroll', () => {
      let currentSectionId = 'hero';
      const scrollPosition = window.scrollY + 200;

      sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        if (scrollPosition >= top && scrollPosition < top + height) {
          currentSectionId = section.getAttribute('id');
        }
      });

      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSectionId}`) {
          link.classList.add('active');
        }
      });
    }, { passive: true });
  }

  // Count up value helper function
  function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      
      // Easing curve (easeOutQuad)
      const easedProgress = progress * (2 - progress);
      const currentVal = Math.floor(easedProgress * (end - start) + start);
      
      obj.innerHTML = currentVal;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        obj.innerHTML = end;
      }
    };
    window.requestAnimationFrame(step);
  }

  // ==========================================================================
  // 5. 3D Card Tilt Effect (Desktop hover interaction)
  // ==========================================================================
  const tiltCards = document.querySelectorAll('.tilt-card');
  
  // Apply only for screens larger than mobile/tablet portrait
  if (window.innerWidth > 768) {
    tiltCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        
        // Mouse coordinate offsets inside card
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Calculate percentages
        const px = x / rect.width;
        const py = y / rect.height;
        
        // Degrees of rotation (max 6deg tilt)
        const tiltX = (0.5 - py) * 12;
        const tiltY = (px - 0.5) * 12;
        
        card.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-8px)`;
        
        // Reflection update offset
        const reflection = card.querySelector('.card-reflection');
        if (reflection) {
          reflection.style.left = `${px * 100 - 50}%`;
        }
      });
      
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px)';
        const reflection = card.querySelector('.card-reflection');
        if (reflection) {
          reflection.style.left = '-100%';
        }
      });
    });
  }

  // ==========================================================================
  // 6. Fleet Carousel Logic for Mobile Swipe / Arrows
  // ==========================================================================
  const fleetGrid = document.getElementById('fleet-grid-list');
  const prevBtn = document.getElementById('fleet-prev');
  const nextBtn = document.getElementById('fleet-next');
  const dotsContainer = document.getElementById('carousel-dots');
  const fleetCards = document.querySelectorAll('.fleet-card');

  if (fleetGrid && fleetCards.length > 0) {
    
    // Dynamic Dot Generation
    fleetCards.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.className = `carousel-dot ${idx === 0 ? 'active' : ''}`;
      dot.setAttribute('aria-label', `Go to vehicle ${idx + 1}`);
      dot.addEventListener('click', () => {
        const targetCard = fleetCards[idx];
        fleetGrid.scrollTo({
          left: targetCard.offsetLeft - 24,
          behavior: 'smooth'
        });
      });
      dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll('.carousel-dot');

    // Track active slide based on scroll positioning
    const updateDots = () => {
      const scrollPos = fleetGrid.scrollLeft;
      const cardWidth = fleetCards[0].offsetWidth + 20; // card width + gap
      const activeIdx = Math.round(scrollPos / cardWidth);
      
      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === activeIdx);
      });
    };

    fleetGrid.addEventListener('scroll', updateDots, { passive: true });

    // Arrow controls
    prevBtn.addEventListener('click', () => {
      const cardWidth = fleetCards[0].offsetWidth + 20;
      fleetGrid.scrollBy({
        left: -cardWidth,
        behavior: 'smooth'
      });
    });

    nextBtn.addEventListener('click', () => {
      const cardWidth = fleetCards[0].offsetWidth + 20;
      fleetGrid.scrollBy({
        left: cardWidth,
        behavior: 'smooth'
      });
    });
  }

  // ==========================================================================
  // 7. Ripple Interactions on Buttons
  // ==========================================================================
  const rippleButtons = document.querySelectorAll('.ripple-btn');
  
  rippleButtons.forEach(btn => {
    btn.addEventListener('click', function(e) {
      const x = e.clientX - e.target.getBoundingClientRect().left;
      const y = e.clientY - e.target.getBoundingClientRect().top;
      
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      
      this.appendChild(ripple);
      
      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });

  // ==========================================================================
  // 8. Select Interactions (Reserve / Package Select redirects to Form)
  // ==========================================================================
  const reserveButtons = document.querySelectorAll('.reserve-fleet-btn');
  const serviceSelect = document.getElementById('form-service');
  const vehicleSelect = document.getElementById('form-vehicle');
  const clientNameInput = document.getElementById('form-name');

  reserveButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetVehicle = btn.getAttribute('data-vehicle');
      
      // Auto select the chosen vehicle in drop-down
      if (vehicleSelect) {
        vehicleSelect.value = targetVehicle;
        // Trigger style float
        vehicleSelect.dispatchEvent(new Event('change'));
      }
      
      // Smooth scroll to booking
      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }

      // Focus on user name
      setTimeout(() => {
        if (clientNameInput) clientNameInput.focus();
      }, 800);
    });
  });

  const planButtons = document.querySelectorAll('.select-plan-btn');
  planButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetService = btn.getAttribute('data-service');
      
      // Auto select service in drop-down
      if (serviceSelect) {
        // Handle dropdown value matches
        if (targetService === 'Self Drive') {
          serviceSelect.value = 'Self Drive';
        } else if (targetService === 'Chauffeur Service') {
          serviceSelect.value = 'Chauffeur Service';
        } else if (targetService === 'Weddings & Corporate') {
          serviceSelect.value = 'Wedding Rentals'; // Maps to drop-down wedding
        }
        serviceSelect.dispatchEvent(new Event('change'));
      }

      // Smooth scroll to booking
      const contactSection = document.getElementById('contact');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }

      // Focus on user name
      setTimeout(() => {
        if (clientNameInput) clientNameInput.focus();
      }, 800);
    });
  });

  // Update label styles when dropdown select option is changed (floating styling support)
  const selectElements = document.querySelectorAll('.form-select');
  selectElements.forEach(select => {
    select.addEventListener('change', () => {
      if (select.value) {
        select.classList.add('has-value');
      } else {
        select.classList.remove('has-value');
      }
    });
  });

  // Set min pickup date to today
  const dateInput = document.getElementById('form-date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
  }

  // ==========================================================================
  // 9. Booking Form Submission & Success Modal
  // ==========================================================================
  const bookingForm = document.getElementById('booking-form');
  const successModal = document.getElementById('booking-success-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const submitBtn = document.getElementById('submit-booking-btn');

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Extract form values
      const clientName = document.getElementById('form-name').value;
      const clientPhone = document.getElementById('form-phone').value;
      const pickupDate = document.getElementById('form-date').value;
      const serviceType = document.getElementById('form-service').value;
      const vehiclePref = document.getElementById('form-vehicle').value;
      const specialRequest = document.getElementById('form-message').value || 'None';

      // Format date to elegant readable standard
      const dateFormatted = new Date(pickupDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });

      // Construct formatted message details
      const messageText = 
`*NEW RIDE INQUIRY - PHOENIX TRAVELS*
----------------------------------------
👤 *Client Name:* ${clientName}
📞 *Phone:* ${clientPhone}
📅 *Pickup Date:* ${dateFormatted}
💼 *Service Type:* ${serviceType}
🚘 *Vehicle:* ${vehiclePref}
📝 *Special Requests:* ${specialRequest}
----------------------------------------
_Inquiry submitted via https://drakon05.github.io/Phoenix-Travels/_`;

      const encodedText = encodeURIComponent(messageText);
      const whatsappUrl = `https://wa.me/916354243498?text=${encodedText}`;

      // Open WhatsApp immediately inside event to prevent browser popup block
      window.open(whatsappUrl, '_blank');

      // Local button spinner feedback
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Redirecting to WhatsApp...</span>';
      
      setTimeout(() => {
        // Restore button state
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        
        // Show success modal
        successModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Reset form fields
        bookingForm.reset();
        selectElements.forEach(select => select.classList.remove('has-value'));
      }, 1000);
    });
  }

  // Modal closing handler
  const closeModal = () => {
    successModal.classList.remove('active');
    document.body.style.overflow = '';
  };

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
  }

  if (successModal) {
    successModal.addEventListener('click', (e) => {
      if (e.target === successModal) {
        closeModal();
      }
    });
  }

  // ==========================================================================
  // 10. Interactive Card Carousel logic (Set 6)
  // ==========================================================================
  const fleetVehicleCards = document.querySelectorAll('.fleet-card');

  fleetVehicleCards.forEach(card => {
    const carousel = card.querySelector('.card-carousel');
    if (!carousel) return;

    const slides = carousel.querySelectorAll('.carousel-slide');
    const prevArrow = card.querySelector('.prev-arrow');
    const nextArrow = card.querySelector('.next-arrow');
    const dots = card.querySelectorAll('.card-carousel-dot');

    let currentIndex = 0;

    function updateCarouselState(targetIndex, direction) {
      if (targetIndex === currentIndex) return;

      const currentSlide = slides[currentIndex];
      const targetSlide = slides[targetIndex];

      // Reset animation classes
      slides.forEach(slide => {
        slide.className = 'carousel-slide';
      });

      // Prepare slide direction classes
      if (direction === 'next') {
        currentSlide.className = 'carousel-slide active exit-left';
        targetSlide.className = 'carousel-slide enter-right';
      } else {
        currentSlide.className = 'carousel-slide active exit-right';
        targetSlide.className = 'carousel-slide enter-left';
      }

      // Force reflow
      targetSlide.offsetWidth;

      // Complete state update
      currentSlide.classList.remove('active');
      targetSlide.classList.remove('enter-left', 'enter-right');
      targetSlide.classList.add('active');

      // Update dot active indicator states
      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === targetIndex);
      });

      currentIndex = targetIndex;
    }

    function showNext() {
      const nextIndex = (currentIndex + 1) % slides.length;
      updateCarouselState(nextIndex, 'next');
    }

    function showPrev() {
      const nextIndex = (currentIndex - 1 + slides.length) % slides.length;
      updateCarouselState(nextIndex, 'prev');
    }

    function resetCarousel() {
      if (currentIndex === 0) return;
      updateCarouselState(0, 'prev');
    }

    if (prevArrow) {
      prevArrow.addEventListener('click', (e) => {
        e.stopPropagation();
        showPrev();
      });
    }

    if (nextArrow) {
      nextArrow.addEventListener('click', (e) => {
        e.stopPropagation();
        showNext();
      });
    }

    // Reset when mouse leaves the card (desktop only)
    card.addEventListener('mouseleave', () => {
      resetCarousel();
    });

    // Touch events for mobile swipe gestures (bound to imgWrapper to avoid grid scroll conflicts)
    const imgWrapper = card.querySelector('.card-img-wrapper');
    if (imgWrapper) {
      let touchStartX = 0;
      let touchEndX = 0;
      let touchStartY = 0;
      let touchEndY = 0;

      imgWrapper.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
      }, { passive: true });

      imgWrapper.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        touchEndY = e.changedTouches[0].screenY;
        
        const diffX = touchEndX - touchStartX;
        const diffY = touchEndY - touchStartY;
        
        // Determine if horizontal swipe was significant compared to vertical scrolling
        if (Math.abs(diffX) > 40 && Math.abs(diffY) < 30) {
          if (diffX > 0) {
            showPrev();
          } else {
            showNext();
          }
        }
      }, { passive: true });
    }

    // Click card to trigger full screen carousel modal (excluding buttons and controls)
    card.addEventListener('click', (e) => {
      if (e.target.closest('.carousel-arrow') || e.target.closest('.reserve-fleet-btn')) {
        return;
      }
      openFullscreenCarousel(card);
    });

    // Custom sync event listener to update local index from fullscreen modal closing
    card.addEventListener('syncCarouselIndex', (e) => {
      const targetIndex = e.detail.index;
      const direction = targetIndex > currentIndex ? 'next' : 'prev';
      updateCarouselState(targetIndex, direction);
    });
  });

  // ==========================================================================
  // 11. Fullscreen Carousel Modal Logic (Set 6 Upgrade)
  // ==========================================================================
  const fullscreenModal = document.getElementById('fullscreen-carousel-modal');
  const fullscreenTitle = document.getElementById('fullscreen-vehicle-title');
  const fullscreenTrack = document.getElementById('fullscreen-carousel-track');
  const fullscreenIndicators = document.getElementById('fullscreen-indicators');
  const fullscreenCloseBtn = document.getElementById('fullscreen-close-btn');
  const fullscreenPrev = document.getElementById('fullscreen-prev');
  const fullscreenNext = document.getElementById('fullscreen-next');

  let activeFullscreenCard = null;
  let fullscreenIndex = 0;
  let fullscreenSlides = [];
  let fullscreenDots = [];

  function openFullscreenCarousel(card) {
    activeFullscreenCard = card;
    const vehicleName = card.querySelector('.vehicle-name').textContent;
    const cardCarousel = card.querySelector('.card-carousel');
    const cardSlides = cardCarousel.querySelectorAll('.carousel-slide');
    
    // Get currently active index inside card's carousel
    let activeCardIndex = 0;
    cardSlides.forEach((slide, idx) => {
      if (slide.classList.contains('active')) {
        activeCardIndex = idx;
      }
    });

    fullscreenIndex = activeCardIndex;
    fullscreenTitle.textContent = vehicleName;

    // Clear old elements
    fullscreenTrack.innerHTML = '';
    fullscreenIndicators.innerHTML = '';

    // Populate fullscreen slides
    fullscreenSlides = [];
    cardSlides.forEach((slide, idx) => {
      const img = slide.querySelector('img');
      const slideDiv = document.createElement('div');
      slideDiv.className = `fullscreen-slide ${idx === activeCardIndex ? 'active' : ''}`;
      
      const newImg = document.createElement('img');
      newImg.src = img.src;
      newImg.alt = img.alt;
      newImg.loading = 'lazy';
      
      slideDiv.appendChild(newImg);
      fullscreenTrack.appendChild(slideDiv);
      fullscreenSlides.push(slideDiv);
    });

    // Populate fullscreen dot indicators
    fullscreenDots = [];
    cardSlides.forEach((_, idx) => {
      const dot = document.createElement('span');
      dot.className = `fullscreen-carousel-dot ${idx === activeCardIndex ? 'active' : ''}`;
      dot.addEventListener('click', () => {
        const direction = idx > fullscreenIndex ? 'next' : 'prev';
        updateFullscreenState(idx, direction);
      });
      fullscreenIndicators.appendChild(dot);
      fullscreenDots.push(dot);
    });

    // Open Modal Overlay
    fullscreenModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function updateFullscreenState(targetIndex, direction) {
    if (targetIndex === fullscreenIndex) return;

    const currentSlide = fullscreenSlides[fullscreenIndex];
    const targetSlide = fullscreenSlides[targetIndex];

    // Reset slide animation classes
    fullscreenSlides.forEach(slide => {
      slide.className = 'fullscreen-slide';
    });

    if (direction === 'next') {
      currentSlide.className = 'fullscreen-slide active exit-left';
      targetSlide.className = 'fullscreen-slide enter-right';
    } else {
      currentSlide.className = 'fullscreen-slide active exit-right';
      targetSlide.className = 'fullscreen-slide enter-left';
    }

    // Force browser repaint / layout calculation
    targetSlide.offsetWidth;

    // Trigger transitions
    currentSlide.classList.remove('active');
    targetSlide.classList.remove('enter-left', 'enter-right');
    targetSlide.classList.add('active');

    // Update dots active class list
    fullscreenDots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === targetIndex);
    });

    fullscreenIndex = targetIndex;
  }

  function showFullscreenNext() {
    const nextIdx = (fullscreenIndex + 1) % fullscreenSlides.length;
    updateFullscreenState(nextIdx, 'next');
  }

  function showFullscreenPrev() {
    const prevIdx = (fullscreenIndex - 1 + fullscreenSlides.length) % fullscreenSlides.length;
    updateFullscreenState(prevIdx, 'prev');
  }

  function closeFullscreenCarousel() {
    if (!activeFullscreenCard) return;

    // Sync back to card carousel using the custom sync event
    const event = new CustomEvent('syncCarouselIndex', { detail: { index: fullscreenIndex } });
    activeFullscreenCard.dispatchEvent(event);

    // Hide Modal Overlay
    fullscreenModal.classList.remove('active');
    document.body.style.overflow = '';
    activeFullscreenCard = null;
  }

  if (fullscreenCloseBtn) {
    fullscreenCloseBtn.addEventListener('click', closeFullscreenCarousel);
  }

  if (fullscreenPrev) {
    fullscreenPrev.addEventListener('click', showFullscreenPrev);
  }

  if (fullscreenNext) {
    fullscreenNext.addEventListener('click', showFullscreenNext);
  }

  if (fullscreenModal) {
    fullscreenModal.addEventListener('click', (e) => {
      if (e.target === fullscreenModal) {
        closeFullscreenCarousel();
      }
    });
  }

  // Mobile swipes for fullscreen modal
  if (fullscreenTrack) {
    let touchStartX = 0;
    let touchEndX = 0;
    let touchStartY = 0;
    let touchEndY = 0;

    fullscreenTrack.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    fullscreenTrack.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      touchEndY = e.changedTouches[0].screenY;
      
      const diffX = touchEndX - touchStartX;
      const diffY = touchEndY - touchStartY;
      
      // Horizontal swipe threshold checks
      if (Math.abs(diffX) > 50 && Math.abs(diffY) < 40) {
        if (diffX > 0) {
          showFullscreenPrev();
        } else {
          showFullscreenNext();
        }
      }
    }, { passive: true });
  }

});
