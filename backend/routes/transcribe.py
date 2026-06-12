from fastapi import APIRouter, UploadFile, File, HTTPException
from groq import Groq
from dotenv import load_dotenv
import os
import tempfile

load_dotenv()
router = APIRouter()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# setup cloudinary
try:
    import cloudinary
    import cloudinary.uploader
    cloudinary.config(
        cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
        api_key=os.getenv("CLOUDINARY_API_KEY"),
        api_secret=os.getenv("CLOUDINARY_API_SECRET")
    )
    CLOUDINARY_ENABLED = bool(os.getenv("CLOUDINARY_CLOUD_NAME"))
    print(f"Cloudinary enabled: {CLOUDINARY_ENABLED}")
except Exception as e:
    CLOUDINARY_ENABLED = False
    print(f"Cloudinary not available: {e}")


@router.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        print(f"Audio size: {len(contents)} bytes")

        with tempfile.NamedTemporaryFile(suffix=".webm", delete=False) as tmp:
            tmp.write(contents)
            tmp_path = tmp.name

        # transcribe
        with open(tmp_path, "rb") as f:
            result = client.audio.transcriptions.create(
                model="whisper-large-v3",
                file=("recording.webm", f, "audio/webm"),
                response_format="text"
            )
        print(f"Transcript: {result[:50]}")

        # upload to cloudinary
        audio_url = None
        if CLOUDINARY_ENABLED:
            try:
                import cloudinary.uploader
                upload_result = cloudinary.uploader.upload(
                    tmp_path,
                    resource_type="video",
                    folder="ideaflow/recordings",
                )
                audio_url = upload_result.get("secure_url")
                print(f"Uploaded to Cloudinary: {audio_url}")
            except Exception as e:
                print(f"Cloudinary upload failed: {e}")

        os.unlink(tmp_path)
        return {"transcript": result, "audio_url": audio_url}

    except Exception as e:
        print(f"ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))