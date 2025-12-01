from fastapi import FastAPI, File, UploadFile
import uvicorn
import numpy as np
from io import BytesIO
from PIL import Image
import tensorflow as tf
from starlette.middleware.cors import CORSMiddleware

app = FastAPI()

# Allow frontend requests
origins = [
    "http://localhost",
    "http://127.0.0.1",
    "http://127.0.0.1:5500",  # Live Server / frontend
    "http://localhost:3000"
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load your model
MODEL1 = tf.keras.models.load_model(
    r"C:\Users\raj24\OneDrive\Desktop\caps reviews\project_cap\20221CAI0161-main\models\1.keras"
)

CLASS_NAMES2 = ['Black Rot', 'Esca (Black Measles)', 'Healthy', 'Leaf Blight']

# Pesticide suggestion dictionary
PESTICIDE_SUGGESTIONS = {
    "Black Rot": "Use Mancozeb or Captan fungicide. Remove infected leaves to prevent spread.",
    "Esca (Black Measles)": "Apply systemic fungicides like Carbendazim. Avoid over-irrigation.",
    "Leaf Blight": "Use Copper oxychloride or Chlorothalonil sprays at early stages.",
    "Healthy": "No pesticide needed. Maintain regular monitoring and good irrigation practices."
}

@app.get("/ping")
async def ping():
    return {"message": "Hello, I am alive"}

def read_file_as_image(data) -> np.ndarray:
    # Resize to match model input size (update if your model uses different size)
    image = np.array(Image.open(BytesIO(data)).resize((224, 224)))
    return image

@app.post("/Grape")
async def predict(file2: UploadFile = File(...)):
    image = read_file_as_image(await file2.read())
    img_batch = np.expand_dims(image, 0)

    predictions = MODEL1.predict(img_batch)
    predicted_class = CLASS_NAMES2[np.argmax(predictions[0])]
    confidence = np.max(predictions[0])

    # Get suggestion from dictionary
    suggestion = PESTICIDE_SUGGESTIONS.get(predicted_class, "No suggestion available")

    return {
        "class": predicted_class,
        "confidence": float(confidence),
        "suggestion": suggestion
    }

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
