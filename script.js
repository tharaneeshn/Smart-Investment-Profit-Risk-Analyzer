document.getElementById('calculate-btn').addEventListener('click', analyzeInvestments);

// Pure Calculation Functions
function compoundInterest(p, r, t) {
    return p * Math.pow(1 + r, t);
}

function sipFutureValue(p, r, t) {
    let i = r / 12;
    let n = t * 12;
    return p * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
}

function ruleOf72(r) {
    return 72 / (r * 100);
}

// Formatting Helper
function formatCurrency(val) {
    return new Intl.NumberFormat('en-IN', { 
        style: 'currency', 
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(val);
}

function analyzeInvestments() {
    const initialInput = document.getElementById('initial-investment').value;
    const sipInput = document.getElementById('monthly-sip').value;
    const yearsInput = document.getElementById('duration').value;

    const initial = parseFloat(initialInput) || 0;
    const monthlySip = parseFloat(sipInput) || 0;
    const years = parseFloat(yearsInput) || 0;

    if ((initial === 0 && monthlySip === 0) || years <= 0) {
        alert("Please enter valid investment amounts and duration.");
        return;
    }

    // Rates matching the Haskell implementation
    const goldRate = 0.08, silverRate = 0.06, sipRate = 0.12;
    const stockGrowthRate = 0.15, stockLossRate = -0.10;

    // Returns Calculations
    const goldReturn = compoundInterest(initial, goldRate, years);
    const silverReturn = compoundInterest(initial, silverRate, years);
    const sipReturn = sipFutureValue(monthlySip, sipRate, years);
    const stockGrowthReturn = compoundInterest(initial, stockGrowthRate, years);
    const stockLossReturn = compoundInterest(initial, stockLossRate, years);

    // 1. Update Returns UI
    const returnsGrid = document.getElementById('returns-grid');
    returnsGrid.innerHTML = `
        <div class="stat-card gold">
            <div class="title">Gold Investment (8%)</div>
            <div class="value">${formatCurrency(goldReturn)}</div>
        </div>
        <div class="stat-card silver">
            <div class="title">Silver Investment (6%)</div>
            <div class="value">${formatCurrency(silverReturn)}</div>
        </div>
        <div class="stat-card sip">
            <div class="title">SIP Mutual Fund (12%)</div>
            <div class="value">${formatCurrency(sipReturn)}</div>
        </div>
        <div class="stat-card stock-gain">
            <div class="title">Stock Trading (15% Growth)</div>
            <div class="value">${formatCurrency(stockGrowthReturn)}</div>
        </div>
        <div class="stat-card stock-loss">
            <div class="title">Stock Trading (-10% Loss)</div>
            <div class="value">${formatCurrency(stockLossReturn)}</div>
        </div>
    `;

    // 2. Risks UI - Rendered with 0% width first for animation
    const riskContainer = document.getElementById('risk-container');
    riskContainer.innerHTML = `
        <div class="risk-row">
            <span class="label">Gold (Low)</span>
            <div class="bar-bg"><div class="bar gold-bg" id="bar-gold">2/10</div></div>
        </div>
        <div class="risk-row">
            <span class="label">Silver (Low)</span>
            <div class="bar-bg"><div class="bar silver-bg" id="bar-silver">3/10</div></div>
        </div>
        <div class="risk-row">
            <span class="label">SIP (Medium)</span>
            <div class="bar-bg"><div class="bar sip-bg" id="bar-sip">5/10</div></div>
        </div>
        <div class="risk-row">
            <span class="label">Stock (High)</span>
            <div class="bar-bg"><div class="bar stock-bg" id="bar-stock">8/10</div></div>
        </div>
    `;

    // 3. Break Even UI
    document.getElementById('breakeven-grid').innerHTML = `
        <div class="stat-card">
            <div class="title">Gold Break-even</div>
            <div class="value">${ruleOf72(goldRate).toFixed(1)} <span style="font-size:1rem;color:#94a3b8">Years</span></div>
        </div>
        <div class="stat-card">
            <div class="title">Silver Break-even</div>
            <div class="value">${ruleOf72(silverRate).toFixed(1)} <span style="font-size:1rem;color:#94a3b8">Years</span></div>
        </div>
        <div class="stat-card">
            <div class="title">SIP Break-even</div>
            <div class="value">${ruleOf72(sipRate).toFixed(1)} <span style="font-size:1rem;color:#94a3b8">Years</span></div>
        </div>
        <div class="stat-card">
            <div class="title">Stock Break-even (15%)</div>
            <div class="value">${ruleOf72(stockGrowthRate).toFixed(1)} <span style="font-size:1rem;color:#94a3b8">Years</span></div>
        </div>
    `;

    // 4. Best Option UI
    const investments = [
        {name: "Gold Investment", val: goldReturn},
        {name: "Silver Investment", val: silverReturn},
        {name: "Monthly SIP", val: sipReturn},
        {name: "Stock Portfolio (Growth)", val: stockGrowthReturn}
    ];
    let best = investments.reduce((max, obj) => obj.val > max.val ? obj : max, investments[0]);
    document.getElementById('best-option').innerHTML = `
        The most profitable investment choice is <strong class="highlight-text">${best.name}</strong>, 
        yielding <strong>${formatCurrency(best.val)}</strong> over ${years} years.
    `;

    // 5. Portfolio Recommendation UI
    const totalInvested = initial + (monthlySip * 12 * years);
    document.getElementById('portfolio-container').innerHTML = `
        <p class="subtitle">Total Principal Invested: <strong>${formatCurrency(totalInvested)}</strong></p>
        
        <div class="portfolio-breakdown">
            <div class="portfolio-item">
                <span class="dot sip-bg"></span> SIP (40%) 
                <strong>${formatCurrency(totalInvested * 0.40)}</strong>
            </div>
            <div class="portfolio-item">
                <span class="dot gold-bg"></span> Gold (30%) 
                <strong>${formatCurrency(totalInvested * 0.30)}</strong>
            </div>
            <div class="portfolio-item">
                <span class="dot stock-bg"></span> Stock (20%) 
                <strong>${formatCurrency(totalInvested * 0.20)}</strong>
            </div>
            <div class="portfolio-item">
                <span class="dot silver-bg"></span> Silver (10%) 
                <strong>${formatCurrency(totalInvested * 0.10)}</strong>
            </div>
        </div>

        <div class="portfolio-bar">
            <div class="portion sip-bg" id="port-sip"></div>
            <div class="portion gold-bg" id="port-gold"></div>
            <div class="portion stock-bg" id="port-stock"></div>
            <div class="portion silver-bg" id="port-silver"></div>
        </div>
    `;

    // Reveal the results panel
    const resultsSection = document.getElementById('results');
    resultsSection.classList.remove('hidden');

    // Trigger animations immediately after revealing the panel
    setTimeout(() => {
        // Risk Bars
        document.getElementById('bar-gold').style.width = '20%';
        document.getElementById('bar-silver').style.width = '30%';
        document.getElementById('bar-sip').style.width = '50%';
        document.getElementById('bar-stock').style.width = '80%';

        // Portfolio Bars
        document.getElementById('port-sip').style.width = '40%';
        document.getElementById('port-gold').style.width = '30%';
        document.getElementById('port-stock').style.width = '20%';
        document.getElementById('port-silver').style.width = '10%';
    }, 50);

    // Smooth scroll down to results
    resultsSection.scrollIntoView({behavior: 'smooth', block: 'start'});
}
