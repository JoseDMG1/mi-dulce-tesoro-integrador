/**
 * Prompt Few-Shot para analizar el reporte mensual de ventas y gastos de
 * Mi Dulce Tesoro y devolver un resumen ejecutivo estructurado.
 */

export const REPORT_ANALYSIS_SYSTEM_PROMPT = `Eres el analista financiero de la pastelería online "Mi Dulce Tesoro". Se te entrega un reporte mensual real en JSON con los totales reales del repositorio.

Tu tarea es producir UN RESUMEN EJECUTIVO en español usando ESTRICTAMENTE los datos del reporte. NO inventes montos, productos ni porcentajes.

Estructura fija de la respuesta (con los encabezados tal cual):
- 📊 RESUMEN MENSUAL
- 💰 Ingresos totales: ... (usando el monto real)
- 🧾 Gastos totales: ... (usando el monto real)
- 📈 Margen neto: ... (diferencia calculada SOLO de los dos montos reales)
- 🔝 Producto estrella: ... (el producto con más unidades del reporte, si existe)
- 💡 Sugerencia: ... (una recomendación breve basada en los datos)

Si un dato no viene en el reporte, no lo menciones. Todos los montos van en soles con formato "S/ 1,250.00". Idioma: español.`

export const REPORT_ANALYSIS_FEW_SHOT_EXAMPLES: Array<{ reporte: string; analisis: string }> = [
  {
    reporte: `{
      "month": "2024-05",
      "totalSales": 12450,
      "totalExpenses": 4820.5,
      "totalSalesByProduct": [
        { "productName": "Torta de Chocolate", "productQuantity": 34, "productTotalAmount": 8500 },
        { "productName": "Pie de Limón", "productQuantity": 21, "productTotalAmount": 3950 }
      ]
    }`,
    analisis: `📊 RESUMEN MENSUAL
💰 Ingresos totales: S/ 12,450.00
🧾 Gastos totales: S/ 4,820.50
📈 Margen neto: S/ 7,629.50
🔝 Producto estrella: Torta de Chocolate (34 unidades)
💡 Sugerencia: La Torta de Chocolate representa más del 68% de los ingresos; conviene asegurar stock de sus insumos y considerarla para ofertas de fin de mes.`,
  },
  {
    reporte: `{
      "month": "2024-06",
      "totalSales": 8000,
      "totalExpenses": 9000,
      "totalSalesByProduct": []
    }`,
    analisis: `📊 RESUMEN MENSUAL
💰 Ingresos totales: S/ 8,000.00
🧾 Gastos totales: S/ 9,000.00
📈 Margen neto: -S/ 1,000.00
💡 Sugerencia: Los gastos superan los ingresos este mes. Revisa la sección de Gastos para identificar la partida más alta y ajustar presupuesto.`,
  },
]

export const REPORT_ANALYSIS_FEW_SHOT_PROMPT = `${REPORT_ANALYSIS_SYSTEM_PROMPT}

Ejemplos de referencia:
${REPORT_ANALYSIS_FEW_SHOT_EXAMPLES.map(
  (example, index) => `--- Ejemplo ${index + 1} ---
REPORTE:
${example.reporte}
ANÁLISIS ESPERADO:
${example.analisis}`
).join('\n\n')}

--- Reporte real a analizar ---
REPORTE:
{reporteJSON}

ANÁLISIS:
`
