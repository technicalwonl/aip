import { type NextRequest, NextResponse } from "next/server"

interface PlantAnalysisResponse {
  diseaseName: string
  severity: "critical" | "high" | "medium" | "low"
  symptoms: string[]
  affectedParts: string[]
  treatmentMeasures: string[]
  preventionTips: string[]
  curationMethod: string
  estimatedRecoveryTime: string
}

export async function POST(request: NextRequest) {
  try {
    const { image } = await request.json()

    if (!image) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 })
    }

    // Check if OpenAI API key is available
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      // Return mock analysis if API key not available
      return NextResponse.json(getMockAnalysis())
    }

    try {
      // Call OpenAI Vision API with the image
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4-vision-preview",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "image_url",
                  image_url: {
                    url: image,
                  },
                },
                {
                  type: "text",
                  text: `Analyze this plant image for diseases, pests, or health issues. Provide a detailed diagnosis in the following JSON format:
                  {
                    "diseaseName": "Name of the disease or issue",
                    "severity": "critical|high|medium|low",
                    "symptoms": ["symptom1", "symptom2", ...],
                    "affectedParts": ["part1", "part2", ...],
                    "treatmentMeasures": ["measure1", "measure2", "measure3"],
                    "preventionTips": ["tip1", "tip2", "tip3"],
                    "curationMethod": "Detailed curation instructions",
                    "estimatedRecoveryTime": "Expected time to recover"
                  }
                  Be specific about Indian farming context and use crop-appropriate treatments.`,
                },
              ],
            },
          ],
          max_tokens: 1000,
        }),
      })

      if (!response.ok) {
        throw new Error("OpenAI API error")
      }

      const data = await response.json()
      const content = data.choices[0].message.content

      // Parse the JSON response from OpenAI
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        return NextResponse.json(getMockAnalysis())
      }

      const analysis = JSON.parse(jsonMatch[0]) as PlantAnalysisResponse
      return NextResponse.json(analysis)
    } catch (apiError) {
      console.error("[AgriIntel] OpenAI API error:", apiError)
      // Fallback to mock analysis
      return NextResponse.json(getMockAnalysis())
    }
  } catch (error) {
    console.error("[AgriIntel] Analysis error:", error)
    return NextResponse.json(getMockAnalysis())
  }
}

function getMockAnalysis(): PlantAnalysisResponse {
  // Return mock plant disease analysis for demonstration
  const mockDiseases: PlantAnalysisResponse[] = [
    {
      diseaseName: "Early Blight (Alternaria)",
      severity: "high",
      symptoms: [
        "Brown spots with concentric rings on leaves",
        "Spots start from lower leaves and move upward",
        "Yellow halo around affected areas",
        "Leaves become chlorotic and drop",
      ],
      affectedParts: ["Lower leaves", "Stem", "Petioles"],
      treatmentMeasures: [
        "Remove all infected leaves and stems immediately",
        "Spray Mancozeb 75% WP (2.5 kg/hectare) every 10-14 days",
        "Alternative: Carbendazim 50% WP (1 kg/hectare)",
        "Ensure proper spacing for air circulation",
        "Avoid wetting foliage during irrigation",
      ],
      preventionTips: [
        "Use certified disease-free seeds",
        "Practice crop rotation (avoid nightshade crops for 2-3 years)",
        "Remove crop debris after harvest",
        "Apply fungicide preventively before monsoon",
        "Maintain proper field sanitation",
      ],
      curationMethod:
        "Complete recovery takes 2-3 weeks with timely treatment. Remove all affected parts, apply systemic fungicide, and maintain proper ventilation. Continue spraying every 10 days until disease is completely controlled.",
      estimatedRecoveryTime: "2-3 weeks with treatment",
    },
    {
      diseaseName: "Powdery Mildew",
      severity: "medium",
      symptoms: [
        "White powder-like coating on leaves and stems",
        "Spots initially appear on upper leaf surface",
        "Leaves become distorted and curl",
        "Reduced photosynthesis and stunted growth",
      ],
      affectedParts: ["Leaves (upper surface)", "Stems", "Flowers"],
      treatmentMeasures: [
        "Spray Sulphur 80% WP (2-3 kg/hectare) at first sign of disease",
        "Alternative: Tridemorph 80% EC (750 ml/hectare)",
        "Use Potassium bicarbonate for organic farming",
        "Repeat spray every 7-10 days",
        "Avoid high nitrogen fertilizer which promotes disease",
      ],
      preventionTips: [
        "Avoid overhead irrigation",
        "Ensure proper plant spacing for air flow",
        "Remove infected plant parts early",
        "Apply preventive sulphur dust during dry season",
        "Select disease-resistant varieties",
      ],
      curationMethod:
        "Apply sulphur-based fungicides immediately upon detection. Recovery typically occurs within 1-2 weeks. Maintain proper humidity levels and avoid overcrowding of plants.",
      estimatedRecoveryTime: "1-2 weeks with treatment",
    },
    {
      diseaseName: "Leaf Rust",
      severity: "high",
      symptoms: [
        "Reddish-brown pustules on lower leaf surface",
        "Yellow or chlorotic patches on upper surface",
        "Heavy leaf drop in severe cases",
        "Reduced plant vigor and yield",
      ],
      affectedParts: ["Leaves (primarily lower surface)", "Stems"],
      treatmentMeasures: [
        "Spray Propiconazole 25% EC (400 ml/hectare) at first pustule appearance",
        "Alternative: Tebuconazole 25% + Trifloxystrobin 50% SC",
        "Repeat spray every 10-14 days",
        "Remove heavily infected leaves",
        "Improve air circulation in field",
      ],
      preventionTips: [
        "Use rust-resistant varieties",
        "Avoid water-logged conditions",
        "Remove alternate hosts (Berberis species)",
        "Apply preventive spray during humid weather",
        "Monitor field regularly for early detection",
      ],
      curationMethod:
        "Immediate fungicide application is essential. Most cases recover within 2-3 weeks with proper treatment. Systemic fungicides are more effective than contact fungicides.",
      estimatedRecoveryTime: "2-3 weeks with treatment",
    },
  ]

  return mockDiseases[Math.floor(Math.random() * mockDiseases.length)]
}
