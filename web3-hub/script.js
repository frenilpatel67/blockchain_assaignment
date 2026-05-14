// --- Global UI Logic ---

// Navbar Scroll Effect
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile Menu Toggle
const mobileBtn = document.querySelector('.mobile-menu-btn');
const navLinks = document.querySelector('.nav-links');

if (mobileBtn) {
    mobileBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });
}

// Set Active Nav Link
document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const links = document.querySelectorAll('.nav-link');
    
    links.forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
    
    // Initialize specific page logic
    if (document.getElementById('price-dashboard')) {
        initPricesPage();
    }
    
    if (document.getElementById('simulator')) {
        initSimulatorPage();
    }
    
    // Custom Cursor Logic
    const cursor = document.createElement('div');
    cursor.classList.add('custom-cursor');
    document.body.appendChild(cursor);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = mouseX;
    let cursorY = mouseY;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Smooth follow using Lerp
    function animateCursor() {
        let dx = mouseX - cursorX;
        let dy = mouseY - cursorY;
        
        cursorX += dx * 0.2;
        cursorY += dy * 0.2;
        
        cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover effect on interactive elements
    const interactiveElements = document.querySelectorAll('a, button, input, textarea, .feature-card, .price-card, .block-card');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });
    
    // Drag effect on textareas (as a bonus effect like Wokine's draggable areas)
    const dragElements = document.querySelectorAll('textarea');
    dragElements.forEach(el => {
        el.addEventListener('mousedown', () => cursor.classList.add('drag'));
        el.addEventListener('mouseup', () => cursor.classList.remove('drag'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('drag'));
    });
});


// --- Live Prices Logic (Page 3) ---

async function fetchPrices() {
    const dashboard = document.getElementById('price-dashboard');
    const loading = document.getElementById('loading-state');
    
    if (!dashboard || !loading) return;
    
    dashboard.style.display = 'none';
    loading.style.display = 'block';
    
    try {
        const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum,bitcoin,arbitrum&vs_currencies=usd&include_24hr_change=true');
        const data = await response.json();
        
        updatePriceCard('eth', data.ethereum);
        updatePriceCard('btc', data.bitcoin);
        updatePriceCard('arb', data.arbitrum);
        
        loading.style.display = 'none';
        dashboard.style.display = 'grid';
    } catch (error) {
        console.error("Failed to fetch prices:", error);
        loading.innerHTML = `<p style="color: red;">Failed to load live prices. Please try again later.</p>`;
    }
}

function updatePriceCard(idPrefix, data) {
    const priceEl = document.getElementById(`${idPrefix}-price`);
    const changeEl = document.getElementById(`${idPrefix}-change`);
    const arrowEl = document.getElementById(`${idPrefix}-arrow`);
    
    if (!priceEl || !changeEl || !data) return;
    
    // Format Price
    const price = data.usd;
    priceEl.textContent = `$${price.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: price < 1 ? 4 : 2})}`;
    
    // Format Change
    const change = data.usd_24h_change;
    const isPositive = change >= 0;
    
    changeEl.textContent = `${Math.abs(change).toFixed(2)}%`;
    changeEl.className = `coin-change ${isPositive ? 'change-up' : 'change-down'}`;
    arrowEl.textContent = isPositive ? '↑' : '↓';
}

function initPricesPage() {
    fetchPrices();
    const refreshBtn = document.getElementById('refresh-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', fetchPrices);
    }
}


// --- Block Simulator Logic (Page 4) ---

// SHA-256 Hash Function using Web Crypto API
async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Block Class
class Block {
    constructor(id, dataElementId, nonceElementId, prevHashElementId, hashElementId, cardElementId) {
        this.id = id;
        this.dataEl = document.getElementById(dataElementId);
        this.nonceEl = document.getElementById(nonceElementId);
        this.prevHashEl = document.getElementById(prevHashElementId);
        this.hashEl = document.getElementById(hashElementId);
        this.cardEl = document.getElementById(cardElementId);
        this.statusEl = document.getElementById(`status-${id}`);
        this.mineBtn = document.getElementById(`mine-${id}`);
        
        // Listeners for auto-updating on input
        this.dataEl.addEventListener('input', () => window.updateChain());
        this.nonceEl.addEventListener('input', () => window.updateChain());
        
        this.mineBtn.addEventListener('click', () => this.mine());
    }
    
    get contentString() {
        return `${this.id}${this.nonceEl.value}${this.dataEl.value}${this.prevHashEl.value}`;
    }
    
    async calculateHash() {
        return await sha256(this.contentString);
    }
    
    async updateUI(isValid) {
        const hash = await this.calculateHash();
        this.hashEl.textContent = hash;
        
        const valid = isValid !== undefined ? isValid : hash.startsWith('00');
        
        if (valid) {
            this.cardEl.classList.remove('invalid');
            this.cardEl.classList.add('valid');
            this.statusEl.textContent = 'Valid';
        } else {
            this.cardEl.classList.remove('valid');
            this.cardEl.classList.add('invalid');
            this.statusEl.textContent = 'Invalid';
        }
        
        return { hash, valid };
    }
    
    async mine() {
        this.mineBtn.disabled = true;
        this.mineBtn.textContent = 'Mining...';
        
        let nonce = 0;
        let hash = '';
        
        // Simulate mining (async to not block UI completely)
        const findHash = async () => {
            while (nonce < 500000) { // Safety limit
                this.nonceEl.value = nonce;
                hash = await sha256(this.contentString);
                
                if (hash.startsWith('00')) {
                    await window.updateChain();
                    this.mineBtn.disabled = false;
                    this.mineBtn.textContent = 'Mine';
                    return;
                }
                nonce++;
                
                // Yield to main thread every 500 iterations so UI doesn't freeze
                if (nonce % 500 === 0) {
                    await new Promise(r => setTimeout(r, 0));
                }
            }
            this.mineBtn.disabled = false;
            this.mineBtn.textContent = 'Mine';
        };
        
        findHash();
    }
}

async function initSimulatorPage() {
    window.block1 = new Block(1, 'data-1', 'nonce-1', 'prev-1', 'hash-1', 'card-1');
    window.block2 = new Block(2, 'data-2', 'nonce-2', 'prev-2', 'hash-2', 'card-2');
    
    // Initial update
    await updateChain();
}

// Chain Validation Logic
window.updateChain = async function() {
    if (!window.block1 || !window.block2) return;
    
    // Update Block 1
    const b1Result = await window.block1.updateUI();
    
    // Update Block 2's Previous Hash to match Block 1's actual hash
    window.block2.prevHashEl.value = b1Result.hash;
    
    // Check if Block 2 is valid (must start with '00' AND prev hash must equal b1 hash)
    const b2Hash = await window.block2.calculateHash();
    const b2Starts00 = b2Hash.startsWith('00');
    
    await window.block2.updateUI(b2Starts00 && b1Result.valid);
};
