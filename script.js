<script>
  const fileInput = document.getElementById("cropImage");
  const previewImg = document.getElementById("previewImg");
  const resultDiv = document.getElementById("result");
  const fileNameSpan = document.getElementById("fileName");
  const predictBtn = document.getElementById("predictBtn");
  const clearBtn = document.getElementById("clearBtn");

  const BASE_URL = "http://127.0.0.1:8000"; 
  let fileToPredict = null;

  previewImg.style.display = "none";

  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (file) {
      previewImg.src = URL.createObjectURL(file);
      previewImg.style.display = "block";
      fileNameSpan.textContent = file.name;
      fileToPredict = file;
      predictBtn.style.display = "inline-block";
    }
  });

  // 🌱 CLEAR BUTTON
  clearBtn.addEventListener("click", () => {
    fileInput.value = "";
    previewImg.src = "";
    previewImg.style.display = "none";
    fileToPredict = null;
    fileNameSpan.textContent = "No image selected";
    predictBtn.style.display = "none";
    resultDiv.innerHTML = "Results will appear here once backend responds.";
  });

  // 🌱 DRAG & DROP GLOW EFFECT
  document.addEventListener("dragover", (e) => e.preventDefault());
  document.addEventListener("drop", (e) => e.preventDefault());

  const uploadBox = document.querySelector(".upload-box");

  uploadBox.addEventListener("dragover", () => {
    uploadBox.classList.add("drop-highlight");
  });

  uploadBox.addEventListener("dragleave", () => {
    uploadBox.classList.remove("drop-highlight");
  });

  uploadBox.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadBox.classList.remove("drop-highlight");

    const file = e.dataTransfer.files[0];
    if (!file) return;

    fileInput.files = e.dataTransfer.files;
    previewImg.src = URL.createObjectURL(file);
    previewImg.style.display = "block";
    fileNameSpan.textContent = file.name;
    fileToPredict = file;
    predictBtn.style.display = "inline-block";
  });

  // 🌱 PREDICTION WITH LOADING SPINNER
  async function uploadImage() {
    if (!fileToPredict) {
      alert("Please choose an image!");
      return;
    }

    const formData = new FormData();
    formData.append("file2", fileToPredict);

    // show spinner
    resultDiv.innerHTML = `
      <div class="loader-wrap">
        <div class="loader"></div>
      </div>
      <p class="muted" style="text-align:center;">Analyzing leaf…</p>
    `;

    predictBtn.disabled = true;

    try {
      const response = await fetch(`${BASE_URL}/Grape`, {
        method: "POST",
        body: formData
      });

      if (!response.ok) throw new Error();

      const data = await response.json();

      if (data.class === "not_a_leaf") {
        resultDiv.innerHTML = `<div class="suggestion-box error-box">
          ⚠️ Invalid Image<br>Please upload a clear leaf.
        </div>`;
      } else if (data.class === "Healthy") {
        resultDiv.innerHTML = `<div class="suggestion-box healthy-box">
          🌱 Healthy Leaf<br>
          Confidence: ${(data.confidence * 100).toFixed(2)}%<br>
          ✔ ${data.suggestion}
        </div>`;
      } else {
        resultDiv.innerHTML = `<div class="suggestion-box disease-box">
          🍂 Disease Detected: <strong>${data.class}</strong><br>
          Confidence: ${(data.confidence * 100).toFixed(2)}%<br>
          💊 Treatment: ${data.suggestion}
        </div>`;
      }

    } catch (e) {
      resultDiv.innerHTML = `<div class="suggestion-box error-box">
        ❌ Backend not connected.<br>Start FastAPI server and try again.
      </div>`;
    }

    predictBtn.disabled = false;
    fileInput.value = "";
    fileToPredict = null;
    predictBtn.style.display = "none";
  }

  predictBtn.addEventListener('click', uploadImage);
</script>
