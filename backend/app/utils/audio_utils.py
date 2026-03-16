import os
import shutil
import subprocess

def find_ffmpeg() -> str:
    """Find ffmpeg executable from PATH or WinGet install location."""
    ffmpeg_path = shutil.which("ffmpeg")
    if ffmpeg_path:
        return ffmpeg_path

    winget_dir = os.path.join(
        os.environ.get("LOCALAPPDATA", ""),
        "Microsoft", "WinGet", "Packages"
    )
    if os.path.isdir(winget_dir):
        for root, dirs, files in os.walk(winget_dir):
            if "ffmpeg.exe" in files:
                return os.path.join(root, "ffmpeg.exe")

    return "ffmpeg"  # Fallback

FFMPEG_PATH = find_ffmpeg()

def convert_to_wav(input_path: str) -> str:
    """Convert any audio file to WAV using ffmpeg."""
    wav_path = input_path + ".converted.wav"
    cmd = [
        FFMPEG_PATH, "-y",
        "-i", input_path,
        "-ar", "16000",   # 16kHz sample rate
        "-ac", "1",       # Mono
        "-f", "wav",
        wav_path
    ]
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
    if result.returncode != 0:
        raise RuntimeError(f"ffmpeg conversion failed: {result.stderr}")
    return wav_path
