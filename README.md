# Clínica Aleph - P2: No-asistencias

¿Cuánta cita se pierde y por qué? Análisis del no-show según anticipación, previsión y comuna.

## Contenido
- `H1_exploracion.ipynb`: exploración.
- `H2_analisis.ipynb`: limpieza, análisis y creación de la base de datos.
- `backend/`: API con FastAPI y SQLite.
- `frontend/`: tablero en React.

## Cómo levantar la app
Requisitos: Python 3 y Node.js 20 o superior.

Terminal 1 (backend):

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Terminal 2 (frontend):

```bash
cd frontend
npm install
npm run dev
```

Abrir el puerto 5173.

## Notebooks
Instalar con `pip install -r requirements.txt` y usar "Ejecutar todo".

## Uso de IA
Usé Claude como ayuda en el proyecto: para detectar errores; como apoyo en la limpieza, el análisis, el backend y el tablero; y para revisar la ortografía.