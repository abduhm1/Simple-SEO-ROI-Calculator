// CTR model based on ranking position
        const ctrByRank = {
            1: 0.28, 2: 0.15, 3: 0.10, 4: 0.07, 5: 0.05,
            6: 0.04, 7: 0.03, 8: 0.02, 9: 0.018, 10: 0.015
        };

        // DOM elements
        const formView = document.getElementById('form-view');
        const resultsView = document.getElementById('results-view');
        const roiForm = document.getElementById('roi-form');
        const resetBtn = document.getElementById('reset-btn');
        const resultsCards = document.getElementById('results-cards');
        let projectionChart = null;

        // Form submission handler
        roiForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get input values
            const searchVolume = parseFloat(document.getElementById('searchVolume').value);
            const targetRank = parseInt(document.getElementById('targetRank').value);
            const conversionRate = parseFloat(document.getElementById('conversionRate').value);
            const customerLTV = parseFloat(document.getElementById('customerLTV').value);
            const monthlyBudget = parseFloat(document.getElementById('monthlyBudget').value);
            
            // Basic validation
            if (!searchVolume || !targetRank || !conversionRate || !customerLTV || !monthlyBudget) {
                alert("Please fill in all fields before calculating.");
                return;
            }
            
            // Calculate results
            const ctr = ctrByRank[targetRank] || 0.01;
            const estimatedTraffic = searchVolume * ctr;
            const estimatedConversions = estimatedTraffic * (conversionRate / 100);
            const estimatedRevenue = estimatedConversions * customerLTV;
            const monthlyProfit = estimatedRevenue - monthlyBudget;
            const roi = (monthlyProfit / monthlyBudget) * 100;
            
            const calculatedResults = {
                estimatedTraffic: Math.round(estimatedTraffic),
                estimatedConversions: Math.round(estimatedConversions * 10) / 10,
                estimatedRevenue: Math.round(estimatedRevenue),
                monthlyProfit: Math.round(monthlyProfit),
                roi: Math.round(roi),
                searchVolume,
                targetRank,
                conversionRate,
                customerLTV,
                monthlyBudget
            };
            
            // Display results
            displayResults(calculatedResults);
            
            // Show results view, hide form view
            formView.classList.add('hidden');
            resultsView.classList.remove('hidden');
        });

        // Reset button handler
        resetBtn.addEventListener('click', function() {
            // Reset form values
            document.getElementById('searchVolume').value = '10000';
            document.getElementById('targetRank').value = '1';
            document.getElementById('conversionRate').value = '3';
            document.getElementById('customerLTV').value = '500';
            document.getElementById('monthlyBudget').value = '1500';
            
            // Show form view, hide results view
            resultsView.classList.add('hidden');
            formView.classList.remove('hidden');
            
            // Destroy chart if it exists
            if (projectionChart) {
                projectionChart.destroy();
                projectionChart = null;
            }
        });

        // Display results function
        function displayResults(results) {
            // Clear previous results
            resultsCards.innerHTML = '';
            
            // Create result cards
            const cardsData = [
                {
                    title: "Est. Monthly Traffic",
                    value: results.estimatedTraffic.toLocaleString(),
                    icon: "fas fa-chart-bar",
                    colorClass: "cyan",
                    tooltip: `Based on ${results.searchVolume.toLocaleString()} searches and a #${results.targetRank} rank.`
                },
                {
                    title: "Est. Monthly Leads",
                    value: results.estimatedConversions.toLocaleString(),
                    icon: "fas fa-users",
                    colorClass: "pink",
                    tooltip: `From ${results.estimatedTraffic.toLocaleString()} visitors at a ${results.conversionRate}% conversion rate.`
                },
                {
                    title: "Est. Monthly Revenue",
                    value: `$${results.estimatedRevenue.toLocaleString()}`,
                    icon: "fas fa-dollar-sign",
                    colorClass: "green",
                    tooltip: `From ${results.estimatedConversions.toLocaleString()} leads with an LTV of $${results.customerLTV}.`
                },
                {
                    title: "Monthly ROI",
                    value: `${results.roi > 10000 ? '>10k' : results.roi}%`,
                    icon: "fas fa-star",
                    colorClass: "yellow",
                    tooltip: `Return on your $${results.monthlyBudget} monthly investment.`
                }
            ];
            
            // Add cards to DOM
            cardsData.forEach(card => {
                const cardElement = document.createElement('div');
                cardElement.className = 'result-card';
                cardElement.innerHTML = `
                    <div class="card-icon ${card.colorClass}">
                        <i class="${card.icon}"></i>
                    </div>
                    <p>${card.title}</p>
                    <p>${card.value}</p>
                    <div class="card-tooltip">${card.tooltip}</div>
                `;
                resultsCards.appendChild(cardElement);
            });
            
            // Create chart data
            const chartData = [];
            for (let i = 0; i < 12; i++) {
                chartData.push({
                    month: `M${i + 1}`,
                    Revenue: Math.round(results.estimatedRevenue * (i + 1)),
                    Investment: Math.round(results.monthlyBudget * (i + 1))
                });
            }
            
            // Create or update chart
            const ctx = document.getElementById('projection-chart').getContext('2d');
            if (projectionChart) {
                projectionChart.destroy();
            }
            
            projectionChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: chartData.map(d => d.month),
                    datasets: [
                        {
                            label: 'Revenue',
                            data: chartData.map(d => d.Revenue),
                            borderColor: '#22c55e',
                            backgroundColor: 'rgba(34, 197, 94, 0.1)',
                            fill: true,
                            tension: 0.4
                        },
                        {
                            label: 'Investment',
                            data: chartData.map(d => d.Investment),
                            borderColor: '#ec4899',
                            backgroundColor: 'rgba(236, 72, 153, 0.1)',
                            fill: true,
                            tension: 0.4
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        tooltip: {
                            mode: 'index',
                            intersect: false,
                            callbacks: {
                                label: function(context) {
                                    return `${context.dataset.label}: $${context.raw.toLocaleString()}`;
                                }
                            }
                        },
                        legend: {
                            position: 'top',
                            labels: {
                                color: '#94a3b8'
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: {
                                color: 'rgba(71, 85, 105, 0.3)'
                            },
                            ticks: {
                                color: '#94a3b8'
                            }
                        },
                        y: {
                            grid: {
                                color: 'rgba(71, 85, 105, 0.3)'
                            },
                            ticks: {
                                color: '#94a3b8',
                                callback: function(value) {
                                    return '$' + (value / 1000) + 'k';
                                }
                            }
                        }
                    }
                }
            });
        }