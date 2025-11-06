"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { AlertCircle, Upload, Leaf } from "lucide-react"
import { useLanguage } from "@/lib/language-context"

interface DiseaseAnalysis {
  diseaseName: string
  severity: "critical" | "high" | "medium" | "low"
  symptoms: string[]
  affectedParts: string[]
  treatmentMeasures: string[]
  preventionTips: string[]
  curationMethod: string
  estimatedRecoveryTime: string
}

export function PlantDiseaseAnalyzer() {
  const { translate } = useLanguage()
  const [image, setImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState<DiseaseAnalysis | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (JPG, PNG, WebP)")
      return
    }

    // Read file and convert to base64
    const reader = new FileReader()
    reader.onload = async (event) => {
      const base64Image = event.target?.result as string
      setImage(base64Image)
      setError(null)

      // Analyze the image
      await analyzeImage(base64Image)
    }
    reader.readAsDataURL(file)
  }

  const analyzeImage = async (base64Image: string) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/analyze-plant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64Image }),
      })

      if (!response.ok) {
        throw new Error("Failed to analyze image")
      }

      const data = await response.json()
      setAnalysis(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze plant image. Please try again.")
      setAnalysis(null)
    } finally {
      setLoading(false)
    }
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-900 border-red-300"
      case "high":
        return "bg-orange-100 text-orange-900 border-orange-300"
      case "medium":
        return "bg-yellow-100 text-yellow-900 border-yellow-300"
      case "low":
        return "bg-green-100 text-green-900 border-green-300"
      default:
        return "bg-gray-100 text-gray-900 border-gray-300"
    }
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Leaf className="w-6 h-6 text-green-600" />
          <h2 className="text-2xl font-bold">Plant Disease Analyzer</h2>
        </div>

        {/* Upload Section */}
        <div className="mb-6">
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />

          <div
            className="border-2 border-dashed border-green-300 rounded-lg p-8 text-center cursor-pointer hover:bg-green-50 transition"
            onClick={handleUploadClick}
          >
            <Upload className="w-12 h-12 text-green-600 mx-auto mb-2" />
            <p className="text-lg font-semibold text-gray-700">Upload Plant Photo</p>
            <p className="text-sm text-gray-500 mt-1">Click to select an image of your plant (JPG, PNG, WebP)</p>
          </div>
        </div>

        {/* Image Preview */}
        {image && (
          <div className="mb-6">
            <img src={image || "/placeholder.svg"} alt="Plant" className="w-full max-h-96 object-cover rounded-lg" />
            <Button onClick={() => fileInputRef.current?.click()} variant="outline" className="mt-3 w-full">
              Change Photo
            </Button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center p-8">
            <Spinner className="w-8 h-8 mr-3" />
            <p className="text-lg text-gray-600">Analyzing plant image with AI...</p>
          </div>
        )}

        {/* Analysis Results */}
        {analysis && !loading && (
          <div className="space-y-4 mt-6">
            {/* Disease Summary */}
            <div className={`rounded-lg p-4 border-l-4 ${getSeverityColor(analysis.severity)}`}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold mb-1">{analysis.diseaseName}</h3>
                  <p className="font-semibold">Severity: {analysis.severity.toUpperCase()}</p>
                  <p className="text-sm mt-1">Estimated Recovery: {analysis.estimatedRecoveryTime}</p>
                </div>
              </div>
            </div>

            {/* Symptoms */}
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h4 className="font-bold text-blue-900 mb-2">Symptoms Detected:</h4>
              <ul className="space-y-1">
                {analysis.symptoms.map((symptom, idx) => (
                  <li key={idx} className="text-blue-800 flex items-start">
                    <span className="mr-2">•</span>
                    <span>{symptom}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Affected Parts */}
            <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
              <h4 className="font-bold text-purple-900 mb-2">Affected Plant Parts:</h4>
              <ul className="space-y-1">
                {analysis.affectedParts.map((part, idx) => (
                  <li key={idx} className="text-purple-800 flex items-start">
                    <span className="mr-2">•</span>
                    <span>{part}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Treatment Measures */}
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <h4 className="font-bold text-green-900 mb-2">Treatment Measures:</h4>
              <ul className="space-y-2">
                {analysis.treatmentMeasures.map((measure, idx) => (
                  <li key={idx} className="text-green-800 flex items-start">
                    <span className="mr-2 font-bold">{idx + 1}.</span>
                    <span>{measure}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Curation Method */}
            <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
              <h4 className="font-bold text-amber-900 mb-2">Curation Method:</h4>
              <p className="text-amber-800">{analysis.curationMethod}</p>
            </div>

            {/* Prevention Tips */}
            <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
              <h4 className="font-bold text-indigo-900 mb-2">Prevention Tips:</h4>
              <ul className="space-y-1">
                {analysis.preventionTips.map((tip, idx) => (
                  <li key={idx} className="text-indigo-800 flex items-start">
                    <span className="mr-2">✓</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
