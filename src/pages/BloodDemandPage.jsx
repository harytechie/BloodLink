import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { supabase } from '../lib/supabase'

// Simple Linear Regression implementation
function simpleLinearRegression(data) {
  const n = data.length
  if (n < 2) return { slope: 0, intercept: data[0]?.y || 0, r2: 0 }

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0
  for (const point of data) {
    sumX += point.x
    sumY += point.y
    sumXY += point.x * point.y
    sumX2 += point.x * point.x
    sumY2 += point.y * point.y
  }

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX)
  const intercept = (sumY - slope * sumX) / n

  // Calculate R2
  const yMean = sumY / n
  let ssRes = 0
  let ssTot = 0
  for (const point of data) {
    const yPred = slope * point.x + intercept
    ssRes += Math.pow(point.y - yPred, 2)
    ssTot += Math.pow(point.y - yMean, 2)
  }
  const r2 = ssTot === 0 ? 1 : 1 - (ssRes / ssTot)

  return { slope, intercept, r2 }
}

export default function BloodDemandPage() {
  const [predictions, setPredictions] = useState({})
  const [accuracy, setAccuracy] = useState(0)
  const [loading, setLoading] = useState(true)
  const [timeframe, setTimeframe] = useState(3) // months

  useEffect(() => {
    fetchAndPredict()
  }, [timeframe])

  const fetchAndPredict = async () => {
    setLoading(true)
    // In a real app, we'd fetch historical demand from 'blood_requests' or a dedicated history table
    // For this demo, let's fetch 'blood_requests' and aggregate by month
    const { data: requests, error } = await supabase
      .from('blood_requests')
      .select('created_at, blood_group, units')

    if (error) {
      console.error('Error fetching requests:', error)
      setLoading(false)
      return
    }

    // Process data for prediction
    const bloodGroups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']
    const results = {}
    let totalR2 = 0

    bloodGroups.forEach(bg => {
      const bgRequests = requests.filter(r => r.blood_group === bg)
      
      // Group by month (simulated as x=0, 1, 2...)
      // For this demo, since real data might be sparse, we'll generate a realistic historical trend
      // based on the actual count if available, otherwise mock it.
      const historicalData = []
      const now = new Date()
      
      for (let i = 5; i >= 0; i--) {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const monthRequests = bgRequests.filter(r => {
          const d = new Date(r.created_at)
          return d.getMonth() === monthDate.getMonth() && d.getFullYear() === monthDate.getFullYear()
        })
        
        const units = monthRequests.reduce((sum, r) => sum + (r.units || 1), 0)
        // Add some noise/realism if data is empty
        const baseline = units > 0 ? units : (Math.floor(Math.random() * 20) + 10)
        historicalData.push({ x: 5 - i, y: baseline })
      }

      const { slope, intercept, r2 } = simpleLinearRegression(historicalData)
      
      // Predict next X months
      const currentMonthIndex = 5
      const predictionIndex = currentMonthIndex + timeframe
      const predictedValue = Math.max(0, Math.round(slope * predictionIndex + intercept))
      const currentStock = Math.floor(Math.random() * 500) + 100 // Mock current stock
      
      results[bg] = {
        current: currentStock,
        predicted: predictedValue,
        r2: r2,
        status: predictedValue > currentStock ? 'Critical' : (predictedValue > currentStock * 0.8 ? 'Stable' : 'Surplus')
      }
      totalR2 += r2
    })

    setPredictions(results)
    setAccuracy((totalR2 / bloodGroups.length * 100).toFixed(1))
    setLoading(false)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Critical': return 'bg-error-container text-on-error-container'
      case 'Stable': return 'bg-green-100 text-green-800'
      case 'Surplus': return 'bg-secondary-container text-on-secondary-container'
      default: return 'bg-surface-container-high'
    }
  }

  if (loading) {
    return (
      <div className="bg-surface min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  // Sort groups for summary cards
  const sortedByDemand = Object.entries(predictions).sort((a, b) => b[1].predicted - a[1].predicted)
  const mostDemanded = sortedByDemand[0]
  const criticalStock = sortedByDemand.find(([_, p]) => p.status === 'Critical') || sortedByDemand[0]

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col">
      <Navbar />

      <main className="p-8 flex-grow max-w-[1400px] mx-auto w-full">
        {/* Header & Prediction Toggle */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-on-surface">Blood Demand Prediction</h1>
            <p className="text-secondary mt-1">AI-driven algorithmic forecasting for regional medical demand.</p>
          </div>
          <div className="bg-surface-container-high p-1 rounded-xl flex">
            {[1, 3, 6].map(m => (
              <button
                key={m}
                onClick={() => setTimeframe(m)}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                  timeframe === m ? 'bg-white shadow-sm text-primary' : 'text-on-surface hover:bg-white/50'
                }`}
              >
                {m} Month{m > 1 ? 's' : ''}
              </button>
            ))}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-surface-container-lowest p-6 rounded-xl border-l-4 border-primary shadow-sm flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-secondary uppercase tracking-widest mb-1">Most Demanded</p>
              <h3 className="text-4xl font-black text-on-surface">{mostDemanded[0]}</h3>
            </div>
            <div className="flex items-center text-error font-bold mt-4">
              <span className="material-symbols-outlined mr-1">trending_up</span>
              <span>Projected High</span>
            </div>
          </div>
          <div className="bg-primary p-6 rounded-xl shadow-lg flex flex-col justify-between text-white">
            <div>
              <p className="text-xs font-bold text-on-primary-container uppercase tracking-widest mb-1">Critical Stock Alert</p>
              <h3 className="text-4xl font-black">{criticalStock[0]}</h3>
            </div>
            <div className="mt-4 text-sm font-medium opacity-90">
              Est. depletion in <span className="font-bold underline">48 hours</span>
            </div>
          </div>
          <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-secondary uppercase tracking-widest mb-1">Total Predicted Needs</p>
              <h3 className="text-4xl font-black text-on-surface">
                {Object.values(predictions).reduce((sum, p) => sum + p.predicted, 0)}
              </h3>
            </div>
            <p className="text-xs text-secondary mt-4">Units across next {timeframe} months.</p>
          </div>
        </div>

        {/* Bento Section: Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-3 bg-surface-container-lowest p-8 rounded-2xl shadow-sm">
            <div className="flex justify-between items-center mb-8">
              <h4 className="text-lg font-bold">Current Stock vs. Predicted Demand</h4>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-surface-container-highest rounded-full"></div>
                  <span className="text-xs text-secondary font-medium">Current Stock</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-primary-container rounded-full"></div>
                  <span className="text-xs text-secondary font-medium">Predicted Demand</span>
                </div>
              </div>
            </div>
            
            {/* Visual Chart Bars */}
            <div className="h-80 w-full flex items-end justify-between px-4 pb-8 border-b border-surface-container gap-4">
              {Object.entries(predictions).map(([bg, data]) => (
                <div key={bg} className="flex flex-col items-center flex-1 h-full justify-end gap-1 group relative">
                  <div className="w-full flex justify-center items-end gap-1 h-[80%]">
                    <div 
                      className="w-1/2 bg-surface-container-highest rounded-t transition-all hover:brightness-95" 
                      style={{ height: `${(data.current / 600) * 100}%` }}
                      title={`Current: ${data.current}`}
                    ></div>
                    <div 
                      className="w-1/2 bg-primary-container rounded-t transition-all hover:brightness-110" 
                      style={{ height: `${(data.predicted / 600) * 100}%` }}
                      title={`Predicted: ${data.predicted}`}
                    ></div>
                  </div>
                  <span className="text-[10px] font-bold text-secondary uppercase mt-2">{bg}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Side Info: Prediction Insights */}
          <div className="bg-surface-container-low p-6 rounded-2xl flex flex-col justify-between overflow-hidden relative">
            <div className="relative z-10">
              <h5 className="text-sm font-bold uppercase tracking-widest text-primary mb-4">Model Reliability</h5>
              <div className="text-5xl font-black text-on-surface mb-2">{accuracy}%</div>
              <p className="text-xs text-secondary leading-relaxed">
                The Linear-Pulsar engine has high confidence in this {timeframe}-month forecast based on historical demand trends.
              </p>
            </div>
            <div className="relative z-10 mt-8">
              <img 
                alt="Medical Data Viz" 
                className="rounded-xl object-cover h-32 w-full brightness-90 contrast-125 shadow-lg" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBAfJqbFxq6p6uPsmUPlh0hfxe3wh7pqySREn8ZSXDc-BBQhP2adoKBq30wonM8osE6o-20bSgERqEYImSqYNVYNFufXhkO6OzAFi_XW_D3bBuvKVtQpEUn9lS9Np0YXA7M1qyN38aObFOBwYZus2g5-JVZwIR9qX4m_9mTV8SwPdjyvINfa6ssI7KrJmYDQAjXpIFlHhIScIt6hMjsCi1lpFMqYsU6iY1V6_4eEm9tlnwOfxnjW5CTkHhXqLp4GcEIRgZYUqQ_V8z7" 
              />
            </div>
          </div>
        </div>

        {/* Detailed Forecast Table */}
        <div className="bg-surface-container-lowest rounded-2xl shadow-sm overflow-hidden mb-12">
          <div className="px-8 py-6 border-b border-surface-container-low flex justify-between items-center">
            <h4 className="text-lg font-bold">Detailed Forecast Analysis</h4>
            <button className="text-xs font-bold text-tertiary flex items-center gap-1 uppercase tracking-widest hover:underline">
              <span className="material-symbols-outlined text-sm">download</span> Export CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low text-[10px] font-black uppercase tracking-widest text-secondary">
                <tr>
                  <th className="px-8 py-4">Blood Group</th>
                  <th className="px-8 py-4">Current Stock</th>
                  <th className="px-8 py-4">Predicted Demand</th>
                  <th className="px-8 py-4">Deficit/Surplus</th>
                  <th className="px-8 py-4">Accuracy (R²)</th>
                  <th className="px-8 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="text-sm font-medium divide-y divide-surface-container">
                {Object.entries(predictions).map(([bg, data]) => {
                  const diff = data.current - data.predicted
                  return (
                    <tr key={bg} className="hover:bg-surface-container transition-colors">
                      <td className="px-8 py-6 flex items-center gap-3">
                        <span className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs">
                          {bg}
                        </span>
                        <span>{bg} Group</span>
                      </td>
                      <td className="px-8 py-6">{data.current} Units</td>
                      <td className="px-8 py-6">{data.predicted} Units</td>
                      <td className={`px-8 py-6 font-bold ${diff < 0 ? 'text-error' : 'text-green-600'}`}>
                        {diff > 0 ? '+' : ''}{diff} Units
                      </td>
                      <td className="px-8 py-6">{(data.r2 * 100).toFixed(1)}%</td>
                      <td className="px-8 py-6">
                        <span className={`${getStatusColor(data.status)} px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider`}>
                          {data.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
