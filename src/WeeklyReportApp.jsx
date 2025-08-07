import React, { useState } from 'react'
import html2pdf from 'html2pdf.js'

const WeeklyReportApp = () => {
  const [reportText, setReportText] = useState('')
  const [parsedReport, setParsedReport] = useState(null)

  const handleParse = () => {
    const lines = reportText.split('\n')
    const report = {
      dateRange: '',
      metrics: [],
      insights: [],
    }

    // Detect Date Range
    const dateLine = lines.find(line =>
      line.toLowerCase().includes('date range')
    )
    if (dateLine) {
      const match = dateLine.match(/Date Range:\s*(.+)/i)
      report.dateRange = match?.[1]?.trim() || ''
    }

    // Detect Metrics
    const metricLabels = [
      'Cost',
      'Leads',
      'Purchases',
      'Cost per Lead',
      'ROAS',
      'CVR',
      'CPC',
      'CTR',
    ]

    lines.forEach(line => {
      const match = line.match(/^([A-Za-z \/]+):\s*\$?([\d.,%]+)(\s*\([^)]+\))?/)
      if (match) {
        const label = match[1].trim()
        if (metricLabels.some(m => label.toLowerCase().includes(m.toLowerCase()))) {
          report.metrics.push({
            label,
            value: match[2],
            change: match[3]?.replace(/[()]/g, '') || null,
          })
        }
      }
    })

    // Detect Insights
    const insightsStart = lines.findIndex(line =>
      line.toLowerCase().includes('insights')
    )
    if (insightsStart !== -1) {
      report.insights = lines.slice(insightsStart + 1).filter(l => l.trim() !== '')
    }

    setParsedReport(report)
  }

  const exportToPDF = () => {
    const element = document.getElementById('report-output')
    html2pdf().set({
      margin: 0.5,
      filename: 'Weekly_Report.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
    }).from(element).save()
  }

  return (
    <div className="p-6 max-w-4xl mx-auto font-sans">
      <h1 className="text-2xl font-bold mb-4">Weekly Google Ads Report Tool</h1>

      <textarea
        className="w-full h-48 p-3 border border-gray-300 rounded mb-4 text-sm"
        placeholder="Paste your weekly report here..."
        value={reportText}
        onChange={(e) => setReportText(e.target.value)}
      />

      <div className="flex gap-3 mb-6">
        <button
          onClick={handleParse}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Generate Summary
        </button>
        {parsedReport && (
          <button
            onClick={exportToPDF}
            className="bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-800 transition"
          >
            Export to PDF
          </button>
        )}
      </div>

      {parsedReport && (
        <div id="report-output" className="bg-white p-6 rounded border border-gray-200 shadow-sm">
          <h2 className="text-xl font-semibold mb-2">Weekly Google Ads Report</h2>
          <p className="text-gray-600 mb-4">
            <strong>Date Range:</strong> {parsedReport.dateRange || 'Not found'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {parsedReport.metrics.map((metric, i) => (
              <div
                key={i}
                className="flex justify-between border-b pb-1"
              >
                <span>{metric.label}:</span>
                <span>
                  {metric.value}
                  {metric.change && (
                    <span className={`ml-2 text-sm ${metric.change.includes('-') ? 'text-red-600' : 'text-green-600'}`}>
                      ({metric.change})
                    </span>
                  )}
                </span>
              </div>
            ))}
          </div>

          {parsedReport.insights.length > 0 && (
            <>
              <h3 className="font-semibold mb-1">Insights:</h3>
              <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                {parsedReport.insights.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default WeeklyReportApp
