import sqlite3
from pathlib import Path
from fastapi import FastAPI, HTTPException

app = FastAPI(title="Clínica Aleph - No-asistencias")

# La base está en la misma carpeta que este archivo
BASE = Path(__file__).parent / "clinica.db"

# Columnas por las que se permite agrupar
GRUPOS = {"prevision": "previsión", "comuna": "comuna", "tipo": "tipo"}


def consultar(sql):
    conexion = sqlite3.connect(BASE)
    conexion.row_factory = sqlite3.Row
    filas = [dict(fila) for fila in conexion.execute(sql)]
    conexion.close()
    return filas


def filtro(sin_atipico):
    condicion = "estado != 'Cancelada'"
    if sin_atipico:
        condicion += " AND id_paciente != 'PK-03192'"
    return condicion


@app.get("/api/resumen")
def resumen(sin_atipico: bool = False):
    sql = f"""
        SELECT COUNT(*) AS citas,
               SUM(estado = 'No asistió') AS inasistencias,
               ROUND(AVG(estado = 'No asistió') * 100, 2) AS tasa
        FROM atenciones
        WHERE {filtro(sin_atipico)}
    """
    return consultar(sql)[0]


@app.get("/api/noshow/{grupo}")
def noshow(grupo: str, sin_atipico: bool = False):
    if grupo not in GRUPOS:
        raise HTTPException(status_code=404, detail="Grupo no válido")

    columna = GRUPOS[grupo]
    sql = f"""
        SELECT "{columna}" AS grupo,
               COUNT(*) AS citas,
               ROUND(AVG(estado = 'No asistió') * 100, 2) AS tasa
        FROM atenciones
        WHERE {filtro(sin_atipico)}
        GROUP BY "{columna}"
        ORDER BY tasa DESC
    """
    return consultar(sql)