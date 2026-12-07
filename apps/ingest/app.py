from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path

app = FastAPI(title="Smart Grocery Ingest", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

CATALOG = {
    "8901030899999": {"name": "Amul Milk", "unit": "L", "category": "Dairy"},
    "8901719100012": {"name": "Parle-G", "unit": "PACK", "category": "Snacks"},
    "8906001234567": {"name": "Basmati Rice", "unit": "KG", "category": "Grains"},
    "8901234567890": {"name": "Tomatoes", "unit": "KG", "category": "Vegetables"},
}

@app.get("/health")
def health():
    return {"status": "ok", "service": "grocery-ingest"}

@app.post("/ocr/receipt")
async def receipt(file: UploadFile = File(...)):
    allowed = {"image/jpeg", "image/png", "image/webp", "application/pdf"}
    if file.content_type not in allowed:
        raise HTTPException(status_code=415, detail="Unsupported receipt file type")
    data = await file.read()
    if not data or len(data) > 8 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File is empty or exceeds 8 MB")
    # Deterministic sample extraction contract; replace this function with Tesseract/PaddleOCR.
    return {
        "filename": file.filename,
        "engine": "demo-parser",
        "items": [
            {"name": "Amul Milk", "qty": 1, "unit": "L", "price": 66, "store": "Demo Supermarket", "category": "Dairy"},
            {"name": "Tomatoes", "qty": 0.5, "unit": "KG", "price": 24, "store": "Demo Supermarket", "category": "Vegetables"},
            {"name": "Parle-G", "qty": 2, "unit": "PACK", "price": 20, "store": "Demo Supermarket", "category": "Snacks"}
        ]
    }

@app.get("/barcode/{code}")
def barcode(code: str):
    product = CATALOG.get(code)
    if product:
        return {"found": True, "barcode": code, **product}
    return {"found": False, "barcode": code, "name": None, "unit": None, "category": None, "message": "Barcode not in sample catalogue; enter product details manually."}
