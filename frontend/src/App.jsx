import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const GRUPOS = { prevision: 'previsión', comuna: 'comuna', tipo: 'tipo de cita' }

// Pide datos al backend
async function pedir(ruta) {
  const respuesta = await fetch(ruta)
  if (!respuesta.ok) throw new Error('El backend no respondió')
  return respuesta.json()
}

export default function App() {
  const [sinAtipico, setSinAtipico] = useState(false)
  const [resumen, setResumen] = useState(null)
  const [graficos, setGraficos] = useState({})
  const [error, setError] = useState('')

  // Se ejecuta al abrir la página y al marcar la casilla
  useEffect(() => {
    const filtro = `?sin_atipico=${sinAtipico}`
    async function cargar() {
      try {
        setResumen(await pedir(`/api/resumen${filtro}`))
        const nuevos = {}
        for (const grupo in GRUPOS) {
          nuevos[grupo] = await pedir(`/api/noshow/${grupo}${filtro}`)
        }
        setGraficos(nuevos)
        setError('')
      } catch (e) {
        setError(e.message)
      }
    }
    cargar()
  }, [sinAtipico])

  return (
    <main>
      <h1>Clínica Aleph: ¿cuánta cita se pierde?</h1>

      <label>
        <input type="checkbox" checked={sinAtipico}
          onChange={(e) => setSinAtipico(e.target.checked)} />
        {' '}Excluir al paciente atípico PK-03192
      </label>

      {error && <p>{error}</p>}

      {resumen && (
        <div className="tarjetas">
          <section><p>Citas no canceladas</p><p className="numero">{resumen.citas}</p></section>
          <section><p>Inasistencias</p><p className="numero">{resumen.inasistencias}</p></section>
          <section><p>Tasa de no-show</p><p className="numero">{resumen.tasa}%</p></section>
        </div>
      )}

      {Object.entries(graficos).map(([grupo, datos]) => (
        <section key={grupo}>
          <h2>No-show por {GRUPOS[grupo]}</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={datos}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="grupo" interval={0} tick={{ fontSize: 11 }} />
              <YAxis unit="%" />
              <Tooltip formatter={(valor, nombre, item) =>
                [`${valor}% (${item.payload.citas} citas)`, 'No-show']} />
              <Bar dataKey="tasa" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        </section>
      ))}

      <section>
        <h2>Conclusiones</h2>
        <ul>
          <li>Cerca de 12 de cada 100 citas no canceladas terminan en inasistencia.</li>
          <li>Los controles faltan más que las urgencias, con y sin el paciente atípico.</li>
          <li>Los resultados por previsión y comuna cambian al excluirlo, así que no son estables.</li>
          <li>La anticipación no se puede analizar: falta la fecha programada de las citas.</li>
          <li>Recomendación: probar recordatorios para controles y medir si baja el no-show.</li>
        </ul>
      </section>
    </main>
  )
}