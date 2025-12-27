import React, { useState, useMemo } from "react";

// Helper function to format currency
const formatCurrency = (value) => {
    return `₹${Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
};

// Helper to get category color
const categoryColors = {
  "Food & Drinks": "#ef4444",
  "Shopping": "#3b82f6",
  "Travel": "#f59e0b",
  "Bills": "#10b981",
  "Entertainment": "#062054ff",
  "Education": "#552803ff", 
  "Rent": "#7c3aed",
  "Investment": "#01261aff",
  "Other": "#6b7280",
};

// Available filter periods
const FILTER_PERIODS = [
    { label: "1 Week", key: "week" },
    { label: "1 Month", key: "month" },
    { label: "3 Months", key: "3month" },
    { label: "6 Months", key: "6month" },
    { label: "1 Year", key: "year" },
];

export default function Summary({ allExpenses, filterExpensesByRange }) {
  const [range, setRange] = useState("month");
  const [hoveredBar, setHoveredBar] = useState(null);
  
  // Generate sample data for demo
  const generateSampleData = () => {
    const categories = ["Food & Drinks", "Shopping", "Travel", "Bills", "Entertainment"];
    const data = [];
    const now = new Date();
    
    for (let i = 0; i < 20; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      data.push({
        id: i,
        amount: Math.floor(Math.random() * 5000) + 500,
        category: categories[Math.floor(Math.random() * categories.length)],
        date: date.toISOString(),
        description: `Expense ${i + 1}`
      });
    }
    return data;
  };
  
  const filteredExpenses = useMemo(() => {
      if (filterExpensesByRange) {
          return filterExpensesByRange(range);
      }
      return generateSampleData();
  }, [range, filterExpensesByRange]);

  const total = useMemo(() => 
    filteredExpenses.reduce((s, c) => s + c.amount, 0)
  , [filteredExpenses]);

  const categoryMap = filteredExpenses.reduce((acc, exp) => {
    const catName = exp.category || 'Other';
    acc[catName] = (acc[catName] || 0) + exp.amount;
    return acc;
  }, {});

  const { categorySummary, donutGradient } = useMemo(() => {
    if (total === 0) return { categorySummary: [], donutGradient: `conic-gradient(#e5e7eb 0% 100%)` };

    let startDegree = 0;
    let gradientSegments = [];

    const summary = Object.keys(categoryMap).map(name => {
      const amount = categoryMap[name];
      const percentage = (amount / total) * 100;
      const endDegree = startDegree + (percentage * 3.6);
      const color = categoryColors[name] || categoryColors.Other;

      gradientSegments.push(`${color} ${startDegree}deg ${endDegree}deg`);
      startDegree = endDegree;
      return { name, amount, color, percentage: percentage.toFixed(1) };
    }).sort((a, b) => b.amount - a.amount);

    const gradient = `conic-gradient(${gradientSegments.join(', ')})`;
    return { categorySummary: summary, donutGradient: gradient };
  }, [categoryMap, total]);

  const { chartData, maxChartValue } = useMemo(() => {
      const data = {};
      let maxVal = 0;
      
      if (filteredExpenses.length === 0) return { chartData: [], maxChartValue: 0 };
      
      filteredExpenses.forEach(exp => {
          let label;
          const date = new Date(exp.date);
          
          if (range === 'week') {
              label = date.toLocaleDateString('en-US', { weekday: 'short' });
          } else if (range.includes('month')) {
              label = date.toLocaleDateString('en-US', { day: 'numeric' });
          } else if (range === 'year') {
              label = date.toLocaleDateString('en-US', { month: 'short' });
          } else {
              label = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
          }
          
          data[label] = (data[label] || 0) + exp.amount;
          if (data[label] > maxVal) maxVal = data[label];
      });
      
      const chartArray = Object.keys(data).map(label => ({
          label,
          value: data[label],
      }));

      return { chartData: chartArray, maxChartValue: maxVal };
  }, [filteredExpenses, range]);

  const insights = useMemo(() => {
    if (total === 0) return ["No data available for this period to generate insights."];
    
    const maxCat = categorySummary[0]; 
    const list = [];
    
    list.push(`Total expense for this **${FILTER_PERIODS.find(p => p.key === range)?.label}** is ${formatCurrency(total)}.`);
    list.push(`${maxCat.name} is your highest expense, accounting for **${maxCat.percentage}%** of the total.`);
    
    if (chartData.length > 2) {
        const first = chartData[0].value;
        const last = chartData[chartData.length - 1].value;
        const trend = ((last - first) / first) * 100;
        
        if (trend > 10) {
            list.push(`📈 Spending shows an upward trend of ${trend.toFixed(1)}% since the start of the period.`);
        } else if (trend < -10) {
            list.push(`📉 You successfully reduced spending by ${Math.abs(trend).toFixed(1)}% this period.`);
        } else {
            list.push('Your spending trend remained stable over this period.');
        }
    }
    
    return list;
  }, [categorySummary, total, range, chartData]);

  return (
    <div style={styles.container}>
      <style>{keyframes}</style>
      
      <h1 style={styles.title}>Summary & Analytics</h1>
      <p style={styles.subTitle}>Visualize your spending habits and trends with interactive 3D charts</p>

      <div style={styles.rangeBar}>
        {FILTER_PERIODS.map((p) => (
          <button
            key={p.key}
            onClick={() => setRange(p.key)}
            style={{ 
              ...styles.rangeBtn, 
              ...(range === p.key ? styles.rangeBtnActive : {}) 
            }}
          >
            {p.label.toUpperCase()}
          </button>
        ))}
      </div>

      <div style={styles.grid}>
        
        {/* LEFT CARD: 3D DONUT CHART */}
        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>Category Breakdown</h2>
          
          <div style={styles.donutWrap}>
            {/* 3D Donut Chart with Creative Animation */}
            <div style={styles.donutContainer}>
              {/* Rotating shadow base */}
              <div style={styles.donutShadow}></div>
              
              {/* Main 3D Donut */}
              <div style={{ ...styles.donut, background: donutGradient }}>
                {/* Depth rings for 3D effect */}
                <div style={styles.donutDepth1}></div>
                <div style={styles.donutDepth2}></div>
                <div style={styles.donutDepth3}></div>
                
                {/* Glossy overlay */}
                <div style={styles.donutGloss}></div>
                
                {/* Center hole with depth */}
                <div style={styles.donutCenter}>
                  <div style={styles.centerGlow}></div>
                  <h3 style={styles.totalAmount}>{formatCurrency(total)}</h3>
                  <p style={styles.totalLabel}>Total Spend</p>
                </div>
              </div>
              
              {/* Floating particles */}
              <div style={{...styles.particle, ...styles.particle1}}></div>
              <div style={{...styles.particle, ...styles.particle2}}></div>
              <div style={{...styles.particle, ...styles.particle3}}></div>
            </div>

            {/* CATEGORY LEGENDS */}
            <div style={styles.categoryList}>
              {categorySummary.length > 0 ? categorySummary.map((cat, i) => (
                <div 
                  key={i} 
                  style={{
                    ...styles.categoryItem,
                    animation: `slideIn 0.5s ease-out ${i * 0.1}s both`
                  }}
                >
                  <div style={{ ...styles.colorDot, background: cat.color }}></div>
                  <span style={styles.catName}>{cat.name} ({cat.percentage}%)</span>
                  <span style={styles.catAmount}>{formatCurrency(cat.amount)}</span>
                </div>
              )) : <p style={{color: '#6b7280', textAlign: 'center'}}>No data to display. Add expenses!</p>}
            </div>
          </div>
        </div>

        {/* RIGHT CARD: 3D BAR CHART */}
        <div style={styles.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={styles.sectionTitle}>
              Spending Trend 
              <span style={styles.periodSpan}> ({FILTER_PERIODS.find(p => p.key === range)?.label})</span>
            </h2>
            <div style={styles.legend}>
              <div style={styles.legendItem}><span style={{...styles.dot, background: '#1e3a8a'}}></span> High</div>
              <div style={styles.legendItem}><span style={{...styles.dot, background: '#3b82f6'}}></span> Low</div>
            </div>
          </div>

          {/* 3D BAR CHART */}
          <div style={styles.chartContainer}>
            <div style={styles.yAxis}>
              <span>{formatCurrency(Math.max(...chartData.map(d => d.value), 1000))}</span>
              <span>{formatCurrency(Math.max(...chartData.map(d => d.value), 1000) / 2)}</span>
              <span>₹0</span>
            </div>

            <div style={styles.barChartCanvas}>
              {chartData.length > 0 ? chartData.map((bar, i) => {
                const maxVal = Math.max(...chartData.map(d => d.value), 1);
                const barHeight = (bar.value / maxVal) * 200;
                const isHighest = bar.value === maxVal;

                return (
                  <div 
                    key={i} 
                    style={{
                      ...styles.barWrapper,
                      animation: `barGrow 0.8s ease-out ${i * 0.1}s both`
                    }}
                    onMouseEnter={() => setHoveredBar(i)}
                    onMouseLeave={() => setHoveredBar(null)}
                  >
                    {/* Tooltip */}
                    <div style={{
                      ...styles.barTooltip,
                      opacity: hoveredBar === i ? 1 : 0,
                      transform: hoveredBar === i ? 'translateY(-10px) scale(1)' : 'translateY(0) scale(0.8)'
                    }}>
                      {formatCurrency(bar.value)}
                    </div>
                    
                    {/* 3D Bar */}
                    <div style={styles.bar3DContainer}>
                      <div
                        style={{
                          ...styles.bar3D,
                          height: `${barHeight}px`,
                          background: isHighest ? 
                            'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)' : 
                            'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
                          transform: hoveredBar === i ? 'translateY(-5px) scale(1.05)' : 'translateY(0) scale(1)',
                          boxShadow: hoveredBar === i ? 
                            '0 15px 40px rgba(59, 130, 246, 0.4), inset 0 -2px 10px rgba(0,0,0,0.2)' :
                            '0 8px 20px rgba(59, 130, 246, 0.3), inset 0 -2px 10px rgba(0,0,0,0.2)'
                        }}
                      >
                        {/* Top face */}
                        <div style={styles.barTop}></div>
                        {/* Right face */}
                        <div style={styles.barRight}></div>
                        {/* Shine effect */}
                        <div style={styles.barShine}></div>
                      </div>
                    </div>
                    
                    <p style={styles.barLabel}>{bar.label}</p>
                  </div>
                );
              }) : (
                <div style={styles.noDataContainer}>
                  <p>No trend data found for this period</p>
                </div>
              )}
            </div>
          </div>

          {/* INSIGHTS */}
          <div style={styles.insightBox}>
            <h3 style={styles.insightTitle}>✨ Smart Insights</h3>
            <ul style={styles.insightList}>
              {insights.map((insight, i) => (
                <li 
                  key={i} 
                  style={{
                    ...styles.insightItem,
                    animation: `fadeIn 0.6s ease-out ${i * 0.2}s both`
                  }} 
                  dangerouslySetInnerHTML={{ __html: insight }}
                />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// Keyframe animations
const keyframes = `
  @keyframes spin3D {
    0% {
      transform: perspective(1000px) rotateY(0deg) rotateX(15deg);
    }
    100% {
      transform: perspective(1000px) rotateY(360deg) rotateX(15deg);
    }
  }

  @keyframes pulse {
    0%, 100% {
      transform: scale(1) translateY(0);
    }
    50% {
      transform: scale(1.02) translateY(-2px);
    }
  }

  @keyframes float {
    0%, 100% {
      transform: translateY(0) rotate(0deg);
      opacity: 0.3;
    }
    50% {
      transform: translateY(-20px) rotate(180deg);
      opacity: 0.6;
    }
  }

  @keyframes glow {
    0%, 100% {
      box-shadow: 0 0 20px rgba(59, 130, 246, 0.3), 
                  0 0 40px rgba(59, 130, 246, 0.2),
                  0 0 60px rgba(59, 130, 246, 0.1);
    }
    50% {
      box-shadow: 0 0 30px rgba(59, 130, 246, 0.5), 
                  0 0 60px rgba(59, 130, 246, 0.3),
                  0 0 90px rgba(59, 130, 246, 0.2);
    }
  }

  @keyframes shimmer {
    0% {
      background-position: -200% center;
    }
    100% {
      background-position: 200% center;
    }
  }

  @keyframes barGrow {
    0% {
      transform: scaleY(0);
      opacity: 0;
    }
    100% {
      transform: scaleY(1);
      opacity: 1;
    }
  }

  @keyframes slideIn {
    0% {
      transform: translateX(-20px);
      opacity: 0;
    }
    100% {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes fadeIn {
    0% {
      opacity: 0;
      transform: translateY(10px);
    }
    100% {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const styles = {
    container: {
        padding: "30px",
        fontFamily: "Roboto, sans-serif",
        background: 'white',
        minHeight: '100vh',
    },
    title: {
        fontSize: "36px",
        fontWeight: "800",
        marginBottom: "5px",
        color: "#1f2937",
        textShadow: 'none',
    },
    subTitle: {
        fontSize: "18px",
        color: "#4b5563",
        marginBottom: "20px",
    },
    rangeBar: {
        display: "flex",
        gap: "10px",
        marginBottom: "30px",
        paddingBottom: '15px',
        flexWrap: 'wrap',
    },
    rangeBtn: {
        padding: "8px 18px",
        borderRadius: "20px",
        background: "#f3f4f6",
        border: "1px solid #d1d5db",
        cursor: "pointer",
        fontWeight: "600",
        fontSize: '14px',
        color: "#4b5563",
        transition: "all 0.3s",
    },
    rangeBtnActive: {
        background: "#1e3a8a",
        color: "white",
        borderColor: "#1e3a8a",
        boxShadow: '0 4px 15px rgba(30, 58, 138, 0.3)',
        transform: 'translateY(-2px)',
    },
    grid: {
        display: "grid",
        gridTemplateColumns: "1fr 1.5fr",
        gap: "30px",
    },
    card: {
        background: "white",
        padding: "30px",
        borderRadius: "20px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
    },
    sectionTitle: {
        fontSize: "24px",
        fontWeight: "700",
        marginBottom: "20px",
        color: "#1f2937",
    },
    periodSpan: {
        fontSize: '16px',
        color: '#6b7280',
        fontWeight: '400',
    },
    donutWrap: {
        display: "flex",
        gap: "30px",
        alignItems: 'flex-start',
    },
    donutContainer: {
        position: 'relative',
        perspective: '1200px',
        width: '220px',
        height: '220px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    donutShadow: {
        position: 'absolute',
        width: '200px',
        height: '30px',
        background: 'radial-gradient(ellipse, rgba(0,0,0,0.3), transparent)',
        bottom: '-20px',
        borderRadius: '50%',
        animation: 'breathe 4s ease-in-out infinite',
        filter: 'blur(10px)',
    },
    donut: {
        width: "200px",
        height: "200px",
        borderRadius: "50%",
        position: "relative",
        boxShadow: `
            0 25px 50px rgba(0,0,0,0.3), 
            0 10px 25px rgba(0,0,0,0.2),
            inset 0 5px 15px rgba(0,0,0,0.15),
            inset 0 -5px 15px rgba(255,255,255,0.3)
        `,
        transformStyle: 'preserve-3d',
        animation: 'tilt3D 6s ease-in-out infinite, breathe 4s ease-in-out infinite',
        transition: 'transform 0.3s ease',
    },
    donutDepth1: {
        position: 'absolute',
        inset: '-3px',
        borderRadius: '50%',
        background: 'inherit',
        transform: 'translateZ(-3px)',
        opacity: 0.8,
        filter: 'brightness(0.9)',
    },
    donutDepth2: {
        position: 'absolute',
        inset: '-6px',
        borderRadius: '50%',
        background: 'inherit',
        transform: 'translateZ(-6px)',
        opacity: 0.6,
        filter: 'brightness(0.8)',
    },
    donutDepth3: {
        position: 'absolute',
        inset: '-9px',
        borderRadius: '50%',
        background: 'inherit',
        transform: 'translateZ(-9px)',
        opacity: 0.4,
        filter: 'brightness(0.7)',
    },
    donutGloss: {
        position: 'absolute',
        top: '10%',
        left: '10%',
        width: '50%',
        height: '50%',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, rgba(255,255,255,0.5) 0%, transparent 50%)',
        pointerEvents: 'none',
        animation: 'shimmer 4s ease-in-out infinite',
        backgroundSize: '200% 100%',
    },
    donutCenter: {
        width: "120px",
        height: "120px",
        background: "linear-gradient(145deg, #ffffff, #f0f0f0)",
        borderRadius: "50%",
        position: "absolute",
        top: "40px",
        left: "40px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transformStyle: 'preserve-3d',
        animation: 'centerPulse 3s ease-in-out infinite',
        border: '3px solid rgba(255,255,255,0.5)',
    },
    centerGlow: {
        position: 'absolute',
        inset: '-10px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(59,130,246,0.3), transparent 70%)',
        animation: 'ripple 2s ease-out infinite',
        pointerEvents: 'none',
    },
    particle: {
        position: 'absolute',
        width: '10px',
        height: '10px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
        pointerEvents: 'none',
    },
    particle1: {
        top: '20%',
        left: '-10%',
        animation: 'float 5s ease-in-out infinite',
        boxShadow: '0 0 25px rgba(59,130,246,0.8)',
    },
    particle2: {
        top: '60%',
        right: '-15%',
        animation: 'float 7s ease-in-out infinite 1.5s',
        boxShadow: '0 0 25px rgba(139,92,246,0.8)',
        width: '12px',
        height: '12px',
    },
    particle3: {
        bottom: '10%',
        left: '10%',
        animation: 'float 6s ease-in-out infinite 3s',
        boxShadow: '0 0 25px rgba(59,130,246,0.8)',
        width: '8px',
        height: '8px',
    },
    totalAmount: {
        fontSize: "20px",
        fontWeight: "700",
        margin: 0,
        color: "#1f2937",
    },
    totalLabel: {
        fontSize: "13px",
        color: "#6b7280",
        margin: 0,
    },
    categoryList: {
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        flex: 1,
        paddingTop: '10px',
    },
    categoryItem: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: '8px 12px',
        borderRadius: '8px',
        transition: 'all 0.3s',
        cursor: 'pointer',
        ':hover': {
            background: '#f3f4f6',
            transform: 'translateX(5px)',
        }
    },
    colorDot: {
        width: "12px",
        height: "12px",
        borderRadius: "50%",
        minWidth: "12px",
        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
    },
    catName: {
        flex: 1,
        marginLeft: "12px",
        fontSize: '16px',
        color: '#374151',
    },
    catAmount: {
        fontWeight: "700",
        fontSize: '16px',
        color: '#1f2937',
    },
    chartContainer: {
        display: 'flex',
        height: '280px',
        padding: '20px 10px',
        background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
        borderRadius: '16px',
        boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.05)',
        position: 'relative',
        marginBottom: '25px',
    },
    yAxis: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        paddingRight: '15px',
        color: '#94a3b8',
        fontSize: '11px',
        textAlign: 'right',
        borderRight: '2px solid #cbd5e1',
    },
    barChartCanvas: {
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-around',
        flexGrow: 1,
        paddingLeft: '10px',
        gap: '5px',
    },
    barWrapper: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        flex: 1,
        transformOrigin: 'bottom',
    },
    bar3DContainer: {
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        perspective: '500px',
    },
    bar3D: {
        width: '70%',
        minWidth: '20px',
        maxWidth: '50px',
        borderRadius: '8px 8px 0 0',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: 'pointer',
        position: 'relative',
        transformStyle: 'preserve-3d',
    },
    barTop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '8px',
        background: 'rgba(255,255,255,0.3)',
        borderRadius: '8px 8px 0 0',
        transform: 'translateZ(4px)',
    },
    barRight: {
        position: 'absolute',
        top: 0,
        right: '-4px',
        width: '4px',
        height: '100%',
        background: 'rgba(0,0,0,0.15)',
        transformOrigin: 'left',
        transform: 'rotateY(90deg)',
    },
    barShine: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '40%',
        height: '100%',
        background: 'linear-gradient(to right, rgba(255,255,255,0.3), transparent)',
        borderRadius: '8px 0 0 0',
    },
    barLabel: {
        marginTop: '10px',
        fontSize: '11px',
        color: '#64748b',
        fontWeight: '600',
        whiteSpace: 'nowrap',
    },
    barTooltip: {
        position: 'absolute',
        top: '-35px',
        background: 'rgba(0,0,0,0.8)',
        color: 'white',
        padding: '6px 12px',
        borderRadius: '8px',
        fontSize: '12px',
        fontWeight: '600',
        whiteSpace: 'nowrap',
        transition: 'all 0.3s ease',
        pointerEvents: 'none',
        zIndex: 10,
    },
    legend: {
        display: 'flex',
        gap: '15px',
    },
    legendItem: {
        fontSize: '12px',
        color: '#64748b',
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
    },
    dot: {
        width: '10px',
        height: '10px',
        borderRadius: '50%',
        boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
    },
    insightBox: {
        marginTop: "25px",
        background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)",
        padding: "20px",
        borderRadius: "12px",
        borderLeft: "5px solid #3b82f6",
        boxShadow: '0 4px 15px rgba(59, 130, 246, 0.1)',
    },
    insightTitle: {
        fontWeight: "700",
        marginBottom: "12px",
        color: "#1d4ed8",
        fontSize: '18px',
    },
    insightList: {
        paddingLeft: "20px",
        color: "#4b5563",
        fontSize: "15px",
        lineHeight: "1.6",
    },
    insightItem: {
        marginBottom: '10px',
        paddingLeft: '12px',
        borderLeft: '3px solid #3b82f6',
        listStyle: 'none',
    },
    noDataContainer: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        color: '#94a3b8',
    }
};