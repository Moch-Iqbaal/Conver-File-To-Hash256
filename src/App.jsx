import { useState, useMemo } from "react";
import CryptoJs from "crypto-js";
import Swal from "sweetalert2";
import "./App.css";

function App() {
  // untuk menyimpan file
  const [selectedFile, setSelectedFile] = useState(null);
  const [hashResult, setHashResult] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // untuk menghitung hash
  const handleFileChange = (Event) => {
    setSelectedFile(Event.target.files[0] || null);
    setHashResult("");
  };

  const calculateSha256 = () => {
    if (!selectedFile) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Anda belum memilih file!",
      });
      return;
    }

    setIsLoading(true);
    setHashResult("Hashing 256 sedang dilakukan..");

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const arrayBuffer = e.target.result;

        const wordArray = CryptoJs.lib.WordArray.create(arrayBuffer);

        const hash = CryptoJs.SHA256(wordArray).toString(CryptoJs.enc.Hex);

        setHashResult(hash);
      } catch (error) {
        setHashResult("Error hashing file: " + error.message);
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: "Terjadi Kesalahan untuk konversi hash, coba file lain!",
          confirmButtonColor: "#dc3545",
        });
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsArrayBuffer(selectedFile);
  };

  const copyToClipboard = () => {
    // Only copy when a valid hash exists and not currently loading
    if (
      !hashResult ||
      isLoading ||
      hashResult === "Hashing 256 sedang dilakukan.."
    ) {
      return;
    }

    navigator.clipboard
      .writeText(hashResult)
      .then(() => {
        Swal.fire({
          icon: "success",
          title: "Berhasil!",
          text: "Hash berhasil disalin ke clipboard",
          confirmButtonColor: "#28a745",
        });
      })
      .catch((err) => {
        console.log("gagal menyalin: ", err);
      });
  };

  const fileNameDisplay = useMemo(() => {
    return selectedFile
      ? `File Terpilih: ${selectedFile.name} (${(
          selectedFile.size /
          1024 /
          1024
        ).toFixed(2)} MB)`
      : "File Tidak Terpilih";
  }, [selectedFile]);

  return (
    <div className="container">
      <h1>Konversi file menjadi Hashing256</h1>
      <p>Unggah file/foto untuk diubah menjadi Hash 256!</p>

      <input
        type="file"
        id="fileInput"
        accept=".pdf, .text, .docx, .jpg, .png, .txt"
        onChange={handleFileChange}
      />

      <button onClick={calculateSha256} disabled={!selectedFile || isLoading}>
        {isLoading ? "Menghitung..." : "Konversi ke Hash"}
      </button>

      <div className="result-area">
        <h3>Hasil Hash SHA 256: </h3>
        <p className="file-info"> {fileNameDisplay}</p>
        <textarea
          id="hashOutput"
          cols="70"
          rows="3"
          readOnly
          value={hashResult}
          placeholder="Hash akan muncul disini..."
        />
        {hashResult && !isLoading && hashResult && (
          <button
            className="copy-button"
            onClick={copyToClipboard}
          >
            Salin Hash!
          </button>
        )}
      </div>
      <p className="warning">
        {" "}
        * Pastikan file yang Anda unggah memiliki ekstensi yang sesuai!
      </p>
    </div>
  );
}

export default App;
