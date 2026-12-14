# Finishing with ffmpeg

Typical pipeline: render a silent master → mix and normalise audio → mux → export
variants → captions → previews.

## Audio

Measure loudness:

```bash
ffmpeg -nostats -i mix.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1
```

Normalise to social-video level (about −14 LUFS, true peak −1 dBTP), two-pass:

```bash
ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 | tail -12
# put measured_I/TP/LRA/thresh/offset from the output into the second pass:
ffmpeg -y -i mix.wav -af "loudnorm=I=-14:TP=-1:LRA=11:measured_I=..:measured_TP=..:measured_LRA=..:measured_thresh=..:offset=..:linear=true" -ar 48000 mixn.wav
```

Duck music under the voice:

```bash
ffmpeg -y -i voice.wav -i music.wav -filter_complex \
 "[1:a][0:a]sidechaincompress=threshold=0.05:ratio=8:attack=20:release=300[m];[0:a][m]amix=inputs=2:normalize=0" mix.wav
```

## Mux

```bash
ffmpeg -v error -y -i silent.mp4 -i mixn.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest master.mp4
```

Check durations match first: `ffprobe -v error -show_entries format=duration -of csv=p=0 file`.

## Export variants

Phone / messenger (small, plays everywhere):

```bash
ffmpeg -v error -y -i master.mp4 -vf scale=720:1280 -c:v libx264 -crf 26 -preset slow \
 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart phone.mp4
```

Upload master for platforms (1080×1920): `-crf 18 -preset slow -pix_fmt yuv420p
-movflags +faststart`.

## Captions

Transcribe the final mix (not the raw voice) so captions match what is heard, then
burn in or ship as SRT:

```bash
whisper-cli -m ggml-small.bin -f final16k.wav -l <lang> -osrt -of captions
ffmpeg -y -i master.mp4 -vf "subtitles=captions.srt:force_style='FontSize=14,Outline=2,MarginV=120'" -c:a copy captioned.mp4
```

Always read the transcript: names, brands and stressed words are often misheard.
Prefer captions animated inside the composition (word-by-word, from the same
timestamps) over burned-in SRT for short-form video.

## Previews

Poster frame: `ffmpeg -ss 1 -i master.mp4 -frames:v 1 poster.jpg`.

GIF with one global palette (no flicker, smaller file):

```bash
ffmpeg -i master.mp4 -vf "fps=15,scale=480:-1:flags=lanczos,palettegen=stats_mode=diff" -y pal.png
ffmpeg -i master.mp4 -i pal.png -lavfi "fps=15,scale=480:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=3" -y preview.gif
```
