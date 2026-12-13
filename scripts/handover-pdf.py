"""Regenerate the printable handover checklist with Python and reportlab."""
import json
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

root = Path(__file__).resolve().parents[1]
guide = json.loads((root / "src/data/handoverChecklist.json").read_text(encoding="utf-8"))
fonts = Path("/System/Library/Fonts/Supplemental")
for weight, mac, linux in [
    ("Regular", "Arial.ttf", "LiberationSans-Regular.ttf"),
    ("Bold", "Arial Bold.ttf", "LiberationSans-Bold.ttf"),
]:
    face = fonts / mac
    if not face.exists():
        face = Path("/usr/share/fonts/truetype/liberation2") / linux
    pdfmetrics.registerFont(TTFont(weight, str(face)))

target = root / "public" / guide["pdf"].lstrip("/")
doc = canvas.Canvas(str(target), pagesize=A4, invariant=1)
doc.setTitle(guide["heading"])
doc.setAuthor("Car Match")
width, height = A4
navy, slate, green, pale = "#111640", "#40506A", "#086657", "#E8F6F1"

def text(x, y, value, size=10.5, weight="Regular", color=navy):
    assert x + pdfmetrics.stringWidth(value, weight, size) <= width - 30, value
    doc.setFillColor(HexColor(color))
    doc.setFont(weight, size)
    doc.drawString(x, height-y, value)

def band(y, h, color):
    doc.setFillColor(HexColor(color))
    doc.roundRect(34, height-y-h, width-68, h, 7, stroke=0, fill=1)

def line(x, y, end):
    doc.setStrokeColor(HexColor("#8695AC"))
    doc.setLineWidth(0.55)
    doc.line(x, height-y, end, height-y)

doc.drawImage(str(root / "public/brand/carmatch-lockup-navy.png"), 34, height-49,
              width=121, height=23, preserveAspectRatio=True, mask="auto", anchor="w")
text(410, 43, "HỖ TRỢ    0971 163 290", 10, "Bold", green)
text(34, 84, guide["heading"], 24, "Bold")
text(34, 110, "Biển số", 10, "Bold", slate)
line(79, 112, 199)
text(216, 110, "Mẫu xe", 10, "Bold", slate)
line(260, 112, 380)
text(396, 110, "Hạn trả", 10, "Bold", slate)
line(441, 112, 561)

for index, group in enumerate(guide["groups"]):
    top = 128 + index * 228
    band(top, 30, "#EEF1F9")
    text(45, top+20, f'0{index+1}   {group["label"]}', 13, "Bold")
    for row, item in enumerate(group["items"]):
        baseline = top + 50 + 21 * row
        doc.setStrokeColor(HexColor(slate))
        doc.setLineWidth(0.8)
        doc.roundRect(44, height-baseline-1, 10, 10, 1.7, stroke=1, fill=0)
        text(64, baseline, item, 10.4)
    for x, label, start, end in [(44, "Ngày, giờ", 95, 205), (222, "ODO (km)", 275, 374), (389, "Xăng / pin", 443, 551)]:
        text(x, top+204, label, 10, "Bold", green)
        line(start, top+206, end)

band(587, 86, pale)
text(45, 607, "8 góc chụp quanh xe", 12.5, "Bold", green)
for i, angle in enumerate(guide["angles"]):
    text(45 + 129 * (i % 4), 631 + 20 * (i // 4), f"{i+1}. {angle}", 10, "Regular", navy)
text(34, 699, "Ghi chú về hiện trạng, phụ phí và khoản hoàn cọc", 11.5, "Bold")
for y in (721, 744, 767):
    line(34, y, 561)
text(34, 799, "Bản dùng trên điện thoại", 10, "Bold", green)
text(178, 799, "www.carmatch.vn" + guide["path"], 10, "Regular", slate)
doc.linkURL("https://www.carmatch.vn" + guide["path"], (34, height-804, 480, height-784))
doc.showPage()
doc.save()
