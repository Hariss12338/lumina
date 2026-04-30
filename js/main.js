document.addEventListener("DOMContentLoaded", () => {
    
    // --- 1. Navbar Glassmorphism on Scroll ---
    const navbar = document.getElementById("navbar");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
    });

    // --- 2. GSAP Animations (Scroll Storytelling) ---
    gsap.registerPlugin(ScrollTrigger);

    // Hero Scroll Parallax
    gsap.to("#hero-vid", {
        yPercent: 30,
        ease: "none",
        scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });

    // Dynamic Mouse Parallax for Hero Background
    const heroBg = document.getElementById("hero-vid");
    document.addEventListener("mousemove", (e) => {
        // Calculate offset based on mouse position relative to center of screen
        const xOffset = (window.innerWidth / 2 - e.pageX) / 40; 
        const yOffset = (window.innerHeight / 2 - e.pageY) / 40;
        
        gsap.to(heroBg, {
            x: xOffset,
            y: yOffset,
            duration: 1.5,
            ease: "power2.out"
        });
    });

    // Engagement Cards (Fade & Slide up with Stagger)
    gsap.from(".story-card", {
        y: 100,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        scrollTrigger: {
            trigger: ".engagement-section",
            start: "top 70%",
        }
    });

    // Section Headers
    gsap.utils.toArray('.section-header').forEach(header => {
        gsap.from(header, {
            y: 50,
            opacity: 0,
            duration: 0.8,
            scrollTrigger: {
                trigger: header,
                start: "top 85%"
            }
        });
    });

    // --- 3. Property Rendering & Filtering ---
    const grid = document.getElementById("propertyGrid");
    const filterBtns = document.querySelectorAll(".filter-btn");

    function renderProperties(data) {
        grid.innerHTML = "";
        data.forEach((prop, index) => {
            // Animate on creation
            const delay = index * 0.1;
            const verifiedBadge = prop.verified ? `<div class="badge-verified"><i class="ri-shield-check-fill"></i> Verified</div>` : '';
            
            const card = document.createElement("div");
            card.className = "prop-card";
            card.style.animation = `fadeInUp 0.6s ease forwards ${delay}s`;
            card.style.opacity = "0";
            
            card.innerHTML = `
                <div class="prop-img">
                    <img src="${prop.image}" alt="${prop.title}">
                    ${verifiedBadge}
                    <button class="save-btn" onclick="event.stopPropagation(); alert('Saved to favorites!')"><i class="ri-heart-line"></i></button>
                </div>
                <div class="prop-info">
                    <h3 class="prop-price">${prop.price}</h3>
                    <h4 class="prop-title">${prop.title}</h4>
                    <p class="prop-loc"><i class="ri-map-pin-line"></i> ${prop.location}</p>
                    <div class="prop-meta">
                        <div class="meta-item"><i class="ri-hotel-bed-line"></i> ${prop.beds} Beds</div>
                        <div class="meta-item"><i class="ri-layout-masonry-line"></i> ${prop.sqft} sqft</div>
                    </div>
                </div>
            `;
            
            card.addEventListener("click", () => openModal(prop));
            grid.appendChild(card);
        });
    }

    // Initial render
    renderProperties(properties);

    // Filtering logic
    filterBtns.forEach(btn => {
        btn.addEventListener("click", (e) => {
            filterBtns.forEach(b => b.classList.remove("active"));
            e.target.classList.add("active");
            
            const filterType = e.target.innerText;
            if (filterType === "All") {
                renderProperties(properties);
            } else {
                const filtered = properties.filter(p => p.type === filterType || p.type.includes(filterType));
                renderProperties(filtered);
            }
        });
    });

    // --- 4. Commute Filter Slider ---
    const commuteSlider = document.getElementById("commuteSlider");
    const commuteVal = document.getElementById("commuteVal");
    
    commuteSlider.addEventListener("input", (e) => {
        const val = e.target.value;
        commuteVal.innerText = val;
        
        // Mock filtering map results based on commute
        const mapResults = document.querySelector(".map-results");
        mapResults.innerHTML = `<p class="results-count">Searching properties under ${val} mins...</p>`;
        
        setTimeout(() => {
            const validProps = properties.filter(p => p.commuteBKC <= val);
            let html = `<p class="results-count">Found ${validProps.length} properties</p>`;
            validProps.forEach(p => {
                html += `
                <div class="mini-card" onclick="document.getElementById('propertyGrid').scrollIntoView()">
                    <img src="${p.image}" alt="Prop">
                    <div class="mini-card-info">
                        <h5>${p.title}</h5>
                        <p>${p.price} • ${p.commuteBKC}m to BKC</p>
                    </div>
                </div>
                `;
            });
            mapResults.innerHTML = html;
        }, 500);
    });

    // --- 5. NLP Search Simulation ---
    const nlpSearch = document.getElementById("nlpSearch");
    const searchBtn = document.querySelector(".search-btn");
    
    searchBtn.addEventListener("click", () => executeSearch());
    nlpSearch.addEventListener("keypress", (e) => {
        if (e.key === "Enter") executeSearch();
    });

    function executeSearch() {
        const query = nlpSearch.value.toLowerCase();
        if (!query) return;
        
        searchBtn.innerHTML = `<i class="ri-loader-4-line ri-spin"></i>`;
        
        setTimeout(() => {
            searchBtn.innerHTML = `<i class="ri-search-line"></i>`;
            document.getElementById('showcase').scrollIntoView();
            
            // Very basic mock NLP logic
            let filtered = properties;
            if (query.includes("navi mumbai")) {
                filtered = properties.filter(p => p.type === "Navi Mumbai");
                document.querySelectorAll(".filter-btn")[1].click();
            } else if (query.includes("sea")) {
                filtered = properties.filter(p => p.type === "Sea View");
                document.querySelectorAll(".filter-btn")[3].click();
            }
            
            renderProperties(filtered);
            nlpSearch.value = "";
        }, 800);
    }

    // --- 6. Property Detail Modal (Floor plans, Drone, Vastu) ---
    const modal = document.getElementById("propertyModal");
    const closeModalBtn = document.getElementById("closeModal");
    const modalBody = document.getElementById("modalBody");

    function openModal(prop) {
        document.body.style.overflow = "hidden"; // Prevent background scroll
        
        modalBody.innerHTML = `
            <div class="modal-hero">
                <img src="${prop.image}" alt="${prop.title}">
                <div class="overlay"></div>
                <div style="position: absolute; bottom: 2rem; left: 2rem; z-index: 10;">
                    <h2 style="font-size: 3rem; margin-bottom: 0;">${prop.title}</h2>
                    <p style="color: var(--accent-gold); font-size: 1.2rem;">${prop.price}</p>
                </div>
            </div>
            
            <div class="modal-info-bar">
                <div><i class="ri-map-pin-line"></i> ${prop.location}</div>
                <div><i class="ri-hotel-bed-line"></i> ${prop.beds} Beds | ${prop.baths} Baths | ${prop.sqft} sqft</div>
                <button class="btn-primary" onclick="window.location.href='mailto:HK91527388@gmail.com?subject=Inquiry for ${prop.title}'">Contact Agent</button>
            </div>

            <div class="modal-grid">
                <div class="main-content">
                    <div class="feature-box">
                        <h4><i class="ri-layout-line"></i> Interactive Floor Plan</h4>
                        <img src="${prop.floorPlan}" alt="Floor Plan" class="floor-plan-img">
                        <p style="margin-top: 1rem; color: var(--text-secondary); font-size: 0.9rem;">Interactive: Click rooms to view dimensions (Simulated)</p>
                    </div>
                    
                    <div class="feature-box">
                        <h4><i class="ri-flight-takeoff-line"></i> Aerial / Drone View</h4>
                        <div style="background: #000; height: 300px; display: flex; justify-content: center; align-items: center; border-radius: 4px;">
                            <video width="100%" height="100%" controls style="object-fit: cover;">
                                <source src="${prop.droneVideo}" type="video/mp4">
                                Your browser does not support HTML video.
                            </video>
                        </div>
                    </div>
                </div>
                
                <div class="sidebar-content">
                    <div class="feature-box">
                        <h4><i class="ri-sun-line"></i> Sunlight & Vastu</h4>
                        <p><strong>Sunlight:</strong> ${prop.sunlight}</p>
                        <p><strong>Vastu:</strong> ${prop.vastu}</p>
                        <div style="margin-top: 1rem; padding: 1rem; border: 1px dashed var(--accent-gold); border-radius: 50%; width: 150px; height: 150px; display: flex; justify-content: center; align-items: center; margin: 1rem auto;">
                            Compass UI
                        </div>
                    </div>
                    
                    <div class="feature-box">
                        <h4><i class="ri-shield-star-line"></i> Neighborhood Score</h4>
                        <div style="margin-bottom: 0.5rem;">
                            <div style="display: flex; justify-content: space-between; font-size: 0.85rem;"><span>Safety</span> <span>${prop.score.safety}/10</span></div>
                            <div style="width: 100%; height: 4px; background: #333; margin-top: 4px;"><div style="width: ${prop.score.safety * 10}%; height: 100%; background: var(--accent-gold);"></div></div>
                        </div>
                        <div style="margin-bottom: 0.5rem;">
                            <div style="display: flex; justify-content: space-between; font-size: 0.85rem;"><span>Connectivity</span> <span>${prop.score.connectivity}/10</span></div>
                            <div style="width: 100%; height: 4px; background: #333; margin-top: 4px;"><div style="width: ${prop.score.connectivity * 10}%; height: 100%; background: var(--accent-gold);"></div></div>
                        </div>
                        <div>
                            <div style="display: flex; justify-content: space-between; font-size: 0.85rem;"><span>Lifestyle</span> <span>${prop.score.lifestyle}/10</span></div>
                            <div style="width: 100%; height: 4px; background: #333; margin-top: 4px;"><div style="width: ${prop.score.lifestyle * 10}%; height: 100%; background: var(--accent-gold);"></div></div>
                        </div>
                    </div>

                    <div class="feature-box">
                        <h4><i class="ri-store-2-line"></i> Daily Essentials Map</h4>
                        <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 0.5rem;">Schools: 1.2km | Hospital: 2km | Mall: 3km</p>
                        <div style="height: 120px; background: url('https://images.unsplash.com/photo-1524661135-423995f22d0b?w=400&q=80') center/cover; border-radius: 4px; filter: grayscale(100%);"></div>
                    </div>
                </div>
            </div>
        `;
        
        modal.classList.add("active");
    }

    closeModalBtn.addEventListener("click", () => {
        modal.classList.remove("active");
        document.body.style.overflow = "auto";
        modalBody.innerHTML = ""; // Clear video etc.
    });

    // Close on click outside
    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            closeModalBtn.click();
        }
    });

    // Map Pin Clicks
    document.querySelectorAll('.map-pin').forEach(pin => {
        pin.addEventListener('click', () => {
            const propId = parseInt(pin.getAttribute('data-prop-id'));
            const prop = properties.find(p => p.id === propId);
            if (prop) openModal(prop);
        });
    });

});

// Required CSS animation for newly added cards
const style = document.createElement('style');
style.innerHTML = `
@keyframes fadeInUp {
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
`;
document.head.appendChild(style);
